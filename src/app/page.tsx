import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, BrainCircuit, FileText, Flag, GraduationCap, Landmark, Mail, Play, ShieldCheck, Wrench } from "lucide-react";
import { AmlGraph } from "@/components/aml-graph";
import { BenchmarkChart, CausalMask, LatencyBars, ShiftChart } from "@/components/charts";
import { CopyEmail } from "@/components/copy-email";
import { DocLab } from "@/components/doc-lab";
import { GithubIcon, LineIcon, LinkedinIcon } from "@/components/icons";
import { Nav } from "@/components/nav";
import { PalmCheck } from "@/components/palm-check";
import { ProjectCells } from "@/components/project-cells";
import { SensorWatch } from "@/components/sensor-watch";
import { SkillSphere } from "@/components/skill-sphere";
import { SplitDeposits } from "@/components/split-deposits";
import { SpotTheFake } from "@/components/spot-the-fake";
import { demo, docroiPaper, path, projects, recognition, repo, site, type Group } from "@/content/site";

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

const facts = [
  { icon: Landmark, label: "Now", what: "Research Consultant, AI/ML", where: "NPCI, since July 2026" },
  { icon: ShieldCheck, label: "Before", what: "Cybersecurity Researcher", where: "C-STAR lab, IIIT Hyderabad" },
  { icon: GraduationCap, label: "Degree", what: "M.Tech, CS and Information Security", where: "IIIT Hyderabad, 2026" },
  { icon: Flag, label: "Recognition", what: "Finalist, Cyber Arena CTF", where: "Teaching assistant in security and ML" },
];

const count = (group: Group) => projects.filter((p) => p.group === group).length;

const groups = [
  { href: "#security", icon: ShieldCheck, n: count("security"), label: "Security", note: "Private bank checks, palm payments, attack detection, encrypted messaging" },
  { href: "#ml", icon: BrainCircuit, n: count("ml"), label: "Machine learning", note: "Document forgery, search, translation, hospitals that learn together" },
  { href: "#tools", icon: Wrench, n: count("tools"), label: "Tools and systems", note: "An ad studio, customer timelines, a shell and version control in C++" },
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

/** The number a project is judged by, said before anything else about it. */
function Result({ value, children }: { value: string; children: ReactNode }) {
  return (
    <p className="result">
      <b>{value}</b>
      <span>{children}</span>
    </p>
  );
}

function Card({ id, title, visual, links, children }: { id?: string; title: string; visual: ReactNode; links?: ReactNode; children: ReactNode }) {
  return (
    <article className="card" id={id}>
      <div className="card-visual">{visual}</div>
      <div className="card-copy">
        <h3>{title}</h3>
        {children}
        {links && <div className="links">{links}</div>}
      </div>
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
          <div className="hero-copy">
            <h1>I build AI that catches fraud.</h1>
            <p className="lead">
              I’m <b>Shivendra Pratap Singh</b>, a research consultant at NPCI, the organisation that runs UPI. I look for
              laundered money in payment networks and for forged business documents.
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
              <a className="btn btn-icon" href={site.github} aria-label="GitHub">
                <GithubIcon width={18} height={18} />
              </a>
              <a className="btn btn-icon" href={site.linkedin} aria-label="LinkedIn">
                <LinkedinIcon width={18} height={18} />
              </a>
            </div>
          </div>
          <SpotTheFake />
        </section>

        <dl className="wrap facts-row">
          {facts.map(({ icon: Icon, label, what, where }) => (
            <div key={label}>
              <dt>
                <Icon size={20} strokeWidth={1.6} aria-hidden />
                {label}
              </dt>
              <dd>
                <b>{what}</b>
                {where}
              </dd>
            </div>
          ))}
        </dl>

        <p className="microprint" aria-hidden>{microprint}</p>

        <section className="band" id="npci">
          <div className="wrap">
            <div className="section-head">
              <h2>Fraud research at NPCI</h2>
              <p>NPCI runs India’s retail payment systems, including UPI. My research there follows two questions.</p>
            </div>

            <article className="case">
              <div className="case-head">
                <h3>Where is the money really going?</h3>
                <p>
                  One transfer can look normal while the network around it does not. I research graph machine learning for
                  anti-money laundering: risk signals, anomalies, and analytics that scale.
                </p>
              </div>
              <AmlGraph />
            </article>

            <article className="case">
              <div className="case-head">
                <h3>Is this document genuine?</h3>
                <p>
                  I contribute to the Governed Merchant Onboarding Document Verification and Forensics Framework. It checks KYC
                  and KYB documents for forgery, tampering and inconsistencies, in four stages.
                </p>
              </div>
              <DocLab />
            </article>

            <div className="case-note">
              <p>
                <b>Underneath both:</b> I study AI architecture for large financial systems, covering distributed processing,
                model inference and feature pipelines.
              </p>
              <p>Both demos are illustrations with invented data. Nothing here comes from NPCI systems.</p>
            </div>
          </div>
        </section>

        <section className="band band-tint band-index" id="projects">
          <div className="wrap">
            <h2>{projects.length} projects</h2>
            <ul className="groups">
              {groups.map(({ href, icon: Icon, n, label, note }) => (
                <li key={href}>
                  <a href={href}>
                    <Icon size={28} strokeWidth={1.5} aria-hidden />
                    <b>{n}</b>
                    <span>{label}</span>
                    <p>{note}</p>
                    <ArrowRight size={20} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band band-ink" id="security">
          <div className="wrap">
            <div className="section-head">
              <h2>Security, from the attacker’s side</h2>
              <p>
                I trained in information security, taught System and Network Security as a teaching assistant, and start every
                project by asking how it gets broken.
              </p>
            </div>

            <article className="project project-lead">
              <div className="project-copy">
                <p className="new-tag">New, December 2026</p>
                <h3>Three banks check one customer without sharing data</h3>
                <p>
                  Deposit just under the limit at three banks, and no single bank sees a problem. SealedCheck tells the banks
                  whether the total reaches the limit, and nothing else.
                </p>
                <p>
                  It runs real cryptography in your browser: multiparty computation, zero-knowledge proofs and post-quantum
                  encryption. You can try to cheat it.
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

            <div className="cards cards-two">
              <Card title="Paying with your palm" visual={<PalmCheck />} links={<CodeLink href={repo.palm} />}>
                <Result value="0.05%">equal error rate on 600 palms, photographed about two months apart</Result>
                <p>
                  IndiPalm verifies a person from an ordinary phone or webcam photo. Random finger prompts stop a printed photo,
                  and leaked search vectors can be reissued.
                </p>
                <p className="caveat">Payments are simulated. Tests against real spoofing attempts are next.</p>
              </Card>
              <Card id="ics" title="Spotting attacks on industrial sensors" visual={<SensorWatch />}>
                <Result value="68 sensors">and one question: does checking each one separately miss a careful attacker?</Result>
                <p>
                  I train two kinds of GRU autoencoder on the public HAI testbed data. One sees each sensor alone, the other sees
                  them all together.
                </p>
                <p className="caveat">C-STAR work in progress since December 2026. No detection score yet, and the code is private for now.</p>
              </Card>
            </div>

            <ProjectCells group="security" title="More security projects" />
          </div>
        </section>

        <section className="band" id="ml">
          <div className="wrap">
            <div className="section-head">
              <h2>Machine learning, measured honestly</h2>
              <p>Each number comes from the project’s own test report, including the weak ones.</p>
            </div>

            <article className="project project-lead">
              <div className="project-copy">
                <h3>Finding the edited pixels in a document</h3>
                <Result value="77.3">mean F1 on 50,000 test images, close to DTD (CVPR ’23) at two-thirds of its size</Result>
                <p>
                  DocROI-Former-QDCT marks tampered text pixel by pixel. It reads the image together with its JPEG compression
                  traces, which shift when someone edits the text.
                </p>
                <p className="caveat">Not state of the art: FFDN leads with a model three times larger.</p>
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

            <div className="cards">
              <Card
                title="A search engine built from scratch"
                visual={<LatencyBars />}
                links={
                  <>
                    <DemoLink href={demo.selfindex} note="first load can take a minute" />
                    <CodeLink href={repo.selfindex} />
                  </>
                }
              >
                <Result value="9.47 ms">for 95% of queries on 100,000 documents</Result>
                <p>SelfIndex is the retrieval half of a RAG system, written without a search library.</p>
                <p className="caveat">The demo sleeps on a free host. Its first load can take a minute.</p>
              </Card>
              <Card
                title="A translator in your browser"
                visual={<CausalMask />}
                links={
                  <>
                    <DemoLink href={demo.nmt} />
                    <CodeLink href={repo.nmt} />
                  </>
                }
              >
                <Result value="35.07 BLEU">on 1,000 Multi30k captions, with only 1.8M parameters</Result>
                <p>English to German, with a Transformer written from scratch in PyTorch and exported to ONNX.</p>
              </Card>
              <Card
                title="Hospitals that learn together"
                visual={<ShiftChart />}
                links={
                  <>
                    <DemoLink href={demo.federated} />
                    <CodeLink href={repo.federated} />
                  </>
                }
              >
                <Result value="0.37 to 0.61">macro-F1, after I rebuilt a model that looked 79.6% accurate but missed most rarer cases</Result>
                <p>Two hospitals share only predicted probabilities, never records. The 66,180 patients are synthetic.</p>
              </Card>
            </div>

            <ProjectCells group="ml" title="More machine learning projects" />
          </div>
        </section>

        <section className="band band-tint" id="tools">
          <div className="wrap">
            <h2>Tools and systems</h2>
            <ProjectCells group="tools" />
          </div>
        </section>

        <section className="band" id="skills">
          <div className="wrap">
            <div className="section-head">
              <h2>Skills, all the way round</h2>
              <p>Pick a skill to see the project that proves it.</p>
            </div>
            <SkillSphere />
          </div>
        </section>

        <section className="band band-tint" id="experience">
          <div className="wrap path-grid">
            <div>
              <h2>Experience</h2>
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

        <section className="contact band-ink" id="contact">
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
              <a className="btn" href={site.github}>
                <GithubIcon width={16} height={16} />
                GitHub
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
