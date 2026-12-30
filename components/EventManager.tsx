"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { CampusEvent } from "@/lib/model";
import { eventDate } from "@/lib/model";

async function request(path = "", method = "GET", body?: unknown) {
  const response = await fetch("/api/staff/events" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "The request failed.");
  return data;
}
function localTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export function EventManager() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [editing, setEditing] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(""),
    [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  async function load() {
    setLoading(true);
    setError("");
    try {
      setEvents((await request()).data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load events.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      eventName: String(form.get("eventName")).trim(),
      description: String(form.get("description")).trim(),
      venue: String(form.get("venue")).trim(),
      startsAt: new Date(String(form.get("startsAt"))).toISOString(),
      totalSeats: Number(form.get("totalSeats")),
    };
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const saved: CampusEvent = await request(
        editing ? "/" + editing._id : "",
        editing ? "PUT" : "POST",
        body,
      );
      setEvents((old) =>
        [...old.filter((item) => item._id !== saved._id), saved].sort((a, b) =>
          a.startsAt.localeCompare(b.startsAt),
        ),
      );
      setNotice(editing ? "Event updated." : "Event published.");
      setEditing(null);
      setRevision((r) => r + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save event.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(event: CampusEvent) {
    if (!window.confirm("Delete " + event.eventName + " from the programme?"))
      return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await request("/" + event._id, "DELETE");
      setEvents((old) => old.filter((e) => e._id !== event._id));
      if (editing?._id === event._id) setEditing(null);
      setNotice("Event deleted.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete event.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <div className="bookinggrid">
        <div>
          <div className="sectionhead">
            <h2>Programme events</h2>
            <button
              className="outline"
              disabled={loading || busy}
              onClick={load}
            >
              Refresh
            </button>
          </div>
          {loading && <p>Loading events…</p>}
          {!loading && !events.length && !error && (
            <p>No events published yet.</p>
          )}
          <ul className="reservations">
            {events.map((event) => (
              <li key={event._id}>
                <small>
                  {eventDate(event.startsAt)} · {event.venue}
                </small>
                <h3>
                  <Link href={"/resources/" + event._id}>
                    {event.eventName}
                  </Link>
                </h3>
                <p>
                  {event.availableSeats} of {event.totalSeats} seats available
                </p>
                <div className="controls">
                  <button
                    className="outline"
                    disabled={busy}
                    onClick={() => {
                      setEditing(event);
                      setError("");
                      setNotice("");
                      document
                        .getElementById("event-editor")
                        ?.scrollIntoView({ block: "center" });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="outline"
                    disabled={busy}
                    onClick={() => remove(event)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <form
          key={(editing?._id || "new") + revision}
          className="box stack"
          id="event-editor"
          onSubmit={save}
        >
          <h2>{editing ? "Edit event" : "Publish an event"}</h2>
          <label>
            Event name
            <input
              name="eventName"
              required
              defaultValue={editing?.eventName}
            />
          </label>
          <label>
            Venue
            <input name="venue" required defaultValue={editing?.venue} />
          </label>
          <label>
            Starts at (your local time)
            <input
              type="datetime-local"
              name="startsAt"
              required
              defaultValue={editing ? localTime(editing.startsAt) : ""}
            />
          </label>
          <label>
            Total seats
            <input
              type="number"
              name="totalSeats"
              min="1"
              step="1"
              required
              defaultValue={editing?.totalSeats ?? 30}
            />
          </label>
          <label>
            Description
            <input name="description" defaultValue={editing?.description} />
          </label>
          <button disabled={busy || loading}>
            {editing ? "Save changes" : "Publish event"}
          </button>
          {editing && (
            <button
              type="button"
              className="outline"
              disabled={busy}
              onClick={() => setEditing(null)}
            >
              Cancel edit
            </button>
          )}
        </form>
      </div>
    </>
  );
}
