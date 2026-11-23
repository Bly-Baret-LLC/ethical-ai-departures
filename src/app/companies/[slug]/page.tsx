import { socialMetadata } from "@/lib/social-metadata"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { getCompanyBySlug } from "@/lib/queries/companies"
import { Avatar } from "@/components/custom/Avatar"
import { getCompanyOverview } from "@/data/company-overviews"
import { getCompanyContext } from "@/data/company-context"
import { EVIDENCE_LABELS, isHeadlineCounted } from "@/lib/evidence"
import type { ProfileWithTags } from "@/lib/schemas/profile"
import { getOrganizationEventsByCompanySlug } from "@/data/organization-events"
import { OrganizationEventCard } from "@/components/custom/OrganizationEventCard"

export const revalidate = 300

interface CompanyDetailPageProps {
  params: Promise<{ slug: string }>
}

function CompanyProfileList({ profiles }: { profiles: ProfileWithTags[] }) {
  return (
    <ul className="mt-4 space-y-4">
      {profiles.map((profile) => {
        const year = new Date(profile.departureDate + "T00:00:00").getFullYear()
        return (
          <li key={profile.slug}>
            <Link
              href={`/profiles/${profile.slug}`}
              className="flex items-center gap-4 rounded-lg border border-border-light bg-surface-card px-5 py-4 hover:border-accent-amber/50"
            >
              <Avatar name={profile.name} photoUrl={profile.photoUrl} size={40} />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-primary">{profile.name}</p>
                <p className="text-sm text-text-secondary">
                  {profile.role} · {year}
                </p>
              </div>
              <span className="shrink-0 text-xs text-text-secondary">
                {EVIDENCE_LABELS[profile.motiveEvidence]}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export async function generateMetadata({
  params,
}: CompanyDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const company = await getCompanyBySlug(slug)

  if (!company) {
    return { title: "Company Not Found" }
  }

  const evidenceLinkedCount = company.profiles.filter(isHeadlineCounted).length
  const eventCount = getOrganizationEventsByCompanySlug(slug).length
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethicalaidepartures.fyi").trim()
  const canonicalUrl = `${siteUrl}/companies/${slug}`
  const title = slug === "openai"
    ? "OpenAI departures: who left and why"
    : company.profiles.length === 0 && eventCount > 0
    ? `${company.company} — Organizational Events`
    : `${company.company}: AI departures`
  const description = slug === "openai"
    ? "Explore OpenAI departures through public accounts and reporting, with linked sources, safety-team changes and separately labeled unresolved claims."
    : `Sourced records involving ${company.company}: ${evidenceLinkedCount} evidence-linked departure${evidenceLinkedCount === 1 ? "" : "s"}${eventCount > 0 ? ` and ${eventCount} documented organizational event${eventCount === 1 ? "" : "s"}` : ""}.`

  return {
    title: slug === "openai" ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    ...socialMetadata(title, description, canonicalUrl),
  }
}

export default async function CompanyDetailPage({
  params,
}: CompanyDetailPageProps) {
  const { slug } = await params
  const company = await getCompanyBySlug(slug)

  if (!company) {
    notFound()
  }

  const evidenceLinkedProfiles = company.profiles.filter(isHeadlineCounted)
  const allegedProfiles = company.profiles.filter(
    (profile) => profile.motiveEvidence === "alleged"
  )
  const organizationEvents = getOrganizationEventsByCompanySlug(slug)
  const companyContext = getCompanyContext(slug)

  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      {/* Header */}
      <h1 className="font-serif text-3xl font-semibold text-text-primary">
        {slug === "openai" ? "OpenAI departures: who left and why" : company.company}
      </h1>
      <p className="mt-2 text-lg text-text-secondary">
        {evidenceLinkedProfiles.length} {slug === "openai" ? "departure" : "evidence-linked departure"}
        {evidenceLinkedProfiles.length === 1 ? "" : "s"}
        {slug === "openai" && " linked to safety or ethics concerns"}
        {(allegedProfiles.length > 0 || organizationEvents.length > 0) && (
          <span className="text-base">
            {allegedProfiles.length > 0
              ? ` · ${allegedProfiles.length} unresolved${slug === "openai" ? " claims" : ""}`
              : ""}
            {organizationEvents.length > 0
              ? ` · ${organizationEvents.length} ${slug === "openai" ? "team change" : "organizational event"}${organizationEvents.length === 1 ? "" : "s"}`
              : ""}
          </span>
        )}
      </p>

      {/* Overview */}
      {getCompanyOverview(slug) && (
        <p className="mt-6 text-base leading-relaxed text-text-secondary">
          {getCompanyOverview(slug)}
        </p>
      )}

      {slug === "openai" && (
        <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-accent-info">
          {evidenceLinkedProfiles.length > 0 && <Link href="#departures" className="hover:underline">Departures ↓</Link>}
          {organizationEvents.length > 0 && <Link href="#team-changes" className="hover:underline">Team changes ↓</Link>}
          {allegedProfiles.length > 0 && <Link href="#unresolved" className="hover:underline">Unresolved claims ↓</Link>}
        </nav>
      )}

      {companyContext && (
        <section aria-labelledby="company-context-heading" className="mt-10">
          <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
            Company context
          </p>
          <h2 id="company-context-heading" className="mt-2 font-serif text-xl font-semibold text-text-primary">
            {companyContext.title}
          </h2>
          {companyContext.paragraphs.map(({ text, source }) => (
            <div key={source.url} className="mt-4">
              <p className="text-base leading-relaxed text-text-secondary">{text}</p>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-accent-info hover:underline"
              >
                {source.label} →
              </a>
            </div>
          ))}
          {companyContext.note && (
            <p className="mt-4 text-sm text-text-secondary">{companyContext.note}</p>
          )}
        </section>
      )}

      {/* Concern Distribution */}
      {company.concernBreakdown.length > 0 && (
        <section className="mt-8">
          <h2 className="font-serif text-xl font-semibold text-text-primary">
            {slug === "openai" ? "Concerns linked to these departures" : "Evidence-Linked Concern Breakdown"}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {company.concernBreakdown.map((concern) => (
              <Link
                key={concern.slug}
                href={`/?company=${slug}&concern=${concern.slug}`}
                className="rounded-full bg-accent-amber/10 px-3 py-1 text-sm font-medium text-accent-amber hover:bg-accent-amber/20"
              >
                {concern.name} ({concern.count})
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Evidence-linked timeline */}
      {evidenceLinkedProfiles.length > 0 && (
        <section id="departures" className="mt-10 scroll-mt-24">
          <h2 className="font-serif text-xl font-semibold text-text-primary">
            {slug === "openai" ? "Who left OpenAI" : "Evidence-Linked Departures"}
          </h2>
          {slug === "openai" && (
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              These connections come from the person&apos;s own statements or reporting.
              The label on each record shows which. They did not all leave for the same reason.
            </p>
          )}
          <CompanyProfileList profiles={evidenceLinkedProfiles} />
        </section>
      )}

      {organizationEvents.length > 0 && (
        <section id="team-changes" className="mt-10 scroll-mt-24">
          <h2 className="font-serif text-xl font-semibold text-text-primary">
            {slug === "openai" ? "Changes to OpenAI teams" : "Organizational Events"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {slug === "openai"
              ? "Changes to a team do not, on their own, explain why any individual left. They are not counted as individual departures."
              : "Team-level changes are documented separately and never establish an individual's motive or enter the departure count."}
          </p>
          <div className="mt-4 space-y-4">
            {organizationEvents.map((event) => (
              <OrganizationEventCard key={event.slug} event={event} />
            ))}
          </div>
        </section>
      )}

      {allegedProfiles.length > 0 && (
        <section id="unresolved" className="mt-10 scroll-mt-24">
          <h2 className="font-serif text-xl font-semibold text-text-primary">
            {slug === "openai" ? "Disputed or unresolved claims" : "Unresolved Allegations"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {slug === "openai"
              ? "The connection between these departures and safety or ethical concerns is disputed or unresolved. These records are not included in the departure count above."
              : "These claims are disputed or unresolved and are excluded from the primary tally."}
          </p>
          <CompanyProfileList profiles={allegedProfiles} />
        </section>
      )}

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: company.company,
          }),
        }}
      />

      {/* Back link */}
      <div className="mt-12 border-t border-border-light pt-6">
        <Link
          href="/companies"
          className="text-sm text-text-secondary hover:text-text-primary"
        >
          ← All companies
        </Link>
      </div>
    </main>
  )
}
