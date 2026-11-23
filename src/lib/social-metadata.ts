import type { Metadata } from "next"

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethicalaidepartures.fyi").trim()

/** Supply the whole social object: Next replaces nested metadata rather than merging it. */
export function socialMetadata(title: string, description: string, path: string): Pick<Metadata, "openGraph" | "twitter"> {
  const image = {
    url: `${siteUrl}/api/og?v=home-2`,
    width: 1200,
    height: 630,
    alt: "Ethical AI Departures — Who left AI companies—and why.",
  }
  return {
    openGraph: {
      type: "website",
      siteName: "Ethical AI Departures",
      title,
      description,
      url: new URL(path, siteUrl).href,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  }
}

/** Keep the full brand on short titles without crowding longer editorial wording. */
export function searchTitle(title: string): { absolute: string } {
  return { absolute: title.length <= 35 ? `${title} | Ethical AI Departures` : title }
}
