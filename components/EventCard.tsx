import Link from "next/link";
import { CalendarDays, MapPin, ArrowUpRight } from "lucide-react";
import { Art } from "./Art";
import { CampusEvent, eventDate } from "@/lib/model";
export function EventCard({ event: e }: { event: CampusEvent }) {
  return (
    <Link className="card" href={"/resources/" + e._id}>
      <Art id={e._id} name={e.eventName} imageKey={e.imageKey} />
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
          <span
            className="availability"
            data-level={
              e.availableSeats === 0
                ? "sold"
                : e.availableSeats <= 5
                  ? "low"
                  : "available"
            }
          >
            {e.availableSeats === 0
              ? "Sold out"
              : e.availableSeats <= 5
                ? "Few seats left"
                : "Available"}
            <br />
            <span>{e.availableSeats} seats available</span>
          </span>
          <ArrowUpRight size={20} aria-hidden />
        </div>
      </div>
    </Link>
  );
}
