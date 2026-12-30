import { apiUrl } from "@/lib/api";
import { logged } from "@/lib/log";
export const dynamic = "force-dynamic";
export function GET(req: Request) {
  return logged(req, async (id) => {
    let up = false;
    try {
      const r = await fetch(apiUrl("/api/health"), {
        headers: { "x-correlation-id": id },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      up = r.ok && (await r.json()).status === "ok";
    } catch {}
    return Response.json(
      {
        status: up ? "healthy" : "degraded",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        dependencies: { api: up ? "up" : "down" },
      },
      { status: up ? 200 : 503 },
    );
  });
}
