import { apiReachable } from "@/lib/health";
import { logged } from "@/lib/log";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export function GET(req: Request) {
  return logged(req, async (id) => {
    const up = await apiReachable(id);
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
