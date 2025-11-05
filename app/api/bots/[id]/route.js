// app/api/bots/[id]/route.js
import { supabaseAdmin } from '@/lib/supabaseServer';

export async function GET(req, { params }) {
    try {
        const authHeader = req.headers.get('authorization') || '';
        const token = authHeader.replace('Bearer ', '');
        if (!token) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

        const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
        if (userErr || !userData?.user) return new Response(JSON.stringify({ error: 'Invalid token' }), { status: 401 });

        const userId = userData.user.id;
        const botId = params.id;

        const { data, error } = await supabaseAdmin
            .from('chatbots')
            .select('*')
            .eq('id', botId)
            .eq('user_id', userId)
            .single();

        if (error) return new Response(JSON.stringify({ error }), { status: 404 });
        return new Response(JSON.stringify({ bot: data }), { status: 200 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message || err }), { status: 500 });
    }
}
