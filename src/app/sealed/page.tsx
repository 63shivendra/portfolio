import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { LampToggle } from "@/components/lamp-toggle";
import { SealedCheck } from "@/components/sealed-check";
import { repo, sealedLimits, sealedParts, site } from "@/content/site";

const description =
  "Three banks find out whether one customer’s deposits cross a limit together, without showing each other any amounts. Live demo with secret sharing, zero-knowledge proofs and post-quantum encryption.";

export const metadata: Metadata = {
  title: "SealedCheck",
  description,
  alternates: { canonical: `${site.url}/sealed/` },
};

export default function SealedPage() {
  return (
    <main className="sealed-page wrap" id="main">
      <div className="sealed-bar">
        <Link className="btn btn-small" href="/">
          <ArrowLeft size={15} />
          Portfolio
        </Link>
        <LampToggle />
        <a className="btn btn-small" href={repo.sealed}>
          <GithubIcon width={15} height={15} />
          Code
        </a>
      </div>

      <header>
        <h1>Three banks, one question, no shared data.</h1>
        <p className="lead">
          A customer splits a large cash deposit across three banks to stay under the limit at each. No bank sees a problem on
          its own, and none of them may show the others its records. SealedCheck lets them ask one question together: has the
          total reached the limit?
        </p>
      </header>

      <SealedCheck />

      <section className="sealed-parts">
        <h2>What makes it work</h2>
        <dl>
          {sealedParts.map((p) => (
            <div key={p.name}>
              <dt>{p.name}</dt>
              <dd>
                {p.why}
                <span>{p.with}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="sealed-parts">
        <h2>Where it stops</h2>
        <ul>
          {sealedLimits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <p className="sealed-foot">
        A personal project by {site.name}. All amounts are invented, the ₹10 lakh limit is an example, and nothing here comes
        from NPCI systems.
      </p>
    </main>
  );
}
