import { NextResponse } from "next/server";
import { Pinecone } from "@pinecone-database/pinecone";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

export async function POST(req) {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
        const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
        const index = pinecone.index("user-agent-vectors");

        const contentType = req.headers.get("content-type") || "";

        // ---------- CASE 1: UPLOAD ----------
        if (contentType.includes("multipart/form-data")) {
            const form = await req.formData();
            const file = form.get("file");
            const user_id = form.get("user_id");
            const agent_id = form.get("agent_id");

            if (!(file instanceof File)) {
                return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
            }

            // Convert file → base64
            const arrayBuffer = await file.arrayBuffer();
            const base64Data = Buffer.from(arrayBuffer).toString("base64");

            // Ask Gemini to summarize/extract text for embeddings
            const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
            const result = await model.generateContent([
                {
                    inlineData: {
                        mimeType: "application/pdf",
                        data: base64Data,
                    },
                },
                { text: "Extract main readable text chunks for embedding." },
            ]);

            const text = result.response.text().slice(0, 15000); // limit to 15k chars

            // Embed the extracted text
            const embedModel = genAI.getGenerativeModel({ model: "text-embedding-004" });
            const embed = await embedModel.embedContent(text);
            const values = embed.embedding.values;

            // Store in Pinecone
            await index.upsert([
                {
                    id: randomUUID(),
                    values,
                    metadata: { user_id, agent_id, filename: file.name },
                },
            ]);

            return NextResponse.json({ success: true, uploaded: file.name });
        }

        // ---------- CASE 2: QUERY ----------
        const { query, user_id, agent_id } = await req.json();
        if (!query || !user_id || !agent_id) {
            return NextResponse.json({ error: "Missing fields" }, { status: 400 });
        }

        const embedModel = genAI.getGenerativeModel({ model: "text-embedding-004" });
        const embed = await embedModel.embedContent(query);
        const values = embed.embedding.values;

        const results = await index.query({
            vector: values,
            topK: 3,
            includeMetadata: true,
            filter: { user_id, agent_id },
        });

        const context = results.matches.map((m) => m.metadata.filename).join(", ");
        const prompt = `User uploaded files: ${context}\n\nQuestion: ${query}`;

        const chatModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
        const chat = await chatModel.generateContent(prompt);
        const answer = chat.response.text();

        return NextResponse.json({ answer, hits: results.matches.length });
    } catch (err) {
        console.error("❌ API Error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
