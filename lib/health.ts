import { apiUrl } from "./api";

// Render can return a transient 502 while waking, before the request times out.
// Bound the whole probe so an unavailable dependency still yields HTTP 503.
export async function apiReachable(
  correlationId: string,
  timeoutMs = 45000,
  retryDelayMs = 2000,
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(apiUrl("/api/health"), {
        headers: { "x-correlation-id": correlationId },
        cache: "no-store",
        signal: AbortSignal.timeout(Math.max(1, deadline - Date.now())),
      });
      if (response.ok) return (await response.json()).status === "ok";
      if (![502, 503, 504].includes(response.status)) return false;
    } catch {
      // Retry transient connection failures within the same deadline.
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    await new Promise((resolve) =>
      setTimeout(resolve, Math.min(retryDelayMs, remaining)),
    );
  }
  return false;
}
