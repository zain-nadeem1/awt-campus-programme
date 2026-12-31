import { backendFetch } from "./api";
export async function apiReachable(correlationId: string): Promise<boolean> {
  const response = await backendFetch("/api/health", {
    headers: { "x-correlation-id": correlationId },
  });
  return response.ok && (await response.json()).status === "ok";
}
