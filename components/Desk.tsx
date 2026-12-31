"use client";
import Link from "next/link";
import { useState } from "react";
import {
  RefreshCw,
  Search,
  Ticket,
  ArrowUpRight,
  CalendarDays,
  MapPin,
} from "lucide-react";
import { Art } from "./Art";
import { LoadingCards } from "./LoadingCards";
import { eventDate } from "@/lib/model";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { CampusEvent, Reservation } from "@/lib/model";
import { WorkspaceNav } from "./WorkspaceNav";
import { ReservationForm } from "./ReservationForm";
type Props = { staff?: boolean; events?: CampusEvent[]; initial?: string };
async function api(path: string, method = "GET", body?: unknown) {
  const res = await fetch("/api/reservations" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
function Board({ staff = false, events = [], initial = "" }: Props) {
  const client = useQueryClient(),
    key = ["reservations", staff ? "staff" : "mine"];
  const list = useQuery<Reservation[]>({
    queryKey: key,
    queryFn: () => api(staff ? "/staff" : "/mine"),
    refetchInterval: 15000,
  });
  const book = useMutation({
    mutationFn: ({
      event,
      quantity,
    }: {
      event: CampusEvent;
      quantity: number;
    }) => api("", "POST", { resourceId: event._id, quantity }),
    onMutate: async ({ event, quantity }) => {
      await client.cancelQueries({ queryKey: key });
      const id = crypto.randomUUID();
      client.setQueryData<Reservation[]>(key, (old) => [
        { _id: id, event, quantity, status: "saving" },
        ...(old || []),
      ]);
      return id;
    },
    onError: (_err, _vars, id) =>
      client.setQueryData<Reservation[]>(key, (old) =>
        old?.filter((x) => x._id !== id),
      ),
    onSuccess: (saved, _vars, id) =>
      client.setQueryData<Reservation[]>(key, (old) =>
        old?.map((x) => (x._id === id ? saved : x)),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
  const change = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api("/" + id + "/status", "PATCH", { status }),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  const [filter, setFilter] = useState("all"),
    [search, setSearch] = useState(""),
    [tab, setTab] = useState("upcoming");
  const rows = list.data || [];
  const isHistory = (r: Reservation) =>
    ["completed", "cancelled"].includes(r.status) ||
    (r.event && new Date(r.event.startsAt).getTime() < Date.now());
  const visible = rows.filter((r) =>
    staff
      ? (filter === "all" || r.status === filter) &&
        ((r.event?.eventName || "") + " " + (r.student?.name || ""))
          .toLowerCase()
          .includes(search.toLowerCase())
      : tab === "history"
        ? isHistory(r)
        : !isHistory(r),
  );
  const actions = (r: Reservation) =>
    ["pending", "confirmed"].includes(r.status) ? (
      <div className="controls">
        {[r.status === "pending" ? "confirmed" : "completed", "cancelled"].map(
          (status) => (
            <button
              className="outline"
              disabled={change.isPending}
              key={status}
              onClick={() => change.mutate({ id: r._id, status })}
            >
              Mark {status}
            </button>
          ),
        )}
      </div>
    ) : (
      <span className="muted">No action needed</span>
    );
  return (
    <div className="workspace-shell">
      <WorkspaceNav staff={staff} />
      <div className="workspace">
        <p className="kicker">{staff ? "STAFF DESK" : "STUDENT PASS"}</p>
        <h1>{staff ? "Reservation desk" : "My reservations"}</h1>
        <p className="workspace-intro">
          {staff
            ? "A clear view of every request. Confirm places, complete visits, and keep the programme moving."
            : "Good things ahead. Your campus plans, saved in one place."}
        </p>
        <div className="stats">
          {(staff
            ? [
                ["Total requests", rows.length],
                [
                  "Awaiting confirmation",
                  rows.filter((r) => r.status === "pending").length,
                ],
                [
                  "Confirmed",
                  rows.filter((r) => r.status === "confirmed").length,
                ],
              ]
            : [
                ["Upcoming passes", rows.filter((r) => !isHistory(r)).length],
                [
                  "Confirmed",
                  rows.filter((r) => !isHistory(r) && r.status === "confirmed")
                    .length,
                ],
                ["Past & cancelled", rows.filter(isHistory).length],
              ]
          ).map(([label, count]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{list.isLoading ? "—" : count}</strong>
            </div>
          ))}
        </div>
        {book.isSuccess && (
          <p className="success" role="status">
            Reservation saved. Staff will confirm your place.
          </p>
        )}
        {change.isSuccess && (
          <p className="success" role="status">
            Reservation status updated.
          </p>
        )}
        <div className={staff ? "" : "bookinggrid pass-layout"}>
          <div>
            <div className="sectionhead">
              <h2>{staff ? "Campus reservations" : "Your passes"}</h2>
              <button
                className="outline"
                disabled={list.isFetching}
                onClick={() => list.refetch()}
              >
                <RefreshCw size={15} aria-hidden />
                Refresh
              </button>
            </div>
            {staff ? (
              <>
                <div className="toolbar">
                  <label className="search-field">
                    <Search size={17} aria-hidden />
                    <span className="sr-only">Search reservations</span>
                    <input
                      placeholder="Search an event or student"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </label>
                  <span className="muted">Updates every 15 seconds</span>
                </div>
                <div
                  className="filter-tabs"
                  aria-label="Reservation status filters"
                >
                  {[
                    "all",
                    "pending",
                    "confirmed",
                    "completed",
                    "cancelled",
                  ].map((status) => (
                    <button
                      key={status}
                      aria-pressed={filter === status}
                      onClick={() => setFilter(status)}
                    >
                      {status}
                      <span>
                        {status === "all"
                          ? rows.length
                          : rows.filter((r) => r.status === status).length}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="filter-tabs" aria-label="Pass filters">
                {["upcoming", "history"].map((value) => (
                  <button
                    key={value}
                    aria-pressed={tab === value}
                    onClick={() => setTab(value)}
                  >
                    {value === "upcoming" ? "Upcoming" : "History"}
                    <span>
                      {
                        rows.filter((r) =>
                          value === "history" ? isHistory(r) : !isHistory(r),
                        ).length
                      }
                    </span>
                  </button>
                ))}
              </div>
            )}
            {list.isLoading && <LoadingCards label="Loading reservations…" />}
            {list.isError && (
              <p role="alert">
                {list.error.message}{" "}
                <button onClick={() => list.refetch()}>Retry</button>
              </p>
            )}
            {change.error && <p role="alert">{change.error.message}</p>}
            {!list.isLoading && !list.isError && !visible.length && (
              <div className="empty">
                <Ticket size={32} aria-hidden />
                <h3>
                  {staff
                    ? "All clear here"
                    : tab === "history"
                      ? "No past reservations"
                      : "Your next experience awaits"}
                </h3>
                <p>
                  {staff
                    ? "No requests match this view. Try another status or search."
                    : tab === "history"
                      ? "Completed, cancelled and past events will appear here."
                      : "Choose an event and reserve your place."}
                </p>
                {!staff && (
                  <Link className="button" href="/resources">
                    Explore events <ArrowUpRight size={17} />
                  </Link>
                )}
              </div>
            )}
            {staff ? (
              <div className="reservation-table-wrap">
                <table className="reservation-table">
                  <caption className="sr-only">Campus reservations</caption>
                  <thead>
                    <tr>
                      <th>Event & student</th>
                      <th>Seats</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((r) => (
                      <tr key={r._id}>
                        <td>
                          <strong>
                            {r.event?.eventName || "Archived event"}
                          </strong>
                          <span>{r.student?.name}</span>
                          {r.event && (
                            <small>
                              {eventDate(r.event.startsAt)} · {r.event.venue}
                            </small>
                          )}
                        </td>
                        <td data-label="Seats">{r.quantity}</td>
                        <td data-label="Status">
                          <span className="pill" data-status={r.status}>
                            {r.status}
                          </span>
                        </td>
                        <td data-label="Actions">{actions(r)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <ul className="pass-list" aria-live="polite">
                {visible.map((r) => (
                  <li className="pass-card" key={r._id}>
                    {r.event && (
                      <Art
                        id={r.event._id}
                        name={r.event.eventName}
                        imageKey={r.event.imageKey}
                      />
                    )}
                    <div className="pass-body">
                      <div className="pass-top">
                        <small>CAMPUS ADMISSION</small>
                        <span className="pill" data-status={r.status}>
                          {r.status}
                        </span>
                      </div>
                      <h3>{r.event?.eventName || "Archived event"}</h3>
                      {r.event && (
                        <>
                          <p className="iconline">
                            <CalendarDays size={15} aria-hidden />
                            {eventDate(r.event.startsAt)} ·{" "}
                            {new Date(r.event.startsAt).toLocaleTimeString(
                              "en-GB",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                                timeZone: "Asia/Karachi",
                              },
                            )}{" "}
                            PKT
                          </p>
                          <p className="iconline">
                            <MapPin size={15} aria-hidden />
                            {r.event.venue}
                          </p>
                        </>
                      )}
                      <div className="pass-stub">
                        <strong>
                          {r.quantity} {r.quantity === 1 ? "seat" : "seats"}
                        </strong>
                        <small>PASS / {r._id.slice(0, 8).toUpperCase()}</small>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {!staff && (
            <aside className="booking-aside">
              <ReservationForm
                events={events}
                initial={initial}
                busy={book.isPending || list.isLoading}
                error={book.error?.message || ""}
                onBook={(event, quantity) => {
                  setTab(
                    new Date(event.startsAt).getTime() < Date.now()
                      ? "history"
                      : "upcoming",
                  );
                  book.mutate({ event, quantity });
                }}
              />
              <p className="booking-note">
                Your request appears instantly. A pending pass is awaiting staff
                confirmation. Availability is checked when you reserve.
              </p>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
export function Desk(props: Props) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Board {...props} />
    </QueryClientProvider>
  );
}
