import { describe, it, expect, vi, afterEach, beforeEach } from "vitest"
import { render, screen, cleanup } from "@testing-library/react"

const mockGetPredictionById = vi.fn()
const mockGetVoteCounts = vi.fn()
const mockGetPublicationsByPredictionId = vi.fn()
const mockNotFound = vi.fn()

vi.mock("@/lib/queries/predictions", () => ({
  getPredictionById: (...args: unknown[]) => mockGetPredictionById(...args),
  getVoteCounts: (...args: unknown[]) => mockGetVoteCounts(...args),
}))

vi.mock("@/lib/queries/publications", () => ({
  getPublicationsByPredictionId: (...args: unknown[]) => mockGetPublicationsByPredictionId(...args),
}))

vi.mock("next/navigation", () => ({
  notFound: () => {
    mockNotFound()
    throw new Error("NEXT_NOT_FOUND")
  },
}))

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

vi.mock("@/components/custom/InsiderVoteBar", () => ({
  InsiderVoteBar: ({ predictionId }: { predictionId: string }) => (
    <div data-testid="vote-bar" data-prediction={predictionId} />
  ),
}))

import PredictionDetailPage from "./page"

beforeEach(() => {
  mockGetPublicationsByPredictionId.mockResolvedValue([])
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const mockPrediction = {
  id: "p1",
  profileId: "prof1",
  profileName: "Alice Chen",
  profileSlug: "alice-chen",
  profileCompany: "OpenAI",
  title: "AI regulation by 2027",
  description: "Meaningful regulation will be enacted",
  sourceQuote: "We will see regulation within two years",
  resolutionCriteria: "Major economy passes AI safety legislation",
  status: "open" as const,
  resolutionDate: null,
  resolutionOutcome: null,
  resolutionRationale: null,
  resolutionEvidenceUrl: null,
  recordKind: "prediction" as const,
  underReview: false,
  createdAt: "2025-06-01T00:00:00Z",
  updatedAt: "2025-06-01T00:00:00Z",
}

describe("PredictionDetailPage", () => {
  it("does not turn a probability estimate into a likely-true/false vote", async () => {
    mockGetPredictionById.mockResolvedValue({ ...mockPrediction, recordKind: "probabilistic_forecast" })
    render(await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) }))
    expect(screen.queryByTestId("vote-bar")).not.toBeInTheDocument()
    expect(mockGetVoteCounts).not.toHaveBeenCalled()
  })
  it("preserves review and paraphrase labels on detail pages", async () => {
    mockGetPredictionById.mockResolvedValue({ ...mockPrediction, underReview: true, isVerbatimQuote: false, sourceUrl: "https://example.org/original", status: "disproven", resolutionOutcome: "false" })
    const jsx = await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) })
    const { container } = render(jsx)
    expect(screen.getByText("Under review")).toBeInTheDocument()
    expect(screen.getByText("Previous resolution — under review")).toBeInTheDocument()
    expect(screen.getByText(/Paraphrase/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Source" })).toHaveAttribute("href", "https://example.org/original")
    expect(container.querySelector("blockquote")).toBeNull()
  })
  it("does not solicit votes on forecasts under review", async () => {
    mockGetPredictionById.mockResolvedValue({ ...mockPrediction, underReview: true })
    render(await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) }))
    expect(screen.queryByTestId("vote-bar")).not.toBeInTheDocument()
    expect(mockGetVoteCounts).not.toHaveBeenCalled()
  })
  it("keeps the heading and source visible when related publications fail", async () => {
    mockGetPredictionById.mockResolvedValue(mockPrediction)
    mockGetVoteCounts.mockResolvedValue({ agree: 0, disagree: 0, total: 0 })
    mockGetPublicationsByPredictionId.mockRejectedValue(new Error("Related data unavailable"))
    render(await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) }))
    expect(screen.getByRole("heading", { level: 1, name: mockPrediction.title })).toBeInTheDocument()
    expect(screen.getByText(mockPrediction.sourceQuote)).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("Related publications are temporarily unavailable")
  })

  it("renders prediction title", async () => {
    mockGetPredictionById.mockResolvedValue(mockPrediction)
    mockGetVoteCounts.mockResolvedValue({ agree: 5, disagree: 3, total: 8 })
    const jsx = await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) })
    render(jsx)
    expect(screen.getByRole("heading", { name: "AI regulation by 2027" })).toBeInTheDocument()
  })

  it("renders researcher link", async () => {
    mockGetPredictionById.mockResolvedValue(mockPrediction)
    mockGetVoteCounts.mockResolvedValue({ agree: 0, disagree: 0, total: 0 })
    const jsx = await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) })
    render(jsx)
    expect(screen.getByText("Alice Chen")).toBeInTheDocument()
  })

  it("renders source quote", async () => {
    mockGetPredictionById.mockResolvedValue(mockPrediction)
    mockGetVoteCounts.mockResolvedValue({ agree: 0, disagree: 0, total: 0 })
    const jsx = await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) })
    render(jsx)
    expect(screen.getByText(/We will see regulation/)).toBeInTheDocument()
  })

  it("renders resolution criteria", async () => {
    mockGetPredictionById.mockResolvedValue(mockPrediction)
    mockGetVoteCounts.mockResolvedValue({ agree: 0, disagree: 0, total: 0 })
    const jsx = await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) })
    render(jsx)
    expect(screen.getByText("Resolution Criteria")).toBeInTheDocument()
    expect(screen.getByText(/Major economy passes/)).toBeInTheDocument()
  })

  it("renders vote bar for open predictions", async () => {
    mockGetPredictionById.mockResolvedValue(mockPrediction)
    mockGetVoteCounts.mockResolvedValue({ agree: 5, disagree: 3, total: 8 })
    const jsx = await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) })
    render(jsx)
    expect(screen.getByTestId("vote-bar")).toBeInTheDocument()
  })

  it("does not show scoring controls or resolution criteria for warnings", async () => {
    mockGetPredictionById.mockResolvedValue({
      ...mockPrediction,
      title: "Deployment pressure can weaken safety review",
      recordKind: "warning",
      status: "open",
    })
    mockGetVoteCounts.mockResolvedValue({ agree: 0, disagree: 0, total: 0 })
    const jsx = await PredictionDetailPage({
      params: Promise.resolve({ id: "p1" }),
    })
    render(jsx)

    expect(screen.getByText("Warning")).toBeInTheDocument()
    expect(screen.queryByText("Resolution Criteria")).not.toBeInTheDocument()
    expect(screen.queryByTestId("vote-bar")).not.toBeInTheDocument()
    expect(screen.queryByText("Open")).not.toBeInTheDocument()
  })

  it("shows resolution for resolved predictions", async () => {
    mockGetPredictionById.mockResolvedValue({
      ...mockPrediction,
      status: "confirmed",
      resolutionOutcome: "true",
      resolutionRationale: "EU AI Act passed",
      resolutionDate: "2026-01-15",
    })
    mockGetVoteCounts.mockResolvedValue({ agree: 10, disagree: 2, total: 12 })
    const jsx = await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) })
    render(jsx)
    expect(screen.getByText("Resolution")).toBeInTheDocument()
    expect(screen.getByText("Prediction confirmed as true")).toBeInTheDocument()
    expect(screen.getByText("EU AI Act passed")).toBeInTheDocument()
  })

  it("calls notFound when prediction is missing", async () => {
    mockGetPredictionById.mockResolvedValue(null)
    mockGetVoteCounts.mockResolvedValue({ agree: 0, disagree: 0, total: 0 })
    await expect(
      PredictionDetailPage({ params: Promise.resolve({ id: "nope" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND")
    expect(mockNotFound).toHaveBeenCalled()
  })

  it("renders JSON-LD structured data", async () => {
    mockGetPredictionById.mockResolvedValue(mockPrediction)
    mockGetVoteCounts.mockResolvedValue({ agree: 0, disagree: 0, total: 0 })
    const jsx = await PredictionDetailPage({ params: Promise.resolve({ id: "p1" }) })
    const { container } = render(jsx)
    const script = container.querySelector('script[type="application/ld+json"]')
    expect(script).toBeInTheDocument()
    const json = JSON.parse(script!.textContent!)
    expect(json["@type"]).toBe("Claim")
    expect(json.name).toBe("AI regulation by 2027")
  })
})
