import Link from "next/link";
import { WorkspaceNav } from "@/components/WorkspaceNav";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { EventManager } from "@/components/EventManager";

export default async function StaffEvents() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/staff/events");
  if (session.user.role !== "staff") redirect("/dashboard");
  return (
    <section className="section workspace-shell">
      <WorkspaceNav staff />
      <div className="workspace">
        <Link href="/staff">← Reservation desk</Link>
        <p className="kicker mt-6">STAFF ADMINISTRATION</p>
        <h1>Manage events</h1>
        <EventManager />
      </div>
    </section>
  );
}
