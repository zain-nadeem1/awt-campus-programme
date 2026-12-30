import { Desk } from "@/components/Desk";
import { catalogue } from "@/lib/api";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "student") redirect("/staff");
  const first = await catalogue("page=1&limit=100");
  const events = first.data;
  for (let page = 2; page <= first.meta.totalPages; page++)
    events.push(...(await catalogue("page=" + page + "&limit=100")).data);
  return (
    <section className="section">
      <Desk events={events} initial={(await searchParams).event} />
    </section>
  );
}
