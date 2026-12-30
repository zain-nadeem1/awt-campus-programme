import Link from "next/link";
import { Art } from "./Art";
import { CampusEvent, eventDate } from "@/lib/model";
export function EventCard({ event: e }: { event: CampusEvent }) {
  return (
    <Link className="card" href={"/resources/" + e._id}>
      <Art id={e._id} />
      <div className="cardbody">
        <small>
          {eventDate(e.startsAt)} · {e.venue}
        </small>
        <h2>{e.eventName}</h2>
        <p>{e.description}</p>
        <div className="cardfoot">
          <span className="availability">
            {e.availableSeats} seats available
          </span>
          <span aria-hidden="true">↗</span>
        </div>
      </div>
    </Link>
  );
}
