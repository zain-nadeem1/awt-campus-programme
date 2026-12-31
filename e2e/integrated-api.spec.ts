import { test, expect } from "@playwright/test";

test("integrated API preserves roles, validation and atomic seat reservations", async ({
  request,
}) => {
  const health = await request.get("/api/health", {
    headers: { "x-correlation-id": "migration-check" },
  });
  expect(health.status()).toBe(200);
  expect(health.headers()["x-correlation-id"]).toBe("migration-check");
  expect((await health.json()).dependencies.api).toBe("up");
  expect((await request.get("/api/v1/bookings")).status()).toBe(401);
  const login = async (username: string) => {
    const response = await request.post("/api/v1/auth/login", {
      data: { username, password: "pass1234" },
    });
    expect(response.status()).toBe(200);
    return (await response.json()).accessToken as string;
  };
  const student = { authorization: "Bearer " + (await login("student1")) };
  const staff = { authorization: "Bearer " + (await login("staff1")) };
  expect(
    (await request.get("/api/v1/bookings", { headers: student })).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/v1/bookings", {
        headers: student,
        data: { quantity: 0 },
      })
    ).status(),
  ).toBe(422);
  expect((await request.get("/api/v1/resources?limit=0")).status()).toBe(422);
  expect(
    (await request.get("/api/v1/resources/no-such-event-migration")).status(),
  ).toBe(404);
  // Sign in through NextAuth to create an isolated event through the existing staff endpoint.
  const csrf = await (await request.get("/api/auth/csrf")).json();
  await request.post("/api/auth/callback/credentials", {
    form: {
      csrfToken: csrf.csrfToken,
      username: "staff1",
      password: "pass1234",
      json: "true",
    },
  });
  const created = await request.post("/api/staff/events", {
    data: {
      eventName: "Migration concurrency check",
      venue: "Test room",
      startsAt: new Date(Date.now() + 86400000).toISOString(),
      totalSeats: 1,
    },
  });
  expect(created.status()).toBe(201);
  const event = await created.json();
  const attempts = await Promise.all(
    [1, 2].map(() =>
      request.post("/api/v1/bookings", {
        headers: student,
        data: { resourceId: event._id, quantity: 1 },
      }),
    ),
  );
  expect(attempts.map((r) => r.status()).sort()).toEqual([201, 409]);
  const booking = await attempts.find((r) => r.status() === 201)!.json();
  expect(
    (
      await request.patch(`/api/v1/bookings/${booking._id}/status`, {
        headers: student,
        data: { status: "cancelled" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.patch(`/api/v1/bookings/${booking._id}/status`, {
        headers: staff,
        data: { status: "cancelled" },
      })
    ).status(),
  ).toBe(200);
  expect(
    (await (await request.get(`/api/v1/resources/${event._id}`)).json())
      .availableSeats,
  ).toBe(1);
  expect(
    (await request.delete(`/api/staff/events/${event._id}`)).status(),
  ).toBe(200);
});
