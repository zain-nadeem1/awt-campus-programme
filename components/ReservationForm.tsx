"use client";
import { useState, FormEvent } from "react";
import { Minus, Plus, Ticket, Check } from "lucide-react";
import type { CampusEvent } from "@/lib/model";
export function ReservationForm({
  events,
  initial = "",
  busy,
  error,
  onBook,
}: {
  events: CampusEvent[];
  initial?: string;
  busy: boolean;
  error: string;
  onBook: (event: CampusEvent, quantity: number) => void;
}) {
  const [selected, setSelected] = useState(initial),
    [amount, setAmount] = useState("1"),
    [validation, setValidation] = useState("");
  const event = events.find((e) => e._id === selected);
  function submit(e: FormEvent) {
    e.preventDefault();
    const n = Number(amount);
    if (!event || !Number.isSafeInteger(n) || n < 1) {
      setValidation(
        "Choose an event and enter a positive whole number of seats.",
      );
      return;
    }
    setValidation("");
    onBook(event, n);
  }
  return (
    <form className="box stack reserve-panel" onSubmit={submit} noValidate>
      <div className="reserve-heading">
        <span className="icon-tile">
          <Ticket size={20} />
        </span>
        <h2>Reserve seats</h2>
      </div>
      <label>
        Event
        <select
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value);
            setValidation("");
          }}
        >
          <option value="">Choose an event</option>
          {events.map((e) => (
            <option key={e._id} value={e._id}>
              {e.eventName}
            </option>
          ))}
        </select>
      </label>
      {event && (
        <p className="seat-info">
          <Check size={16} />
          {event.availableSeats} seats available at last refresh
        </p>
      )}
      <label htmlFor="seat-count">Number of seats</label>
      <div className="seat-stepper">
        <button
          type="button"
          className="outline"
          aria-label="Decrease seats"
          disabled={Number(amount) <= 1 || busy}
          onClick={() => setAmount(String(Math.max(1, Number(amount) - 1)))}
        >
          <Minus size={17} />
        </button>
        <input
          id="seat-count"
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <button
          type="button"
          className="outline"
          aria-label="Increase seats"
          disabled={busy}
          onClick={() => setAmount(String((Number(amount) || 0) + 1))}
        >
          <Plus size={17} />
        </button>
      </div>
      {(validation || error) && <p role="alert">{validation || error}</p>}
      <button disabled={busy}>
        {busy ? "Reserving…" : "Reserve seats ↗"}
      </button>
    </form>
  );
}
