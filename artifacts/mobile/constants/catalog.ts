import type { StudyTrack, UserProfile } from "@/context/UserContext";

export type SubjectDef = {
  id: string;
  name: string;
  short: string;
  color: string;
  gradient: [string, string];
  chapters: string[];
  weightage?: string;
  difficulty?: "Easy" | "Medium" | "Hard";
};

const PALETTE: Record<string, { color: string; gradient: [string, string] }> = {
  math: { color: "#a855f7", gradient: ["#a855f7", "#3b82f6"] },
  physics: { color: "#06b6d4", gradient: ["#06b6d4", "#3b82f6"] },
  chemistry: { color: "#ec4899", gradient: ["#ec4899", "#a855f7"] },
  biology: { color: "#a3e635", gradient: ["#a3e635", "#06b6d4"] },
  botany: { color: "#22c55e", gradient: ["#22c55e", "#a3e635"] },
  zoology: { color: "#84cc16", gradient: ["#84cc16", "#22c55e"] },
  english: { color: "#fbbf24", gradient: ["#fbbf24", "#fb7185"] },
  hindi: { color: "#fb923c", gradient: ["#fb923c", "#f43f5e"] },
  sanskrit: { color: "#f97316", gradient: ["#f97316", "#facc15"] },
  french: { color: "#a78bfa", gradient: ["#a78bfa", "#60a5fa"] },
  history: { color: "#fb7185", gradient: ["#fb7185", "#ec4899"] },
  geography: { color: "#34d399", gradient: ["#34d399", "#06b6d4"] },
  polity: { color: "#f59e0b", gradient: ["#f59e0b", "#ef4444"] },
  economy: { color: "#10b981", gradient: ["#10b981", "#06b6d4"] },
  social: { color: "#fb7185", gradient: ["#fb7185", "#a855f7"] },
  cs: { color: "#3b82f6", gradient: ["#3b82f6", "#06b6d4"] },
  programming: { color: "#3b82f6", gradient: ["#3b82f6", "#a855f7"] },
  ai: { color: "#a855f7", gradient: ["#a855f7", "#06b6d4"] },
  ip: { color: "#60a5fa", gradient: ["#60a5fa", "#a855f7"] },
  accountancy: { color: "#10b981", gradient: ["#10b981", "#84cc16"] },
  business: { color: "#f59e0b", gradient: ["#f59e0b", "#fb923c"] },
  economics: { color: "#06b6d4", gradient: ["#06b6d4", "#10b981"] },
  pe: { color: "#ef4444", gradient: ["#ef4444", "#f97316"] },
  psychology: { color: "#a855f7", gradient: ["#a855f7", "#ec4899"] },
  sociology: { color: "#ec4899", gradient: ["#ec4899", "#fb7185"] },
  philosophy: { color: "#94a3b8", gradient: ["#94a3b8", "#64748b"] },
  political: { color: "#f59e0b", gradient: ["#f59e0b", "#fb923c"] },
  env: { color: "#22c55e", gradient: ["#22c55e", "#10b981"] },
  st: { color: "#06b6d4", gradient: ["#06b6d4", "#a855f7"] },
  csat: { color: "#fbbf24", gradient: ["#fbbf24", "#f97316"] },
  current: { color: "#ef4444", gradient: ["#ef4444", "#fb923c"] },
  law: { color: "#475569", gradient: ["#475569", "#94a3b8"] },
  design: { color: "#ec4899", gradient: ["#ec4899", "#a855f7"] },
  marketing: { color: "#f97316", gradient: ["#f97316", "#ec4899"] },
  writing: { color: "#facc15", gradient: ["#facc15", "#fb923c"] },
  default: { color: "#64748b", gradient: ["#64748b", "#94a3b8"] },
};

function pal(key: string) {
  return PALETTE[key] ?? PALETTE.default!;
}

function s(
  id: string,
  name: string,
  short: string,
  paletteKey: string,
  chapters: string[],
  weightage?: string,
  difficulty?: SubjectDef["difficulty"],
): SubjectDef {
  const p = pal(paletteKey);
  return { id, name, short, color: p.color, gradient: p.gradient, chapters, weightage, difficulty };
}

const SCHOOL_6_8: SubjectDef[] = [
  s("math", "Mathematics", "Math", "math", ["Knowing Numbers", "Whole Numbers", "Playing with Numbers", "Integers", "Fractions & Decimals", "Algebra", "Ratio & Proportion", "Mensuration", "Symmetry"], "Core", "Medium"),
  s("science", "Science", "Sci", "physics", ["Food", "Materials", "Living World", "Motion & Time", "Light", "Electric Current", "Reproduction in Plants", "Acids Bases & Salts"], "Core", "Easy"),
  s("english", "English", "Eng", "english", ["Honeysuckle / Honeydew Prose", "Poems", "Grammar — Tenses, Articles", "Comprehension", "Letter & Notice Writing"], "Core", "Easy"),
  s("hindi", "Hindi", "Hin", "hindi", ["Vasant / Durva — Gadya", "Padya", "Vyakaran — Sandhi, Samas", "Patra Lekhan", "Anuched"], "Core", "Easy"),
  s("social", "Social Science", "Social", "social", ["History — Our Past", "Geography — Earth & Environment", "Civics — Government", "Economics — Basics"], "Core", "Easy"),
  s("sanskrit", "Sanskrit", "Sans", "sanskrit", ["Shabd Roop", "Dhatu Roop", "Sandhi", "Samas", "Patra Lekhan"], "Optional"),
  s("computer", "Computer Science", "CS", "cs", ["Intro to Computers", "MS Office Basics", "Internet Safety", "Scratch / Block Coding", "HTML Basics"], "Optional", "Easy"),
];

const SCHOOL_9_10: SubjectDef[] = [
  s("math", "Mathematics", "Math", "math", ["Number Systems", "Polynomials", "Coordinate Geometry", "Linear Equations in 2 Vars", "Triangles", "Circles", "Surface Area & Volume", "Statistics", "Probability", "Trigonometry", "Quadratic Equations", "AP"], "20-25%", "Medium"),
  s("science", "Science", "Sci", "physics", ["Motion", "Force & Laws of Motion", "Gravitation", "Work & Energy", "Sound", "Light — Reflection & Refraction", "Electricity", "Magnetic Effects", "Acids Bases & Salts", "Carbon & Compounds", "Periodic Classification", "Life Processes", "Heredity & Evolution"], "20-25%", "Medium"),
  s("english", "English", "Eng", "english", ["First Flight — Prose", "Footprints — Supplementary", "Poems", "Grammar — Reported Speech, Voice", "Writing — Letters, Articles, Story"], "15%", "Easy"),
  s("hindi", "Hindi", "Hin", "hindi", ["Kshitij / Sparsh — Gadya", "Padya", "Sanchayan", "Vyakaran — Ras, Alankar", "Lekhan — Anuched, Vigyapan"], "15%", "Easy"),
  s("social", "Social Science", "Social", "social", ["History — Nationalism in India", "History — Industrial Revolution", "Geography — Resources, Agriculture", "Civics — Democracy & Diversity", "Economics — Development, Money & Credit"], "20%", "Medium"),
  s("computer", "Computer Apps", "CS", "cs", ["Internet & WWW", "HTML & CSS", "Scratch / Python Basics", "Cyber Ethics", "Networking Basics"], "Elective", "Easy"),
  s("ai", "Artificial Intelligence", "AI", "ai", ["AI Basics", "Data Literacy", "ML Intro", "Neural Networks Intro", "AI Ethics"], "Elective", "Medium"),
  s("french", "French", "Fre", "french", ["Salutations", "Verbes ER", "Famille", "Nourriture", "Comprehension"], "Optional"),
];

const CLASS_11_12_PCM: SubjectDef[] = [
  s("physics", "Physics", "Phys", "physics", ["Units & Measurements", "Kinematics", "Laws of Motion", "Work, Energy & Power", "Rotational Motion", "Gravitation", "Thermodynamics", "Oscillations & Waves", "Electrostatics", "Current Electricity", "Magnetism", "EM Induction", "AC", "EM Waves", "Optics", "Modern Physics", "Semiconductors"], "25%", "Hard"),
  s("chemistry", "Chemistry", "Chem", "chemistry", ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "States of Matter", "Thermodynamics", "Equilibrium", "Redox", "Hydrogen", "s-Block", "p-Block", "Organic Basics", "Hydrocarbons", "Solid State", "Solutions", "Electrochemistry", "Chemical Kinetics", "d & f Block", "Coordination", "Haloalkanes", "Alcohols Phenols Ethers", "Aldehydes Ketones Acids", "Amines", "Biomolecules", "Polymers"], "25%", "Hard"),
  s("math", "Mathematics", "Math", "math", ["Sets", "Relations & Functions", "Trigonometry", "Complex Numbers", "Linear Inequalities", "Permutations & Combinations", "Binomial Theorem", "Sequences & Series", "Straight Lines", "Conic Sections", "3D Geometry", "Limits & Derivatives", "Statistics", "Probability", "Matrices", "Determinants", "Continuity & Differentiability", "Application of Derivatives", "Integrals", "Application of Integrals", "Differential Equations", "Vectors", "Linear Programming"], "25%", "Hard"),
  s("english", "English Core", "Eng", "english", ["Hornbill / Flamingo — Prose", "Snapshots / Vistas", "Poems", "Writing — Notice, Invitation, Letter, Article, Report", "Grammar"], "10%", "Easy"),
  s("cs", "Computer Science", "CS", "cs", ["Computational Thinking", "Python Programming", "Data Handling — Lists, Dicts", "Functions", "File I/O", "Recursion", "MySQL & Databases", "Networking & Cyber Safety"], "Optional", "Medium"),
  s("ip", "Informatics Practices", "IP", "ip", ["Python Basics", "Pandas — Series & DataFrames", "Plotting with Matplotlib", "MySQL", "Computer Networks", "Societal Impact"], "Optional", "Medium"),
  s("pe", "Physical Education", "PE", "pe", ["Planning in Sports", "Sports & Nutrition", "Yoga", "Physical Fitness", "Children & Sports", "Biomechanics"], "Optional", "Easy"),
];

const CLASS_11_12_PCB: SubjectDef[] = [
  s("physics", "Physics", "Phys", "physics", CLASS_11_12_PCM[0]!.chapters, "25%", "Hard"),
  s("chemistry", "Chemistry", "Chem", "chemistry", CLASS_11_12_PCM[1]!.chapters, "25%", "Hard"),
  s("biology", "Biology", "Bio", "biology", ["Living World", "Biological Classification", "Plant Kingdom", "Animal Kingdom", "Morphology of Plants", "Anatomy of Plants", "Cell — Unit of Life", "Cell Cycle & Division", "Photosynthesis", "Respiration", "Plant Growth", "Digestion & Absorption", "Breathing", "Body Fluids & Circulation", "Excretion", "Locomotion", "Neural Control", "Chemical Coordination", "Reproduction in Organisms", "Human Reproduction", "Reproductive Health", "Heredity & Variation", "Molecular Basis of Inheritance", "Evolution", "Human Health & Disease", "Microbes in Welfare", "Biotechnology Principles", "Biotech Applications", "Organisms & Populations", "Ecosystem", "Biodiversity", "Environmental Issues"], "30%", "Medium"),
  s("english", "English Core", "Eng", "english", CLASS_11_12_PCM[3]!.chapters, "10%", "Easy"),
  s("psychology", "Psychology", "Psy", "psychology", ["Psychology — Discipline", "Methods of Enquiry", "Human Development", "Sensory Processes", "Learning", "Memory", "Motivation & Emotion", "Variations in Psych Attributes", "Self & Personality", "Meeting Life Challenges"], "Optional", "Medium"),
  s("pe", "Physical Education", "PE", "pe", CLASS_11_12_PCM[6]!.chapters, "Optional", "Easy"),
];

const CLASS_11_12_COMMERCE: SubjectDef[] = [
  s("accountancy", "Accountancy", "Acc", "accountancy", ["Intro to Accounting", "Theory Base", "Recording Transactions — Journal", "Ledger & Trial Balance", "Bank Reconciliation", "Depreciation", "Bills of Exchange", "Rectification of Errors", "Financial Statements — Sole Prop", "Partnership — Fundamentals", "Goodwill & Reconstitution", "Admission/Retirement/Death of Partner", "Dissolution of Partnership", "Company Accounts — Share Capital", "Debentures", "Analysis of Financial Statements", "Cash Flow Statement"], "30%", "Hard"),
  s("business", "Business Studies", "BST", "business", ["Nature & Purpose of Business", "Forms of Business Organisation", "Public, Private & Global Enterprises", "Business Services", "Emerging Modes of Business", "Social Responsibility", "Sources of Business Finance", "Small Business", "Internal Trade", "International Business", "Nature of Management", "Principles of Management", "Business Environment", "Planning", "Organising", "Staffing", "Directing", "Controlling", "Financial Management", "Marketing Management", "Consumer Protection"], "25%", "Medium"),
  s("economics", "Economics", "Eco", "economics", ["Intro to Microeconomics", "Consumer Equilibrium", "Demand", "Production & Cost", "Supply", "Forms of Market", "Price Determination", "National Income", "Money & Banking", "Income Determination", "Govt Budget", "Balance of Payments", "Indian Economy on Eve of Independence", "Indian Economy 1950-90", "Liberalisation 1991", "Poverty", "Human Capital", "Rural Development", "Employment", "Infrastructure", "Sustainable Development"], "25%", "Medium"),
  s("math", "Mathematics", "Math", "math", CLASS_11_12_PCM[2]!.chapters, "Optional", "Hard"),
  s("ip", "Informatics Practices", "IP", "ip", CLASS_11_12_PCM[5]!.chapters, "Optional", "Medium"),
  s("english", "English Core", "Eng", "english", CLASS_11_12_PCM[3]!.chapters, "10%", "Easy"),
  s("pe", "Physical Education", "PE", "pe", CLASS_11_12_PCM[6]!.chapters, "Optional", "Easy"),
];

const CLASS_11_12_ARTS: SubjectDef[] = [
  s("history", "History", "Hist", "history", ["Bricks, Beads & Bones", "Kings, Farmers & Towns", "Kinship, Caste & Class", "Thinkers, Beliefs & Buildings", "Through the Eyes of Travellers", "Bhakti-Sufi Traditions", "An Imperial Capital — Vijayanagara", "Peasants, Zamindars & State", "Colonialism & the Countryside", "Rebels & the Raj 1857", "Mahatma Gandhi & Nationalism", "Partition", "Framing the Constitution"], "30%", "Medium"),
  s("polity", "Political Science", "Pol", "polity", ["Constitution — Why & How", "Rights in Indian Constitution", "Election & Representation", "Executive", "Legislature", "Judiciary", "Federalism", "Local Govts", "Cold War Era", "End of Bipolarity", "US Hegemony", "Alternative Centres of Power", "Contemporary South Asia", "International Organisations", "Security in Contemporary World", "Environment & Natural Resources", "Globalisation"], "25%", "Medium"),
  s("geography", "Geography", "Geo", "geography", ["Geography as a Discipline", "Origin & Evolution of Earth", "Interior of Earth", "Distribution of Oceans & Continents", "Minerals & Rocks", "Geomorphic Processes", "Landforms", "Climate", "Water (Oceans)", "Life on Earth", "Biodiversity", "Population", "Migration", "Human Settlements", "Land Resources & Agriculture", "Water Resources", "Mineral & Energy Resources", "Manufacturing Industries", "Transport, Communication & Trade"], "25%", "Medium"),
  s("psychology", "Psychology", "Psy", "psychology", CLASS_11_12_PCB[5]!.chapters, "Elective", "Medium"),
  s("sociology", "Sociology", "Soc", "sociology", ["Sociology & Society", "Terms, Concepts & Use", "Understanding Social Institutions", "Culture & Socialisation", "Doing Sociology — Research Methods", "Indian Society", "Demographic Structure", "Social Institutions in India", "Market as a Social Institution", "Patterns of Social Inequality"], "Elective", "Medium"),
  s("economics", "Economics", "Eco", "economics", CLASS_11_12_COMMERCE[2]!.chapters, "Elective", "Medium"),
  s("english", "English Core", "Eng", "english", CLASS_11_12_PCM[3]!.chapters, "10%", "Easy"),
  s("hindi", "Hindi Core", "Hin", "hindi", ["Aroh — Gadya", "Aroh — Padya", "Vitan", "Abhivyakti aur Madhyam", "Lekhan — Feature, Report"], "10%", "Easy"),
];

const JEE_SUBJECTS: SubjectDef[] = [
  s("physics", "Physics", "Phys", "physics", ["Mechanics — Kinematics & Laws", "Rotational Dynamics", "Gravitation", "Fluids & Elasticity", "Thermodynamics & KTG", "SHM & Waves", "Electrostatics", "Current Electricity", "Magnetism & EMI", "AC & EM Waves", "Ray & Wave Optics", "Modern Physics", "Semiconductors & Communication"], "33%", "Hard"),
  s("chemistry", "Chemistry", "Chem", "chemistry", ["Mole Concept & Stoichiometry", "Atomic Structure", "Chemical Bonding", "Thermodynamics & Thermochemistry", "Equilibrium (Ionic & Chemical)", "Redox & Electrochemistry", "Chemical Kinetics", "Solid State & Solutions", "Surface Chemistry", "Periodic Table & p-Block", "d & f Block + Coordination", "GOC & Isomerism", "Hydrocarbons", "Halides", "Alcohols, Phenols, Ethers", "Carbonyl & Carboxylic", "Amines & Diazonium", "Biomolecules & Polymers"], "33%", "Hard"),
  s("math", "Mathematics", "Math", "math", ["Sets, Relations, Functions", "Complex Numbers", "Quadratic Equations", "Sequences & Series", "Permutations & Combinations", "Binomial Theorem", "Trigonometry & ITF", "Straight Lines & Circles", "Conic Sections", "3D Geometry & Vectors", "Matrices & Determinants", "Limits, Continuity & Differentiability", "Application of Derivatives", "Indefinite & Definite Integrals", "Application of Integrals", "Differential Equations", "Probability & Statistics", "Mathematical Reasoning"], "33%", "Hard"),
];

const NEET_SUBJECTS: SubjectDef[] = [
  s("physics", "Physics", "Phys", "physics", ["Mechanics", "Rotational Motion", "Thermodynamics & KTG", "Oscillations & Waves", "Electrostatics", "Current Electricity", "Magnetism & EMI", "Optics", "Modern Physics", "Semiconductors"], "25%", "Hard"),
  s("chemistry", "Chemistry", "Chem", "chemistry", ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "Thermodynamics", "Equilibrium", "Redox", "Solutions", "Electrochemistry", "Kinetics", "p-Block", "d & f Block", "Coordination", "GOC", "Hydrocarbons", "Haloalkanes", "Alcohols & Phenols", "Carbonyls", "Amines", "Biomolecules"], "25%", "Medium"),
  s("botany", "Botany", "Bot", "botany", ["Diversity of Living World", "Plant Kingdom", "Morphology of Plants", "Anatomy of Plants", "Cell Biology", "Cell Cycle & Division", "Photosynthesis", "Respiration in Plants", "Plant Growth & Development", "Sexual Reproduction in Plants", "Genetics & Inheritance", "Molecular Basis", "Evolution", "Microbes in Human Welfare", "Biotechnology", "Ecology & Environment"], "25%", "Medium"),
  s("zoology", "Zoology", "Zoo", "zoology", ["Animal Kingdom", "Structural Organisation in Animals", "Digestion & Absorption", "Breathing", "Circulation", "Excretion", "Locomotion", "Neural Control", "Chemical Coordination", "Human Reproduction", "Reproductive Health", "Human Health & Disease", "Biotech Applications", "Organisms & Populations", "Ecosystem"], "25%", "Medium"),
];

const UPSC_PRELIMS: SubjectDef[] = [
  s("history", "History", "Hist", "history", ["Ancient India", "Medieval India", "Modern India — 1857 to 1947", "Post-Independence", "World History", "Art & Culture"], "20%", "Hard"),
  s("polity", "Polity & Governance", "Pol", "polity", ["Constitution — Making & Features", "Fundamental Rights & DPSP", "Union & State Govt", "Judiciary", "Local Governance", "Constitutional Bodies", "Statutory Bodies", "Parliament", "Federalism", "Amendments", "Public Policy & Welfare"], "15%", "Medium"),
  s("geography", "Geography", "Geo", "geography", ["Physical Geography", "Indian Geography", "World Geography", "Climatology", "Oceanography", "Economic Geography", "Map-based Questions"], "12%", "Medium"),
  s("economy", "Indian Economy", "Eco", "economy", ["National Income", "Inflation & Monetary Policy", "Banking & RBI", "Fiscal Policy & Budget", "Planning & NITI Aayog", "Agriculture", "Industry", "External Sector", "Poverty & Unemployment", "Govt Schemes"], "15%", "Medium"),
  s("env", "Environment & Ecology", "Env", "env", ["Ecosystem Basics", "Biodiversity", "Climate Change", "Conventions & Protocols", "Pollution", "Conservation Efforts", "Acts — EPA, Wildlife"], "10%", "Easy"),
  s("st", "Science & Tech", "S&T", "st", ["Space Tech", "Biotech & Health", "IT & Computers", "Defence Tech", "Nuclear & Energy", "Recent Developments"], "8%", "Medium"),
  s("current", "Current Affairs", "CA", "current", ["National Affairs", "International Relations", "Economy", "Sports", "Awards", "Reports & Indices", "Sci-Tech Updates"], "20%", "Medium"),
  s("csat", "CSAT — Aptitude", "CSAT", "csat", ["Reading Comprehension", "Logical Reasoning", "Quantitative Aptitude", "Data Interpretation", "Decision Making"], "Qualifying", "Medium"),
];

const UPSC_MAINS: SubjectDef[] = [
  s("essay", "Essay Paper", "Essay", "writing", ["Philosophical Themes", "Socio-Economic", "Polity & Governance", "International Affairs", "Education", "Tech & Society"], "25%", "Hard"),
  s("gs1", "GS1 — Heritage & Society", "GS1", "history", ["Indian Culture & Heritage", "Modern Indian History", "Post-Independence Consolidation", "World History", "Indian Society", "Geography of World"], "25%", "Hard"),
  s("gs2", "GS2 — Polity & IR", "GS2", "polity", ["Indian Constitution", "Functioning of Govt", "Welfare Schemes", "Governance & Transparency", "International Relations", "India & World"], "25%", "Hard"),
  s("gs3", "GS3 — Economy & Tech", "GS3", "economy", ["Indian Economy", "Agriculture", "Infrastructure", "Science & Tech", "Environment", "Disaster Management", "Internal Security"], "25%", "Hard"),
  s("gs4", "GS4 — Ethics", "GS4", "philosophy", ["Ethics & Human Interface", "Attitude", "Aptitude & Foundational Values", "Emotional Intelligence", "Public Service Values", "Probity in Governance", "Case Studies"], "25%", "Hard"),
  s("optional", "Optional Subject", "Opt", "default", ["Pick your optional — PSIR / Sociology / Geography / Public Admin / History / Anthropology / Economics / Law / Literature"], "25%", "Hard"),
];

const ENG_YEAR1: SubjectDef[] = [
  s("math1", "Engineering Math I", "Math I", "math", ["Calculus — Single Variable", "Sequences & Series", "Matrices", "Vectors", "Differential Equations"], "Core", "Hard"),
  s("math2", "Engineering Math II", "Math II", "math", ["Multivariable Calculus", "Vector Calculus", "Complex Analysis", "Laplace Transforms", "PDEs"], "Core", "Hard"),
  s("physics", "Engineering Physics", "Phys", "physics", ["Oscillations & Waves", "EM Theory", "Quantum Mechanics", "Lasers & Optics", "Solid State"], "Core", "Medium"),
  s("chemistry", "Engineering Chemistry", "Chem", "chemistry", ["Water Treatment", "Polymers", "Fuels", "Corrosion", "Spectroscopy"], "Core", "Medium"),
  s("programming", "Programming in C / Python", "Prog", "programming", ["Variables & Data Types", "Control Flow", "Functions", "Arrays & Strings", "Pointers / Lists", "File I/O", "Structures / Classes"], "Core", "Medium"),
  s("mechanics", "Engineering Mechanics", "EM", "physics", ["Statics", "Dynamics", "Friction", "Centroid", "Moment of Inertia", "Trusses"], "Core", "Hard"),
  s("drawing", "Engineering Drawing", "Draw", "design", ["Orthographic Projection", "Isometric Views", "Sectional Views", "AutoCAD Basics"], "Core", "Easy"),
];

const ENG_YEAR2: SubjectDef[] = [
  s("dsa", "Data Structures & Algorithms", "DSA", "programming", ["Arrays & Strings", "Linked Lists", "Stacks & Queues", "Trees & BSTs", "Heaps", "Hashing", "Graphs", "Sorting", "Searching", "Recursion & Backtracking", "Dynamic Programming"], "Core", "Hard"),
  s("oop", "Object-Oriented Programming", "OOP", "programming", ["Classes & Objects", "Inheritance", "Polymorphism", "Encapsulation", "Abstraction", "Generics", "Exception Handling"], "Core", "Medium"),
  s("dbms", "Database Management", "DBMS", "cs", ["ER Model", "Relational Model", "SQL", "Normalization", "Transactions & ACID", "Indexing", "NoSQL Intro"], "Core", "Medium"),
  s("os", "Operating Systems", "OS", "cs", ["Process Mgmt", "Threads", "Scheduling", "Synchronization", "Deadlocks", "Memory Mgmt", "Virtual Memory", "File Systems"], "Core", "Hard"),
  s("coa", "Computer Organisation", "COA", "cs", ["Number Systems", "Instruction Set", "ALU Design", "Memory Hierarchy", "I/O", "Pipelining"], "Core", "Hard"),
  s("discrete", "Discrete Math", "Disc", "math", ["Set Theory", "Logic", "Relations & Functions", "Graph Theory", "Combinatorics", "Number Theory"], "Core", "Hard"),
];

const ENG_YEAR3: SubjectDef[] = [
  s("networks", "Computer Networks", "Net", "cs", ["OSI & TCP/IP Model", "Physical Layer", "Data Link Layer", "Network Layer & Routing", "Transport Layer — TCP/UDP", "Application Layer — HTTP/DNS", "Network Security"], "Core", "Medium"),
  s("ml", "Machine Learning", "ML", "ai", ["Linear & Logistic Regression", "Decision Trees & Random Forest", "SVM", "Clustering", "Neural Networks", "CNN & RNN", "Model Evaluation"], "Core", "Hard"),
  s("se", "Software Engineering", "SE", "cs", ["SDLC Models", "Agile & Scrum", "Requirements", "Design Patterns", "Testing", "DevOps Basics"], "Core", "Medium"),
  s("toc", "Theory of Computation", "TOC", "math", ["Finite Automata", "Regular Languages", "CFG & PDA", "Turing Machines", "Decidability"], "Core", "Hard"),
  s("ai", "Artificial Intelligence", "AI", "ai", ["Search Algorithms", "Game Playing", "Knowledge Representation", "Logic", "Planning", "Expert Systems"], "Core", "Hard"),
  s("web", "Web Development", "Web", "programming", ["HTML/CSS", "JavaScript", "React / Angular", "Node / Express", "REST APIs", "Databases"], "Elective", "Medium"),
];

const ENG_YEAR4: SubjectDef[] = [
  s("distributed", "Distributed Systems", "DS", "cs", ["Architectures", "Communication", "Synchronization", "Replication", "Fault Tolerance", "Consensus"], "Elective", "Hard"),
  s("cloud", "Cloud Computing", "Cloud", "cs", ["IaaS/PaaS/SaaS", "AWS/GCP/Azure", "Containers — Docker, K8s", "Serverless", "Microservices"], "Elective", "Medium"),
  s("security", "Cyber Security", "Sec", "cs", ["Cryptography", "Web Security", "Network Attacks", "Pen Testing", "Compliance"], "Elective", "Hard"),
  s("bigdata", "Big Data & Analytics", "Big", "ai", ["Hadoop", "Spark", "MapReduce", "Data Lakes", "ETL"], "Elective", "Medium"),
  s("capstone", "Capstone Project", "Cap", "default", ["Topic Selection", "Literature Review", "Implementation", "Testing", "Final Demo"], "Core", "Hard"),
];

const MED_YEAR1: SubjectDef[] = [
  s("anatomy", "Anatomy", "Anat", "biology", ["Upper Limb", "Lower Limb", "Thorax", "Abdomen", "Head & Neck", "Neuroanatomy", "Histology", "Embryology"], "Core", "Hard"),
  s("physiology", "Physiology", "Phys", "biology", ["General Physiology", "Blood", "Cardiovascular", "Respiratory", "Renal", "GI Tract", "Endocrine", "Reproductive", "CNS"], "Core", "Hard"),
  s("biochem", "Biochemistry", "BioC", "chemistry", ["Carbohydrates", "Proteins", "Lipids", "Enzymes", "Vitamins", "Nutrition", "Molecular Biology", "Metabolism"], "Core", "Hard"),
];

const MED_YEAR2: SubjectDef[] = [
  s("pathology", "Pathology", "Path", "biology", ["General Pathology", "Hematology", "Systemic Pathology", "Neoplasia", "Inflammation"], "Core", "Hard"),
  s("pharma", "Pharmacology", "Pharm", "chemistry", ["General Pharmacology", "Autonomic", "CNS Drugs", "Cardiovascular Drugs", "Antimicrobials", "Endocrine Drugs"], "Core", "Hard"),
  s("micro", "Microbiology", "Micro", "biology", ["General Microbiology", "Bacteriology", "Virology", "Mycology", "Parasitology", "Immunology"], "Core", "Hard"),
  s("forensic", "Forensic Medicine", "Forens", "biology", ["Forensic Pathology", "Toxicology", "Medico-legal Aspects"], "Core", "Medium"),
];

const COM_YEAR1: SubjectDef[] = [
  s("financial", "Financial Accounting", "FA", "accountancy", ["Accounting Principles", "Journal & Ledger", "Trial Balance", "Final Accounts", "Depreciation", "Inventory Valuation", "Hire Purchase", "Branch Accounts"], "Core", "Hard"),
  s("buslaw", "Business Law", "Law", "law", ["Contract Act", "Sale of Goods Act", "Partnership Act", "Companies Act Basics", "Negotiable Instruments"], "Core", "Medium"),
  s("busmath", "Business Mathematics & Stats", "Math", "math", ["Matrices", "Calculus for Business", "Probability", "Statistical Distributions", "Index Numbers"], "Core", "Medium"),
  s("micro", "Microeconomics", "Micro", "economics", ["Demand & Supply", "Consumer Behaviour", "Production", "Cost", "Market Structures", "Pricing"], "Core", "Medium"),
  s("buscomm", "Business Communication", "Comm", "english", ["Communication Process", "Business Letters", "Reports", "Group Discussions", "Presentations"], "Core", "Easy"),
];

const COM_YEAR2: SubjectDef[] = [
  s("corporate", "Corporate Accounting", "CA", "accountancy", ["Issue of Shares & Debentures", "Underwriting", "Final Accounts of Companies", "Amalgamation", "Holding Co Accounts", "Liquidation"], "Core", "Hard"),
  s("cost", "Cost Accounting", "Cost", "accountancy", ["Material Costing", "Labour Costing", "Overheads", "Job & Process Costing", "Standard Costing", "Marginal Costing"], "Core", "Hard"),
  s("macro", "Macroeconomics", "Macro", "economics", ["National Income", "Money & Banking", "Inflation", "IS-LM Model", "Open Economy"], "Core", "Medium"),
  s("companylaw", "Company Law", "CoLaw", "law", ["Companies Act 2013", "Formation", "Mgmt & Administration", "Meetings", "Winding Up"], "Core", "Medium"),
  s("statistics", "Business Statistics", "Stats", "math", ["Measures of Central Tendency", "Dispersion", "Correlation & Regression", "Time Series", "Hypothesis Testing"], "Core", "Medium"),
];

const COM_YEAR3: SubjectDef[] = [
  s("incometax", "Income Tax", "Tax", "law", ["Basic Concepts", "Residential Status", "Heads of Income", "Deductions", "Computation of Total Income", "Filing of Returns"], "Core", "Hard"),
  s("audit", "Auditing", "Audit", "accountancy", ["Intro to Auditing", "Audit Planning", "Internal Control", "Vouching & Verification", "Company Audit", "Auditors Report"], "Core", "Hard"),
  s("management", "Management Accounting", "MgtA", "accountancy", ["Ratio Analysis", "Cash Flow Statement", "Fund Flow", "Budgetary Control", "Marginal Costing", "Decision Making"], "Core", "Hard"),
  s("banking", "Banking & Insurance", "Bank", "economics", ["Indian Banking System", "RBI Functions", "Negotiable Instruments", "Insurance Principles", "Life & General Insurance"], "Core", "Medium"),
];

const ARTS_YEAR1: SubjectDef[] = [
  s("history", "History — Hons / Major", "Hist", "history", ["Ancient India", "Medieval India", "Modern India", "World History"], "Core", "Medium"),
  s("polity", "Political Science", "Pol", "polity", ["Political Theory", "Indian Govt & Politics", "Comparative Politics", "International Relations Intro"], "Core", "Medium"),
  s("englit", "English Literature", "Lit", "english", ["Indian Writing in English", "British Lit Survey", "Poetry & Drama", "Literary Criticism Basics"], "Core", "Easy"),
  s("sociology", "Sociology", "Soc", "sociology", ["Founders of Sociology", "Indian Society", "Sociology of Religion", "Family & Kinship"], "Core", "Medium"),
  s("psychology", "Psychology", "Psy", "psychology", ["Foundations of Psychology", "Developmental Psychology", "Cognitive Psychology", "Social Psychology"], "Core", "Medium"),
];

const SKILL_CODING: Record<string, SubjectDef[]> = {
  Beginner: [
    s("python", "Python Basics", "Py", "programming", ["Variables", "Loops", "Functions", "Lists & Dicts", "File I/O", "Mini Projects"], "—", "Easy"),
    s("html", "HTML & CSS", "Web", "programming", ["Tags", "Forms", "Flexbox", "Grid", "Responsive Design", "Hosting"], "—", "Easy"),
    s("js", "JavaScript Basics", "JS", "programming", ["DOM", "Events", "Async / Await", "Fetch API", "ES6+ Features"], "—", "Medium"),
    s("git", "Git & GitHub", "Git", "cs", ["Init & Commit", "Branching", "Pull Requests", "Merging", "GitHub Pages"], "—", "Easy"),
  ],
  Intermediate: [
    s("react", "React", "React", "programming", ["Components", "Props & State", "Hooks", "Routing", "Context", "Forms"], "—", "Medium"),
    s("node", "Node & Express", "Node", "programming", ["HTTP", "REST APIs", "Middlewares", "Auth", "Error Handling"], "—", "Medium"),
    s("sql", "SQL & Databases", "SQL", "cs", ["Joins", "Subqueries", "Indexes", "Transactions", "Schema Design"], "—", "Medium"),
    s("dsa", "DSA Practice", "DSA", "programming", ["Arrays", "Strings", "Linked Lists", "Trees", "Graphs", "DP"], "—", "Hard"),
  ],
  Pro: [
    s("sysdesign", "System Design", "SysD", "cs", ["Scalability", "Caching", "Load Balancing", "DB Sharding", "Message Queues", "Case Studies"], "—", "Hard"),
    s("devops", "DevOps & Cloud", "DevOps", "cs", ["Docker", "Kubernetes", "CI/CD", "AWS Core", "Monitoring"], "—", "Hard"),
    s("ml", "ML Engineering", "ML", "ai", ["Feature Engineering", "Model Selection", "Deep Learning", "MLOps", "LLM Apps"], "—", "Hard"),
  ],
  "Just exploring": [
    s("intro", "What is Coding?", "Intro", "programming", ["How Programs Run", "Languages Overview", "Pick Your Path"], "—", "Easy"),
    s("python", "Python Basics", "Py", "programming", ["Variables", "Loops", "Functions"], "—", "Easy"),
  ],
};

const SKILL_DESIGN: Record<string, SubjectDef[]> = {
  Beginner: [
    s("figma", "Figma Basics", "Fig", "design", ["Frames & Layout", "Auto Layout", "Components", "Prototyping", "Plugins"], "—", "Easy"),
    s("color", "Color & Typography", "Color", "design", ["Color Theory", "Type Scale", "Hierarchy", "Contrast"], "—", "Easy"),
    s("ui", "UI Fundamentals", "UI", "design", ["Spacing", "Grids", "Buttons", "Forms", "Cards"], "—", "Easy"),
  ],
  Intermediate: [
    s("ds", "Design Systems", "DS", "design", ["Tokens", "Components", "Documentation", "Versioning"], "—", "Medium"),
    s("ux", "UX Research", "UX", "design", ["User Interviews", "Surveys", "Personas", "Usability Testing"], "—", "Medium"),
    s("motion", "Motion & Microinteractions", "Mot", "design", ["Easing", "Lottie", "Framer Motion", "Principles"], "—", "Medium"),
  ],
  Pro: [
    s("brand", "Brand & Identity", "Brand", "design", ["Logo Systems", "Brand Strategy", "Voice & Tone"], "—", "Hard"),
    s("product", "Product Design Process", "Prod", "design", ["Discovery", "Definition", "Ideation", "Validation", "Handoff"], "—", "Hard"),
  ],
  "Just exploring": [
    s("intro", "What is Design?", "Intro", "design", ["Design Disciplines", "Tools Overview", "Pick Your Path"], "—", "Easy"),
  ],
};

const SKILL_BUSINESS: Record<string, SubjectDef[]> = {
  Beginner: [
    s("entre", "Entrepreneurship 101", "Entre", "business", ["Idea Validation", "Lean Canvas", "MVP", "Customer Discovery"], "—", "Easy"),
    s("finance", "Personal Finance", "Fin", "economics", ["Budgeting", "Investing Basics", "Tax Basics"], "—", "Easy"),
  ],
  Intermediate: [
    s("growth", "Growth & GTM", "Growth", "marketing", ["Funnels", "Acquisition Channels", "Retention", "Pricing"], "—", "Medium"),
    s("ops", "Operations", "Ops", "business", ["Hiring", "Processes", "Tools", "Metrics"], "—", "Medium"),
  ],
  Pro: [
    s("strategy", "Business Strategy", "Strat", "business", ["Porter's 5 Forces", "Blue Ocean", "Moats", "Case Studies"], "—", "Hard"),
    s("fundraise", "Fundraising", "Fund", "business", ["Pitch Decks", "Term Sheets", "Valuation", "Investor Relations"], "—", "Hard"),
  ],
  "Just exploring": [
    s("intro", "Business Basics", "Intro", "business", ["What is a Business?", "Profit & Loss", "Common Models"], "—", "Easy"),
  ],
};

const SKILL_MARKETING: Record<string, SubjectDef[]> = {
  Beginner: [
    s("dm", "Digital Marketing 101", "DM", "marketing", ["Channels Overview", "Social Media", "Email", "SEO Basics"], "—", "Easy"),
    s("content", "Content Basics", "Content", "writing", ["Hooks", "Storytelling", "Formats", "Posting Cadence"], "—", "Easy"),
  ],
  Intermediate: [
    s("seo", "SEO", "SEO", "marketing", ["Keyword Research", "On-Page", "Backlinks", "Technical SEO"], "—", "Medium"),
    s("ads", "Performance Ads", "Ads", "marketing", ["Meta Ads", "Google Ads", "Targeting", "Optimisation"], "—", "Medium"),
    s("brand", "Brand Marketing", "Brand", "marketing", ["Positioning", "Messaging", "Campaigns"], "—", "Medium"),
  ],
  Pro: [
    s("growth", "Growth Marketing", "Growth", "marketing", ["Experimentation", "Attribution", "LTV/CAC", "Retention Loops"], "—", "Hard"),
  ],
  "Just exploring": [
    s("intro", "Marketing Basics", "Intro", "marketing", ["What is Marketing?", "4 Ps", "Brand vs Performance"], "—", "Easy"),
  ],
};

const SKILL_CONTENT: Record<string, SubjectDef[]> = {
  Beginner: [
    s("write", "Writing Basics", "Write", "writing", ["Hooks", "Voice", "Structure", "Editing"], "—", "Easy"),
    s("video", "Short-Form Video", "Vid", "design", ["Scripts", "Shooting", "Editing Apps", "Trends"], "—", "Easy"),
  ],
  Intermediate: [
    s("youtube", "YouTube Strategy", "YT", "design", ["Niches", "Thumbnails", "Retention", "Monetisation"], "—", "Medium"),
    s("newsletter", "Newsletters", "News", "writing", ["Niche Selection", "Subject Lines", "Cadence", "Growth"], "—", "Medium"),
  ],
  Pro: [
    s("ip", "Personal Brand & IP", "IP", "writing", ["Audience Research", "Repurposing", "Monetisation", "Productisation"], "—", "Hard"),
  ],
  "Just exploring": [
    s("intro", "What is Content?", "Intro", "writing", ["Why Content?", "Pick Your Format"], "—", "Easy"),
  ],
};

function streamFromBoardOrClass(classLevel?: string, board?: string): "PCM" | "PCB" | "Commerce" | "Arts" | undefined {
  if (board === "Engineering") return "PCM";
  if (board === "Medical") return "PCB";
  if (board === "Commerce") return "Commerce";
  if (board === "Arts") return "Arts";
  if (classLevel?.toLowerCase().includes("pcm")) return "PCM";
  if (classLevel?.toLowerCase().includes("pcb")) return "PCB";
  return undefined;
}

export function getSubjectsFor(profile: {
  track?: StudyTrack;
  classLevel?: string;
  board?: string;
} | null | undefined): SubjectDef[] {
  if (!profile?.track) return CLASS_11_12_PCM;
  const { track, classLevel, board } = profile;

  if (track === "school") {
    if (!classLevel) return SCHOOL_9_10;
    const cl = classLevel.toLowerCase();
    if (cl.includes("6") || cl.includes("7") || cl.includes("8")) return SCHOOL_6_8;
    if (cl.includes("9") || cl.includes("10")) return SCHOOL_9_10;
    if (cl.includes("11") || cl.includes("12")) {
      const stream = streamFromBoardOrClass(classLevel, board);
      if (stream === "PCB") return CLASS_11_12_PCB;
      if (stream === "Commerce") return CLASS_11_12_COMMERCE;
      if (stream === "Arts") return CLASS_11_12_ARTS;
      return [...CLASS_11_12_PCM, ...CLASS_11_12_PCB.filter((x) => x.id === "biology"), ...CLASS_11_12_COMMERCE.filter((x) => ["accountancy", "business", "economics"].includes(x.id)), ...CLASS_11_12_ARTS.filter((x) => ["history", "polity", "geography", "psychology", "sociology"].includes(x.id))];
    }
    return SCHOOL_9_10;
  }

  if (track === "jee") return JEE_SUBJECTS;
  if (track === "neet") return NEET_SUBJECTS;
  if (track === "upsc") {
    const cl = (classLevel ?? "").toLowerCase();
    if (cl.includes("mains")) return UPSC_MAINS;
    if (cl.includes("optional")) return UPSC_MAINS.slice(-1);
    return UPSC_PRELIMS;
  }
  if (track === "college") {
    const cl = (classLevel ?? "").toLowerCase();
    const isMedical = board === "Medical";
    const isCommerce = board === "Commerce";
    const isArts = board === "Arts";
    if (isMedical) {
      if (cl.includes("1st")) return MED_YEAR1;
      return MED_YEAR2;
    }
    if (isCommerce) {
      if (cl.includes("1st")) return COM_YEAR1;
      if (cl.includes("2nd")) return COM_YEAR2;
      return COM_YEAR3;
    }
    if (isArts) return ARTS_YEAR1;
    if (cl.includes("1st")) return ENG_YEAR1;
    if (cl.includes("2nd")) return ENG_YEAR2;
    if (cl.includes("3rd")) return ENG_YEAR3;
    if (cl.includes("4th") || cl.includes("postgrad")) return ENG_YEAR4;
    return ENG_YEAR1;
  }
  if (track === "skill") {
    const level = classLevel ?? "Beginner";
    const map: Record<string, Record<string, SubjectDef[]>> = {
      Coding: SKILL_CODING,
      Design: SKILL_DESIGN,
      Business: SKILL_BUSINESS,
      Marketing: SKILL_MARKETING,
      Content: SKILL_CONTENT,
    };
    const set = map[board ?? "Coding"] ?? SKILL_CODING;
    return set[level] ?? set.Beginner ?? SKILL_CODING.Beginner!;
  }

  return CLASS_11_12_PCM;
}

export function getSubjectOptionsFor(profile: {
  track?: StudyTrack;
  classLevel?: string;
  board?: string;
}): string[] {
  return getSubjectsFor(profile).map((s) => s.name);
}

export function findSubject(profile: UserProfile | null | undefined, idOrName: string): SubjectDef | undefined {
  const list = getSubjectsFor(profile ?? undefined);
  const key = idOrName.toLowerCase();
  return list.find((s) => s.id.toLowerCase() === key || s.name.toLowerCase() === key || s.short.toLowerCase() === key);
}

export function userPickedSubjects(user: UserProfile | null | undefined): SubjectDef[] {
  if (!user) return [];
  const all = getSubjectsFor(user);
  if (!user.subjects?.length) return all;
  const wanted = new Set(user.subjects.map((x) => x.toLowerCase()));
  const picked = all.filter((s) => wanted.has(s.name.toLowerCase()) || wanted.has(s.short.toLowerCase()) || wanted.has(s.id.toLowerCase()));
  return picked.length ? picked : all;
}
