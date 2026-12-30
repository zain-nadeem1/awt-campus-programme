import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
export async function middleware(req: NextRequest) {
  const headers = new Headers(req.headers);
  const id = headers.get("x-correlation-id") || crypto.randomUUID();
  headers.set("x-correlation-id", id);
  let response = NextResponse.next({ request: { headers } });
  const path = req.nextUrl.pathname;
  if (
    ["/dashboard", "/staff"].some(
      (prefix) => path === prefix || path.startsWith(prefix + "/"),
    )
  ) {
    const token = await getToken({ req });
    if (!token) {
      const url = new URL("/login", req.url);
      url.searchParams.set("callbackUrl", path + req.nextUrl.search);
      response = NextResponse.redirect(url);
    } else if (path.startsWith("/staff") && token.role !== "staff") {
      response = NextResponse.redirect(new URL("/dashboard", req.url));
    } else if (path.startsWith("/dashboard") && token.role === "staff") {
      response = NextResponse.redirect(new URL("/staff", req.url));
    }
  }
  response.headers.set("x-correlation-id", id);
  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
