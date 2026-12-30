import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import { query, transaction } from "./database.js";

export const users = [];
export const publicUser = (u) =>
  u
    ? { _id: u._id, id: u._id, name: u.name, email: u.email, role: u.role }
    : null;
export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
export const route = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);
const defaultEvents = [
  [
    "Welcome to CUI",
    "Orientation and campus introduction",
    "Main Auditorium",
    120,
  ],
  [
    "Web Technologies Workshop",
    "Hands-on workshop for web development",
    "Computer Lab 2",
    35,
  ],
  [
    "Campus Print Studio",
    "Make a two-colour poster with the campus design society.",
    "Design Studio",
    24,
  ],
  [
    "Courtyard Listening Session",
    "An open-air listening and discussion session.",
    "Arts Courtyard",
    60,
  ],
];
export async function initializeStore(snapshot) {
  if (!users.length)
    for (const role of ["student", "staff"]) {
      const username = role + "1";
      users.push({
        _id: username,
        username,
        email: username + "@cui.edu.pk",
        name: "Programme " + (role === "staff" ? "Staff" : "Student"),
        role,
        passwordHash: await bcrypt.hash("pass1234", 10),
      });
    }
  const schema = await readFile(
    new URL("./schema.sql", import.meta.url),
    "utf8",
  );
  await transaction(async (db) => {
    for (const stmt of schema.split(";").filter((s) => s.trim()))
      await db.query(stmt);
    const claimed = await db.query(
      "INSERT INTO campus_setup VALUES(1) ON CONFLICT DO NOTHING RETURNING version",
    );
    if (!claimed.rows.length) {
      if (snapshot) fail(409, "Database already initialized; import refused");
      return;
    }
    const events =
      snapshot?.events ??
      defaultEvents.map(([eventName, description, venue, totalSeats], i) => ({
        _id: eventName.toLowerCase().replaceAll(" ", "-"),
        eventName,
        description,
        venue,
        totalSeats,
        startsAt: new Date(Date.now() + (i + 1) * 86400000),
      }));
    for (const e of events)
      await db.query(
        'INSERT INTO campus_events (_id,"eventName",venue,description,"startsAt","totalSeats","reservedSeats","createdBy","createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,coalesce($9,now()),coalesce($10,now()))',
        [
          e._id,
          e.eventName,
          e.venue,
          e.description,
          e.startsAt,
          e.totalSeats,
          e.reservedSeats ?? 0,
          "staff1",
          e.createdAt ?? null,
          e.updatedAt ?? null,
        ],
      );
    for (const r of snapshot?.reservations ?? [])
      await db.query(
        'INSERT INTO campus_reservations (_id,event,student,quantity,status,"createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [
          r._id,
          r.event?._id ?? null,
          "student1",
          r.quantity,
          r.status,
          r.createdAt,
          r.updatedAt,
        ],
      );
  });
}
export async function listEvents() {
  return (
    await query(
      'SELECT * FROM campus_events WHERE NOT archived ORDER BY "startsAt",_id',
    )
  ).rows;
}
export async function findEvent(id) {
  const e = (
    await query("SELECT * FROM campus_events WHERE _id=$1 AND NOT archived", [
      id,
    ])
  ).rows[0];
  if (!e) fail(404, "Event not found");
  return e;
}
export async function saveEvent(id, body) {
  return transaction(async (db) => {
    const existing = id
      ? (
          await db.query(
            "SELECT * FROM campus_events WHERE _id=$1 AND NOT archived FOR UPDATE",
            [id],
          )
        ).rows[0]
      : {};
    if (!existing) fail(404, "Event not found");
    const {
      eventName,
      venue,
      description = "",
      imageKey = "auto",
      startsAt,
      totalSeats,
    } = { ...existing, ...body };
    if (
      typeof eventName !== "string" ||
      !eventName.trim() ||
      typeof venue !== "string" ||
      !venue.trim() ||
      typeof description !== "string" ||
      !["auto", "campus", "workshop", "studio", "listening"].includes(
        imageKey,
      ) ||
      !Number.isFinite(Date.parse(startsAt)) ||
      !Number.isSafeInteger(totalSeats) ||
      totalSeats < 1 ||
      totalSeats > 2147483647
    )
      fail(400, "Enter an event name, venue, date and positive seat capacity.");
    if (totalSeats < existing.reservedSeats)
      fail(409, "Capacity cannot be lower than seats already reserved");
    const args = [
      id || randomUUID(),
      eventName.trim(),
      venue.trim(),
      description,
      startsAt,
      totalSeats,
      imageKey,
    ];
    const sql = id
      ? 'UPDATE campus_events SET "eventName"=$2,venue=$3,description=$4,"startsAt"=$5,"totalSeats"=$6,"imageKey"=$7,"updatedAt"=now() WHERE _id=$1 RETURNING *'
      : 'INSERT INTO campus_events (_id,"eventName",venue,description,"startsAt","totalSeats","imageKey","createdBy") VALUES ($1,$2,$3,$4,$5,$6,$7,\'staff1\') RETURNING *';
    return (await db.query(sql, args)).rows[0];
  });
}
export async function deleteEvent(id) {
  await transaction(async (db) => {
    if (
      !(
        await db.query(
          "SELECT _id FROM campus_events WHERE _id=$1 AND NOT archived FOR UPDATE",
          [id],
        )
      ).rows.length
    )
      fail(404, "Event not found");
    if (
      (
        await db.query(
          "SELECT 1 FROM campus_reservations WHERE event=$1 AND status IN ('pending','confirmed') LIMIT 1",
          [id],
        )
      ).rows.length
    )
      fail(409, "Cannot delete an event with active reservations");
    await db.query("UPDATE campus_events SET archived=true WHERE _id=$1", [id]);
  });
}
const joined =
  "SELECT r.*,to_jsonb(e) AS event FROM campus_reservations r LEFT JOIN campus_events e ON e._id=r.event";
const view = (r) => ({
  ...r,
  student: publicUser(users.find((u) => u._id === r.student)),
});
export async function listReservations({
  student = null,
  event = null,
  id = null,
} = {}) {
  const rows = (
    await query(
      joined +
        ' WHERE ($1::text IS NULL OR r.student=$1) AND ($2::text IS NULL OR r.event=$2) AND ($3::text IS NULL OR r._id=$3) ORDER BY r."createdAt" DESC,r._id',
      [student, event, id],
    )
  ).rows;
  return rows.map(view);
}
export async function reserve(eventId, student, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 1)
    fail(422, "Choose a positive whole number of seats.");
  return transaction(async (db) => {
    const e = (
      await db.query(
        "SELECT * FROM campus_events WHERE _id=$1 AND NOT archived FOR UPDATE",
        [eventId],
      )
    ).rows[0];
    if (!e) fail(404, "Event not found");
    if (quantity > e.availableSeats) fail(409, "No seats left");
    const event = (
      await db.query(
        'UPDATE campus_events SET "reservedSeats"="reservedSeats"+$2,"updatedAt"=now() WHERE _id=$1 RETURNING *',
        [eventId, quantity],
      )
    ).rows[0];
    const raw = (
      await db.query(
        "INSERT INTO campus_reservations (_id,event,student,quantity,status) VALUES ($1,$2,$3,$4,'pending') RETURNING *",
        [randomUUID(), eventId, student, quantity],
      )
    ).rows[0];
    return { event, raw, booking: view({ ...raw, event }) };
  });
}
export async function transition(id, status, owner = null) {
  if (!["confirmed", "completed", "cancelled"].includes(status))
    fail(400, "Unknown reservation status");
  return transaction(async (db) => {
    const r = (
      await db.query(
        "SELECT * FROM campus_reservations WHERE _id=$1 FOR UPDATE",
        [id],
      )
    ).rows[0];
    if (!r || (owner && r.student !== owner))
      fail(404, "Reservation not found");
    const allowed = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["completed", "cancelled"],
    };
    if (!allowed[r.status]?.includes(status))
      fail(409, "Invalid transition: " + r.status + " → " + status);
    const event = (
      await db.query(
        status === "cancelled"
          ? 'UPDATE campus_events SET "reservedSeats"="reservedSeats"-$2,"updatedAt"=now() WHERE _id=$1 RETURNING *'
          : "SELECT * FROM campus_events WHERE _id=$1",
        status === "cancelled" ? [r.event, r.quantity] : [r.event],
      )
    ).rows[0];
    const raw = (
      await db.query(
        'UPDATE campus_reservations SET status=$2,"updatedAt"=now() WHERE _id=$1 RETURNING *',
        [id, status],
      )
    ).rows[0];
    return { event, raw, booking: view({ ...raw, event }) };
  });
}
