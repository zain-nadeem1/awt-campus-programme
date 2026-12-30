"use client";
import { useState, FormEvent } from "react";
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
  function submit(e: FormEvent) {
    e.preventDefault();
    const event = events.find((item) => item._id === selected);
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
    <form className="box stack" onSubmit={submit} noValidate>
      <h2>Reserve seats</h2>
      <label>
        Event
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option value="">Choose an event</option>
          {events.map((e) => (
            <option key={e._id} value={e._id}>
              {e.eventName}
            </option>
          ))}
        </select>
      </label>
      <label>
        Number of seats
        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>
      {(validation || error) && <p role="alert">{validation || error}</p>}
      <button disabled={busy}>
        {busy ? "Reserving…" : "Reserve seats ↗"}
      </button>
    </form>
  );
}
