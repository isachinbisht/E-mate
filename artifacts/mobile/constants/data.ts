export type Mode = "easy" | "medium" | "hard";

export type ModeMeta = {
  id: Mode;
  label: string;
  emoji: string;
  tagline: string;
  gradient: [string, string];
  glow: string;
};

export const MODES: ModeMeta[] = [
  {
    id: "easy",
    label: "Easy",
    emoji: "🌱",
    tagline: "Warm-up vibes, build the base.",
    gradient: ["#22c55e", "#84cc16"],
    glow: "#22c55e",
  },
  {
    id: "medium",
    label: "Medium",
    emoji: "🔥",
    tagline: "Lock in. Real exam energy.",
    gradient: ["#fbbf24", "#f59e0b"],
    glow: "#fbbf24",
  },
  {
    id: "hard",
    label: "Hard",
    emoji: "💀",
    tagline: "Boss level. PYQ-tagged. No mercy.",
    gradient: ["#ef4444", "#dc2626"],
    glow: "#ef4444",
  },
];

export type Subject = {
  id: string;
  name: string;
  short: string;
  color: string;
  gradient: [string, string];
};

export const SUBJECTS: Subject[] = [
  {
    id: "math",
    name: "Mathematics",
    short: "Math",
    color: "#a855f7",
    gradient: ["#a855f7", "#3b82f6"],
  },
  {
    id: "physics",
    name: "Physics",
    short: "Phys",
    color: "#06b6d4",
    gradient: ["#06b6d4", "#3b82f6"],
  },
  {
    id: "chemistry",
    name: "Chemistry",
    short: "Chem",
    color: "#ec4899",
    gradient: ["#ec4899", "#a855f7"],
  },
  {
    id: "biology",
    name: "Biology",
    short: "Bio",
    color: "#a3e635",
    gradient: ["#a3e635", "#06b6d4"],
  },
  {
    id: "english",
    name: "English",
    short: "Eng",
    color: "#fbbf24",
    gradient: ["#fbbf24", "#fb7185"],
  },
  {
    id: "history",
    name: "History",
    short: "Hist",
    color: "#fb7185",
    gradient: ["#fb7185", "#ec4899"],
  },
];

export const DURATIONS = [
  { mins: 30, label: "30m" },
  { mins: 60, label: "1h" },
  { mins: 90, label: "1.5h" },
  { mins: 180, label: "3h" },
];

export type ToppersNote = {
  id: string;
  subjectId: string;
  title: string;
  pages: number;
  topper: string;
  rank: string;
  rating: number;
};

export const TOPPERS_NOTES: ToppersNote[] = [
  {
    id: "n1",
    subjectId: "math",
    title: "Calculus — Derivatives & Limits",
    pages: 42,
    topper: "Aarav S.",
    rank: "AIR 12",
    rating: 4.9,
  },
  {
    id: "n2",
    subjectId: "physics",
    title: "Rotational Mechanics Master Notes",
    pages: 38,
    topper: "Priya M.",
    rank: "AIR 47",
    rating: 4.8,
  },
  {
    id: "n3",
    subjectId: "chemistry",
    title: "Organic Chem Reaction Map",
    pages: 56,
    topper: "Rohan K.",
    rank: "AIR 8",
    rating: 5.0,
  },
  {
    id: "n4",
    subjectId: "biology",
    title: "Human Physiology — Quick Recall",
    pages: 31,
    topper: "Ishita V.",
    rank: "AIR 22",
    rating: 4.7,
  },
  {
    id: "n5",
    subjectId: "english",
    title: "Literature Themes Decoded",
    pages: 24,
    topper: "Maya R.",
    rank: "AIR 56",
    rating: 4.6,
  },
  {
    id: "n6",
    subjectId: "history",
    title: "Modern India — Timeline + Maps",
    pages: 48,
    topper: "Kabir T.",
    rank: "AIR 19",
    rating: 4.8,
  },
];

export type SampleMessage = {
  id: string;
  role: "user" | "ai";
  text: string;
};

export const SAMPLE_CHAT: SampleMessage[] = [
  {
    id: "m1",
    role: "user",
    text: "explain photosynthesis but make it make sense fr",
  },
  {
    id: "m2",
    role: "ai",
    text: "ok so plants are basically solar-powered chefs. they take in sunlight + water + CO₂, run it through chlorophyll (the green kitchen), and cook up glucose. oxygen is the leftover — they exhale it for us. that's literally the whole vibe.",
  },
  {
    id: "m3",
    role: "user",
    text: "wait so chlorophyll is the chef??",
  },
  {
    id: "m4",
    role: "ai",
    text: "more like the kitchen + the chef's apron. it's the pigment that absorbs red & blue light (reflects green, hence the color). without it, no light = no cooking = no food. it's the whole engine.",
  },
];

type Question = {
  q: string;
  marks: number;
  type: string;
  pyq?: string;
};

export function generateQuestions(
  subjectId: string,
  mode: Mode,
  durationMins: number,
): Question[] {
  const banks: Record<string, Record<Mode, Question[]>> = {
    math: {
      easy: [
        { q: "Find the derivative of f(x) = 3x² + 5x − 2.", marks: 2, type: "Short" },
        { q: "Evaluate ∫(2x + 1) dx.", marks: 2, type: "Short" },
        { q: "Solve: 2x + 7 = 19. Show steps.", marks: 3, type: "Short" },
        { q: "Find the slope of the line passing through (1, 2) and (4, 11).", marks: 2, type: "Short" },
        { q: "If sin θ = 1/2, find θ in [0, 2π].", marks: 3, type: "Short" },
      ],
      medium: [
        { q: "Find dy/dx for y = ln(x² + 1) · sin(x).", marks: 4, type: "Long" },
        { q: "Evaluate ∫ x · e^x dx using integration by parts.", marks: 5, type: "Long" },
        { q: "Find local maxima/minima of f(x) = x³ − 3x² + 2.", marks: 5, type: "Long" },
        { q: "Solve the system: 2x + 3y = 12, x − y = 1.", marks: 4, type: "Long" },
        { q: "Prove: sin(A+B) = sinA cosB + cosA sinB.", marks: 5, type: "Long" },
      ],
      hard: [
        { q: "Evaluate ∫₀^π (x · sin x) / (1 + cos²x) dx.", marks: 6, type: "Long", pyq: "JEE 2019" },
        { q: "Find all real solutions: x⁴ − 4x³ + 6x² − 4x + 1 = 0.", marks: 6, type: "Long", pyq: "JEE 2021" },
        { q: "Prove that lim(n→∞) (1 + 1/n)^n = e using ε-δ.", marks: 8, type: "Long", pyq: "ISI 2018" },
        { q: "Solve ODE: dy/dx + y/x = x², y(1) = 0.", marks: 7, type: "Long", pyq: "JEE 2020" },
      ],
    },
    physics: {
      easy: [
        { q: "Define Newton's first law of motion.", marks: 2, type: "Short" },
        { q: "Calculate kinetic energy of a 2 kg object moving at 5 m/s.", marks: 3, type: "Short" },
        { q: "What is the SI unit of electric current?", marks: 1, type: "MCQ" },
        { q: "State Ohm's Law and write its equation.", marks: 2, type: "Short" },
        { q: "Find the wavelength of light with frequency 6×10¹⁴ Hz.", marks: 3, type: "Short" },
      ],
      medium: [
        { q: "A block on an inclined plane (θ=30°) slides down. Find acceleration if μ=0.2.", marks: 5, type: "Long" },
        { q: "Derive the expression for time period of a simple pendulum.", marks: 5, type: "Long" },
        { q: "Two charges +4μC and −2μC are 10 cm apart. Find net field at midpoint.", marks: 5, type: "Long" },
        { q: "Explain Young's double-slit experiment with a labeled diagram.", marks: 5, type: "Long" },
      ],
      hard: [
        { q: "Derive moment of inertia of a solid sphere about its diameter from first principles.", marks: 8, type: "Long", pyq: "JEE 2018" },
        { q: "A relativistic particle of rest mass m moves at 0.8c. Find its kinetic energy.", marks: 6, type: "Long", pyq: "JEE 2022" },
        { q: "Solve Schrödinger eq. for particle in 1D box and find first three energy levels.", marks: 8, type: "Long", pyq: "NEET PG 2021" },
        { q: "Prove the Carnot engine has the maximum efficiency between two temperatures.", marks: 7, type: "Long", pyq: "JEE 2017" },
      ],
    },
    chemistry: {
      easy: [
        { q: "Write the electronic configuration of sodium (Z=11).", marks: 2, type: "Short" },
        { q: "What is the pH of a 0.01 M HCl solution?", marks: 2, type: "Short" },
        { q: "Define Avogadro's number.", marks: 1, type: "MCQ" },
        { q: "Balance: H₂ + O₂ → H₂O.", marks: 2, type: "Short" },
        { q: "Name the functional group in CH₃COOH.", marks: 2, type: "Short" },
      ],
      medium: [
        { q: "Explain Markovnikov's rule with an example.", marks: 5, type: "Long" },
        { q: "Calculate ΔH for: C + O₂ → CO₂ given bond enthalpies.", marks: 5, type: "Long" },
        { q: "Differentiate SN1 and SN2 mechanisms with examples.", marks: 5, type: "Long" },
        { q: "Predict products: Benzene + Cl₂ / FeCl₃ →", marks: 4, type: "Long" },
      ],
      hard: [
        { q: "Derive the rate law for a reversible reaction at equilibrium.", marks: 7, type: "Long", pyq: "NEET 2020" },
        { q: "Predict and explain product when chlorobenzene reacts with NaNH₂ / NH₃ (l).", marks: 6, type: "Long", pyq: "JEE 2019" },
        { q: "Calculate cell EMF using Nernst equation given electrode potentials.", marks: 6, type: "Long", pyq: "NEET 2022" },
        { q: "Explain crystal field splitting in [Fe(CN)₆]³⁻ vs [FeF₆]³⁻.", marks: 8, type: "Long", pyq: "JEE 2021" },
      ],
    },
    biology: {
      easy: [
        { q: "Define photosynthesis. Write the overall equation.", marks: 3, type: "Short" },
        { q: "Name the largest organ in the human body.", marks: 1, type: "MCQ" },
        { q: "What are stomata? Mention their function.", marks: 2, type: "Short" },
        { q: "List the four chambers of the human heart.", marks: 2, type: "Short" },
      ],
      medium: [
        { q: "Explain the process of DNA replication with a diagram.", marks: 5, type: "Long" },
        { q: "Compare mitosis and meiosis in tabular form.", marks: 5, type: "Long" },
        { q: "Describe the human nephron and the process of urine formation.", marks: 5, type: "Long" },
      ],
      hard: [
        { q: "Discuss the lac operon model of gene regulation in E. coli.", marks: 8, type: "Long", pyq: "NEET 2021" },
        { q: "Explain Krebs cycle and net ATP yield per glucose molecule.", marks: 7, type: "Long", pyq: "NEET 2020" },
        { q: "Differentiate B-cells and T-cells with respect to immune response.", marks: 6, type: "Long", pyq: "AIIMS 2019" },
      ],
    },
    english: {
      easy: [
        { q: "Identify the figure of speech: 'The wind whispered through the trees.'", marks: 2, type: "Short" },
        { q: "Use the word 'ephemeral' in a sentence.", marks: 2, type: "Short" },
        { q: "Write antonyms: brave, ancient, scarce.", marks: 3, type: "Short" },
      ],
      medium: [
        { q: "Write a 150-word descriptive paragraph on 'A rainy evening in the city.'", marks: 5, type: "Long" },
        { q: "Analyze the central theme of any one Robert Frost poem you've studied.", marks: 6, type: "Long" },
      ],
      hard: [
        { q: "Critically appreciate Shakespeare's Sonnet 18 in 300 words.", marks: 10, type: "Essay", pyq: "CBSE 2022" },
        { q: "Compare the narrative styles of Orwell's '1984' and Huxley's 'Brave New World'.", marks: 10, type: "Essay", pyq: "ISC 2021" },
      ],
    },
    history: {
      easy: [
        { q: "When did India gain independence?", marks: 1, type: "MCQ" },
        { q: "Name three leaders of the Indian National Movement.", marks: 2, type: "Short" },
        { q: "What was the Salt March?", marks: 2, type: "Short" },
      ],
      medium: [
        { q: "Discuss the causes of the French Revolution (1789).", marks: 6, type: "Long" },
        { q: "Explain the impact of the Industrial Revolution on Indian handicrafts.", marks: 6, type: "Long" },
      ],
      hard: [
        { q: "Critically evaluate the role of Subhas Chandra Bose in India's freedom struggle.", marks: 10, type: "Essay", pyq: "UPSC 2020" },
        { q: "Analyze the geopolitical consequences of the Treaty of Versailles (1919).", marks: 10, type: "Essay", pyq: "UPSC 2019" },
      ],
    },
  };

  const subjectBank = banks[subjectId] ?? banks.math!;
  const pool = subjectBank[mode];

  // pick a count proportional to duration
  const targetCount = Math.max(3, Math.min(pool.length, Math.round(durationMins / 20)));
  return pool.slice(0, targetCount);
}
