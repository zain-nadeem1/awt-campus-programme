import Link from "next/link";
import { catalogue } from "@/lib/api";
import { EventCard } from "@/components/EventCard";
export const dynamic = "force-dynamic";
export default async function Resources({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const q = String(params.q || "").trim(),
    page = Math.max(1, parseInt(params.page || "1") || 1);
  const sort = ["availability", "name"].includes(params.sort || "")
    ? params.sort!
    : "upcoming";
  const list = await catalogue(
    new URLSearchParams({ q, sort, page: String(page), limit: "3" }).toString(),
  );
  const url = (p: number) =>
    "/resources?" + new URLSearchParams({ q, sort, page: String(p) });
  return (
    <section className="section">
      <p className="kicker">CAMPUS PROGRAMME</p>
      <h1>Event catalogue</h1>
      <form className="search">
        <label htmlFor="q">Search events</label>
        <div>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Event, venue or keyword"
          />
          <button>Search ↗</button>
        </div>
        <label className="sort-label">
          Sort events
          <select name="sort" defaultValue={sort}>
            <option value="upcoming">Upcoming first</option>
            <option value="availability">Most seats available</option>
            <option value="name">Event name A–Z</option>
          </select>
        </label>
      </form>
      <nav className="search-chips" aria-label="Quick event searches">
        {["All events", "Workshop", "Studio", "Listening", "Orientation"].map(
          (label) => {
            const term = label === "All events" ? "" : label.toLowerCase();
            return (
              <Link
                key={label}
                aria-current={q.toLowerCase() === term ? "page" : undefined}
                href={"/resources?" + new URLSearchParams({ q: term, sort })}
              >
                {label}
              </Link>
            );
          },
        )}
      </nav>
      <div className="sectionhead">
        <p>{list.meta.total} matching events</p>
        {q && <Link href="/resources">Clear search ×</Link>}
      </div>
      <div className="cards">
        {list.data.map((e) => (
          <EventCard key={e._id} event={e} />
        ))}
      </div>
      {!list.data.length && (
        <p className="box">
          No events on this page.{" "}
          <Link href="/resources">Browse all events ↗</Link>
        </p>
      )}
      <nav className="pager" aria-label="Catalogue pages">
        {page > 1 && <Link href={url(page - 1)}>← Previous</Link>}
        <span>
          Page {page} of {Math.max(page, list.meta.totalPages)}
        </span>
        {page < list.meta.totalPages && (
          <Link href={url(page + 1)}>Next →</Link>
        )}
      </nav>
    </section>
  );
}
