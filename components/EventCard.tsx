import Link from "next/link";
import { CalendarDays, MapPin, ArrowUpRight } from "lucide-react";
import { Art } from "./Art";
import { CampusEvent, eventDate } from "@/lib/model";
export function EventCard({ event: e }: { event: CampusEvent }) {
  return (
    <Link className="card" href={"/resources/" + e._id}>
      <Art id={e._id} name={e.eventName} />
      <div className="cardbody">
        <small className="iconline">
          <CalendarDays size={14} aria-hidden />
          {eventDate(e.startsAt)}
        </small>
        <h2>{e.eventName}</h2>
        <div className="iconline venue">
          <MapPin size={15} aria-hidden />
          {e.venue}
        </div>
        <p>{e.description}</p>
        <div className="cardfoot">
          <span className="availability">
            {e.availableSeats} seats available
          </span>
          <ArrowUpRight size={20} aria-hidden />
        </div>
      </div>
    </Link>
  );
}
