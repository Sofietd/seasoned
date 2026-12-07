"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Outfits en Check volgen in latere fases.
const TABS = [
  {
    href: "/shop",
    label: "Shop",
    icon: (
      <>
        <path d="M5 8h14l-1 12H6Z" />
        <path d="M9 8a3 3 0 0 1 6 0" />
      </>
    ),
  },
  {
    href: "/paspoort",
    label: "Paspoort",
    icon: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </>
    ),
  },
  {
    href: "/profiel",
    label: "Profiel",
    icon: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c1-4 4-6 7-6s6 2 7 6" />
      </>
    ),
  },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Hoofdmenu">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={path.startsWith(t.href) ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{t.icon}</svg>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
