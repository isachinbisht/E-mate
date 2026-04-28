import { Router, type IRouter } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { buildEMateSystemPrompt } from "../lib/emateSystemPrompt.js";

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
      system: buildEMateSystemPrompt({ profile: body.profile, mode: body.mode }),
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
