import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, cleanup } from "@testing-library/react"
import { CompanyRecords } from "./CompanyRecords"
import { getCompanyBySlug } from "@/lib/queries/companies"

vi.mock("@/lib/queries/companies", () => ({
  getCompanyBySlug: vi.fn(),
  companySlug: (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
}))
afterEach(() => { cleanup(); vi.clearAllMocks() })

const record = (slug: string, overrides = {}) => ({
  slug, name: slug, status: "published", motiveEvidence: "direct", headlineCounted: true,
  departureDate: "2026-01-01", ...overrides,
})

function company(profiles: ReturnType<typeof record>[]) {
  vi.mocked(getCompanyBySlug).mockResolvedValue({ company: "OpenAI", slug: "openai", profiles, concernBreakdown: [] } as unknown as NonNullable<Awaited<ReturnType<typeof getCompanyBySlug>>>)
}

describe("CompanyRecords", () => {
  it("excludes self, archived, draft and context-only records and preserves evidence labels", async () => {
    company([
      record("self"), record("archived", { status: "archived" }), record("draft", { status: "draft" }),
      record("context", { motiveEvidence: "contextual" }),
      record("direct"), record("reported", { motiveEvidence: "reported" }),
      record("alleged", { motiveEvidence: "alleged", headlineCounted: false }), record("fourth"),
    ])
    render(await CompanyRecords({ company: "OpenAI", currentSlug: "self" }))
    for (const name of ["self", "archived", "draft", "context", "fourth"]) {
      expect(screen.queryByRole("link", { name })).not.toBeInTheDocument()
    }
    expect(screen.getByRole("link", { name: "direct" })).toHaveAttribute("href", "/profiles/direct")
    expect(screen.getByText(/Explicitly stated/)).toBeInTheDocument()
    expect(screen.getByText(/Reported connection/)).toBeInTheDocument()
    expect(screen.getByText(/Alleged retaliation/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "All OpenAI records →" })).toHaveAttribute("href", "/companies/openai")
    expect(getCompanyBySlug).toHaveBeenCalledWith("openai")
  })
  it("links back to recent records from the oldest record rather than repeating a fixed selection", async () => {
    company([record("pamela"), record("middle"), record("older"), record("oldest")])
    render(await CompanyRecords({ company: "OpenAI", currentSlug: "oldest" }))
    expect(screen.getByRole("link", { name: "pamela" })).toHaveAttribute("href", "/profiles/pamela")
    expect(screen.queryByRole("link", { name: "oldest" })).not.toBeInTheDocument()
  })
  it("keeps a company link when there are no other records", async () => {
    company([record("self")])
    render(await CompanyRecords({ company: "OpenAI", currentSlug: "self" }))
    expect(screen.queryByRole("list")).not.toBeInTheDocument()
    expect(screen.getByRole("link")).toHaveAttribute("href", "/companies/openai")
  })
  it("omits links to a missing company", async () => {
    vi.mocked(getCompanyBySlug).mockResolvedValue(null)
    expect(await CompanyRecords({ company: "OpenAI", currentSlug: "self" })).toBeNull()
  })
})
