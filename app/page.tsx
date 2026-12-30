import Link from "next/link";
import { ArrowRight, Ticket, CalendarSearch } from "lucide-react";
import { ProgrammePreview } from "@/components/ProgrammePreview";
export default function Home() {
  return (
    <>
      <section className="hero feature-hero">
        <div>
          <p className="kicker">COMSATS UNIVERSITY ISLAMABAD</p>
          <h1>
            Campus
            <br />
            <em>Programme.</em>
          </h1>
          <p className="intro">
            Workshops, gatherings and open studios at CUI. Find your next event
            and reserve a seat.
          </p>
          <Link className="button" href="/resources">
            Explore events <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <ProgrammePreview />
      </section>
      <section className="section quicklinks">
        <Link className="quicklink" href="/resources">
          <CalendarSearch aria-hidden />
          <div>
            <h2>Event catalogue</h2>
            <p>Browse the programme by event or venue.</p>
          </div>
          <ArrowRight aria-hidden />
        </Link>
        <Link className="quicklink" href="/dashboard">
          <Ticket aria-hidden />
          <div>
            <h2>My pass</h2>
            <p>View your reservations and their status.</p>
          </div>
          <ArrowRight aria-hidden />
        </Link>
      </section>
    </>
  );
}
