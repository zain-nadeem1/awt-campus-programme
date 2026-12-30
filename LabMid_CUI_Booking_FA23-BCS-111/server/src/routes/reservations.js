import { Router } from "express";
import {
  route,
  fail,
  reserve,
  transition,
  listReservations,
} from "../store.js";
import { authenticate, allow } from "../middleware/auth.js";
import { invalidateEventCatalogue } from "../services/cache.js";
import {
  emitSeatsChanged,
  emitReservationUpdated,
} from "../services/realtime.js";
const router = Router();
router.use(authenticate);
function publish(result, seats) {
  if (seats) {
    invalidateEventCatalogue();
    emitSeatsChanged(result.event);
  }
  emitReservationUpdated(result.raw);
  return result.booking;
}
export const createReservation = route(async (req, res) => {
  const result = await reserve(
    req.params.eventId,
    req.user.id,
    req.body.quantity ?? 1,
  );
  res.status(201).json(publish(result, true));
});
export const changeStatus = route(async (req, res) => {
  const result = await transition(req.params.id, req.body.status);
  res.json(publish(result, req.body.status === "cancelled"));
});
export const mine = route(async (req, res) =>
  res.json(await listReservations({ student: req.user.id })),
);
export const all = route(async (_req, res) =>
  res.json(await listReservations()),
);
router.post(
  "/events/:eventId/reservations",
  allow("student"),
  createReservation,
);
router.get("/reservations/mine", allow("student"), mine);
router.get("/reservations", allow("staff"), all);
router.get(
  "/reservations/:id",
  route(async (req, res) => {
    const [r] = await listReservations({ id: req.params.id });
    if (!r) fail(404, "Reservation not found");
    if (req.user.role === "student" && r.student.id !== req.user.id)
      fail(403, "You can only view your own reservation");
    res.json(r);
  }),
);
router.patch(
  "/reservations/:id/cancel",
  allow("student"),
  route(async (req, res) =>
    res.json(
      publish(await transition(req.params.id, "cancelled", req.user.id), true),
    ),
  ),
);
router.patch("/reservations/:id/status", allow("staff"), changeStatus);
export default router;
