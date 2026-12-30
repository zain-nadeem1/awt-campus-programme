import { Router } from "express";
import {
  events,
  reservations,
  id,
  eventView,
  reservationView,
} from "../store.js";
import { authenticate, allow } from "../middleware/auth.js";
import {
  cacheGet,
  cacheSet,
  invalidateEventCatalogue,
} from "../services/cache.js";
import { emitSeatsChanged } from "../services/realtime.js";
const router = Router();
router.use(authenticate);
router.get("/", (req, res) => {
  const cached = cacheGet("events:catalogue:v1");
  if (cached) return res.json({ source: "cache", data: cached });
  const data = events
    .map(eventView)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  cacheSet("events:catalogue:v1", data, 30);
  res.json({ source: "memory", data });
});
router.post("/", allow("staff"), async (req, res) => {
  const { eventName, description = "", venue, startsAt, totalSeats } = req.body;
  if (
    typeof eventName !== "string" ||
    !eventName.trim() ||
    typeof description !== "string" ||
    typeof venue !== "string" ||
    !venue.trim() ||
    !Number.isFinite(Date.parse(startsAt)) ||
    !Number.isInteger(totalSeats) ||
    totalSeats < 1
  )
    return res.status(400).json({
      message:
        "eventName, venue, startsAt and positive integer totalSeats are required",
    });
  const now = new Date().toISOString();
  const e = {
    _id: id(),
    eventName,
    description,
    venue,
    startsAt,
    totalSeats,
    reservedSeats: 0,
    createdBy: req.user._id,
    createdAt: now,
    updatedAt: now,
  };
  events.push(e);
  invalidateEventCatalogue();
  res.status(201).json(eventView(e));
});
router.get("/:id/reservations", allow("staff"), (req, res) => {
  if (!events.some((e) => e._id === req.params.id))
    return res.status(404).json({ message: "Event not found" });
  res.json(
    reservations
      .filter((r) => r.event === req.params.id)
      .map(reservationView)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  );
});
router.get("/:id", (req, res) => {
  const e = events.find((x) => x._id === req.params.id);
  if (!e) return res.status(404).json({ message: "Event not found" });
  res.json(eventView(e));
});
router.put("/:id", allow("staff"), (req, res) => {
  const e = events.find((x) => x._id === req.params.id);
  if (!e) return res.status(404).json({ message: "Event not found" });
  if (
    (req.body.description !== undefined &&
      typeof req.body.description !== "string") ||
    ["eventName", "venue"].some(
      (k) =>
        req.body[k] !== undefined &&
        (typeof req.body[k] !== "string" || !req.body[k].trim()),
    ) ||
    (req.body.startsAt !== undefined &&
      !Number.isFinite(Date.parse(req.body.startsAt)))
  )
    return res
      .status(400)
      .json({ message: "Enter a valid event name, venue and date" });
  const { totalSeats } = req.body;
  if (
    totalSeats !== undefined &&
    (!Number.isInteger(totalSeats) ||
      totalSeats < 1 ||
      totalSeats < e.reservedSeats)
  )
    return res.status(409).json({
      message: "totalSeats cannot be lower than seats already reserved",
    });
  for (const k of [
    "eventName",
    "description",
    "venue",
    "startsAt",
    "totalSeats",
  ])
    if (req.body[k] !== undefined) e[k] = req.body[k];
  e.updatedAt = new Date().toISOString();
  invalidateEventCatalogue();
  emitSeatsChanged(e);
  res.json(eventView(e));
});
router.delete("/:id", allow("staff"), (req, res) => {
  const i = events.findIndex((x) => x._id === req.params.id);
  if (i < 0) return res.status(404).json({ message: "Event not found" });
  if (
    reservations.some(
      (r) =>
        r.event === req.params.id &&
        ["pending", "confirmed"].includes(r.status),
    )
  )
    return res
      .status(409)
      .json({ message: "Cannot delete an event with active reservations" });
  events.splice(i, 1);
  invalidateEventCatalogue();
  res.json({ message: "Event deleted" });
});
export default router;
