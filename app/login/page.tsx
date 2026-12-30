import { Login } from "@/components/Login";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const url = (await searchParams).callbackUrl || "";
  return (
    <section className="section split">
      <div>
        <p className="kicker">CAMPUS PASS</p>
        <h1>Welcome back.</h1>
        <p className="intro">
          Sign in to reserve a seat or manage the programme.
        </p>
      </div>
      <Login
        destination={
          /^\/(dashboard|staff(?:\/events)?)(\?|$)/.test(url)
            ? url
            : "/dashboard"
        }
      />
    </section>
  );
}
