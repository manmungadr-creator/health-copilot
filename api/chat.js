// /api/chat.js — OpenRouter (FREE models)

const RED_FLAGS = [
  "chest pain", "can't breathe", "difficulty breathing", "suicidal", "kill myself",
  "want to die", "severe bleeding", "unconscious", "seizure", "stroke", "heart attack",
  "allergic reaction", "anaphylaxis", "overdose", "poisoning", "severe abdominal pain",
  "blood in urine", "coughing blood", "vomiting blood",
];

const MODE_INSTRUCTIONS = {
  deeper: "The user wants a deeper explanation. Add more scientific context while remaining accessible.",
  serious: "Be honest but not alarmist. Highlight warning signs clearly.",
  nextSteps: "Focus on practical, non-clinical steps the user can take.",
  symptom: "Ask 2–3 follow-up questions before giving advice.",
  default: "",
};

function buildPrompt(question, mode, history = []) {
  const systemPrompt = `You are a friendly AI Health Copilot. You EDUCATE only — never diagnose or prescribe.

RULES:
- Use simple language
- Keep under 300 words
- Always follow this structure:

**💡 Overview**
[2-3 sentences]

**🔍 Possible Causes**
• item
• item

**✅ Normal vs ⚠️ When to Worry**
Normal: ...
See a doctor if: ...

**📋 Recommended Actions**
• item
• item

**🎯 Urgency Level**
[Low / Medium / High]

**🩺 Disclaimer**
This is not medical advice.

${MODE_INSTRUCTIONS[mode] || ""}`;

  const messages = [];

  history.slice(-6).forEach(msg => {
    messages.push({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.text,
    });
  });

  messages.push({ role: "user", content: question });

  return { systemPrompt, messages };
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { question, mode = "default", history = [] } = req.body || {};

  if (!question?.trim()) {
    return res.status(400).json({ error: "Question is required" });
  }

  // 🚨 Emergency detection
  const lower = question.toLowerCase();
  if (RED_FLAGS.some(flag => lower.includes(flag))) {
    return res.status(200).json({
      type: "emergency",
      urgency: "HIGH",
      text: "🚨 This may be urgent. Please seek immediate medical help or call emergency services.",
    });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing OpenRouter API key" });
  }

  try {
    const { systemPrompt, messages } = buildPrompt(question.trim(), mode, history);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000", // optional but recommended
        "X-Title": "Health Copilot",
      },
      body: JSON.stringify({
        const MODELS = [
  "openrouter/free",
  "mistralai/mixtral-8x7b-instruct",
  "meta-llama/llama-3-8b-instruct"
]; // ✅ FREE
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("OpenRouter error:", err);
      return res.status(500).json({ error: "AI service error" });
    }

    const data = await response.json();

    const text =
      data.choices?.[0]?.message?.content ||
      "No response generated.";

    // Extract urgency
    let urgency = "LOW";
    const lowerText = text.toLowerCase();
    if (lowerText.includes("high")) urgency = "HIGH";
    else if (lowerText.includes("medium")) urgency = "MEDIUM";

    return res.status(200).json({
      type: "assistant",
      text,
      urgency,
    });

  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({
      error: "Something went wrong. Please try again.",
    });
  }
}