import Link from "next/link";
import { Art } from "@/components/Art";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <p className="kicker">COMSATS UNIVERSITY ISLAMABAD</p>
          <h1>
            Campus
            <br />
            <em>Programme.</em>
          </h1>
          <p className="intro">
            Workshops, gatherings and open studios at CUI. Explore the programme
            and save yourself a seat.
          </p>
          <Link className="button" href="/resources">
            Explore events <span>↗</span>
          </Link>
        </div>
        <div className="ticket">
          <div className="ticketTop">
            <b>CUI</b>
            <span>CAMPUS ADMISSION</span>
          </div>
          <div className="rosette" aria-hidden="true">
            ✳
          </div>
          <div className="stub">
            <strong>Campus pass</strong>
            <span className="barcode" aria-hidden="true" />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="sectionhead">
          <h2>Programme highlights</h2>
          <Link href="/resources">All events ↗</Link>
        </div>
        <div className="highlights">
          {[
            ["welcome-to-cui", "Welcome to CUI", "Main Auditorium"],
            [
              "web-technologies-workshop",
              "Web Technologies Workshop",
              "Computer Lab 2",
            ],
          ].map(([id, name, venue]) => (
            <Link className="highlight" href={"/resources/" + id} key={id}>
              <Art id={id} />
              <div>
                <small>{venue}</small>
                <h3>{name} ↗</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
