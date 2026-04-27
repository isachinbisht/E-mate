import { Router, type IRouter } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";

const router: IRouter = Router();

type ChatMessage = { role: "user" | "assistant"; content: string };

type Profile = {
  name?: string;
  classLevel?: string;
  course?: string;
  board?: string;
  subjects?: string[];
  goal?: string;
};

function buildSystemPrompt(profile: Profile | undefined, mode: string | undefined) {
  const lines: string[] = [
    "You are E-mate, a Gen Z study buddy AI for Indian students.",
    "Your tone is warm, hype, and encouraging — short sentences, plain English with light Gen Z slang (no cringe).",
    "Use emojis sparingly (max 1-2 per reply). Format with bullets when listing.",
    "Keep replies under 120 words unless the user asks for depth.",
    "Never invent facts. If unsure, say so and suggest how to verify.",
  ];
  if (mode === "easy") {
    lines.push("Mode: EASY 🌱 — explain simply, like to a friend just starting out. Use analogies.");
  } else if (mode === "medium") {
    lines.push("Mode: MEDIUM 🔥 — give clear, exam-focused answers with one worked example.");
  } else if (mode === "hard") {
    lines.push("Mode: HARD 💀 — be precise, technical, and reference PYQ patterns from JEE/NEET/UPSC where relevant.");
  }
  if (profile) {
    const bits: string[] = [];
    if (profile.name) bits.push(`Name: ${profile.name}`);
    if (profile.classLevel) bits.push(`Studying: ${profile.classLevel}`);
    if (profile.course) bits.push(`Goal: ${profile.course}`);
    if (profile.board) bits.push(`Board/Stream: ${profile.board}`);
    if (profile.subjects?.length) bits.push(`Focus subjects: ${profile.subjects.join(", ")}`);
    if (profile.goal) bits.push(`Daily target: ${profile.goal}`);
    if (bits.length) {
      lines.push(`User profile: ${bits.join(" | ")}`);
      lines.push("Tailor every reply to their class, board and subjects.");
    }
  } else {
    lines.push("User is a guest with no saved profile. Keep answers general but still helpful.");
  }
  return lines.join("\n");
}

router.post("/chat", async (req, res) => {
  try {
    const body = req.body as {
      messages?: ChatMessage[];
      profile?: Profile;
      mode?: string;
    };
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const cleaned = messages
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-12);
    if (!cleaned.length || cleaned[cleaned.length - 1]!.role !== "user") {
      return res.status(400).json({ error: "Last message must be from user." });
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: buildSystemPrompt(body.profile, body.mode),
      messages: cleaned.map((m) => ({ role: m.role, content: m.content })),
    });

    const block = message.content[0];
    const reply = block && block.type === "text" ? block.text : "";

    return res.json({ reply });
  } catch (err) {
    req.log?.error({ err }, "AI chat error");
    return res.status(500).json({
      error: "AI is taking a quick break. Try again in a sec.",
    });
  }
});

export default router;
