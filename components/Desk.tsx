"use client";
import Link from "next/link";
import { useState } from "react";
import { signOut } from "next-auth/react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { CampusEvent, Reservation } from "@/lib/model";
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
  return (
    <>
      <div className="sectionhead">
        <p className="kicker">{staff ? "STAFF DESK" : "STUDENT PASS"}</p>
        <button
          className="outline"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          Sign out
        </button>
      </div>
      <h1>{staff ? "Reservation desk" : "My reservations"}</h1>
      {staff && <p className="mb-6"><Link className="button" href="/staff/events">Manage events ↗</Link></p>}
      <div className={staff ? "" : "bookinggrid"}>
        <div>
          <h2>{staff ? "Campus reservations" : "Reservation history"}</h2>
          {list.isLoading && <p role="status">Loading reservations…</p>}
          {list.isError && (
            <p role="alert">
              {list.error.message}{" "}
              <button onClick={() => list.refetch()}>Retry</button>
            </p>
          )}
          {list.data?.length === 0 && (
            <div className="empty">
              <h3>No reservations yet</h3>
              <p>
                {staff
                  ? "Student requests will appear here."
                  : "Choose an event to add your first reservation."}
              </p>
            </div>
          )}
          {change.error && <p role="alert">{change.error.message}</p>}
          <ul className="reservations" aria-live="polite">
            {list.data?.map((r) => (
              <li key={r._id}>
                <small>
                  {r.quantity} {r.quantity === 1 ? "seat" : "seats"}
                  {staff && " · " + r.student?.name}
                </small>
                <h3>{r.event?.eventName || "Archived event"}</h3>
                <span className="pill" data-status={r.status}>{r.status}</span>
                {staff && ["pending", "confirmed"].includes(r.status) && (
                  <div className="controls">
                    {[
                      r.status === "pending" ? "confirmed" : "completed",
                      "cancelled",
                    ].map((status) => (
                      <button
                        className="outline"
                        disabled={change.isPending}
                        key={status}
                        onClick={() => change.mutate({ id: r._id, status })}
                      >
                        Mark {status}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
        {!staff && (
          <ReservationForm
            events={events}
            initial={initial}
            busy={book.isPending || list.isLoading}
            error={book.error?.message || ""}
            onBook={(event, quantity) => book.mutate({ event, quantity })}
          />
        )}
      </div>
    </>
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
