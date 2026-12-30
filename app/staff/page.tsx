import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { Desk } from "@/components/Desk";
export default async function Staff() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "staff") redirect("/dashboard");
  return (
    <section className="section">
      <Desk staff />
    </section>
  );
}
