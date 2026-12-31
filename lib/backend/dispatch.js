import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as store from "./store";
import { query } from "./database";
let initialization;
async function ready() {
  if (!initialization)
    initialization = store.initializeStore().catch((e) => {
      initialization = undefined;
      throw e;
    });
  await initialization;
}
function secret() {
  const value = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET;
  if (!value) throw new Error("Configure JWT_SECRET or NEXTAUTH_SECRET");
  return value;
}
export async function dispatch(path, options = {}) {
  try {
    await ready();
    const url = new URL(path, "http://backend.internal");
    const parts = url.pathname
      .split("/")
      .filter(Boolean)
      .map(decodeURIComponent);
    const method = options.method || "GET";
    const body = options.body ? JSON.parse(options.body) : {};
    const headers = new Headers(options.headers);
    if (url.pathname === "/api/health") {
      await query("SELECT 1");
      return Response.json({ status: "ok", storage: "postgresql" });
    }
    if (url.pathname === "/api/v1/auth/login" && method === "POST") {
      const user = store.users.find((u) => u.username === body.username);
      if (
        !user ||
        typeof body.password !== "string" ||
        !(await bcrypt.compare(body.password, user.passwordHash))
      )
        return Response.json(
          { message: "Invalid username or password" },
          { status: 401 },
        );
      return Response.json({
        accessToken: jwt.sign({ sub: user._id }, secret(), { expiresIn: "1d" }),
        user: store.publicUser(user),
      });
    }
    if (parts[1] === "v1" && parts[2] === "resources" && method === "GET") {
      if (parts.length === 4)
        return Response.json(await store.findEvent(parts[3]));
      if (parts.length !== 3) store.fail(404, "Not found");
      const page = Number(url.searchParams.get("page") ?? 1),
        limit = Number(url.searchParams.get("limit") ?? 6);
      if (
        ![page, limit].every((n) => Number.isSafeInteger(n) && n > 0) ||
        limit > 100
      )
        store.fail(422, "Use a positive page and a limit between 1 and 100.");
      const q = (url.searchParams.get("q") || "").trim().toLowerCase(),
        sort = url.searchParams.get("sort");
      const list = (await store.listEvents())
        .filter((e) =>
          [e.eventName, e.venue, e.description].some((v) =>
            String(v).toLowerCase().includes(q),
          ),
        )
        .sort((a, b) =>
          sort === "availability"
            ? b.availableSeats - a.availableSeats ||
              Date.parse(a.startsAt) - Date.parse(b.startsAt)
            : sort === "name"
              ? a.eventName.localeCompare(b.eventName)
              : Number(Date.parse(a.startsAt) < Date.now()) -
                  Number(Date.parse(b.startsAt) < Date.now()) ||
                Date.parse(a.startsAt) - Date.parse(b.startsAt),
        );
      return Response.json({
        data: list.slice((page - 1) * limit, page * limit),
        meta: {
          page,
          limit,
          total: list.length,
          totalPages: Math.ceil(list.length / limit),
        },
      });
    }
    let user;
    try {
      const payload = jwt.verify(
        (headers.get("authorization") || "").replace(/^Bearer /, ""),
        secret(),
      );
      user = store.users.find((u) => u._id === payload.sub);
    } catch {}
    if (!user) store.fail(401, "Unauthorized");
    const allow = (role) => {
      if (user.role !== role) store.fail(403, "Access denied.");
    };
    if (parts[1] === "v1" && parts[2] === "bookings") {
      if (method === "GET" && parts.length === 4 && parts[3] === "mine") {
        allow("student");
        return Response.json(
          await store.listReservations({ student: user._id }),
        );
      }
      if (method === "GET" && parts.length === 3) {
        allow("staff");
        return Response.json(await store.listReservations());
      }
      if (method === "POST" && parts.length === 3) {
        allow("student");
        if (
          typeof body.resourceId !== "string" ||
          !body.resourceId.trim() ||
          !Number.isSafeInteger(body.quantity ?? 1) ||
          (body.quantity ?? 1) < 1
        )
          store.fail(
            422,
            "Choose an event and enter a positive whole number of seats.",
          );
        return Response.json(
          (await store.reserve(body.resourceId, user._id, body.quantity ?? 1))
            .booking,
          { status: 201 },
        );
      }
      if (method === "PATCH" && parts.length === 5 && parts[4] === "status") {
        allow("staff");
        return Response.json(
          (await store.transition(parts[3], body.status)).booking,
        );
      }
    }
    if (parts[1] === "events") {
      allow("staff");
      if (method === "GET" && parts.length === 2)
        return Response.json({
          source: "postgres",
          data: await store.listEvents(),
        });
      if (method === "POST" && parts.length === 2)
        return Response.json(await store.saveEvent(null, body), {
          status: 201,
        });
      if (method === "PUT" && parts.length === 3)
        return Response.json(await store.saveEvent(parts[2], body));
      if (method === "DELETE" && parts.length === 3) {
        await store.deleteEvent(parts[2]);
        return Response.json({ message: "Event deleted" });
      }
    }
    return Response.json({ message: "Not found" }, { status: 404 });
  } catch (error) {
    return Response.json(
      {
        message: error.status
          ? error.message
          : error instanceof SyntaxError
            ? "Invalid JSON"
            : "The campus database is unavailable. Try again shortly.",
      },
      { status: error.status || (error instanceof SyntaxError ? 400 : 503) },
    );
  }
}
