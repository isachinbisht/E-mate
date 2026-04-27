import type { StudyTrack } from "@/context/UserContext";

export type TrackOption = {
  id: StudyTrack;
  emoji: string;
  label: string;
  hint: string;
};

export const TRACKS: TrackOption[] = [
  { id: "school", emoji: "🎒", label: "School (Class 6-12)", hint: "CBSE / ICSE / State boards" },
  { id: "jee", emoji: "⚙️", label: "JEE", hint: "Mains + Advanced prep" },
  { id: "neet", emoji: "🩺", label: "NEET", hint: "Pre-medical entrance" },
  { id: "upsc", emoji: "📜", label: "UPSC", hint: "Civil services prep" },
  { id: "college", emoji: "🎓", label: "College", hint: "B.Tech, B.Sc, BBA, etc." },
  { id: "skill", emoji: "💡", label: "Skill / Side hustle", hint: "Coding, design, business" },
];

export const CLASS_OPTIONS: Record<StudyTrack, string[]> = {
  school: ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"],
  jee: ["Class 11", "Class 12", "Drop year", "Repeater"],
  neet: ["Class 11", "Class 12", "Drop year", "Repeater"],
  upsc: ["Foundation", "Prelims", "Mains", "Optional"],
  college: ["1st year", "2nd year", "3rd year", "4th year", "Postgrad"],
  skill: ["Beginner", "Intermediate", "Pro", "Just exploring"],
};

export const BOARD_OPTIONS: Record<StudyTrack, string[]> = {
  school: ["CBSE", "ICSE", "State Board", "IB / IGCSE"],
  jee: ["Self study", "Coaching (offline)", "Online coaching", "Mixed"],
  neet: ["Self study", "Coaching (offline)", "Online coaching", "Mixed"],
  upsc: ["Self study", "Coaching", "Online", "Test series only"],
  college: ["Engineering", "Medical", "Commerce", "Arts", "Other"],
  skill: ["Coding", "Design", "Business", "Marketing", "Content"],
};

export const SUBJECT_OPTIONS: Record<StudyTrack, string[]> = {
  school: ["Math", "Physics", "Chem", "Bio", "English", "Hindi", "Social", "CS"],
  jee: ["Physics", "Chem", "Math"],
  neet: ["Physics", "Chem", "Botany", "Zoology"],
  upsc: ["History", "Polity", "Geography", "Economy", "Env", "S&T", "CSAT"],
  college: ["Math", "Programming", "DSA", "DBMS", "OS", "Networks", "ML"],
  skill: ["Frontend", "Backend", "Mobile", "AI / ML", "Design", "Writing"],
};

export const GOAL_OPTIONS = [
  { id: "15m", label: "15 min", emoji: "🌱" },
  { id: "30m", label: "30 min", emoji: "🔥" },
  { id: "1h", label: "1 hour", emoji: "🚀" },
  { id: "2h+", label: "2 hours+", emoji: "💀" },
];
