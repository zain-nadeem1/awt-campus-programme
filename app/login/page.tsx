import { Login } from "@/components/Login";
import { ImageIcon, ShieldCheck } from "lucide-react";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const url = (await searchParams).callbackUrl || "";
  return (
    <section className="section login-layout">
      <div className="login-visual">
        <div>
          <p className="kicker">CAMPUS PROGRAMME</p>
          <h1>Welcome back.</h1>
          <p>Your campus experiences, all in one place.</p>
        </div>
        <span>
          <ShieldCheck size={17} /> Secure campus access
        </span>
      </div>
      <div className="login-panel">
        <p className="kicker">
          <ImageIcon size={15} /> CAMPUS PASS
        </p>
        <h2>Sign in</h2>
        <p className="muted">
          Sign in to reserve a seat or manage the programme.
        </p>
        <Login
          destination={
            /^\/(dashboard|staff(?:\/events)?)(\?|$)/.test(url)
              ? url
              : "/dashboard"
          }
        />
      </div>
    </section>
  );
}
