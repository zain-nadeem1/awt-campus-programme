import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { users, listEvents, findEvent, publicUser, route } from "../store.js";
import { authenticate, allow } from "../middleware/auth.js";
import { createReservation, changeStatus, mine, all } from "./reservations.js";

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
router.get(
  "/resources",
  route(async (req, res) => {
    const page = Number(req.query.page ?? 1),
      limit = Number(req.query.limit ?? 6);
    if (
      ![page, limit].every((n) => Number.isSafeInteger(n) && n > 0) ||
      limit > 100
    ) {
      return res.status(422).json({
        message: "Use a positive page and a limit between 1 and 100.",
      });
    }
    const q = String(req.query.q ?? "")
      .trim()
      .toLowerCase();
    const list = (await listEvents())
      .filter((e) =>
        [e.eventName, e.venue, e.description].some((v) =>
          String(v).toLowerCase().includes(q),
        ),
      )
      .sort((a, b) =>
        req.query.sort === "availability"
          ? b.availableSeats - a.availableSeats ||
            Date.parse(a.startsAt) - Date.parse(b.startsAt)
          : req.query.sort === "name"
            ? a.eventName.localeCompare(b.eventName)
            : Number(Date.parse(a.startsAt) < Date.now()) -
                Number(Date.parse(b.startsAt) < Date.now()) ||
              Date.parse(a.startsAt) - Date.parse(b.startsAt),
      );
    res.json({
      data: list.slice((page - 1) * limit, page * limit),
      meta: {
        page,
        limit,
        total: list.length,
        totalPages: Math.ceil(list.length / limit),
      },
    });
  }),
);
router.get(
  "/resources/:id",
  route(async (req, res) => res.json(await findEvent(req.params.id))),
);
router.use("/bookings", authenticate);
router.post("/bookings", allow("student"), (req, res, next) => {
  if (
    typeof req.body.resourceId !== "string" ||
    !req.body.resourceId.trim() ||
    !Number.isSafeInteger(req.body.quantity ?? 1) ||
    (req.body.quantity ?? 1) < 1
  ) {
    return res.status(422).json({
      message: "Choose an event and enter a positive whole number of seats.",
    });
  }
  req.params.eventId = req.body.resourceId;
  return createReservation(req, res, next);
});
router.get("/bookings/mine", allow("student"), mine);
router.get("/bookings", allow("staff"), all);
router.patch("/bookings/:id/status", allow("staff"), changeStatus);
export default router;
