import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API Key is missing on the server. Please add GEMINI_API_KEY to your Render Dashboard Environment Variables." }, { status: 500 });
    }
    const genAI = new GoogleGenerativeAI(apiKey);

    const { text, language } = await request.json();

    if (!text || text.trim().length < 20) {
      return NextResponse.json({ error: "Please provide a valid document (at least 20 characters)." }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const langNote = language === "hindi"
      ? "Respond entirely in Hindi (Devanagari script)."
      : language === "urdu"
        ? "Respond entirely in Urdu."
        : "Respond in English.";

    const prompt = `You are NyayaMitra, an AI legal advisor specializing in Indian law. Analyze this legal document and respond ONLY with valid JSON — no markdown, no code blocks, no extra text.

${langNote}

JSON format:
{
  "summary": "2-3 sentence overall assessment",
  "rights": "Detailed paragraph on the person's legal rights under Indian law. Cite specific acts and sections.",
  "clauses": [
    {
      "severity": "exploitative" or "caution" or "safe" or "info",
      "title": "Short clause title",
      "explanation": "Plain English explanation of what this clause means and why it matters",
      "legalReference": "Specific Indian law section e.g. Section 106, Transfer of Property Act 1882"
    }
  ]
}

Rules:
- Find ALL significant clauses (5 to 10 clauses)
- "exploitative" = clauses that unfairly harm the weaker party or are illegal under Indian law
- "caution" = clauses that need attention or negotiation
- "safe" = standard fair clauses
- "info" = neutral/informational
- Always cite specific Indian acts and sections
- Use simple everyday language

DOCUMENT:
${text}`;

    let result;
    try {
      result = await model.generateContent(prompt);
    } catch (apiErr) {
      console.warn("2.5-flash failed:", apiErr.message);
      console.log("Attempting fallback to 1.5-flash...");
      const backupModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      result = await backupModel.generateContent(prompt);
    }

    let raw = result.response.text().trim();

    if (raw.startsWith("```")) raw = raw.replace(/^```[a-z]*\n?/, "").replace(/```$/, "").trim();

    const analysis = JSON.parse(raw);
    return NextResponse.json(analysis);

  } catch (err) {
    console.error("FINAL Analyze error:", err);
    // Return a very explicit raw string error message inside the error object
    return NextResponse.json({ error: err.message || "Unknown API failure" }, { status: 500 });
  }
}
