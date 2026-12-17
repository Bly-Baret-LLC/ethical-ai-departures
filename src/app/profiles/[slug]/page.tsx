import { CompanyRecords } from "@/components/custom/CompanyRecords"
import { companySlug } from "@/lib/queries/companies"
import { searchTitle } from "@/lib/social-metadata"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { getProfileBySlug } from "@/lib/queries/profiles"
import { profileSearchCopy } from "@/data/profile-search-copy"
import { concernHref } from "@/data/concern-guides"
import {
  profileTitle,
  EVIDENCE_LABELS,
  DEPARTURE_TYPE_LABELS,
} from "@/lib/evidence"
import { getPredictions } from "@/lib/queries/predictions"
import { Avatar } from "@/components/custom/Avatar"
import { SourceTooltip } from "@/components/custom/SourceTooltip"
import { ShareButtons } from "@/components/custom/ShareButtons"
import { PredictionStatusBadge } from "@/components/custom/PredictionStatusBadge"
import { EmailSignup } from "@/components/custom/EmailSignup"
import { SupportAppeal } from "@/components/custom/SupportAppeal"
import {
  RECORD_KIND_LABELS,
  forecastSummaryLine,
  isForecast,
} from "@/lib/forecasts"

// ISR: 5-minute revalidation
export const revalidate = 300

interface ProfileDetailPageProps {
  params: Promise<{ slug: string }>
}

function seoTitleForProfile(
  profile: { slug: string; name: string; company: string },
  year: number | null
): string {
  if (profileSearchCopy[profile.slug]) return profileSearchCopy[profile.slug].title

  if (profile.slug === "jacob-coxon") {
    return "Jacob Coxon resigns from Anthropic over AI safety concerns"
  }

  if (profile.slug === "bilal-chughtai") {
    return "Bilal Chughtai resigns from Google DeepMind over AI safety concerns"
  }

  if (profile.slug === "joe-benton") {
    return "Joe Benton leaves Anthropic over AI safety concerns"
  }

  if (profile.slug === "josh-engels") {
    return "Josh Engels leaves Google DeepMind over AI safety concerns"
  }

  if (profile.slug === "robert-ocallahan") {
    return "Robert O'Callahan resigns from Google DeepMind over AI safety concerns"
  }

  if (profile.slug === "david-robinson") {
    return "David Robinson resigns from OpenAI over AI safety concerns"
  }

  return profileTitle(profile.name, profile.company, year)
}

export async function generateMetadata({
  params,
}: ProfileDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const profile = await getProfileBySlug(slug)

  if (!profile) {
    return { title: "Profile Not Found" }
  }

  const year = profile.departureDate ? Number(profile.departureDate.slice(0, 4)) : null
  const primaryConcern = profile.concernTags[0]?.name ?? "safety concerns"

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethicalaidepartures.fyi").trim()
  const ogParams = new URLSearchParams({
    type: "profile",
    name: profile.name,
    company: profile.company,
    summary: profile.statedReason?.slice(0, 240) ?? "",
  })

  const evidenceClause =
    profile.motiveEvidence === "direct" || profile.motiveEvidence === "reported"
      ? `linked to ${primaryConcern.toLowerCase()}`
      : profile.motiveEvidence === "alleged"
        ? `with an unresolved allegation concerning ${primaryConcern.toLowerCase()}`
        : "documented for context"

  const title = seoTitleForProfile(profile, year)
  const description =
    profileSearchCopy[profile.slug]?.description ??
    profile.seoDescription ??
    `${profile.name} departed ${profile.company}${year === null ? "" : ` in ${year}`}, ${evidenceClause}. Sourced account with evidence labels, linked statements, and papers.`
  const canonicalUrl = `${siteUrl}/profiles/${profile.slug}`

  return {
    title: searchTitle(title),
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      siteName: "Ethical AI Departures",
      title,
      description,
      url: canonicalUrl,
      publishedTime: profile.createdAt,
      modifiedTime: profile.updatedAt,
      images: [`${siteUrl}/api/og?${ogParams}`],
    },
    twitter: {
      title,
      description,
      card: "summary_large_image",
      images: [`${siteUrl}/api/og?${ogParams}`],
    },
  }
}

export default async function ProfileDetailPage({
  params,
}: ProfileDetailPageProps) {
  const { slug } = await params
  const profile = await getProfileBySlug(slug)
  const predictions = profile
    ? await getPredictions().then((preds) =>
        preds.filter((p) => p.profileSlug === slug)
      ).catch(() => [])
    : []

  if (!profile) {
    notFound()
  }

  const year = profile.departureDate ? Number(profile.departureDate.slice(0, 4)) : null
  const evidenceViewParam =
    profile.motiveEvidence === "alleged" ? "&evidence=alleged" : ""
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethicalaidepartures.fyi").trim()
  const canonicalUrl = `${siteUrl}/profiles/${profile.slug}`
  const seoTitle = seoTitleForProfile(profile, year)
  const seoDescription =
    profileSearchCopy[profile.slug]?.description ??
    profile.seoDescription ??
    `${profile.name} departed ${profile.company}${year === null ? "" : ` in ${year}`}. Read the sourced, evidence-labeled account.`

  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Avatar name={profile.name} photoUrl={profile.photoUrl} size={64} />
        <div className="min-w-0">
          <h1 className="font-serif text-3xl font-semibold text-text-primary">
            {profile.name}
          </h1>
          <p className="mt-1 break-words text-lg text-text-secondary">
            {profile.role} · <Link
              href={`/companies/${companySlug(profile.company)}`}
              className="underline decoration-border-light underline-offset-4 hover:text-text-primary"
            >{profile.company}</Link> · {year ?? "Date uncertain"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border-light bg-surface-secondary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
              {DEPARTURE_TYPE_LABELS[profile.departureType]}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                profile.motiveEvidence === "direct" || profile.motiveEvidence === "reported"
                  ? "bg-accent-amber/10 text-accent-amber"
                  : profile.motiveEvidence === "alleged"
                    ? "bg-accent-red/10 text-accent-red"
                    : "bg-surface-secondary text-text-secondary"
              }`}
            >
              {EVIDENCE_LABELS[profile.motiveEvidence]}
            </span>
            {profile.motiveEvidence === "alleged" && profile.claimStatus && (
              <span className="text-xs text-text-secondary">
                Claim status: {profile.claimStatus}
              </span>
            )}
          </div>
          {profile.lastReviewedAt && (
            <p className="mt-2 text-xs text-text-secondary">
              Evidence reviewed{" "}
              <time dateTime={profile.lastReviewedAt}>
                {new Date(`${profile.lastReviewedAt}T00:00:00`).toLocaleDateString(
                  "en-US",
                  { year: "numeric", month: "long", day: "numeric" }
                )}
              </time>
            </p>
          )}
        </div>
      </div>

      {/* Stated Reason */}
      {profile.statedReason && (
        <section className="mt-8" aria-labelledby="what-happened-heading">
          <h2
            id="what-happened-heading"
            className="font-serif text-xl font-semibold text-text-primary"
          >
            {profile.slug === "jacob-coxon"
              ? "Jacob Coxon’s resignation from Anthropic"
              : "What happened"}
          </h2>
          <p className="mt-3 border-l-[3px] border-accent-amber pl-4 text-lg leading-relaxed text-text-secondary">
            {profile.statedReason}
          </p>
        </section>
      )}

      {profile.departureDateNote && (
        <p className="mt-3 text-sm text-text-secondary">
          {profile.departureDateNote}
        </p>
      )}

      {profile.motiveQuote && (
        <figure className="mt-6 rounded-lg border border-border-light bg-surface-card px-5 py-4">
          <blockquote className="font-serif text-lg text-text-primary">
            &ldquo;{profile.motiveQuote}&rdquo;
          </blockquote>
          <figcaption className="mt-2 text-sm text-text-secondary">
            First-party departure statement
          </figcaption>
        </figure>
      )}

      {/* Editorial Context */}
      {profile.departureContext && (
        <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-text-secondary">
          {profile.departureContext}
        </p>
      )}

      {/* Correction history */}
      {profile.correctionNote && (
        <p className="mt-4 rounded-md border border-border-light bg-surface-secondary px-4 py-3 text-sm leading-relaxed text-text-secondary">
          <span className="font-medium text-text-primary">Correction: </span>
          {profile.correctionNote}
        </p>
      )}

      {/* Concern Tags */}
      {profile.concernTags.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {profile.concernTags.map((tag) => (
            <Link
              key={tag.id}
              href={concernHref(tag.slug, evidenceViewParam)}
              className="rounded-full bg-accent-amber/10 px-3 py-1 text-sm font-medium text-accent-amber hover:bg-accent-amber/20"
            >
              {tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* Sources */}
      {profile.sources.length > 0 && (
        <section id="sources" className="mt-10 scroll-mt-6">
          <h2 className="font-serif text-xl font-semibold text-text-primary">
            Sources
          </h2>
          <ul className="mt-4 space-y-3">
            {profile.sources.map((source) => (
              <li key={source.id}>
                <SourceTooltip url={source.url}>
                  <span className="text-accent-info underline hover:text-accent-info/80">
                    {source.title ?? source.url}
                    <span className="ml-1 text-xs text-text-secondary" aria-hidden="true">
                      ⤴
                    </span>
                  </span>
                </SourceTooltip>
                {source.platform && (
                  <span className="ml-2 text-xs text-text-secondary">
                    {source.platform}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <SupportAppeal placement="profile" />

      {/* Key Publications */}
      {profile.publications.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-xl font-semibold text-text-primary">
            Key Publications
          </h2>
          <ul className="mt-4 space-y-4">
            {profile.publications.map((pub) => (
              <li key={pub.id} className="rounded-lg border border-border-light bg-surface-card px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {pub.url ? (
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-accent-info hover:underline"
                      >
                        {pub.title}
                        <span className="ml-1 text-xs" aria-hidden="true">
                          ⤴
                        </span>
                      </a>
                    ) : (
                      <span className="font-medium text-text-primary">
                        {pub.title}
                      </span>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-text-secondary">
                      {pub.publisher && <span>{pub.publisher}</span>}
                      {pub.publisher && pub.publishedDate && (
                        <span aria-hidden="true">&middot;</span>
                      )}
                      {pub.publishedDate && (
                        <time>
                          {new Date(pub.publishedDate + "T00:00:00").toLocaleDateString(
                            undefined,
                            { year: "numeric", month: "short" }
                          )}
                        </time>
                      )}
                      {pub.publicationType && (
                        <>
                          <span aria-hidden="true">&middot;</span>
                          <span className="rounded-full bg-surface-secondary px-2 py-0.5 text-xs">
                            {pub.publicationType.replace("_", " ")}
                          </span>
                        </>
                      )}
                    </div>
                    {pub.abstract && (
                      <p className="mt-2 text-sm text-text-secondary">
                        {pub.abstract}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Forecasts and warnings */}
      {predictions.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-xl font-semibold text-text-primary">
            Forecasts &amp; Warnings
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            {forecastSummaryLine(predictions)}
          </p>
          <ul className="mt-4 space-y-3">
            {predictions.map((pred) => (
              <li
                key={pred.id}
                className="rounded-lg border border-border-light bg-surface-card px-5 py-4"
              >
                <div className="flex items-start gap-2">
                  {isForecast(pred) ? (
                    <PredictionStatusBadge status={pred.status} />
                  ) : (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-border-light px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                      {RECORD_KIND_LABELS[pred.recordKind]}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-text-primary text-sm leading-snug">
                      {pred.title}
                    </p>
                    {pred.sourceQuote && (
                      <p className="mt-1.5 text-sm italic text-text-secondary line-clamp-2">
                        &ldquo;{pred.sourceQuote}&rdquo;
                      </p>
                    )}
                    {isForecast(pred) &&
                      pred.resolutionRationale &&
                      pred.status !== "open" && (
                      <div className="mt-2 rounded-md bg-surface-secondary/50 px-3 py-2">
                        <p className="text-xs text-text-secondary">
                          {pred.resolutionRationale}
                        </p>
                        {pred.resolutionEvidenceUrl && (
                          <a
                            href={pred.resolutionEvidenceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent-red/80 hover:text-accent-red hover:underline"
                          >
                            View evidence ⤴
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CompanyRecords company={profile.company} currentSlug={profile.slug} />

      {/* Share */}
      <div className="mt-8">
        <ShareButtons
          url={`${(process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethicalaidepartures.fyi").trim()}/profiles/${profile.slug}`}
          twitterText={`${profile.name} — departure from ${profile.company}. Read the sourced, evidence-labeled account on @WarningCollect:`}
        />
      </div>

      <div className="mt-10">
        <EmailSignup placement="profile" />
      </div>

      {/* JSON-LD: the page is an editorial record about the person. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: seoTitle,
            description: seoDescription,
            mainEntityOfPage: canonicalUrl,
            url: canonicalUrl,
            datePublished: profile.createdAt,
            dateModified: profile.updatedAt,
            author: {
              "@type": "Organization",
              name: "Ethical AI Departures",
              url: siteUrl,
            },
            publisher: {
              "@type": "Organization",
              name: "Ethical AI Departures",
              url: siteUrl,
            },
            about: {
              "@type": "Person",
              name: profile.name,
              jobTitle: profile.role,
              description: `${profile.role}, formerly at ${profile.company}`,
              url: canonicalUrl,
            },
            image: `${siteUrl}/api/og?type=profile&name=${encodeURIComponent(profile.name)}&company=${encodeURIComponent(profile.company)}`,
          }),
        }}
      />

      {/* Back link */}
      <div className="mt-12 border-t border-border-light pt-6">
        <Link
          href="/"
          className="text-sm text-text-secondary hover:text-text-primary"
        >
          ← Back to all profiles
        </Link>
      </div>
    </main>
  )
}
