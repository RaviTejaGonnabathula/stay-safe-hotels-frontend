import Link from "next/link";

export function Header() {
  return (
    <header className="site-header">
      <Link tabIndex={0} className="brand" href="/">
        Stay Safe <span>Hotels</span>
      </Link>
      <nav aria-label="Primary">
        <Link tabIndex={0} href="/search">Find a hotel</Link>
      </nav>
    </header>
  );
}
