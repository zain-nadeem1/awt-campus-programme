"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SessionProvider, useSession, signOut } from "next-auth/react";
import {
  CalendarDays,
  Ticket,
  LayoutDashboard,
  LogIn,
  LogOut,
} from "lucide-react";
function Links() {
  const { data: session, status } = useSession();
  const path = usePathname();
  const staff = session?.user.role === "staff";
  const links = [
    { href: "/resources", label: "Events", icon: CalendarDays },
    ...(staff
      ? [
          { href: "/staff", label: "Reservations", icon: LayoutDashboard },
          { href: "/staff/events", label: "Manage events", icon: CalendarDays },
        ]
      : session
        ? [{ href: "/dashboard", label: "My pass", icon: Ticket }]
        : []),
  ];
  return (
    <div className="navlinks">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            path === href ||
            (href === "/resources" && path.startsWith(href + "/"))
              ? "page"
              : undefined
          }
        >
          <Icon size={16} aria-hidden />
          {label}
        </Link>
      ))}
      {status === "unauthenticated" && (
        <Link
          className="nav-auth"
          href="/login"
          aria-current={path === "/login" ? "page" : undefined}
        >
          <LogIn size={16} aria-hidden />
          Sign in
        </Link>
      )}
      {session && (
        <button
          className="outline nav-signout"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut size={15} aria-hidden />
          Sign out
        </button>
      )}
    </div>
  );
}
export function RoleNav() {
  return (
    <SessionProvider>
      <Links />
    </SessionProvider>
  );
}
