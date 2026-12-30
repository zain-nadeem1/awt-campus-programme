import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  users,
  events,
  reservations,
  publicUser,
  eventView,
  reservationView,
} from "../store.js";
import { authenticate, allow } from "../middleware/auth.js";
import { createReservation, changeStatus } from "./reservations.js";

const router = Router();
router.post("/auth/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = users.find((u) => u.username && u.username === username);
    if (
      !user ||
      typeof password !== "string" ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    const accessToken = jwt.sign({ sub: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });
    res.json({ accessToken, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});
router.get("/resources", (req, res) => {
  const page = Number(req.query.page ?? 1),
    limit = Number(req.query.limit ?? 6);
  if (
    ![page, limit].every((n) => Number.isSafeInteger(n) && n > 0) ||
    limit > 100
  ) {
    return res
      .status(422)
      .json({ message: "Use a positive page and a limit between 1 and 100." });
  }
  const q = String(req.query.q ?? "")
    .trim()
    .toLowerCase();
  const list = events
    .filter((e) =>
      [e.eventName, e.venue, e.description].some((v) =>
        String(v).toLowerCase().includes(q),
      ),
    )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  res.json({
    data: list.slice((page - 1) * limit, page * limit).map(eventView),
    meta: {
      page,
      limit,
      total: list.length,
      totalPages: Math.ceil(list.length / limit),
    },
  });
});
router.get("/resources/:id", (req, res) => {
  const event = events.find((e) => e._id === req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json(eventView(event));
});
router.use("/bookings", authenticate);
router.post("/bookings", allow("student"), (req, res) => {
  if (
    typeof req.body.resourceId !== "string" ||
    !req.body.resourceId.trim() ||
    !Number.isSafeInteger(req.body.quantity ?? 1) ||
    (req.body.quantity ?? 1) < 1
  ) {
    return res
      .status(422)
      .json({
        message: "Choose an event and enter a positive whole number of seats.",
      });
  }
  req.params.eventId = req.body.resourceId;
  return createReservation(req, res);
});
router.get("/bookings/mine", allow("student"), (req, res) =>
  res.json(
    reservations
      .filter((r) => r.student === req.user.id)
      .slice()
      .reverse()
      .map(reservationView),
  ),
);
router.get("/bookings", allow("staff"), (_req, res) =>
  res.json(reservations.slice().reverse().map(reservationView)),
);
router.patch("/bookings/:id/status", allow("staff"), changeStatus);
export default router;
