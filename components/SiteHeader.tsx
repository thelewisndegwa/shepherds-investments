import Link from "next/link";

export function SiteHeader({ current }: { current: "dashboard" | "admin" }) {
  return (
    <header className="site-header">
      <div>
        <h1>Shepherds Investments</h1>
        <p>Member contributions · amounts in Ksh</p>
      </div>
      <nav>
        {current === "dashboard" && (
          <a href="/api/export" className="nav-btn export-link" download>
            ↓ Export CSV
          </a>
        )}
        <Link href="/" className={current === "dashboard" ? "nav-btn active" : "nav-btn"}>
          Dashboard
        </Link>
      </nav>
    </header>
  );
}
