/** @jest-environment node */
import { apiReachable } from "@/lib/health";

const originalFetch = global.fetch;
const originalBase = process.env.API_BASE_URL;
beforeEach(() => { process.env.API_BASE_URL = "http://localhost:4100"; });
afterEach(() => {
  global.fetch = originalFetch;
  if (originalBase === undefined) delete process.env.API_BASE_URL;
  else process.env.API_BASE_URL = originalBase;
  jest.useRealTimers();
});

test("health probe recovers from a wake-up 502 and forwards correlation ID", async () => {
  const fetcher = jest.fn()
    .mockResolvedValueOnce(new Response("Starting", { status: 502 }))
    .mockResolvedValueOnce(Response.json({ status: "ok" }));
  global.fetch = fetcher;
  expect(await apiReachable("exam-FA23-BCS-111", 1000, 1)).toBe(true);
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(fetcher.mock.calls[1][1].headers["x-correlation-id"]).toBe("exam-FA23-BCS-111");
});

test("persistent gateway errors stop at the probe deadline", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn().mockImplementation(async () => new Response("Unavailable", { status: 503 }));
  const result = apiReachable("outage", 45000, 2000);
  await jest.advanceTimersByTimeAsync(45000);
  expect(await result).toBe(false);
});

test("a successful HTTP response with unhealthy storage is not healthy", async () => {
  global.fetch = jest.fn().mockResolvedValue(Response.json({ status: "degraded" }));
  expect(await apiReachable("storage")).toBe(false);
});

test("health probe recovers from a transient network error", async () => {
  global.fetch = jest.fn().mockRejectedValueOnce(new Error("connection reset"))
    .mockResolvedValueOnce(Response.json({ status: "ok" }));
  expect(await apiReachable("network", 1000, 1)).toBe(true);
});
