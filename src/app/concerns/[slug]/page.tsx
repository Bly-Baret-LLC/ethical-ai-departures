import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { concernGuides, getConcernGuide } from "@/data/concern-guides"
import { getConcernBySlug } from "@/lib/queries/concerns"
import { EVIDENCE_LABELS } from "@/lib/evidence"
import type { ProfileWithTags } from "@/lib/schemas/profile"

export const revalidate = 300
// Only authored guides are public routes; unknown topics must return a real 404.
export const dynamicParams = false

interface PageProps {
  params: Promise<{ slug: string }>
}

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethicalaidepartures.fyi").trim()

export function generateStaticParams() {
  return concernGuides.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const guide = getConcernGuide(slug)
  if (!guide) return { title: "Concern Not Found", robots: { index: false } }
  const url = `${siteUrl}/concerns/${guide.slug}`
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url,
      type: "website",
      images: [`${siteUrl}/api/og`],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
      images: [`${siteUrl}/api/og`],
    },
  }
}

function RecordList({ profiles }: { profiles: ProfileWithTags[] }) {
  return (
    <ul className="mt-4 divide-y divide-border-light">
      {profiles.map((profile) => (
        <li key={profile.slug} className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2 py-4">
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-semibold text-text-primary">
              <Link href={`/profiles/${profile.slug}`} className="underline decoration-border-light underline-offset-4 hover:text-accent-amber">
                {profile.name}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-text-secondary">{profile.company} · {EVIDENCE_LABELS[profile.motiveEvidence]}</p>
          </div>
          <Link href={`/profiles/${profile.slug}#sources`} className="shrink-0 text-xs text-text-secondary underline underline-offset-4 hover:text-text-primary">
            Account &amp; sources →
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default async function ConcernPage({ params }: PageProps) {
  const { slug } = await params
  const concern = await getConcernBySlug(slug)
  if (!concern) notFound()
  const { guide, evidenceLinked, alleged } = concern
  const related = concernGuides.filter((item) => item.slug !== slug)
  const url = `${siteUrl}/concerns/${slug}`

  return (
    <main id="main-content" className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-sm text-text-secondary">
        <Link href="/" className="hover:underline">Home</Link>
        {" / "}<Link href="/concerns" className="hover:underline">Concerns</Link>
        {" / "}<span aria-current="page">{guide.name}</span>
      </nav>
      <p className="mt-6 text-xs font-medium uppercase tracking-widest text-accent-red">Explore departures by concern</p>
      <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-text-primary sm:text-4xl">{guide.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-text-secondary">{guide.introduction}</p>
      <Link href="/" className="mt-5 inline-block text-sm font-medium text-accent-amber underline underline-offset-4">
        Explore the full tracker →
      </Link>

      <section id="profiles" aria-labelledby="evidence-heading" className="mt-8 scroll-mt-6 border-t border-border-light pt-6">
        <h2 id="evidence-heading" className="font-serif text-xl font-semibold text-text-primary">
          {evidenceLinked.length} departure{evidenceLinked.length === 1 ? "" : "s"} in this category
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Part of the full EAD tracker, not an additional total. People may appear in more than one category.
        </p>
        {evidenceLinked.length > 0 ? <RecordList profiles={evidenceLinked} /> : (
          <p className="mt-4 text-sm text-text-secondary">No departures are currently listed in this category.</p>
        )}
      </section>

      {alleged.length > 0 && (
        <section id="allegations" aria-labelledby="allegations-heading" className="mt-8 border-t border-border-light pt-6">
          <h2 id="allegations-heading" className="font-serif text-xl font-semibold text-text-primary">Unresolved allegations</h2>
          <p className="mt-2 text-sm text-text-secondary">These claims remain disputed or unresolved and are excluded from the count above.</p>
          <RecordList profiles={alleged} />
        </section>
      )}

      <p className="mt-6 text-sm leading-relaxed text-text-secondary">
        The count includes departures linked to this concern by the person’s own statements or independent reporting.{" "}
        <Link href="/editorial-standards#evidence-categories" className="underline underline-offset-4">How we assess the evidence</Link>.
      </p>
      <nav aria-label="Related concerns" className="mt-8 flex flex-wrap gap-x-5 gap-y-3 border-t border-border-light pt-5 text-sm">
        {related.map((item) => <Link key={item.slug} href={`/concerns/${item.slug}`} className="text-accent-amber underline underline-offset-4">{item.name}</Link>)}
        <Link href="/" className="text-accent-amber underline underline-offset-4">Full tracker →</Link>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Concerns", item: `${siteUrl}/concerns` },
          { "@type": "ListItem", position: 3, name: guide.name, item: url },
        ],
      }).replace(/</g, "\\u003c") }} />
    </main>
  )
}
