import { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { revalidatePath } from "next/cache";
import { apiUrl, backendFetch } from "@/lib/api";
import { logged } from "@/lib/log";

type Context = { params: Promise<{ id?: string[] }> };
async function handle(req: NextRequest, ctx: Context) {
  return logged(req, async (correlationId) => {
    const token = await getToken({ req });
    if (!token)
      return Response.json(
        { message: "Sign in to continue." },
        { status: 401 },
      );
    if (token.role !== "staff")
      return Response.json(
        { message: "Staff access required." },
        { status: 403 },
      );
    const ids = (await ctx.params).id || [];
    const item = req.method === "PUT" || req.method === "DELETE";
    if (
      ids.length !== (item ? 1 : 0) ||
      (item && !/^[a-zA-Z0-9_-]+$/.test(ids[0]))
    ) {
      return Response.json(
        { message: "Unknown event action." },
        { status: 404 },
      );
    }
    const result = await backendFetch(
      apiUrl("/api/events" + (item ? "/" + ids[0] : "")),
      {
        method: req.method,
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
        headers: {
          authorization: "Bearer " + token.accessToken,
          "content-type": "application/json",
          "x-correlation-id": correlationId,
        },
        body: ["POST", "PUT"].includes(req.method)
          ? await req.text()
          : undefined,
      },
    );
    const data = await result.json();
    if (result.ok && req.method !== "GET") {
      revalidatePath("/resources/" + (item ? ids[0] : data._id));
      revalidatePath("/resources");
    }
    return Response.json(data, { status: result.status });
  });
}
export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
