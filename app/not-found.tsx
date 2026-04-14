import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.18),transparent_30%),radial-gradient(circle_at_bottom,rgba(251,113,133,0.15),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 bg-grid bg-[size:48px_48px] opacity-10" />
      <div className="relative w-full max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-8 text-center shadow-neon backdrop-blur">
        <p className="text-xs uppercase tracking-[0.35em] text-white/45">404</p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.14em]">Page not found</h1>
        <p className="mt-4 text-white/65">This Super-Custom-Page link does not exist yet, or the username has not been claimed.</p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-2xl border border-cyan-300/35 bg-cyan-400/15 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-400/20"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
