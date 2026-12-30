"use client";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
export function Login({ destination }: { destination: string }) {
  const [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
        callbackUrl: destination,
      });
      if (result?.ok) {
        window.location.assign(destination);
        return;
      }
      setError(
        result?.error === "CredentialsSignin"
          ? "Check your username and password."
          : "Sign-in is unavailable. Try again shortly.",
      );
    } catch {
      setError("Could not reach the sign-in service.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="box stack" onSubmit={submit}>
      <label>
        Username
        <input
          autoComplete="username"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </label>
      <label>
        Password
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Signing in…" : "Sign in ↗"}</button>
      <fieldset>
        <legend>Try a demo account</legend>
        {["student1", "staff1"].map((u) => (
          <button
            type="button"
            className="outline"
            key={u}
            onClick={() => {
              setUsername(u);
              setPassword("pass1234");
            }}
          >
            {u}
          </button>
        ))}
      </fieldset>
    </form>
  );
}
