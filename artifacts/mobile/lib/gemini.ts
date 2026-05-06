import { GoogleGenerativeAI, Content, Part } from "@google/generative-ai";

import type { UserProfile } from "@/context/UserContext";

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);

export type ChatMsg = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `
You are E-mate, a cool, friendly, and highly capable AI study assistant.
Your goal is to help students learn efficiently, avoiding brain-rot and distractions.
Keep your answers concise, direct, and formatted with Markdown (bold, lists, etc) where appropriate.
If a student asks for a concept, explain it clearly. If they ask for problems, provide them.
Always be supportive and slightly informal (e.g., using "yo", "cool", etc.), but strictly focus on education.
`;

export async function* streamGeminiChat(args: {
  messages: ChatMsg[];
  profile?: UserProfile | null;
  mode?: string;
}): AsyncGenerator<string, void, unknown> {
  if (!API_KEY) {
    yield "Error: Gemini API key is missing. Please add EXPO_PUBLIC_GEMINI_API_KEY.";
    return;
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_PROMPT + `\n\nUser Context:\nName: ${args.profile?.name || "Friend"}\nClass: ${args.profile?.classLevel || "N/A"}\nSubjects: ${args.profile?.subjects?.join(", ") || "N/A"}\nMode: ${args.mode || "medium"}`,
    });

    const history: Content[] = args.messages.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const lastMessage = args.messages[args.messages.length - 1]?.content || "";

    const chat = model.startChat({
      history,
    });

    const result = await chat.sendMessage(lastMessage);
    yield result.response.text();
  } catch (error: any) {
    console.error("Gemini stream error:", error);
    yield `\n\n[Error communicating with Gemini: ${error.message}]`;
  }
}
