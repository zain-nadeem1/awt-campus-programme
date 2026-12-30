import "dotenv/config";
import express from "express";
import { query } from "./database.js";
import http from "node:http";
import { randomUUID } from "node:crypto";
import cors from "cors";
import helmet from "helmet";
import pino from "pino";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { setIO } from "./services/realtime.js";
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/events.js";
import reservationRoutes from "./routes/reservations.js";
import v1 from "./routes/v1.js";
import { users, publicUser, initializeStore } from "./store.js";

if (!process.env.JWT_SECRET)
  throw new Error("Configure JWT_SECRET in the API environment.");
const app = express();
const logger = pino();
const origin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
app.use((req, res, next) => {
  const correlationId = req.get("x-correlation-id") || randomUUID();
  const log = logger.child({
    correlationId,
    method: req.method,
    path: req.path,
  });
  res.set("x-correlation-id", correlationId);
  log.info("request started");
  res.on("finish", () =>
    log.info({ status: res.statusCode }, "request completed"),
  );
  next();
});
app.use(
  helmet(),
  cors({ origin, credentials: true }),
  express.json({ limit: "1mb" }),
);
app.get("/api/health", async (_req, res) => {
  try {
    await query("SELECT 1");
    res.json({ status: "ok", storage: "postgresql" });
  } catch {
    res.status(503).json({ status: "degraded", storage: "unavailable" });
  }
});
app.use("/api/v1", v1);
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api", reservationRoutes);
app.use((err, _req, res, _next) =>
  res
    .status(err.status || 500)
    .json({ message: err.status ? err.message : "Internal server error" }),
);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin, methods: ["GET", "POST"] } });
io.use((socket, next) => {
  try {
    const payload = jwt.verify(
      socket.handshake.auth?.token,
      process.env.JWT_SECRET,
    );
    const user = users.find((u) => u._id === payload.sub);
    if (!user) return next(new Error("Unauthorized"));
    socket.user = publicUser(user);
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});
io.on("connection", (socket) => {
  socket.join("user:" + socket.user.id);
  if (["staff", "admin"].includes(socket.user.role))
    socket.join("role:" + socket.user.role);
});
setIO(io);
await initializeStore();
const port = process.env.PORT || 4000;
server.listen(port, () => logger.info({ port }, "Campus API ready"));
