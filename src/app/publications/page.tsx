import { socialMetadata, searchTitle } from "@/lib/social-metadata"
import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { RECORD_KIND_LABELS } from "@/lib/forecasts"
import {
  getPublicationsWithProfiles,
  getPublicationCountsByConcern,
} from "@/lib/queries/publications"
import { getPredictions } from "@/lib/queries/predictions"
import type { PublicationWithProfile } from "@/lib/schemas/publication"
import type { PredictionWithProfile } from "@/lib/schemas/prediction"
import { PublicationsTabs } from "@/components/custom/PublicationsTabs"
import { PredictionSpotlight } from "@/components/custom/PredictionSpotlight"

export const revalidate = 300

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethicalaidepartures.fyi").trim()

export const metadata: Metadata = {
  title: searchTitle("AI Safety Writings, Forecasts & Warnings"),
  description: "Papers, essays, reports, forecasts, and public warnings from people in the Ethical AI Departures record.",
  alternates: {
    canonical: `${siteUrl}/publications`,
    types: {
      "application/rss+xml": `${siteUrl}/publications/feed.xml`,
    },
  },
  ...socialMetadata("AI Safety Writings, Forecasts & Warnings", "Papers, essays, reports, forecasts, and public warnings from people in the Ethical AI Departures record.", "/publications"),
}

export default async function ThemesAndWritingsPage() {
  let publications: PublicationWithProfile[] = []
  let pubCountsByConcern: { tagName: string; tagSlug: string; count: number }[] = []
  let predictions: PredictionWithProfile[] = []

  try {
    ;[publications, pubCountsByConcern, predictions] =
      await Promise.all([
        getPublicationsWithProfiles(),
        getPublicationCountsByConcern(),
        getPredictions(),
      ])
  } catch {
    // Graceful fallback
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="font-serif text-3xl font-semibold text-text-primary">
        Publications
      </h1>

      <div className="mt-6 space-y-4 text-text-secondary leading-relaxed">
        <p>
          Papers, essays, and books on AI’s risks, impacts, and governance,
          by people in the record.
        </p>
      </div>

      <Suspense>
        <PublicationsTabs
          publications={publications}
          concernCounts={pubCountsByConcern}
          predictions={predictions}
          spotlight={<PredictionSpotlight predictions={predictions} />}
        />
      </Suspense>

      {predictions.length > 0 && (
        <details className="mt-10 border-t border-border-light pt-5">
          <summary className="cursor-pointer font-serif text-lg font-semibold text-text-primary">
            Browse all forecasts &amp; warnings
          </summary>
          <ul className="mt-4 divide-y divide-border-light">
            {predictions.map((prediction) => (
              <li key={prediction.id} className="py-3">
                <Link href={`/publications/${prediction.id}`} className="text-sm font-medium text-text-primary underline decoration-border-light underline-offset-4 hover:decoration-current">
                  {prediction.title}
                </Link>
                <p className="mt-1 text-xs text-text-secondary">
                  {prediction.profileName} · {RECORD_KIND_LABELS[prediction.recordKind]}
                  {prediction.underReview ? " · Under review" : ""}
                </p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </main>
  )
}
