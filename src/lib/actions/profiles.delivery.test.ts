import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const { send, createClient, createServiceClient } = vi.hoisted(() => ({
  send: vi.fn(), createClient: vi.fn(), createServiceClient: vi.fn(),
}))
vi.mock("resend", () => ({ Resend: class { emails = { send } } }))
vi.mock("@/lib/supabase/server", () => ({ createClient, createServiceClient }))
// Exercise the real notification helper through the server action; only the
// external provider is mocked. These tests never send mail or write to a DB.
import { submitDeparture } from "./profiles"

beforeEach(() => {
  vi.clearAllMocks()
  send.mockReset().mockResolvedValue({ data: { id: "accepted-1" }, error: null })
  vi.stubEnv("RESEND_API_KEY", "test-key")
  vi.stubEnv("NOTIFICATION_EMAIL", "editor@example.com")
})
afterEach(() => vi.unstubAllEnvs())

function tip() {
  const data = new FormData()
  data.set("name", "Example Researcher")
  data.set("contactEmail", "tipster@example.com")
  return data
}

describe("departure tip delivery", () => {
  it("reports success only after provider acceptance", async () => {
    expect((await submitDeparture(tip())).success).toBe(true)
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: "editor@example.com", replyTo: "tipster@example.com" }))
    expect(createClient).not.toHaveBeenCalled()
    expect(createServiceClient).not.toHaveBeenCalled()
  })

  it("returns a safe error for a provider rejection, without retrying", async () => {
    send.mockResolvedValue({ data: null, error: { message: "Private provider details" } })
    expect(await submitDeparture(tip())).toEqual({ success: false, message: "Something went wrong. Please try again." })
    expect(send).toHaveBeenCalledOnce()
  })

  it.each(["RESEND_API_KEY", "NOTIFICATION_EMAIL"])("fails closed with missing %s", async (key) => {
    vi.stubEnv(key, "  ")
    expect((await submitDeparture(tip())).success).toBe(false)
    expect(send).not.toHaveBeenCalled()
  })

  it("does not report success without an acceptance ID", async () => {
    send.mockResolvedValue({ data: null, error: null })
    expect((await submitDeparture(tip())).success).toBe(false)
  })

  it("handles a transport exception without exposing details or retrying", async () => {
    send.mockRejectedValue(new Error("Private transport details"))
    expect(await submitDeparture(tip())).toEqual({ success: false, message: "Something went wrong. Please try again." })
    expect(send).toHaveBeenCalledOnce()
  })
})
