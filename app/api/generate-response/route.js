import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: "API Key is missing on the server. Please add GEMINI_API_KEY to your Render Dashboard Environment Variables." }, { status: 500 });
        }
        const genAI = new GoogleGenerativeAI(apiKey);
        const { clause, documentContext, language } = await request.json();
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const langNote = language === "hindi"
            ? "Write entirely in Hindi (Devanagari script)."
            : language === "urdu"
                ? "Write entirely in Urdu."
                : "Write in English.";

        const prompt = `You are NyayaMitra, an AI legal advisor. Write a formal legal response letter the user can send to contest an unfair clause.

${langNote}

Unfair clause/issue: ${clause}

Document context: ${(documentContext || "").slice(0, 1500)}

Write a ready-to-send professional letter that:
- Opens with a formal salutation (use [Recipient Name] as placeholder)
- Clearly states the objection to the unfair clause
- Cites the specific Indian law that supports the user's position
- Proposes a fair alternative
- Has a firm but professional tone
- Ends with [Your Name] and [Date] placeholders

Return ONLY the letter text — no JSON, no markdown.`;

        let result;
        try {
            result = await model.generateContent(prompt);
        } catch (apiErr) {
            console.warn("2.5-flash failed for response gen, trying 1.5-flash...", apiErr.message);
            const backupModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            result = await backupModel.generateContent(prompt);
        }

        return NextResponse.json({ response: result.response.text() });

    } catch (err) {
        console.error("Generate response error:", err);
        return NextResponse.json({ error: "Failed to generate response letter: " + err.message }, { status: 500 });
    }
}
