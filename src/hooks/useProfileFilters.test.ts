import { describe, it, expect } from "vitest"
import {
  parseFiltersFromParams,
  extractFilterOptions,
  filterProfiles,
} from "./useProfileFilters"
import type { ProfileWithTags } from "@/lib/schemas/profile"

function makeProfile(overrides: Partial<ProfileWithTags> = {}): ProfileWithTags {
  return {
    id: "1",
    slug: "test-person",
    name: "Test Person",
    photoUrl: null,
    company: "OpenAI",
    role: "Engineer",
    departureDate: "2025-06-15",
    departureDatePrecision: "day",
    effectiveDepartureDate: null,
    departureDateNote: null,
    seoDescription: null,
    statedReason: null,
    departureContext: null,
    status: "published",
    departureType: "resigned",
    motiveEvidence: "direct",
    headlineCounted: true,
    motiveQuote: null,
    claimStatus: null,
    lastReviewedAt: null,
    reviewer: null,
    correctionNote: null,
    createdAt: "2025-06-20T00:00:00Z",
    updatedAt: "2025-06-20T00:00:00Z",
    concernTags: [],
    ...overrides,
  }
}

describe("parseFiltersFromParams", () => {
  it("does not offer a made-up year for an unknown departure", () => {
    const profile = makeProfile({ departureDate: "", departureDatePrecision: "unknown" })
    expect(extractFilterOptions([profile]).years).toEqual([])
    const defaults = parseFiltersFromParams(new URLSearchParams())
    expect(filterProfiles([profile], defaults)).toHaveLength(1)
    expect(filterProfiles([profile], { ...defaults, year: ["2020"] })).toHaveLength(0)
  })
  it("parses empty params to defaults", () => {
    const params = new URLSearchParams()
    const filters = parseFiltersFromParams(params)

    expect(filters).toEqual({
      company: [],
      year: [],
      concern: [],
      sort: "added",
      view: "card",
      evidence: "all",
      q: "",
    })
  })

  it("parses multiple company values", () => {
    const params = new URLSearchParams("company=openai&company=google")
    const filters = parseFiltersFromParams(params)

    expect(filters.company).toEqual(["openai", "google"])
  })

  it("parses sort param", () => {
    const params = new URLSearchParams("sort=name")
    const filters = parseFiltersFromParams(params)

    expect(filters.sort).toBe("name")
  })

  it("defaults invalid sort to newest additions", () => {
    const params = new URLSearchParams("sort=invalid")
    const filters = parseFiltersFromParams(params)

    expect(filters.sort).toBe("added")
  })

  it("preserves explicit departure-date links", () => {
    expect(parseFiltersFromParams(new URLSearchParams("sort=date")).sort).toBe("date")
  })

  it("parses view=table param", () => {
    const params = new URLSearchParams("view=table")
    const filters = parseFiltersFromParams(params)

    expect(filters.view).toBe("table")
  })

  it("defaults view to card", () => {
    const params = new URLSearchParams()
    const filters = parseFiltersFromParams(params)

    expect(filters.view).toBe("card")
  })

  it("defaults to all records", () => {
    const filters = parseFiltersFromParams(new URLSearchParams())

    expect(filters.evidence).toBe("all")
  })

  it("parses supported evidence views and rejects unknown values", () => {
    expect(
      parseFiltersFromParams(new URLSearchParams("evidence=alleged")).evidence
    ).toBe("alleged")
    expect(
      parseFiltersFromParams(new URLSearchParams("evidence=contextual")).evidence
    ).toBe("all")
    expect(
      parseFiltersFromParams(new URLSearchParams("evidence=unknown")).evidence
    ).toBe("all")
  })
})

describe("extractFilterOptions", () => {
  it("extracts company options with counts", () => {
    const profiles = [
      makeProfile({ company: "OpenAI" }),
      makeProfile({ company: "OpenAI", slug: "p2" }),
      makeProfile({ company: "Google", slug: "p3" }),
    ]

    const { companies } = extractFilterOptions(profiles)

    expect(companies).toHaveLength(2)
    expect(companies[0]).toEqual({
      value: "openai",
      label: "OpenAI",
      count: 2,
    })
    expect(companies[1]).toEqual({
      value: "google",
      label: "Google",
      count: 1,
    })
  })

  it("extracts year options from departure dates", () => {
    const profiles = [
      makeProfile({ departureDate: "2025-06-15" }),
      makeProfile({ departureDate: "2026-01-10", slug: "p2" }),
    ]

    const { years } = extractFilterOptions(profiles)

    expect(years).toHaveLength(2)
    expect(years[0].value).toBe("2026")
    expect(years[1].value).toBe("2025")
  })

  it("extracts concern tag options", () => {
    const profiles = [
      makeProfile({
        concernTags: [
          { id: "1", name: "Safety", slug: "safety" },
        ],
      }),
      makeProfile({
        slug: "p2",
        concernTags: [
          { id: "1", name: "Safety", slug: "safety" },
          { id: "2", name: "Ethics", slug: "ethics" },
        ],
      }),
    ]

    const { concerns } = extractFilterOptions(profiles)

    expect(concerns).toHaveLength(2)
    expect(concerns[0]).toEqual({ value: "safety", label: "Safety", count: 2 })
    expect(concerns[1]).toEqual({ value: "ethics", label: "Ethics", count: 1 })
  })
})

describe("filterProfiles", () => {
  const profiles = [
    makeProfile({
      slug: "a",
      name: "Alice",
      company: "OpenAI",
      departureDate: "2025-06-15",
      concernTags: [{ id: "1", name: "Safety", slug: "safety" }],
    }),
    makeProfile({
      slug: "b",
      name: "Bob",
      company: "Google",
      departureDate: "2026-01-10",
      concernTags: [{ id: "2", name: "Ethics", slug: "ethics" }],
    }),
    makeProfile({
      slug: "c",
      name: "Carol",
      company: "OpenAI",
      departureDate: "2025-03-01",
      concernTags: [],
    }),
  ]

  it("returns evidence-linked profiles in the default view", () => {
    const result = filterProfiles(profiles, {
      company: [],
      year: [],
      concern: [],
      sort: "date",
      view: "card",
      evidence: "evidence",
      q: "",
    })

    expect(result).toHaveLength(3)
  })

  it("keeps archived-context and alleged records out of the default view", () => {
    const mixedProfiles = [
      ...profiles,
      makeProfile({
        slug: "context",
        motiveEvidence: "contextual",
        headlineCounted: false,
      }),
      makeProfile({
        slug: "alleged",
        motiveEvidence: "alleged",
        headlineCounted: false,
      }),
    ]

    const baseFilters = {
      company: [],
      year: [],
      concern: [],
      sort: "date" as const,
      view: "card" as const,
      q: "",
    }

    expect(
      filterProfiles(mixedProfiles, { ...baseFilters, evidence: "evidence" })
    ).toHaveLength(3)
    expect(
      filterProfiles(mixedProfiles, { ...baseFilters, evidence: "alleged" })
        .map((profile) => profile.slug)
    ).toEqual(["alleged"])
  })

  it("matches accented names with an ASCII search", () => {
    const result = filterProfiles(
      [makeProfile({ name: "René Mayrhofer", slug: "rene-mayrhofer" })],
      {
        company: [],
        year: [],
        concern: [],
        sort: "date",
        view: "card",
        evidence: "evidence",
        q: "Rene",
      }
    )

    expect(result.map((profile) => profile.slug)).toEqual(["rene-mayrhofer"])
  })

  it("filters by company", () => {
    const result = filterProfiles(profiles, {
      company: ["openai"],
      year: [],
      concern: [],
      sort: "date",
      view: "card",
      evidence: "evidence",
      q: "",
    })

    expect(result).toHaveLength(2)
    expect(result.every((p) => p.company === "OpenAI")).toBe(true)
  })

  it("filters by year", () => {
    const result = filterProfiles(profiles, {
      company: [],
      year: ["2025"],
      concern: [],
      sort: "date",
      view: "card",
      evidence: "evidence",
      q: "",
    })

    expect(result).toHaveLength(2)
  })

  it("filters by concern tag", () => {
    const result = filterProfiles(profiles, {
      company: [],
      year: [],
      concern: ["safety"],
      sort: "date",
      view: "card",
      evidence: "evidence",
      q: "",
    })

    expect(result).toHaveLength(1)
    expect(result[0].slug).toBe("a")
  })

  it("combines multiple filters with AND logic", () => {
    const result = filterProfiles(profiles, {
      company: ["openai"],
      year: ["2025"],
      concern: [],
      sort: "date",
      view: "card",
      evidence: "evidence",
      q: "",
    })

    expect(result).toHaveLength(2)
  })

  it("sorts by departure date when explicitly requested", () => {
    const result = filterProfiles(profiles, {
      company: [],
      year: [],
      concern: [],
      sort: "date",
      view: "card",
      evidence: "evidence",
      q: "",
    })

    expect(result[0].slug).toBe("b") // 2026
    expect(result[1].slug).toBe("a") // 2025-06
    expect(result[2].slug).toBe("c") // 2025-03
  })

  it("puts newly added entries first without promoting source edits", () => {
    const entries = [
      makeProfile({ slug: "older-entry", departureDate: "2026-10-20",
        createdAt: "2026-10-25T17:00:00Z", updatedAt: "2026-10-27T17:00:00Z" }),
      makeProfile({ slug: "new-entry", departureDate: "2026-01-01", departureDatePrecision: "year",
        createdAt: "2026-10-26T17:00:00Z", updatedAt: "2026-10-26T17:00:00Z" }),
    ]
    const result = filterProfiles(entries, parseFiltersFromParams(new URLSearchParams()))
    expect(result.map(p => p.slug)).toEqual(["new-entry", "older-entry"])
    expect(entries[0].slug).toBe("older-entry") // Do not mutate the input.
  })

  it("keeps year filtering based on departure year, not addition year", () => {
    const entries = [
      makeProfile({ slug: "recent-addition", departureDate: "2024-01-01", departureDatePrecision: "year",
        createdAt: "2026-10-26T17:00:00Z" }),
      makeProfile({ slug: "recent-departure", departureDate: "2026-10-20",
        createdAt: "2026-10-25T17:00:00Z" }),
    ]
    expect(filterProfiles(entries, parseFiltersFromParams(new URLSearchParams("year=2024")))
      .map(p => p.slug)).toEqual(["recent-addition"])
    expect(filterProfiles(entries, parseFiltersFromParams(new URLSearchParams("year=2026")))
      .map(p => p.slug)).toEqual(["recent-departure"])
  })

  it("orders simultaneous imports deterministically", () => {
    const entries = [
      makeProfile({ slug: "z", name: "Zoe" }),
      makeProfile({ slug: "a", name: "Ada" }),
      makeProfile({ slug: "later-departure", departureDate: "2026-01-01" }),
    ]
    const filters = parseFiltersFromParams(new URLSearchParams())
    expect(filterProfiles(entries, filters).map(p => p.slug))
      .toEqual(["later-departure", "a", "z"])
    expect(filterProfiles([...entries].reverse(), filters)).toEqual(filterProfiles(entries, filters))
  })

  it("sorts by name ascending", () => {
    const result = filterProfiles(profiles, {
      company: [],
      year: [],
      concern: [],
      sort: "name",
      view: "card",
      evidence: "evidence",
      q: "",
    })

    expect(result[0].name).toBe("Alice")
    expect(result[1].name).toBe("Bob")
    expect(result[2].name).toBe("Carol")
  })

  it("filters by search term matching name", () => {
    const result = filterProfiles(profiles, {
      company: [],
      year: [],
      concern: [],
      sort: "date",
        view: "card",
        evidence: "evidence",
        q: "alice",
    })

    expect(result).toHaveLength(1)
    expect(result[0].name).toBe("Alice")
  })

  it("filters by search term matching company", () => {
    const result = filterProfiles(profiles, {
      company: [],
      year: [],
      concern: [],
      sort: "date",
        view: "card",
        evidence: "evidence",
        q: "google",
    })

    expect(result).toHaveLength(1)
    expect(result[0].slug).toBe("b")
  })

  it("combines search with filters", () => {
    const result = filterProfiles(profiles, {
      company: ["openai"],
      year: [],
      concern: [],
      sort: "date",
        view: "card",
        evidence: "evidence",
        q: "carol",
    })

    expect(result).toHaveLength(1)
    expect(result[0].slug).toBe("c")
  })
})
