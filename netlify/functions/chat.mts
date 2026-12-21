import { GoogleGenAI } from "@google/genai";
import type { Config } from "@netlify/functions";

const ai = new GoogleGenAI({});

export default async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json({ error: { message: "Method not allowed" } }, { status: 405 });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: { message: "Invalid JSON" } }, { status: 400 });
  }
  const text = body?.contents?.[0]?.parts?.[0]?.text;
  if (typeof text !== "string" || !text.trim() || text.length > 4000) {
    return Response.json({ error: { message: "Message is empty or too long" } }, { status: 400 });
  }
  const system = body?.systemInstruction?.parts?.[0]?.text;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: text,
      config: typeof system === "string" ? { systemInstruction: system.slice(0, 1000) } : undefined,
    });
    return Response.json({
      candidates: [{ content: { parts: [{ text: response.text ?? "" }] } }],
    });
  } catch (err: any) {
    console.error("Gemini error:", err?.message);
    return Response.json({ error: { message: "AI service error" } }, { status: 502 });
  }
};

export const config: Config = { path: "/api/chat" };
