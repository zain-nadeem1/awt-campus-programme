"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarDays, Ticket } from "lucide-react";
export function WorkspaceNav({ staff }: { staff: boolean }) {
  const path = usePathname();
  return (
    <nav className="workspace-nav" aria-label="Workspace">
      <span className="kicker">WORKSPACE</span>
      {(staff
        ? [
            { href: "/staff", label: "Reservations", Icon: LayoutDashboard },
            {
              href: "/staff/events",
              label: "Manage events",
              Icon: CalendarDays,
            },
          ]
        : [
            { href: "/dashboard", label: "My passes", Icon: Ticket },
            { href: "/resources", label: "Explore events", Icon: CalendarDays },
          ]
      ).map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
        >
          <Icon size={18} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
