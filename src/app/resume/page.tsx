import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { demo, repo, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Résumé",
  description: `Résumé of ${site.name}: AI/ML research at NPCI, graph ML, document forensics and information security.`,
  alternates: { canonical: `${site.url}/resume/` },
};

const npci = [
  "Research graph machine learning for anti-money laundering: transaction and entity relationships, graph-based risk signals, anomaly detection and scalable graph analytics.",
  "Investigate scalable AI/ML architecture for large financial systems: distributed processing, model inference, feature pipelines and production-oriented design.",
  "Contribute to the Governed Merchant Onboarding Document Verification and Forensics Framework, a privacy-preserving, interoperable AI framework that detects forgery, tampering and cross-document inconsistencies across KYC/KYB documents.",
  "Research document forensics, OCR and layout extraction, visual manipulation detection, multimodal reasoning and explainable decisioning.",
  "Design an evidence-aware verification architecture with Extraction, Forensic Detection, Reasoning and Governance modules, favouring edge and device-first processing.",
  "Explore governed AI decisioning: confidence thresholds, policy compliance, model provenance, human escalation and a Document Trust Receipt with risk signals, reason codes and evidence.",
];

const projects = [
  {
    name: "SealedCheck: private checks across banks",
    links: [["Demo", `${site.url}/sealed/`], ["Code", repo.sealed]],
    points: [
      "Three banks learn whether one customer’s deposits reach a limit together, and nothing else, using secret sharing and multiparty computation (TypeScript).",
      "Zero-knowledge proofs reject invalid amounts; links use ML-KEM-768 with X25519 and ML-DSA-65 signatures.",
    ],
  },
  {
    name: "DocROI-Former-QDCT: tampered text localisation",
    links: [["Code", repo.docroi]],
    points: [
      "43.9M-parameter dual-stream network (PyTorch) that fuses RGB with quantised DCT features; 77.3 mean F1 over the three DocTamper test sets (50,000 images) under the official protocol.",
      "Close to DTD (CVPR ’23, 78.7) with two-thirds of its parameters.",
    ],
  },
  {
    name: "IndiPalm: contactless palm verification",
    links: [["Code", repo.palm]],
    points: [
      "Matcher with no palm-specific training; 0.05% equal error rate on the Tongji set (600 palms, two sessions) from one enrolled photo.",
      "Added server-checked liveness prompts, cancellable search templates and a payment kiosk with simulated payments.",
    ],
  },
  {
    name: "SelfIndex: retrieval engine for RAG",
    links: [["Demo", demo.selfindex], ["Code", repo.selfindex]],
    points: [
      "Inverted index, Boolean and phrase search, TF-IDF ranking, skip pointers and compression over 100,000 documents.",
      "9.47 ms P95 latency against 10.22 ms for warm-cache Elasticsearch on the same queries.",
    ],
  },
  {
    name: "Transformer translation engine (English to German)",
    links: [["Demo", demo.nmt], ["Code", repo.nmt]],
    points: [
      "Attention, masking, positional encoding, warmup schedule and cached beam search written from scratch in PyTorch.",
      "35.07 BLEU on Multi30k test2016 with 1.8M parameters; 32.3 ms P95 latency on four CPU threads; runs in the browser through ONNX.",
    ],
  },
  {
    name: "Federated learning for hospitals",
    links: [["Demo", demo.federated], ["Code", repo.federated]],
    points: [
      "Two hospitals train different models on 66,180 synthetic patients and share only predicted probabilities.",
      "Rebuilt the training to fix class imbalance: macro-F1 from 0.37 to 0.606, within 0.01 of training on pooled data.",
    ],
  },
];

const skills = [
  ["Programming", "Python, C++, SQL, TypeScript"],
  ["ML and AI", "Deep learning, Transformers, graph ML, computer vision, federated learning, inference optimisation"],
  ["LLM and retrieval", "RAG, embeddings, vector databases, semantic search, TF-IDF, LLM agents"],
  ["Security", "Applied cryptography, zero-knowledge proofs, multiparty computation, post-quantum cryptography, liveness checks, template protection, document forensics"],
  ["ML systems", "PyTorch, TensorFlow, Scikit-learn, MLflow, Docker, FastAPI, ETL pipelines"],
  ["Data", "Pandas, NumPy, PostgreSQL, SQLite"],
];

export default function ResumePage() {
  return (
    <main className="resume" id="main">
      <div className="resume-bar">
        <Link className="btn btn-small" href="/">
          <ArrowLeft size={15} />
          Portfolio
        </Link>
        <PrintButton />
      </div>
      <article className="sheet">
        <header>
          <h1>{site.name}</h1>
          <p>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.linkedin}>linkedin.com/in/shivendra-pratap63</a>
            <a href={site.github}>github.com/63shivendra</a>
            <a href={`${site.url}/`}>63shivendra.github.io/portfolio</a>
          </p>
        </header>

        <section>
          <h2>Experience</h2>
          <div className="row">
            <h3>Research Consultant, AI/ML, Graph ML and Privacy-Preserving AI</h3>
            <span>July 2026 to now</span>
          </div>
          <p className="org">National Payments Corporation of India (NPCI), Hyderabad</p>
          <ul>
            {npci.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <div className="row">
            <h3>Cybersecurity Researcher</h3>
          </div>
          <p className="org">C-STAR, Centre for Security, Theory and Algorithmic Research, IIIT Hyderabad</p>
          <ul>
            <li>Topics: digital signatures, key management and access control for IoT, intrusion detection, blockchain and AI security, multiparty computation and post-quantum protocols.</li>
            <li>Project in progress: attack detection for industrial control systems, GRU autoencoders on 68 sensors (public HAI data).</li>
          </ul>
        </section>

        <section>
          <h2>Education</h2>
          <div className="row">
            <h3>M.Tech, Computer Science and Information Security</h3>
            <span>2024 to 2026</span>
          </div>
          <p className="org">International Institute of Information Technology (IIIT), Hyderabad. CGPA 7.45/10</p>
        </section>

        <section>
          <h2>Projects</h2>
          {projects.map((p) => (
            <div key={p.name} className="entry">
              <div className="row">
                <h3>{p.name}</h3>
                <span>
                  {p.links.map(([label, href]) => (
                    <a key={label} href={href}>{label}</a>
                  ))}
                </span>
              </div>
              <ul>
                {p.points.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section>
          <h2>Skills</h2>
          <dl>
            {skills.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2>Recognition</h2>
          <ul>
            <li>Finalist, Cyber Arena CTF Hackathon, sponsored by Zscaler</li>
            <li>Teaching assistant for System and Network Security, and for Machine Learning</li>
            <li>Dean’s Merit List, 2025. All India Rank 151 in PGEE</li>
          </ul>
        </section>
      </article>
    </main>
  );
}
