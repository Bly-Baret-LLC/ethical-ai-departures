import { describe, expect, it } from "vitest"
import { metadata as companies } from "@/app/companies/page"
import { metadata as concerns } from "@/app/concerns/page"
import { metadata as standards } from "@/app/editorial-standards/page"

// These routes previously lost the inherited social image or repeated the brand.
describe("public directory social metadata", () => {
  it.each([
    ["companies", companies],
    ["concerns", concerns],
    ["editorial-standards", standards],
  ])("keeps %s previews complete and aligned with page copy", (path, metadata) => {
    const title = typeof metadata.title === "string" ? metadata.title : (metadata.title && "absolute" in metadata.title ? metadata.title.absolute : undefined)
    expect(title).not.toContain(" | EAD")
    expect(metadata.openGraph).toMatchObject({
      title: typeof metadata.title === "string" ? metadata.title : (metadata.title && "absolute" in metadata.title ? metadata.title.absolute : undefined),
      description: metadata.description,
      type: "website",
      url: `https://ethicalaidepartures.fyi/${path}`,
      images: [expect.objectContaining({ width: 1200, height: 630, url: expect.stringContaining("/api/og") })],
    })
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: typeof metadata.title === "string" ? metadata.title : (metadata.title && "absolute" in metadata.title ? metadata.title.absolute : undefined),
      description: metadata.description,
    })
  })
})
