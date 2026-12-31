import Link from "next/link";
import { notFound } from "next/navigation";
import { apiUrl, backendFetch } from "@/lib/api";
import { CampusEvent, eventDate } from "@/lib/model";
import { Art } from "@/components/Art";
export const revalidate = 60;
export function generateStaticParams() {
  return [];
}
export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await backendFetch(
    apiUrl("/api/v1/resources/" + encodeURIComponent(id)),
    { next: { revalidate: 60 } },
  );
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Could not load event");
  const e: CampusEvent = await res.json();
  return (
    <section className="section">
      <Link href="/resources">← All events</Link>
      <div className="detail">
        <Art id={id} name={e.eventName} imageKey={e.imageKey} />
        <div>
          <p className="kicker">EVENT ADMISSION</p>
          <h1>{e.eventName}</h1>
          <p className="intro">{e.description}</p>
          <dl>
            {[
              ["Venue", e.venue],
              [
                "Starts",
                eventDate(e.startsAt) +
                  " · " +
                  new Date(e.startsAt).toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "Asia/Karachi",
                  }) +
                  " PKT",
              ],
              [
                "Availability",
                e.availableSeats + " / " + e.totalSeats + " seats",
              ],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <Link
            className="button"
            href={"/dashboard?event=" + encodeURIComponent(id)}
          >
            Reserve seats ↗
          </Link>
        </div>
      </div>
    </section>
  );
}
