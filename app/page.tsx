import Link from "next/link";
import { ArrowRight, Ticket, CalendarSearch, Sparkles } from "lucide-react";
import { ProgrammePreview } from "@/components/ProgrammePreview";
export default function Home() {
  return (
    <>
      <section className="lux-hero">
        <div className="lux-hero-copy">
          <p className="kicker">
            <Sparkles size={15} /> COMSATS UNIVERSITY ISLAMABAD
          </p>
          <h1>
            Campus <em>Programme.</em>
          </h1>
          <p>
            Discover the workshops, creative studios and campus gatherings that
            bring our community together.
          </p>
          <Link className="button" href="/resources">
            Explore events <ArrowRight size={18} />
          </Link>
        </div>
        <ProgrammePreview />
      </section>
      <section className="section">
        <p className="kicker">YOUR CAMPUS SPACE</p>
        <div className="quicklinks">
          <Link className="quicklink" href="/resources">
            <CalendarSearch />
            <div>
              <h2>Event catalogue</h2>
              <p>Find your next campus experience.</p>
            </div>
            <ArrowRight />
          </Link>
          <Link className="quicklink" href="/dashboard">
            <Ticket />
            <div>
              <h2>My pass</h2>
              <p>Keep your reservations in one place.</p>
            </div>
            <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="campus-feature">
        <img
          src="/programme/courtyard.webp"
          alt="Students gathered beneath a tree lit with warm lights in a university courtyard"
        />
        <div>
          <p className="kicker">CAMPUS COMMUNITY</p>
          <h2>Space to come together.</h2>
          <p>Explore creative sessions and gatherings across the programme.</p>
          <Link href="/resources">Browse the catalogue →</Link>
          <small>
            Illustrative courtyard photo ·{" "}
            <a href="https://commons.wikimedia.org/wiki/File:University_of_Hyderabad_Courtyard.jpg">
              Wikimedia Commons, CC0
            </a>
          </small>
        </div>
      </section>
    </>
  );
}
