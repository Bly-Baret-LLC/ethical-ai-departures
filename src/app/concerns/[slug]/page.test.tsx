import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, within } from "@testing-library/react"
import { getConcernGuide } from "@/data/concern-guides"

const getConcern = vi.hoisted(() => vi.fn())
vi.mock("@/lib/queries/concerns", () => ({ getConcernBySlug: getConcern }))
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("NEXT_NOT_FOUND") } }))

import ConcernPage, { generateMetadata } from "./page"

afterEach(() => { cleanup(); vi.clearAllMocks() })
const params = Promise.resolve({ slug: "safety-deprioritization" })

describe("ConcernPage", () => {
  it("keeps allegations outside the category count and links to the full tracker", async () => {
    const record = { name: "Researcher One", slug: "researcher-one", company: "Example Lab", motiveEvidence: "direct" }
    getConcern.mockResolvedValue({ guide: getConcernGuide("safety-deprioritization"), evidenceLinked: [record], alleged: [{ ...record, name: "Researcher Two", slug: "researcher-two", motiveEvidence: "alleged" }] })
    render(await ConcernPage({ params }))
    const primary = screen.getByRole("region", { name: "1 departure in this category" })
    expect(within(primary).queryByText("Researcher Two")).not.toBeInTheDocument()
    expect(within(primary).getByRole("link", { name: "Account & sources →" })).toHaveAttribute("href", "/profiles/researcher-one#sources")
    expect(screen.getByRole("region", { name: "Unresolved allegations" })).toHaveTextContent("Researcher Two")
    expect(screen.getByText(/excluded from the count above/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Explore the full tracker →" })).toHaveAttribute("href", "/")
    expect(screen.getByText(/Part of the full EAD tracker/)).toBeInTheDocument()
  })

  it.each(["safety-deprioritization", "inadequate-oversight", "lack-of-transparency"])("renders a short introduction and truthful empty state for %s", async (slug) => {
    const guide = getConcernGuide(slug)!
    getConcern.mockResolvedValue({ guide, evidenceLinked: [], alleged: [] })
    render(await ConcernPage({ params: Promise.resolve({ slug }) }))
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(guide.title)
    expect(screen.getByText(guide.introduction)).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "0 departures in this category" })).toBeInTheDocument()
    expect(screen.queryByRole("region", { name: "Unresolved allegations" })).not.toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Explore the full tracker →" })).toHaveAttribute("href", "/")
    const metadata = await generateMetadata({ params: Promise.resolve({ slug }) })
    expect(metadata.title).toBe(guide.title)
    expect(metadata.alternates?.canonical).toBe(`https://ethicalaidepartures.fyi/concerns/${slug}`)
  })

  it("returns not found for an unknown topic", async () => {
    getConcern.mockResolvedValue(null)
    await expect(ConcernPage({ params: Promise.resolve({ slug: "missing" }) })).rejects.toThrow("NEXT_NOT_FOUND")
  })
})
