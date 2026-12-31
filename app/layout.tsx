import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import "./programme.css";
import "./workspace.css";
import "./luxury.css";
import { RoleNav } from "@/components/RoleNav";
import { Aperture, Activity } from "lucide-react";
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
            <RoleNav />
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
            <a className="status-link" href="/api/health">
              <Activity size={15} aria-hidden />
              System status
            </a>
            <span>Muhammad Zain Nadeem · FA23-BCS-111</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
