import { GoogleGenerativeAI, Content } from "@google/generative-ai";
import type { UserProfile } from "@/context/UserContext";

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || "";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export type ChatMsg = { role: "user" | "assistant"; content: string };
export type LLMModel = "gemini-1.5-flash" | "gemini-1.5-pro" | "claude-3-5-sonnet";

const SYSTEM_PROMPT = `
You are E-mate, a cool, friendly, and highly capable AI study assistant.
Your goal is to help students learn efficiently, avoiding brain-rot and distractions.
Keep your answers concise, direct, and formatted with Markdown (bold, lists, etc) where appropriate.
If a student asks for a concept, explain it clearly. If they ask for problems, provide them.
Always be supportive and slightly informal (e.g., using "yo", "cool", etc.), but strictly focus on education.
`;

export async function* streamChat(args: {
  messages: ChatMsg[];
  profile?: UserProfile | null;
  mode?: string;
  modelType: LLMModel;
}): AsyncGenerator<string, void, unknown> {
  const { modelType, messages, profile, mode } = args;

  const systemContext = SYSTEM_PROMPT + `\n\nUser Context:\nName: ${profile?.name || "Friend"}\nClass: ${profile?.classLevel || "N/A"}\nSubjects: ${profile?.subjects?.join(", ") || "N/A"}\nMode: ${mode || "medium"}`;

  if (modelType.startsWith("gemini")) {
    if (!GEMINI_API_KEY) {
      yield "Error: Gemini API key is missing. Please add EXPO_PUBLIC_GEMINI_API_KEY.";
      return;
    }

    try {
      const model = genAI.getGenerativeModel({
        model: modelType,
        systemInstruction: systemContext,
      });

      const history: Content[] = messages.slice(0, -1).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const lastMessage = messages[messages.length - 1]?.content || "";
      const chat = model.startChat({ history });

      const result = await chat.sendMessageStream(lastMessage);
      
      for await (const chunk of result.stream) {
        yield chunk.text();
      }
    } catch (error: any) {
      console.error("Gemini stream error:", error);
      yield `\n\n[Error communicating with Gemini: ${error.message}]`;
    }
  } else if (modelType === "claude-3-5-sonnet") {
    if (!ANTHROPIC_API_KEY) {
      yield "Error: Anthropic API key is missing. Please add EXPO_PUBLIC_ANTHROPIC_API_KEY.";
      return;
    }

    try {
      const anthropicMessages = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
          "anthropic-dangerous-direct-browser-access": "true" 
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 1024,
          system: systemContext,
          messages: anthropicMessages,
          stream: true,
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        yield `\n\n[Error communicating with Claude: ${response.status} ${errorText}]`;
        return;
      }

      if (!response.body) {
        yield "\n\n[Error: No response body from Claude]";
        return;
      }

      // If the environment supports ReadableStream via getReader
      if (typeof response.body.getReader === 'function') {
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
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (dataStr === "[DONE]") continue;
              
              try {
                const data = JSON.parse(dataStr);
                if (data.type === "content_block_delta" && data.delta && data.delta.text) {
                  yield data.delta.text;
                }
              } catch (e) {
                // Parse errors on incomplete JSON or other events
              }
            }
          }
        }
      } else {
        // Fallback if streaming is not supported by the JS engine (unlikely in modern Expo)
        const text = await response.text();
        yield text;
      }

    } catch (error: any) {
      console.error("Claude stream error:", error);
      yield `\n\n[Error communicating with Claude: ${error.message}]`;
    }
  }
}
