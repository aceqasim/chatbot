// app/api/bots/[id]/chat/route.js
import { supabaseAdmin } from '@/lib/supabaseServer';
import { embedText, generateAnswer } from '@/lib/geminiClient';

export async function POST(req, { params }) {
    try {
        const botId = params.id;
        const { question } = await req.json();
        const authHeader = req.headers.get('authorization') || '';
        const token = authHeader.replace('Bearer ', '');
        if (!token) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

        const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
        if (userErr || !userData?.user) return new Response(JSON.stringify({ error: 'Invalid token' }), { status: 401 });

        const userId = userData.user.id;

        // Load bot, verify ownership
        const { data: bot, error: botErr } = await supabaseAdmin
            .from('chatbots')
            .select('*')
            .eq('id', botId)
            .eq('user_id', userId)
            .single();

        if (botErr || !bot) return new Response(JSON.stringify({ error: 'Bot not found or unauthorized' }), { status: 404 });

        // 1) embed the question
        const qEmbedding = await embedText(question);
        if (!qEmbedding) return new Response(JSON.stringify({ error: 'Embedding failed' }), { status: 500 });

        // 2) use Supabase vector match rpc (or native vector extension) - example uses similarity via vector column named "embedding"
        // This assumes you have an RPC or you can do a raw query. Here we do a simple match logic by computing distance in SQL if you have pgvector.
        // For MVP, we fetch candidate vectors for the bot and compute simple cosine in JS (less optimal but fine for MVP small datasets):

        const { data: vectorsData, error: vecErr } = await supabaseAdmin
            .from('vectors')
            .select('id, content, embedding')
            .eq('bot_id', botId)
            .limit(100); // small set; you can use proper vector index later

        if (vecErr) return new Response(JSON.stringify({ error: vecErr }), { status: 500 });

        // compute cosine similarity in JS (naive) and pick top K
        function cosine(a, b) {
            let dot = 0, na = 0, nb = 0;
            for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
            return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-10);
        }

        const scored = vectorsData.map(v => ({ ...v, score: cosine(qEmbedding, v.embedding) }));
        scored.sort((x, y) => y.score - x.score);
        const top = scored.slice(0, 5);
        const context = top.map(t => t.content).join('\n\n');

        // 3) call Gemini to generate an answer
        const answer = await generateAnswer({ systemPrompt: bot.system_prompt || "You are a helpful assistant.", context, question });

        // 4) store chat
        await supabaseAdmin.from('chats').insert({
            bot_id: botId,
            user_id: userId,
            question,
            answer,
        });

        return new Response(JSON.stringify({ answer }), { status: 200 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message || err }), { status: 500 });
    }
}
