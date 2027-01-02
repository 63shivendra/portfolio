import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  BrainCircuit,
  FileText,
  Hand,
  Landmark,
  Mail,
  Orbit,
  Play,
  ShieldCheck,
} from "lucide-react";
import { AmlGraph } from "@/components/aml-graph";
import { BenchmarkChart, CausalMask, LatencyBars, ShiftChart } from "@/components/charts";
import { CopyEmail } from "@/components/copy-email";
import { DocLab } from "@/components/doc-lab";
import { GithubIcon, LineIcon, LinkedinIcon } from "@/components/icons";
import { Nav } from "@/components/nav";
import { PalmCheck } from "@/components/palm-check";
import { ProjectList } from "@/components/project-list";
import { Rosette } from "@/components/rosette";
import { SensorWatch } from "@/components/sensor-watch";
import { SkillSphere } from "@/components/skill-sphere";
import { SplitDeposits } from "@/components/split-deposits";
import {
  demo,
  docroiPaper,
  path,
  projects,
  recognition,
  repo,
  site,
  threats,
} from "@/content/site";

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: `${site.url}/`,
  email: `mailto:${site.email}`,
  jobTitle: "Research Consultant, AI/ML, Graph ML and Privacy-Preserving AI",
  description: site.description,
  worksFor: { "@type": "Organization", name: "National Payments Corporation of India (NPCI)" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "IIIT Hyderabad" },
  address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" },
  sameAs: [site.github, site.linkedin],
  knowsAbout: [
    "Machine learning",
    "Graph machine learning",
    "Anti-money laundering",
    "Document forensics",
    "Information security",
    "Federated learning",
    "Information retrieval",
  ],
};

const securityCount = projects.filter((p) => p.areas.includes("security")).length;

const jumps = [
  { href: "#npci", icon: Landmark, label: "NPCI research", note: "Money-laundering graphs and forged documents" },
  { href: "#ml", icon: BrainCircuit, label: "Machine learning", note: "Forged documents, search, translation, hospitals" },
  { href: "#security", icon: ShieldCheck, label: "Security", note: `${securityCount} projects, from private bank checks to attack detection` },
  { href: "#skills", icon: Orbit, label: "Skills in 360°", note: "Turn the sphere, see the proof" },
];

const microprint = "SHIVENDRA PRATAP SINGH · AI FOR FRAUD, DOCUMENTS AND SECURITY · HYDERABAD · ".repeat(14);

function CodeLink({ href }: { href: string }) {
  return (
    <a className="btn btn-small" href={href}>
      <GithubIcon width={15} height={15} />
      Code
    </a>
  );
}

function DemoLink({ href, note }: { href: string; note?: string }) {
  return (
    <a className="btn btn-small btn-solid" href={href}>
      <Play size={14} />
      Live demo
      {note && <span className="sr-only">, {note}</span>}
    </a>
  );
}

function Project({ title, children, links, visual }: { title: string; children: ReactNode; links: ReactNode; visual: ReactNode }) {
  return (
    <article className="project">
      <div className="project-copy">
        <h3>{title}</h3>
        {children}
        <div className="links">{links}</div>
      </div>
      {visual}
    </article>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <Nav />
      <main id="main">
        <section className="hero" id="top">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1>I build AI that catches fraud.</h1>
              <p className="lead">
                I’m Shivendra Pratap Singh, a research consultant at NPCI. I work on graph machine learning for anti-money
                laundering and on spotting forged merchant documents. M.Tech in Computer Science and Information Security,
                IIIT Hyderabad.
              </p>
              <div className="links">
                <a className="btn btn-solid" href="#projects">
                  See all {projects.length} projects
                  <ArrowDown size={16} />
                </a>
                <Link className="btn" href="/resume/">
                  <FileText size={16} />
                  Résumé
                </Link>
                <a className="btn" href={site.github}>
                  <GithubIcon width={16} height={16} />
                  GitHub
                </a>
              </div>
            </div>
            <Rosette />
          </div>
          <nav className="wrap jumps" aria-label="Jump to">
            {jumps.map(({ href, icon: Icon, label, note }) => (
              <a key={href} href={href}>
                <span className="line-icon" aria-hidden>
                  <Icon size={24} strokeWidth={1.5} />
                </span>
                <b>{label}</b>
                <span>{note}</span>
              </a>
            ))}
          </nav>
        </section>

        <p className="microprint" aria-hidden>{microprint}</p>

        <section className="band" id="npci">
          <div className="wrap">
            <div className="section-head">
              <h2>Fraud research at NPCI</h2>
              <p>
                The National Payments Corporation of India runs the country’s retail payment systems, including UPI. I joined
                in July 2026 as a research consultant in AI/ML, graph ML and privacy-preserving AI. My research follows two
                questions.
              </p>
            </div>

            <article className="case">
              <div className="case-head">
                <h3>Where is the money really going?</h3>
                <p>
                  I research graph machine learning for anti-money laundering: how accounts and transactions relate, which risk
                  signals the graph carries, how to spot anomalies, and how to keep the analytics scalable.
                </p>
              </div>
              <AmlGraph />
            </article>

            <article className="case">
              <div className="case-head">
                <h3>Is this document genuine?</h3>
                <p>
                  I contribute to the Governed Merchant Onboarding Document Verification and Forensics Framework, an
                  interoperable, privacy-preserving AI framework. It detects forgery, tampering and inconsistencies across KYC
                  and KYB documents, in four stages.
                </p>
              </div>
              <DocLab />
            </article>

            <div className="case-note">
              <p>
                <b>Underneath both:</b> I study scalable AI/ML architecture for large financial systems, covering distributed
                processing, model inference, feature pipelines and production-oriented design.
              </p>
              <p>Both demos are illustrations made for this page with invented data. Nothing here comes from NPCI systems.</p>
            </div>
          </div>
        </section>

        <section className="band band-tint" id="projects">
          <div className="wrap">
            <div className="section-head">
              <h2>All {projects.length} projects</h2>
              <p>{securityCount} are about security and privacy. Five have a live demo you can try now.</p>
            </div>
            <ProjectList />
          </div>
        </section>

        <section className="band" id="ml">
          <div className="wrap">
            <div className="section-head">
              <h2>Machine learning, measured honestly</h2>
              <p>Four of these projects in depth. Three have a live demo you can try now.</p>
            </div>

            <article className="project project-lead">
              <div className="project-copy">
                <h3>Finding the edited pixels in a document</h3>
                <p>
                  DocROI-Former-QDCT marks tampered text pixel by pixel. It reads the image together with its JPEG compression
                  traces, which shift when someone edits the text.
                </p>
                <p>
                  It reaches 77.3 mean F1 with 43.9M parameters, close to DTD (CVPR ’23) at two-thirds of the size. It is not
                  state of the art: FFDN leads with a model three times larger. I evaluated the final checkpoint once, on all
                  50,000 test images, and the repository documents its limits.
                </p>
                <div className="links">
                  <a className="btn btn-small btn-solid" href={docroiPaper}>
                    <FileText size={14} />
                    Paper
                  </a>
                  <CodeLink href={repo.docroi} />
                </div>
              </div>
              <BenchmarkChart />
            </article>

            <Project
              title="A search engine built from scratch"
              visual={<LatencyBars />}
              links={
                <>
                  <DemoLink href={demo.selfindex} note="first load can take a minute" />
                  <CodeLink href={repo.selfindex} />
                </>
              }
            >
              <p>
                SelfIndex is the retrieval half of a RAG system, written without a search library: positional inverted index,
                Boolean parser, TF-IDF ranking, and compression that can shrink the index by 74.8%.
              </p>
              <p>
                With a warm cache its fastest setup edges out Elasticsearch on the same documents. The demo sleeps on a free
                host, so the first load can take a minute.
              </p>
            </Project>

            <Project
              title="An English to German translator"
              visual={<CausalMask />}
              links={
                <>
                  <DemoLink href={demo.nmt} />
                  <CodeLink href={repo.nmt} />
                </>
              }
            >
              <p>
                A Transformer written from scratch in PyTorch, then exported to ONNX so it translates inside your browser. With
                only 1.8M parameters it scores 35.07 BLEU on the 1,000 captions of the Multi30k 2016 test set.
              </p>
              <p>On four CPU threads, 95% of sentences finish within 32.3 ms.</p>
            </Project>

            <Project
              title="Hospitals that learn together without sharing patients"
              visual={<ShiftChart />}
              links={
                <>
                  <DemoLink href={demo.federated} />
                  <CodeLink href={repo.federated} />
                </>
              }
            >
              <p>
                Two hospitals train different models on their own records and exchange only predicted probabilities. The data
                is 66,180 synthetic patients.
              </p>
              <p>
                The first version scored 79.6% accuracy while missing most patients in the two smaller classes. I rebuilt it
                and judged it on balance instead.
              </p>
            </Project>
          </div>
        </section>

        <section className="band band-ink" id="security">
          <div className="wrap">
            <div className="section-head">
              <h2>Security, from the attacker’s side</h2>
              <p>
                I studied information security at IIIT Hyderabad, was a teaching assistant for System and Network Security, and
                reached the final of the Cyber Arena CTF sponsored by Zscaler. I start by asking how a system gets broken.
              </p>
            </div>

            <article className="project project-lead">
              <div className="project-copy">
                <p className="new-tag">New, December 2026</p>
                <h3>Three banks check one customer without sharing data</h3>
                <p>
                  Someone can deposit just under the limit at three banks, and no single bank sees a problem. SealedCheck lets
                  the banks find out whether the total reaches the limit. They learn that one answer, not the total and not
                  each other’s amounts.
                </p>
                <p>
                  It runs real cryptography in your browser: multiparty computation, zero-knowledge proofs and the post-quantum
                  standards ML-KEM and ML-DSA. You can try to cheat it, too.
                </p>
                <div className="links">
                  <Link className="btn btn-small btn-solid" href="/sealed/">
                    <Play size={14} />
                    Try it live
                  </Link>
                  <CodeLink href={repo.sealed} />
                </div>
              </div>
              <SplitDeposits />
            </article>

            <article className="project project-lead" id="ics">
              <div className="project-copy">
                <p className="new-tag">In progress since December 2026</p>
                <h3>Spotting attacks on industrial sensors</h3>
                <p>
                  An attacker inside a plant can keep every reading in its normal range and still break how the readings fit
                  together. Can a detector that checks each sensor separately catch that?
                </p>
                <p>
                  I am testing it on the public HAI data, recorded on an industrial control testbed. Two kinds of GRU
                  autoencoder learn normal operation from 68 sensors: one sees each sensor alone, the other sees them all
                  together.
                </p>
                <dl className="facts">
                  <div>
                    <dt>Done so far</dt>
                    <dd>Data study, leak-free splits and training on about 900,000 seconds without attacks.</dd>
                  </div>
                  <div>
                    <dt>Still open</dt>
                    <dd>No detection score yet. I fixed the rules before the first run, and only the final models get scored on the attacks.</dd>
                  </div>
                </dl>
                <p>This is C-STAR work that I am redoing with a new pipeline. The code is private for now.</p>
              </div>
              <SensorWatch />
            </article>

            <article className="project project-lead">
              <div className="project-copy">
                <h3>Paying with your palm</h3>
                <p>
                  IndiPalm verifies a person from an ordinary phone or webcam photo of their hand, built towards UPI-style
                  payments. It uses pretrained vision models, so it needs no palm training data.
                </p>
                <dl className="facts">
                  <div>
                    <dt>Accuracy</dt>
                    <dd>0.05% equal error rate on 600 palms photographed about two months apart, from one enrolled photo.</dd>
                  </div>
                  <div>
                    <dt>If someone holds up a photo</dt>
                    <dd>Random finger-count prompts, checked on the server. A printed photo failed every simulated attempt.</dd>
                  </div>
                  <div>
                    <dt>If the database leaks</dt>
                    <dd>Search vectors can be reissued under a new key. Old and new match no better than chance.</dd>
                  </div>
                  <div>
                    <dt>Still open</dt>
                    <dd>Payments are simulated, and tests against real spoofing attempts are next.</dd>
                  </div>
                </dl>
                <div className="links">
                  <a className="btn btn-small btn-solid" href={repo.palm}>
                    <Hand size={15} />
                    Results and code
                  </a>
                </div>
              </div>
              <PalmCheck />
            </article>

            <h3 className="threat-title">More security projects</h3>
            <ul className="threats">
              {threats.map((t) => (
                <li key={t.project}>
                  <a href={t.href}>
                    <LineIcon name={t.icon} size={26} />
                    <div>
                      <b>{t.project}</b>
                      <span>{t.threat}</span>
                    </div>
                    <p>{t.answer}</p>
                    <em>
                      Code
                      <ArrowUpRight size={15} aria-hidden />
                    </em>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band" id="skills">
          <div className="wrap">
            <div className="section-head">
              <h2>Skills, all the way round</h2>
            </div>
            <SkillSphere />
          </div>
        </section>

        <section className="band band-tint" id="path">
          <div className="wrap path-grid">
            <div>
              <h2>Path</h2>
              <ol className="path">
                {path.map((p) => (
                  <li key={p.what}>
                    {p.when && <span>{p.when}</span>}
                    <b>{p.what}</b>
                    <p>{p.where}</p>
                    {p.topics && <p>{p.topics}</p>}
                    {p.project && (
                      <p>
                        Project: <a href="#ics">{p.project}</a>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2>Recognition</h2>
              <ul className="recognition">
                {recognition.map((r) => (
                  <li key={r.title}>
                    <LineIcon name={r.icon} size={24} />
                    <div>
                      <b>{r.title}</b>
                      <p>{r.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="wrap">
            <h2>Hiring for fraud, document AI or ML security?</h2>
            <p>I’m based in Hyderabad and open to remote and hybrid roles. Email is the fastest way to reach me.</p>
            <a className="contact-mail" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <div className="links">
              <a className="btn btn-solid" href={`mailto:${site.email}`}>
                <Mail size={16} />
                Write to me
              </a>
              <CopyEmail />
              <a className="btn" href={site.linkedin}>
                <LinkedinIcon width={16} height={16} />
                LinkedIn
              </a>
              <Link className="btn" href="/resume/">
                <FileText size={16} />
                Résumé
              </Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap">
          <p className="mrz" aria-hidden>
            <span>CV&lt;SINGH&lt;&lt;SHIVENDRA&lt;PRATAP&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</span>
            <span>63&lt;AI&lt;ML&lt;&lt;SECURITY&lt;&lt;HYDERABAD&lt;IND&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;2026</span>
          </p>
          <p>Designed after the engraving, microprint and UV marks on banknotes. Built with Next.js and Three.js.</p>
        </div>
      </footer>
    </>
  );
}
