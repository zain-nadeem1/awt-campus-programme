import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import "./programme.css";
import { Aperture, Ticket } from "lucide-react";
export const metadata: Metadata = {
  title: {
    default: "Campus Programme · CUI",
    template: "%s · Campus Programme",
  },
  description:
    "Browse campus events and reserve your seat at COMSATS University Islamabad.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <header>
          <nav className="wrap nav">
            <Link href="/" className="wordmark">
              <span aria-hidden="true" className="mark">
                <Aperture size={28} />
              </span>{" "}
              Campus Programme
            </Link>
            <div className="navlinks">
              <Link href="/resources">Events</Link>
              <Link className="navpass" href="/dashboard">
                <Ticket size={16} aria-hidden /> My pass
              </Link>
            </div>
          </nav>
        </header>
        <main id="content" className="wrap">
          {children}
        </main>
        <footer>
          <div className="wrap foot">
            <span>
              Campus Programme <b> / </b> CUI
            </span>
            <span>Muhammad Zain Nadeem · FA23-BCS-111</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
