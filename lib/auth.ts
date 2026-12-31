import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { apiUrl, backendFetch } from "./api";
export const authOptions: NextAuthOptions = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 86400 },
  providers: [
    Credentials({
      name: "Campus account",
      credentials: {
        username: { type: "text" },
        password: { type: "password" },
      },
      async authorize(credentials, request) {
        const res = await backendFetch(apiUrl("/api/v1/auth/login"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-correlation-id": String(
              request.headers?.["x-correlation-id"] || crypto.randomUUID(),
            ),
          },
          body: JSON.stringify(credentials),
          cache: "no-store",
          signal: AbortSignal.timeout(12000),
        });
        if (res.status === 401) return null;
        if (!res.ok) throw new Error("Campus API unavailable");
        const { user, accessToken } = await res.json();
        return { ...user, accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },
};
