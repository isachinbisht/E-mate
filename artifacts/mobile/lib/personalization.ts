import type { UserProfile } from "@/context/UserContext";

const SUBJECT_MAP: Record<string, string> = {
  math: "math",
  maths: "math",
  physics: "physics",
  chem: "chemistry",
  chemistry: "chemistry",
  bio: "biology",
  botany: "biology",
  zoology: "biology",
  biology: "biology",
  english: "english",
  hindi: "english",
  history: "history",
  polity: "history",
  geography: "history",
  social: "history",
  economy: "history",
};

export function userSubjectIds(user: UserProfile | null | undefined): string[] {
  if (!user?.subjects?.length) return [];
  const ids = new Set<string>();
  for (const raw of user.subjects) {
    const key = raw.toLowerCase().trim();
    const mapped = SUBJECT_MAP[key];
    if (mapped) ids.add(mapped);
  }
  return Array.from(ids);
}
