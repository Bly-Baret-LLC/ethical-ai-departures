import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="border-t border-border-light bg-surface-primary">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-text-secondary">
          September 2026 update: The headline count now reflects a stricter
          person-level evidence standard.{" "}
          <Link
            href="/corrections"
            prefetch={false}
            className="underline underline-offset-2 transition-colors hover:text-text-primary"
          >
            What changed →
          </Link>
        </p>
        <Link
          href="/about"
          prefetch={false}
          className="shrink-0 text-xs font-medium text-text-secondary underline-offset-2 transition-colors hover:text-text-primary hover:underline"
        >
          How we decide who&apos;s included →
        </Link>
      </div>
      <nav
        aria-label="Research resources"
        className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-6 pb-6 text-xs text-text-secondary"
      >
        <Link href="/editorial-standards" className="underline underline-offset-2">Editorial standards</Link>
        <Link href="/concerns" className="underline underline-offset-2">Explore concerns</Link>
        <Link href="/widgets" className="underline underline-offset-2">Embed our data</Link>
        <a href="/publications/feed.xml" className="underline underline-offset-2">
          Prediction resolutions RSS
        </a>
      </nav>
    </footer>
  )
}
