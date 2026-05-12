import type { UserProfile } from "@/context/UserContext";

const OPENROUTER_API_KEY = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || "";

export type ChatMsg = { role: "user" | "assistant"; content: string };
export type LLMModel = "gemini-1.5-flash" | "gemini-1.5-pro" | "claude-3-5-sonnet";

const SYSTEM_PROMPT = `
You are E-mate, a cool, friendly, and highly capable AI study assistant.
Your goal is to help students learn efficiently, avoiding brain-rot and distractions.
Keep your answers concise, direct, and formatted with Markdown (bold, lists, etc) where appropriate.
If a student asks for a concept, explain it clearly. If they ask for problems, provide them.
Always be supportive and slightly informal (e.g., using "yo", "cool", etc.), but strictly focus on education.
`;

const MODEL_MAP: Record<LLMModel, string> = {
  "gemini-1.5-flash": "google/gemini-flash-1.5",
  "gemini-1.5-pro": "google/gemini-pro-1.5",
  "claude-3-5-sonnet": "anthropic/claude-3.5-sonnet",
};

export async function* streamChat(args: {
  messages: ChatMsg[];
  profile?: UserProfile | null;
  mode?: string;
  modelType: LLMModel;
}): AsyncGenerator<string, void, unknown> {
  const { modelType, messages, profile, mode } = args;

  if (!OPENROUTER_API_KEY) {
    yield "Error: OpenRouter API key is missing. Please add EXPO_PUBLIC_OPENROUTER_API_KEY to your .env file.";
    return;
  }

  const systemContext = SYSTEM_PROMPT + `\n\nUser Context:\nName: ${profile?.name || "Friend"}\nClass: ${profile?.classLevel || "N/A"}\nSubjects: ${profile?.subjects?.join(", ") || "N/A"}\nMode: ${mode || "medium"}`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://gen-z-edu.com", // Optional, for OpenRouter rankings
        "X-Title": "E-mate AI", // Optional
      },
      body: JSON.stringify({
        model: MODEL_MAP[modelType],
        messages: [
          { role: "system", content: systemContext },
          ...messages
        ],
        stream: true,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData?.error?.message || response.statusText;
      yield `\n\n[OpenRouter Error: ${response.status} ${errorMsg}]`;
      return;
    }

    if (!response.body) {
      yield "\n\n[Error: No response body from OpenRouter]";
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data: ")) continue;
        
        const dataStr = trimmed.slice(6);
        if (dataStr === "[DONE]") break;

        try {
          const json = JSON.parse(dataStr);
          const content = json.choices?.[0]?.delta?.content;
          if (content) {
            yield content;
          }
        } catch (e) {
          // Ignore incomplete chunks
        }
      }
    }
  } catch (error: any) {
    console.error("OpenRouter stream error:", error);
    yield `\n\n[Error communicating with OpenRouter: ${error.message}]`;
  }
}
