import type { Metadata } from "next"
import { Suspense } from "react"
import { getPublishedProfiles } from "@/lib/queries/profiles"
import { ProfileBrowser } from "@/components/custom/ProfileBrowser"
import type { ProfileWithTags } from "@/lib/schemas/profile"
import { TickerBlock } from "@/components/custom/TickerBlock"
import { SubmitDepartureButton } from "@/components/custom/SubmitDepartureButton"
import { EmailSignup } from "@/components/custom/EmailSignup"
import { SupportAppeal } from "@/components/custom/SupportAppeal"
import { allegedCount, headlineCount } from "@/lib/evidence"

// Revalidate at the shorter ticker interval (profiles use 300s but ticker uses 60s)
export const revalidate = 60

const homeTitle = "Who left AI companies over safety or ethics concerns?"
const homeDescription = "Explore resignations and other departures from OpenAI, Google DeepMind, Anthropic and more, with public accounts and reporting on safety and ethical concerns."

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethicalaidepartures.fyi").trim()

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: {
    canonical: siteUrl,
    types: {
      "application/rss+xml": `${siteUrl}/publications/feed.xml`,
    },
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: siteUrl,
    type: "website",
    siteName: "Ethical AI Departures",
    images: [{
      url: `${siteUrl}/api/og?v=home-2`,
      width: 1200,
      height: 630,
      alt: "Ethical AI Departures — Who left AI companies—and why.",
    }],
  },
  twitter: {
    title: homeTitle,
    description: homeDescription,
    card: "summary_large_image",
    images: [`${siteUrl}/api/og?v=home-2`],
  },
}

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Ethical AI Departures",
  url: siteUrl,
  description: homeDescription,
}

export default async function HomePage() {
  let profiles: ProfileWithTags[] = []
  try {
    profiles = await getPublishedProfiles()
  } catch (error) {
    console.error("Failed to load profiles:", error)
  }

  return (
    <main id="main-content" className="min-h-screen bg-surface-primary">
      <TickerBlock
        evidenceLinkedCount={headlineCount(profiles)}
        allegedCount={allegedCount(profiles)}
      />
      <SupportAppeal placement="homepage" />
      <section
        id="profiles"
        aria-label="Departures"
        className="mx-auto max-w-6xl px-6 py-8"
      >
        <Suspense>
          <ProfileBrowser profiles={profiles} />
        </Suspense>
      </section>
      <section
        aria-label="Email updates"
        className="mx-auto max-w-3xl px-6 pb-14"
      >
        <EmailSignup placement="homepage" />
      </section>
      <SubmitDepartureButton />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
    </main>
  )
}
