import { NextRequest } from "next/server";
import { backendFetch } from "@/lib/api";
import { logged } from "@/lib/log";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function handle(req: NextRequest) {
  return logged(req, async () =>
    backendFetch(req.nextUrl.pathname + req.nextUrl.search, {
      method: req.method,
      headers: req.headers,
      body: ["GET", "HEAD"].includes(req.method) ? undefined : await req.text(),
    }),
  );
}
export { handle as GET, handle as POST, handle as PATCH };
