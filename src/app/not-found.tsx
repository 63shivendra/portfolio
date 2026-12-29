import Link from "next/link";

export default function NotFound() {
  return (
    <main className="contact" id="main">
      <div className="wrap">
        <h1>This page does not exist.</h1>
        <p>The link may be old. Everything now lives on the portfolio’s front page.</p>
        <Link className="btn btn-solid" href="/">
          Go to the portfolio
        </Link>
      </div>
    </main>
  );
}
