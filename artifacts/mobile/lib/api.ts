import { Platform } from "react-native";

import type { UserProfile } from "@/context/UserContext";

function resolveBaseUrl(): string {
  // Server-side rendered web: same origin
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.host}`;
  }
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}`;
  return "http://localhost:8080";
}

export type ChatMsg = { role: "user" | "assistant"; content: string };

export async function sendChat(args: {
  messages: ChatMsg[];
  profile?: UserProfile | null;
  mode?: string;
}): Promise<string> {
  const base = resolveBaseUrl();
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: args.messages,
      mode: args.mode,
      profile: args.profile
        ? {
            name: args.profile.name,
            classLevel: args.profile.classLevel,
            course: args.profile.course,
            board: args.profile.board,
            subjects: args.profile.subjects,
            goal: args.profile.goal,
          }
        : undefined,
    }),
  });
  if (!res.ok) {
    let msg = "Something glitched on my end. Try again.";
    try {
      const j = await res.json();
      if (j?.error) msg = j.error;
    } catch {}
    throw new Error(msg);
  }
  const j = (await res.json()) as { reply?: string };
  return j.reply ?? "";
}
