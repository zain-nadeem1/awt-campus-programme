import { Router } from "express";
import {
  events,
  reservations,
  id,
  reservationView,
  eventView,
} from "../store.js";
import { authenticate, allow } from "../middleware/auth.js";
import { invalidateEventCatalogue } from "../services/cache.js";
import {
  emitSeatsChanged,
  emitReservationUpdated,
} from "../services/realtime.js";
const router = Router();
router.use(authenticate);
export function createReservation(req, res) {
  const quantity = req.body.quantity ?? 1;
  if (!Number.isInteger(quantity) || quantity < 1)
    return res
      .status(400)
      .json({ message: "quantity must be a positive integer" });
  const e = events.find((x) => x._id === req.params.eventId);
  if (!e) return res.status(404).json({ message: "Event not found" });
  if (e.reservedSeats + quantity > e.totalSeats)
    return res.status(409).json({ message: "No seats left" });
  e.reservedSeats += quantity;
  e.updatedAt = new Date().toISOString();
  const now = new Date().toISOString();
  const r = {
    _id: id(),
    event: e._id,
    student: req.user._id,
    quantity,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  reservations.push(r);
  invalidateEventCatalogue();
  emitSeatsChanged(e);
  emitReservationUpdated(r);
  res.status(201).json(reservationView(r));
}
router.post(
  "/events/:eventId/reservations",
  allow("student", "admin"),
  createReservation,
);
router.get("/reservations/mine", allow("student", "admin"), (req, res) =>
  res.json(
    reservations
      .filter((r) => r.student === req.user._id)
      .map(reservationView)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  ),
);
router.get("/reservations", allow("staff", "admin"), (req, res) =>
  res.json(
    reservations
      .map(reservationView)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  ),
);
router.get("/reservations/:id", (req, res) => {
  const r = reservations.find((x) => x._id === req.params.id);
  if (!r) return res.status(404).json({ message: "Reservation not found" });
  if (req.user.role === "student" && r.student !== req.user._id)
    return res
      .status(403)
      .json({ message: "You can only view your own reservation" });
  res.json(reservationView(r));
});
function cancelReservation(r) {
  r.status = "cancelled";
  r.updatedAt = new Date().toISOString();
  const e = events.find((x) => x._id === r.event);
  if (e) {
    e.reservedSeats = Math.max(0, e.reservedSeats - r.quantity);
    e.updatedAt = new Date().toISOString();
  }
  return e;
}
router.patch("/reservations/:id/cancel", allow("student"), (req, res) => {
  const r = reservations.find(
    (x) => x._id === req.params.id && x.student === req.user._id,
  );
  if (!r) return res.status(404).json({ message: "Reservation not found" });
  if (!["pending", "confirmed"].includes(r.status))
    return res
      .status(409)
      .json({
        message: "Only pending or confirmed reservations can be cancelled",
      });
  const e = cancelReservation(r);
  invalidateEventCatalogue();
  if (e) emitSeatsChanged(e);
  emitReservationUpdated(r);
  res.json(reservationView(r));
});
export function changeStatus(req, res) {
  const { status } = req.body;
  if (!["confirmed", "completed", "cancelled"].includes(status))
    return res
      .status(400)
      .json({ message: "status must be confirmed, completed or cancelled" });
  const r = reservations.find((x) => x._id === req.params.id);
  if (!r) return res.status(404).json({ message: "Reservation not found" });
  const ok =
    (r.status === "pending" && ["confirmed", "cancelled"].includes(status)) ||
    (r.status === "confirmed" && ["completed", "cancelled"].includes(status));
  if (!ok)
    return res
      .status(409)
      .json({ message: `Invalid transition: ${r.status} → ${status}` });
  let e;
  if (status === "cancelled") {
    e = cancelReservation(r);
    invalidateEventCatalogue();
    if (e) emitSeatsChanged(e);
  } else {
    r.status = status;
    r.updatedAt = new Date().toISOString();
  }
  emitReservationUpdated(r);
  res.json(reservationView(r));
}
router.patch("/reservations/:id/status", allow("staff", "admin"), changeStatus);
export default router;
