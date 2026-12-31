"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  Search,
  ImageIcon,
} from "lucide-react";
import { CampusEvent, eventDate } from "@/lib/model";
import { Art, series } from "./Art";
import { Modal } from "./Modal";
import { LoadingCards } from "./LoadingCards";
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
  const [events, setEvents] = useState<CampusEvent[]>([]),
    [editing, setEditing] = useState<CampusEvent | null>(null),
    [open, setOpen] = useState(false),
    [deleting, setDeleting] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [formError, setFormError] = useState(""),
    [fields, setFields] = useState<Record<string, string>>({}),
    [imageKey, setImageKey] = useState("auto"),
    [search, setSearch] = useState("");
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
  function edit(event: CampusEvent | null) {
    setEditing(event);
    setImageKey(event?.imageKey || "auto");
    setFields({});
    setFormError("");
    setOpen(true);
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget),
      eventName = String(form.get("eventName") || "").trim(),
      venue = String(form.get("venue") || "").trim(),
      date = String(form.get("startsAt") || ""),
      totalSeats = Number(form.get("totalSeats"));
    const invalid: Record<string, string> = {};
    if (!eventName) invalid.eventName = "Enter an event name.";
    if (!venue) invalid.venue = "Enter a venue.";
    if (!Number.isFinite(Date.parse(date)))
      invalid.startsAt = "Choose a valid date and time.";
    if (
      !Number.isSafeInteger(totalSeats) ||
      totalSeats < 1 ||
      totalSeats > 2147483647
    )
      invalid.totalSeats = "Enter a positive whole number of seats.";
    setFields(invalid);
    if (Object.keys(invalid).length) {
      e.currentTarget
        .querySelector<HTMLInputElement>(
          '[name="' + Object.keys(invalid)[0] + '"]',
        )
        ?.focus();
      return;
    }
    setBusy(true);
    setFormError("");
    setNotice("");
    try {
      const saved: CampusEvent = await request(
        editing ? "/" + editing._id : "",
        editing ? "PUT" : "POST",
        {
          eventName,
          venue,
          description: String(form.get("description") || "").trim(),
          startsAt: new Date(date).toISOString(),
          totalSeats,
          imageKey,
        },
      );
      setEvents((old) =>
        [...old.filter((item) => item._id !== saved._id), saved].sort((a, b) =>
          a.startsAt.localeCompare(b.startsAt),
        ),
      );
      setNotice(editing ? "Event updated." : "Event published.");
      setOpen(false);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Could not save event.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    setFormError("");
    setNotice("");
    try {
      await request("/" + deleting._id, "DELETE");
      setEvents((old) => old.filter((e) => e._id !== deleting._id));
      setDeleting(null);
      setNotice("Event deleted.");
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Could not delete event.");
    } finally {
      setBusy(false);
    }
  }
  const visible = events.filter((e) =>
    (e.eventName + " " + e.venue).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="workspace">
      <p className="workspace-intro">
        Shape what happens on campus. Publish an experience, choose its cover,
        and keep every detail up to date.
      </p>
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} aria-hidden />
          <span className="sr-only">Find a managed event</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find an event or venue"
          />
        </label>
        <div className="controls">
          <button className="outline" disabled={loading || busy} onClick={load}>
            <RefreshCw size={16} aria-hidden />
            Refresh
          </button>
          <button onClick={() => edit(null)}>
            <Plus size={17} aria-hidden />
            Create event
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {loading ? (
        <LoadingCards label="Loading events…" />
      ) : (
        <>
          <p className="muted count">{visible.length} programme events</p>
          <ul className="managed-events">
            {visible.map((event) => (
              <li key={event._id}>
                <Art
                  id={event._id}
                  name={event.eventName}
                  imageKey={event.imageKey}
                />
                <div className="managed-content">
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
                  <meter
                    min={0}
                    max={event.totalSeats}
                    value={event.totalSeats - event.availableSeats}
                    aria-label="Reserved seats"
                  />
                  <div className="controls">
                    <button
                      className="outline"
                      disabled={busy}
                      onClick={() => edit(event)}
                    >
                      <Pencil size={15} aria-hidden />
                      Edit
                    </button>
                    <button
                      className="outline danger-text"
                      disabled={busy}
                      onClick={() => {
                        setDeleting(event);
                        setFormError("");
                      }}
                    >
                      <Trash2 size={15} aria-hidden />
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {!visible.length && (
            <div className="empty">
              <ImageIcon size={30} />
              <h3>
                {search ? "No matching events" : "Your programme starts here"}
              </h3>
              <p>
                {search
                  ? "Try a different event name or venue."
                  : "Create your first event and invite students to take part."}
              </p>
            </div>
          )}
        </>
      )}
      {open && (
        <Modal
          title={editing ? "Edit event" : "Create an event"}
          busy={busy}
          onClose={() => setOpen(false)}
        >
          <form className="stack" id="event-editor" onSubmit={save} noValidate>
            <p className="muted">
              The cover and details appear in the catalogue and on student
              passes.
            </p>
            {(["eventName", "venue", "startsAt", "totalSeats"] as const).map(
              (name, i) => (
                <label key={name}>
                  {
                    [
                      "Event name",
                      "Venue",
                      "Starts at (your local time)",
                      "Total seats",
                    ][i]
                  }
                  <input
                    name={name}
                    type={
                      i === 2 ? "datetime-local" : i === 3 ? "number" : "text"
                    }
                    min={i === 3 ? 1 : undefined}
                    step={i === 3 ? 1 : undefined}
                    defaultValue={
                      name === "startsAt"
                        ? editing
                          ? localTime(editing.startsAt)
                          : ""
                        : name === "totalSeats"
                          ? (editing?.totalSeats ?? 30)
                          : editing?.[name]
                    }
                    aria-invalid={!!fields[name]}
                    aria-describedby={
                      fields[name] ? name + "-error" : undefined
                    }
                  />
                  {fields[name] && (
                    <span className="field-error" id={name + "-error"}>
                      {fields[name]}
                    </span>
                  )}
                </label>
              ),
            )}
            <label>
              Description
              <textarea
                name="description"
                rows={3}
                defaultValue={editing?.description}
              />
            </label>
            <fieldset className="image-picker">
              <legend>Event cover</legend>
              <p className="muted">
                Choose a photo, or let the event name select one automatically.
              </p>
              <div className="image-options">
                <label className={imageKey === "auto" ? "selected" : ""}>
                  <input
                    type="radio"
                    name="imageKey"
                    value="auto"
                    checked={imageKey === "auto"}
                    onChange={() => setImageKey("auto")}
                  />
                  <span className="auto-art">
                    <ImageIcon size={28} />
                  </span>
                  <span>Automatic</span>
                </label>
                {series.map((s) => (
                  <label
                    key={s.key}
                    className={imageKey === s.key ? "selected" : ""}
                  >
                    <input
                      type="radio"
                      name="imageKey"
                      value={s.key}
                      checked={imageKey === s.key}
                      onChange={() => setImageKey(s.key)}
                    />
                    <img
                      src={
                        "/programme/" +
                        (s.key === "campus"
                          ? "hero-campus"
                          : s.key === "workshop"
                            ? "workshop-lux"
                            : s.key === "studio"
                              ? "studio-lux"
                              : s.key) +
                        ".webp"
                      }
                      alt=""
                    />
                    <span>{s.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {formError && <p role="alert">{formError}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className="outline"
                disabled={busy}
                onClick={() => setOpen(false)}
              >
                Cancel
              </button>
              <button disabled={busy}>
                {busy ? "Saving…" : editing ? "Save changes" : "Publish event"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal
          title="Delete this event?"
          busy={busy}
          onClose={() => setDeleting(null)}
        >
          <div className="stack">
            <p>
              <strong>{deleting.eventName}</strong> will leave the public
              programme. Reservation history is retained. Events with active
              reservations cannot be deleted.
            </p>
            {formError && <p role="alert">{formError}</p>}
            <div className="modal-actions">
              <button
                className="outline"
                disabled={busy}
                onClick={() => setDeleting(null)}
              >
                Keep event
              </button>
              <button className="danger" disabled={busy} onClick={remove}>
                {busy ? "Deleting…" : "Delete event"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
