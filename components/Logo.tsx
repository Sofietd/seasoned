import Link from "next/link";

/** Woordmerk "seasoned" met het seizoensmerk: vier kwarten, met de klok mee vanaf linksboven. */
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Seasoned, naar start">
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 10V0A10 10 0 0 0 0 10Z" style={{ fill: "var(--spring)" }} />
        <path d="M10 10V0a10 10 0 0 1 10 10Z" style={{ fill: "var(--summer)" }} />
        <path d="M10 10h10a10 10 0 0 1-10 10Z" style={{ fill: "var(--autumn)" }} />
        <path d="M10 10v10A10 10 0 0 1 0 10Z" style={{ fill: "var(--winter)" }} />
      </svg>
      seasoned
    </Link>
  );
}

export function TopBar({ right }: { right?: React.ReactNode }) {
  return (
    <header className="top">
      <Logo />
      {right ? <span className="who">{right}</span> : null}
    </header>
  );
}
