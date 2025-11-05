// lib/geminiClient.js
// Very small wrapper. Replace calls with actual Gemini SDK usage.
import { GoogleGenerativeAI } from "@google/generative-ai";

const client = new GoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
export const geminiModel = client.getGenerativeModel({ model: "gemini-1.5" });

// Helper - embed text (placeholder function)
// Replace with real method names from the package you're using
export async function embedText(text) {
    const resp = await geminiModel.embedContent(text); // pseudo-call
    return resp.embedding?.values ?? resp.data?.[0]?.embedding ?? null;
}

// Helper - generate answer (placeholder)
export async function generateAnswer({ systemPrompt, context, question }) {
    const prompt = `${systemPrompt}\n\nContext:\n${context}\n\nQuestion: ${question}`;
    const resp = await geminiModel.generateContent(prompt); // pseudo-call
    // replace .text() with actual sdk response parsing
    return resp?.response?.text ?? resp?.output ?? '';
}
