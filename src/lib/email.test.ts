import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

const { mockSend } = vi.hoisted(() => ({
  mockSend: vi.fn(),
}))

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mockSend }
  },
}))

import {
  sendDepartureNotification,
  sendSubscriptionConfirmation,
  type DepartureSubmission,
} from "./email"

const validSubmission: DepartureSubmission = {
  name: "Jane Smith",
  company: "Acme Corp",
  role: "Lead Engineer",
  departureDate: "2025-06-15",
  statedReason: "Safety concerns",
  sourceUrl: "https://example.com/article",
}

beforeEach(() => {
  mockSend.mockReset()
  mockSend.mockResolvedValue({ data: { id: "email-1" }, error: null })
  vi.stubEnv("RESEND_API_KEY", "re_test_key")
  vi.stubEnv("NOTIFICATION_EMAIL", "admin@example.com")
})

afterEach(() => vi.unstubAllEnvs())

describe("sendDepartureNotification", () => {
  it("includes the optional contact email and sets reply-to", async () => {
    await sendDepartureNotification({ ...validSubmission, contactEmail: "tipster@example.com" })
    expect(mockSend).toHaveBeenCalledWith(expect.objectContaining({
      to: "admin@example.com",
      replyTo: "tipster@example.com",
      text: expect.stringContaining("Submitter email (for follow-up): tipster@example.com"),
    }))
  })
  it("sends email with correct fields", async () => {
    mockSend.mockResolvedValue({ data: { id: "email-1" }, error: null })

    await sendDepartureNotification(validSubmission)

    expect(mockSend).toHaveBeenCalledOnce()
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "admin@example.com",
        subject: "New departure submission: Jane Smith (Acme Corp)",
      })
    )
  })

  it("includes all fields in plain text body", async () => {
    mockSend.mockResolvedValue({ data: { id: "email-1" }, error: null })

    await sendDepartureNotification(validSubmission)

    const call = mockSend.mock.calls[0][0]
    expect(call.text).toContain("Jane Smith")
    expect(call.text).toContain("Acme Corp")
    expect(call.text).toContain("Lead Engineer")
    expect(call.text).toContain("2025-06-15")
    expect(call.text).toContain("Safety concerns")
    expect(call.text).toContain("https://example.com/article")
  })

  it("omits optional fields when not provided", async () => {
    mockSend.mockResolvedValue({ data: { id: "email-1" }, error: null })
    const minimal: DepartureSubmission = {
      name: "John Doe",
      company: "BigCo",
      role: "Researcher",
      departureDate: "2025-07-01",
    }

    await sendDepartureNotification(minimal)

    const call = mockSend.mock.calls[0][0]
    expect(call.text).not.toContain("Stated Reason:")
    expect(call.text).not.toContain("Source URL:")
    expect(call.text).not.toContain("Submitter email")
    expect(call).not.toHaveProperty("replyTo")
  })

  it("fails when RESEND_API_KEY is not set", async () => {
    vi.stubEnv("RESEND_API_KEY", "")

    await expect(sendDepartureNotification(validSubmission)).rejects.toThrow("not configured")

    expect(mockSend).not.toHaveBeenCalled()
  })

  it("fails when NOTIFICATION_EMAIL is not set", async () => {
    vi.stubEnv("NOTIFICATION_EMAIL", "")

    await expect(sendDepartureNotification(validSubmission)).rejects.toThrow("not configured")

    expect(mockSend).not.toHaveBeenCalled()
  })

  it("rejects a provider error returned without throwing", async () => {
    mockSend.mockResolvedValue({ data: null, error: { message: "Rejected", name: "validation_error" } })
    await expect(sendDepartureNotification(validSubmission)).rejects.toThrow("not accepted")
    expect(mockSend).toHaveBeenCalledOnce()
  })

  it.each([undefined, { data: null, error: null }, { data: {}, error: null }])(
    "rejects a response without an acceptance ID: %j", async (response) => {
      mockSend.mockResolvedValue(response)
      await expect(sendDepartureNotification(validSubmission)).rejects.toThrow("not accepted")
      expect(mockSend).toHaveBeenCalledOnce()
    }
  )

  it("propagates a transport failure without retrying", async () => {
    mockSend.mockRejectedValue(new Error("Network unavailable"))
    await expect(sendDepartureNotification(validSubmission)).rejects.toThrow("Network unavailable")
    expect(mockSend).toHaveBeenCalledOnce()
  })
})

describe("sendSubscriptionConfirmation", () => {
  it("sends a confirmation link using the configured site URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3700/")
    vi.stubEnv("EMAIL_FROM", "Ethical AI Departures <updates@example.com>")
    mockSend.mockResolvedValue({ data: { id: "email-2" }, error: null })

    await sendSubscriptionConfirmation({
      email: "reader@example.com",
      token: "11111111-1111-4111-8111-111111111111",
    })

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "Ethical AI Departures <updates@example.com>",
        to: "reader@example.com",
        subject: "Confirm your Ethical AI Departures updates",
        text: expect.stringContaining(
          "http://localhost:3700/subscribe/confirm?token=11111111-1111-4111-8111-111111111111"
        ),
      })
    )
  })

  it("fails closed when email delivery is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "")

    await expect(
      sendSubscriptionConfirmation({
        email: "reader@example.com",
        token: "11111111-1111-4111-8111-111111111111",
      })
    ).rejects.toThrow("RESEND_API_KEY")
  })
})
