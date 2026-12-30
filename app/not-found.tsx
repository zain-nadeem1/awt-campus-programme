import Link from "next/link";
export default function Missing() {
  return (
    <section className="section">
      <p className="kicker">404 / CAMPUS PROGRAMME</p>
      <h1>Off the programme.</h1>
      <p className="intro">This page or event could not be found.</p>
      <Link className="button" href="/resources">
        Browse events ↗
      </Link>
    </section>
  );
}
