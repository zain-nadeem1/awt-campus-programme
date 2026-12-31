/** @jest-environment node */
import { apiReachable } from "@/lib/health";
import { backendFetch } from "@/lib/api";
jest.mock("@/lib/api", () => ({ backendFetch: jest.fn() }));
const request = jest.mocked(backendFetch);
afterEach(() => jest.resetAllMocks());
test("health checks the integrated backend and forwards correlation ID", async () => {
  request.mockResolvedValue(Response.json({ status: "ok" }));
  expect(await apiReachable("exam-FA23-BCS-111")).toBe(true);
  expect(request).toHaveBeenCalledWith("/api/health", {
    headers: { "x-correlation-id": "exam-FA23-BCS-111" },
  });
});
test("database failures are unhealthy", async () => {
  request.mockResolvedValue(
    Response.json({ message: "Unavailable" }, { status: 503 }),
  );
  expect(await apiReachable("failure")).toBe(false);
});
test("an unhealthy payload is not reported as healthy", async () => {
  request.mockResolvedValue(Response.json({ status: "degraded" }));
  expect(await apiReachable("failure")).toBe(false);
});
