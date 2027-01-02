/**
 * Single source of truth for the site.
 *
 * Every metric traces to a public repository README or report. Where an older
 * number was corrected in the repository, only the corrected one appears here.
 */

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://63shivendra.github.io/portfolio"
).replace(/\/+$/, "");

const gh = "https://github.com/63shivendra";

export const site = {
  name: "Shivendra Pratap Singh",
  role: "Research Consultant, AI/ML at NPCI",
  url: siteUrl,
  email: "63spsingh@gmail.com",
  location: "Hyderabad, India",
  github: gh,
  linkedin: "https://www.linkedin.com/in/shivendra-pratap63/",
  codolio: "https://codolio.com/profile/hex",
  description:
    "Shivendra Pratap Singh builds AI that catches fraud. Research consultant at NPCI working on graph ML for anti-money laundering and document forensics. M.Tech in Computer Science and Information Security, IIIT Hyderabad.",
};

export const navItems = [
  { label: "NPCI", href: "#npci" },
  { label: "Projects", href: "#projects" },
  { label: "Machine learning", href: "#ml" },
  { label: "Security", href: "#security" },
  { label: "Skills", href: "#skills" },
  { label: "Path", href: "#path" },
];

export const repo = {
  docroi: `${gh}/docroi-former-qdct`,
  selfindex: `${gh}/High-Performance-Retrieval-Engine-for-Retrieval-Augmented-Generation-RAG-`,
  nmt: `${gh}/Transformer-Based-Neural-Machine-Translation-Engine`,
  federated: `${gh}/Privacy-preserving-federated-learning-for-hospitals`,
  palm: `${gh}/Palm_based_authentication`,
  telemed: `${gh}/Secure-Doctor-Patient-Communication-System-Using-ElGamal-and-AES-Encryption`,
  ddes: `${gh}/Secure-Client-Server-Connection-Using-a-Distributed-Double-DES-D-DDES-`,
  voting: `${gh}/blockchain_voting`,
  honeypot: `${gh}/DATA-and-AI-challenege-Intelligent-candidate-discovery`,
  jobs: `${gh}/JOB_AGENT`,
  growth: `${gh}/AI_AD_AGENCY`,
  nexus: `${gh}/nexus-stitch-`,
  unet: `${gh}/Creating-AI-Models-for-Image-Segmentation-and-Depth-Detection-`,
  pointcloud: `${gh}/Deep-Learning-on-3D-Point-Clouds-Building-Robust-Classification-Models`,
  causal: `${gh}/Causal-Analysis-of-Traffic-Policy-Impact-on-Air-Pollution`,
  forecast: `${gh}/Global-E-Commerce-Demand-Forecasting-Interactive-Dashboard`,
  shell: `${gh}/POSIX-Shell`,
  vcs: `${gh}/Mini-Version-Control-System`,
  seam: `${gh}/Seam-Carving`,
  summarizer: `${gh}/TEXT_SUMMARIZER`,
  cricket: `${gh}/-Predicting-Deceptive-Bowling-in-Cricket-`,
  tweets: `${gh}/Tweets-Sentimental-Analysis`,
  washing: `${gh}/-Multi-Threaded-Simulation-of-Washing-Machine-Usage-`,
  sealed: `${gh}/portfolio/tree/main/src/sealed`,
  reversal: `${gh}/Efficient-Large-File-Reversal-and-Validation-with-System-Calls`,
  study: `${gh}/CODINGCONTENT`,
} as const;

export const demo = {
  selfindex: "https://high-performance-retrieval-engine-for.onrender.com",
  nmt: "https://63shivendra.github.io/Transformer-Based-Neural-Machine-Translation-Engine/",
  federated:
    "https://63shivendra.github.io/Privacy-preserving-federated-learning-for-hospitals/",
  study: "https://63shivendra.github.io/CODINGCONTENT/",
} as const;

export const docroiPaper = `${repo.docroi}/blob/main/paper/DocROI-Former-QDCT_paper.pdf`;

/** DocTamper, official DTD protocol, minimum quality 75. Source: repo README §2.1. */
export const docroiBenchmark = [
  { name: "DocROI-Former-QDCT", venue: "this work", params: 43.9, f1: [78.14, 81.5, 72.25], mean: 77.3, own: true },
  { name: "FFDN", venue: "ECCV ’24", params: 140, f1: [86, 92, 81], mean: 86.3 },
  { name: "DTD", venue: "CVPR ’23", params: 66, f1: [79.2, 81.6, 75.4], mean: 78.7 },
  { name: "ADCD-Net", venue: "ICCV ’25", params: 23, f1: [80.6, 81.5, 74], mean: 78.7 },
  { name: "CAT-Net + CLTD", venue: "IJCV ’22", params: 114, f1: [72.1, 74.1, 67], mean: 71.1 },
  { name: "TruFor", venue: "CVPR ’23", params: 67, f1: [69.1, 66.7, 59.4], mean: 65.1 },
  { name: "MVSS-Net", venue: "ICCV ’21", params: 143, f1: [43.1, 42.4, 41.4], mean: 42.3 },
];

/** 100K documents, 256 queries, top-10. Source: SelfIndex README. */
export const latencyBars = [
  { name: "SelfIndex, in memory", value: 9.47, own: true },
  { name: "Elasticsearch, warm cache", value: 10.22 },
  { name: "SelfIndex, SQLite", value: 10.94, own: true },
  { name: "Elasticsearch, cold cache", value: 12.6 },
];

/** Hospital 1 (MLP), before and after the rebuild. Source: federated README. */
export const federatedShift = [
  { name: "Finds class 0 patients", note: "recall", before: 1, after: 54 },
  { name: "Finds class 2 patients", note: "recall", before: 13, after: 91 },
  { name: "Overall balance", note: "macro-F1 × 100", before: 37, after: 60.6 },
];

export type Threat = {
  icon: string;
  threat: string;
  answer: string;
  project: string;
  href: string;
};

export const threats: Threat[] = [
  {
    icon: "listen",
    threat: "Someone listens in on a doctor and patient",
    answer:
      "ElGamal exchanges the session key, AES-256 encrypts every message, and digital signatures prove who sent it. Team lab.",
    project: "Secure telemedicine channel",
    href: repo.telemed,
  },
  {
    icon: "session",
    threat: "A client’s session is hijacked or its data altered",
    answer:
      "Diffie–Hellman key exchange, HMAC on each message, session tokens and timeouts on a multi-client server. Course lab, using Double DES.",
    project: "D-DDES secure connection",
    href: repo.ddes,
  },
  {
    icon: "profile",
    threat: "Fake profiles climb a hiring ranking",
    answer:
      "Impossible histories are flagged first, such as expert skills with zero months of use. Eight rankers then score what remains of 100,000 profiles.",
    project: "Honeypot-resistant ranking",
    href: repo.honeypot,
  },
  {
    icon: "job",
    threat: "A scam is posted as a real job",
    answer:
      "A Chrome extension reads the listing, asks an LLM for a trust score with reasons, and works offline on keyword rules.",
    project: "Job Authenticity Agent",
    href: repo.jobs,
  },
  {
    icon: "vote",
    threat: "A recorded vote is rewritten later",
    answer:
      "Every vote is chained to the previous one by SHA-256, so an edit breaks the chain. A voter ID can vote only once.",
    project: "Hash-chained voting",
    href: repo.voting,
  },
];

/** SealedCheck, explained part by part. The code is in src/sealed. */
export const sealedParts = [
  {
    name: "Secret sharing",
    why: "Each bit of an amount becomes three points on a random line, one per bank. One point says nothing. The banks can still add and multiply what they hold.",
    with: "Shamir sharing and BGW multiplication, written from scratch",
  },
  {
    name: "Zero-knowledge proofs",
    why: "Each bank proves its hidden amount is a real number in range, without showing it. A negative amount cannot sneak in.",
    with: "Pedersen commitments and Schnorr OR-proofs on ristretto255, written from scratch",
  },
  {
    name: "Post-quantum links",
    why: "Someone who records the traffic today should not be able to read it with a quantum computer later.",
    with: "ML-KEM-768 with X25519, ML-DSA-65 signatures and ChaCha20-Poly1305, from the noble libraries",
  },
  {
    name: "Tests that attack it",
    why: "The shared calculation is compared with ordinary arithmetic in over 300 cases. Other tests forge proofs, replay messages and swap identities. They run before every release of this site.",
    with: "Node test runner",
  },
];

export const sealedLimits = [
  "All three banks run inside your browser tab here. In real use, each would run on its own servers.",
  "It protects against one curious bank. If two banks work together, they can work out the third one’s amount.",
  "Amounts, messages and the final answer are checked. The calculation in the middle still assumes each bank follows the rules, so a bank that cheats there could spoil the answer.",
  "A quantum computer should not be able to uncover the amounts, but it could forge the zero-knowledge proofs.",
  "Nobody has audited this code. It is a working study, not a product.",
];

export type SkillGroup = {
  id: string;
  label: string;
  items: { name: string; icon?: string; proof?: [label: string, href: string][] }[];
};

const P = {
  npciAml: ["NPCI: AML graphs", "#npci"] as [string, string],
  npciDoc: ["NPCI: document verification", "#npci"] as [string, string],
  docroi: ["DocROI-Former-QDCT", repo.docroi] as [string, string],
  selfindex: ["SelfIndex", repo.selfindex] as [string, string],
  nmt: ["Translation engine", repo.nmt] as [string, string],
  fed: ["Federated hospitals", repo.federated] as [string, string],
  palm: ["IndiPalm", repo.palm] as [string, string],
  telemed: ["Telemedicine channel", repo.telemed] as [string, string],
  ddes: ["D-DDES connection", repo.ddes] as [string, string],
  voting: ["Hash-chained voting", repo.voting] as [string, string],
  honeypot: ["Honeypot-resistant ranking", repo.honeypot] as [string, string],
  jobs: ["Job Authenticity Agent", repo.jobs] as [string, string],
  growth: ["Growth Engine", repo.growth] as [string, string],
  unet: ["Multi-task U-Net", repo.unet] as [string, string],
  shell: ["POSIX shell", repo.shell] as [string, string],
  vcs: ["Mini version control", repo.vcs] as [string, string],
  forecast: ["Demand forecasting", repo.forecast] as [string, string],
  causal: ["Causal policy analysis", repo.causal] as [string, string],
  points: ["3D point clouds", repo.pointcloud] as [string, string],
  washing: ["Washing machine simulation", repo.washing] as [string, string],
  reversal: ["Large file reversal", repo.reversal] as [string, string],
  sealed: ["SealedCheck", repo.sealed] as [string, string],
  ics: ["Industrial attack detection", "#ics"] as [string, string],
};

/** Skills with no linked project come from the résumé and say so in the UI. */
export const skillGroups: SkillGroup[] = [
  {
    id: "modelling",
    label: "Machine learning",
    items: [
      { name: "PyTorch", icon: "pytorch", proof: [P.docroi, P.nmt, P.points] },
      { name: "Transformers", proof: [P.nmt, P.docroi] },
      { name: "Graph ML", proof: [P.npciAml] },
      { name: "Computer vision", proof: [P.docroi, P.palm, P.unet] },
      { name: "Federated learning", proof: [P.fed] },
      { name: "Time-series models", proof: [P.ics, P.forecast] },
      { name: "Scikit-learn", icon: "scikitlearn", proof: [P.fed, P.forecast] },
      { name: "TensorFlow", icon: "tensorflow", proof: [P.forecast] },
    ],
  },
  {
    id: "security",
    label: "Security and trust",
    items: [
      { name: "Document forensics", proof: [P.npciDoc, P.docroi] },
      { name: "AML and anomaly detection", proof: [P.npciAml, P.ics] },
      { name: "Applied cryptography", proof: [P.sealed, P.telemed, P.ddes] },
      { name: "Digital signatures", proof: [P.sealed, P.telemed] },
      { name: "Liveness checks", proof: [P.palm] },
      { name: "Template protection", proof: [P.palm] },
      { name: "Privacy-preserving AI", proof: [P.fed, P.npciDoc] },
      { name: "Network security", proof: [P.ddes, P.sealed] },
      { name: "Zero-knowledge proofs", proof: [P.sealed] },
      { name: "Multiparty computation", proof: [P.sealed] },
      { name: "Post-quantum cryptography", proof: [P.sealed] },
    ],
  },
  {
    id: "retrieval",
    label: "LLM and retrieval",
    items: [
      { name: "RAG", proof: [P.selfindex] },
      { name: "TF-IDF and BM25", proof: [P.selfindex, P.honeypot] },
      { name: "Information retrieval", proof: [P.selfindex, P.honeypot] },
      { name: "LLM agents", proof: [P.jobs] },
      { name: "Vector databases" },
      { name: "Semantic search" },
    ],
  },
  {
    id: "systems",
    label: "ML systems",
    items: [
      { name: "FastAPI", icon: "fastapi", proof: [P.selfindex, P.nmt, P.jobs] },
      { name: "Docker", icon: "docker", proof: [P.selfindex, P.nmt] },
      { name: "ONNX Runtime", icon: "onnx", proof: [P.nmt] },
      { name: "MLflow", icon: "mlflow", proof: [P.ics] },
      { name: "Inference optimisation", proof: [P.nmt] },
      { name: "ETL pipelines", proof: [P.fed, P.causal] },
    ],
  },
  {
    id: "code",
    label: "Languages and data",
    items: [
      { name: "Python", icon: "python", proof: [P.selfindex, P.docroi, P.palm] },
      { name: "C++", icon: "cplusplus", proof: [P.shell, P.vcs] },
      { name: "Threads and system calls", proof: [P.shell, P.washing, P.reversal] },
      { name: "TypeScript", icon: "typescript", proof: [P.sealed, P.growth, P.jobs] },
      { name: "SQL", proof: [P.selfindex, P.palm] },
      { name: "PostgreSQL", icon: "postgresql", proof: [P.growth] },
      { name: "SQLite", icon: "sqlite", proof: [P.selfindex, P.palm] },
      { name: "Pandas", icon: "pandas", proof: [P.forecast, P.fed] },
      { name: "NumPy", icon: "numpy", proof: [P.fed, P.palm] },
    ],
  },
];

export const path: { when?: string; what: string; where: string; topics?: string; project?: string }[] = [
  {
    when: "July 2026 to now",
    what: "Research Consultant, AI/ML, Graph ML and Privacy-Preserving AI",
    where: "National Payments Corporation of India (NPCI), Hyderabad",
  },
  {
    what: "Cybersecurity Researcher",
    where: "C-STAR, Centre for Security, Theory and Algorithmic Research, IIIT Hyderabad",
    topics: "Topics: digital signatures, key management and access control for IoT, intrusion detection, blockchain and AI security, multiparty computation and post-quantum protocols.",
    project: "Detecting attacks on industrial control systems",
  },
  {
    when: "2024 to 2026",
    what: "M.Tech, Computer Science and Information Security",
    where: "International Institute of Information Technology (IIIT), Hyderabad",
  },
];

export const recognition = [
  { icon: "flag", title: "Finalist, Cyber Arena CTF Hackathon", note: "Sponsored by Zscaler" },
  { icon: "teach", title: "Teaching assistant, System and Network Security", note: "IIIT Hyderabad" },
  { icon: "teach", title: "Teaching assistant, Machine Learning", note: "IIIT Hyderabad" },
  { icon: "trophy", title: "Dean’s Merit List, 2025", note: "IIIT Hyderabad" },
  { icon: "rank", title: "All India Rank 151, PGEE", note: "IIIT Hyderabad entrance exam" },
];

export const areas = [
  { id: "security", label: "Security and privacy" },
  { id: "ml", label: "Machine learning" },
  { id: "product", label: "Products and tools" },
  { id: "systems", label: "Systems in C++" },
] as const;

export type IndexProject = {
  icon: string;
  name: string;
  what: string;
  tech: string;
  areas: (typeof areas)[number]["id"][];
  /** Missing when the code is private. */
  code?: string;
  demo?: string;
  /** Section of the home page that tells the full story. */
  more?: string;
  status?: string;
};

/** Every project on the site. Empty, template and private-data repositories are left out. */
export const projects: IndexProject[] = [
  { icon: "lock", name: "SealedCheck", what: "Three banks check one customer together without showing each other their data", tech: "TypeScript, zero-knowledge proofs", areas: ["security"], code: repo.sealed, demo: "/sealed/", status: "New" },
  { icon: "pulse", name: "Industrial attack detection", what: "Learning to spot attacks on a plant from its sensor readings. C‑STAR work, not scored yet", tech: "PyTorch, MLflow", areas: ["security", "ml"], more: "#ics", status: "In progress" },
  { icon: "document", name: "Document forgery detection", what: "DocROI-Former-QDCT marks edited text pixel by pixel, 77.3 mean F1", tech: "PyTorch", areas: ["security", "ml"], code: repo.docroi },
  { icon: "palm", name: "IndiPalm", what: "Pay with your palm: 0.05% equal error rate, with liveness checks", tech: "Python, Flask", areas: ["security", "ml"], code: repo.palm },
  { icon: "hospital", name: "Federated hospitals", what: "Two hospitals train together without sharing patient records", tech: "PyTorch, Scikit-learn", areas: ["security", "ml"], code: repo.federated, demo: demo.federated },
  { icon: "listen", name: "Secure telemedicine channel", what: "Encrypted and signed messages between doctor and patient. Team lab", tech: "Python, ElGamal, AES-256", areas: ["security"], code: repo.telemed },
  { icon: "session", name: "D-DDES secure connection", what: "Multi-client server with key exchange, HMAC and session tokens. Course lab", tech: "Python, Diffie–Hellman", areas: ["security"], code: repo.ddes },
  { icon: "vote", name: "Hash-chained voting", what: "Editing a recorded vote breaks the chain, and each voter ID votes once", tech: "Python, SHA-256", areas: ["security"], code: repo.voting },
  { icon: "job", name: "Job Authenticity Agent", what: "Chrome extension that scores whether a job post is a scam", tech: "TypeScript, FastAPI, LLM", areas: ["security", "product"], code: repo.jobs },
  { icon: "profile", name: "Honeypot-resistant ranking", what: "Flags impossible profiles before ranking 100,000 candidates", tech: "Python, BM25", areas: ["security", "ml"], code: repo.honeypot },
  { icon: "search", name: "SelfIndex search engine", what: "The retrieval half of a RAG system, written from scratch. 9.47 ms P95", tech: "Python, FastAPI", areas: ["ml"], code: repo.selfindex, demo: demo.selfindex },
  { icon: "translate", name: "English to German translator", what: "Transformer written from scratch that runs in your browser, 35.07 BLEU", tech: "PyTorch, ONNX", areas: ["ml"], code: repo.nmt, demo: demo.nmt },
  { icon: "box", name: "3D point clouds", what: "PointNet that names 3D objects with 90.4% test accuracy, in whatever order the points arrive", tech: "PyTorch", areas: ["ml"], code: repo.pointcloud },
  { icon: "layers", name: "Multi-task U-Net", what: "Segmentation and depth from one encoder, 0.907 test mIoU", tech: "PyTorch", areas: ["ml"], code: repo.unet },
  { icon: "wind", name: "Causal policy analysis", what: "Traffic rules and air pollution in 137 cities. The validity checks failed, so the report makes no causal claim", tech: "Statsmodels", areas: ["ml"], code: repo.causal },
  { icon: "chart", name: "Demand forecasting", what: "Sales dashboard that trains a small LSTM for each product category", tech: "TensorFlow, Streamlit", areas: ["ml"], code: repo.forecast },
  { icon: "target", name: "Deceptive bowling in cricket", what: "Three model types on a rare event. The best F1 was only 0.31. Team project", tech: "Scikit-learn, Keras", areas: ["ml"], code: repo.cricket },
  { icon: "smile", name: "Tweet sentiment", what: "Classifies a tweet as happy or sad. Team project", tech: "Scikit-learn, Flask", areas: ["ml"], code: repo.tweets },
  { icon: "text", name: "Text summariser", what: "Small app around a pretrained DistilBART model", tech: "Transformers, Gradio", areas: ["ml"], code: repo.summarizer },
  { icon: "film", name: "Growth Engine", what: "Ad studio for small businesses: Hinglish copy, rendered video, leads and billing", tech: "Next.js, Prisma", areas: ["product"], code: repo.growth },
  { icon: "route", name: "NexusStitch", what: "Links cookies, devices, emails and phones into one customer timeline", tech: "FastAPI", areas: ["product"], code: repo.nexus },
  { icon: "book", name: "Interview study pages", what: "SQL challenges, a machine learning handbook and coding patterns, free to use", tech: "HTML", areas: ["product"], code: repo.study, demo: demo.study },
  { icon: "terminal", name: "POSIX shell", what: "Working shell with history, background jobs and process info", tech: "C++", areas: ["systems"], code: repo.shell },
  { icon: "branch", name: "Mini version control", what: "Git’s object model rebuilt: blobs, trees and commits", tech: "C++", areas: ["systems"], code: repo.vcs },
  { icon: "threads", name: "Washing machine simulation", what: "Students share a few machines and leave when they run out of patience. Threads and a hand-written semaphore", tech: "C++", areas: ["systems"], code: repo.washing },
  { icon: "reverse", name: "Large file reversal", what: "Reverses a file through a buffer with system calls, then checks the result and its permissions", tech: "C++", areas: ["systems"], code: repo.reversal },
  { icon: "scissors", name: "Seam carving", what: "Content-aware image resizing", tech: "C++, OpenCV", areas: ["systems"], code: repo.seam },
];
