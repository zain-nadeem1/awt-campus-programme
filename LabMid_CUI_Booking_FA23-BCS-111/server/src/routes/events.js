import { Router } from "express";
import {
  route,
  listEvents,
  findEvent,
  saveEvent,
  deleteEvent,
  listReservations,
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
router.get(
  "/",
  route(async (_req, res) => {
    const key = "events:catalogue:v1",
      cached = cacheGet(key);
    if (cached) return res.json({ source: "cache", data: cached });
    const data = await listEvents();
    cacheSet(key, data, 30);
    res.json({ source: "postgres", data });
  }),
);
router.post(
  "/",
  allow("staff"),
  route(async (req, res) => {
    const e = await saveEvent(null, req.body);
    invalidateEventCatalogue();
    res.status(201).json(e);
  }),
);
router.get(
  "/:id/reservations",
  allow("staff"),
  route(async (req, res) => {
    await findEvent(req.params.id);
    res.json(await listReservations({ event: req.params.id }));
  }),
);
router.get(
  "/:id",
  route(async (req, res) => res.json(await findEvent(req.params.id))),
);
router.put(
  "/:id",
  allow("staff"),
  route(async (req, res) => {
    const e = await saveEvent(req.params.id, req.body);
    invalidateEventCatalogue();
    emitSeatsChanged(e);
    res.json(e);
  }),
);
router.delete(
  "/:id",
  allow("staff"),
  route(async (req, res) => {
    await deleteEvent(req.params.id);
    invalidateEventCatalogue();
    res.json({ message: "Event deleted" });
  }),
);
export default router;
