import { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { apiUrl, backendFetch } from "@/lib/api";
import { logged } from "@/lib/log";
type Context = { params: Promise<{ action?: string[] }> };
async function handle(req: NextRequest, ctx: Context) {
  return logged(req, async (id) => {
    const token = await getToken({ req });
    if (!token)
      return Response.json(
        { message: "Sign in to continue." },
        { status: 401 },
      );
    const parts = (await ctx.params).action || [];
    const staff =
      req.method === "PATCH" || (req.method === "GET" && parts[0] === "staff");
    if (token.role !== (staff ? "staff" : "student"))
      return Response.json({ message: "Access denied." }, { status: 403 });
    let path = "/api/v1/bookings";
    if (
      req.method === "GET" &&
      parts.length === 1 &&
      ["mine", "staff"].includes(parts[0])
    )
      path += staff ? "" : "/mine";
    else if (
      req.method === "PATCH" &&
      parts.length === 2 &&
      parts[1] === "status"
    )
      path += "/" + encodeURIComponent(parts[0]) + "/status";
    else if (req.method !== "POST" || parts.length)
      return Response.json({ message: "Unknown action" }, { status: 404 });
    const res = await backendFetch(apiUrl(path), {
      method: req.method,
      headers: {
        authorization: "Bearer " + token.accessToken,
        "content-type": "application/json",
        "x-correlation-id": id,
      },
      body: req.method === "GET" ? undefined : await req.text(),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return Response.json(await res.json(), { status: res.status });
  });
}
export { handle as GET, handle as POST, handle as PATCH };
