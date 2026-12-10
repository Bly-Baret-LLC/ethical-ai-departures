import { describe, it, expect, vi, beforeEach } from "vitest"

const {
  mockInsert,
  mockUpdate,
  mockSelect,
  mockSingle,
  mockEq,
} = vi.hoisted(() => ({
  mockInsert: vi.fn(),
  mockUpdate: vi.fn(),
  mockSelect: vi.fn(),
  mockSingle: vi.fn(),
  mockEq: vi.fn(),
}))

vi.mock("@/lib/email", () => ({
  sendDepartureNotification: vi.fn().mockResolvedValue(undefined),
}))

vi.mock("@/lib/supabase/server", () => {
  const mockFromValue = {
    insert: (...args: unknown[]) => {
      mockInsert(...args)
      return {
        select: (...sArgs: unknown[]) => {
          mockSelect(...sArgs)
          return {
            single: (...siArgs: unknown[]) => {
              mockSingle(...siArgs)
              return singleResponse
            },
          }
        },
      }
    },
    update: (...args: unknown[]) => {
      mockUpdate(...args)
      return {
        eq: (...eqArgs: unknown[]) => {
          mockEq(...eqArgs)
          return updateResponse
        },
      }
    },
  }

  return {
    createClient: vi.fn().mockResolvedValue({
      from: vi.fn().mockReturnValue(mockFromValue),
    }),
    createServiceClient: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue(mockFromValue),
    }),
  }
})

let singleResponse = { data: { id: "abc-123" }, error: null }
let updateResponse = { error: null }

import { createProfile, submitDeparture, updateProfileStatus } from "./profiles"
import { sendDepartureNotification } from "@/lib/email"

function makeFormData(fields: Record<string, string>): FormData {
  const fd = new FormData()
  for (const [k, v] of Object.entries(fields)) {
    fd.set(k, v)
  }
  return fd
}

beforeEach(() => {
  vi.clearAllMocks()
  singleResponse = { data: { id: "abc-123" }, error: null }
  updateResponse = { error: null }
})

describe("createProfile", () => {
  const validData = {
    name: "Jane Smith",
    company: "Acme Corp",
    role: "Lead Engineer",
    departureDate: "2025-06-15",
  }

  it("creates profile with valid data", async () => {
    const result = await createProfile(makeFormData(validData))
    expect(result.success).toBe(true)
    expect(result.message).toBe("Profile created successfully")
    expect(result.id).toBe("abc-123")
  })

  it("inserts with correct snake_case fields", async () => {
    await createProfile(makeFormData(validData))
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: "jane-smith",
        name: "Jane Smith",
        company: "Acme Corp",
        role: "Lead Engineer",
        departure_date: "2025-06-15",
        status: "draft",
      })
    )
  })

  it("generates correct slug", async () => {
    await createProfile(makeFormData({ ...validData, name: "Dr. Alice O'Brien-Jones" }))
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ slug: "dr-alice-o-brien-jones" })
    )
  })

  it("returns validation error for missing name", async () => {
    const result = await createProfile(makeFormData({ ...validData, name: "" }))
    expect(result.success).toBe(false)
    expect(result.message).toBe("Name is required")
  })

  it("returns validation error for missing company", async () => {
    const result = await createProfile(makeFormData({ ...validData, company: "" }))
    expect(result.success).toBe(false)
    expect(result.message).toBe("Company is required")
  })

  it("returns validation error for missing role", async () => {
    const result = await createProfile(makeFormData({ ...validData, role: "" }))
    expect(result.success).toBe(false)
    expect(result.message).toBe("Role is required")
  })

  it("returns validation error for missing departure date", async () => {
    const result = await createProfile(makeFormData({ ...validData, departureDate: "" }))
    expect(result.success).toBe(false)
    expect(result.message).toBe("Departure date is required")
  })

  it("accepts optional photo URL", async () => {
    await createProfile(makeFormData({ ...validData, photoUrl: "https://example.com/photo.jpg" }))
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ photo_url: "https://example.com/photo.jpg" })
    )
  })

  it("handles empty photo URL as null", async () => {
    await createProfile(makeFormData({ ...validData, photoUrl: "" }))
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ photo_url: null })
    )
  })

  it("defaults status to draft", async () => {
    await createProfile(makeFormData(validData))
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ status: "draft" })
    )
  })

  it("returns error on database failure", async () => {
    singleResponse = { data: null, error: { message: "DB error" } } as never
    const result = await createProfile(makeFormData(validData))
    expect(result.success).toBe(false)
    expect(result.message).toBe("Failed to create profile. Please try again.")
  })
})

describe("submitDeparture", () => {
  it("sends email and returns success", async () => {
    const result = await submitDeparture(
      makeFormData({ name: "Jane Smith", company: "Acme Corp", role: "Engineer", departureDate: "2025-06-15", sourceUrl: "https://example.com/source" })
    )
    expect(result.success).toBe(true)
    expect(result.message).toBe("Submission received — thank you.")
    expect(sendDepartureNotification).toHaveBeenCalledWith({
      name: "Jane Smith",
      company: "Acme Corp",
      role: "Engineer",
      departureDate: "2025-06-15",
      statedReason: undefined,
      sourceUrl: "https://example.com/source",
      contactEmail: undefined,
    })
  })

  it("rejects a completely empty tip", async () => {
    const result = await submitDeparture(makeFormData({}))
    expect(result.success).toBe(false)
    expect(result.message).toBe("Please include any detail you have about the departure")
    expect(sendDepartureNotification).not.toHaveBeenCalled()
  })

  it("accepts and trims an optional follow-up email", async () => {
    const result = await submitDeparture(makeFormData({ name: "Jane", contactEmail: " tipster@example.com " }))
    expect(result.success).toBe(true)
    expect(sendDepartureNotification).toHaveBeenCalledWith(expect.objectContaining({ contactEmail: "tipster@example.com" }))
  })

  it("accepts blank email and rejects malformed email", async () => {
    expect((await submitDeparture(makeFormData({ name: "Jane", contactEmail: "  " }))).success).toBe(true)
    vi.mocked(sendDepartureNotification).mockClear()
    expect((await submitDeparture(makeFormData({ name: "Jane", contactEmail: "not-an-email" }))).success).toBe(false)
    expect(sendDepartureNotification).not.toHaveBeenCalled()
  })

  it("does not accept an email alone as a departure tip", async () => {
    expect((await submitDeparture(makeFormData({ contactEmail: "tipster@example.com" }))).success).toBe(false)
    expect(sendDepartureNotification).not.toHaveBeenCalled()
  })

  it("accepts a tip without a source link", async () => {
    const result = await submitDeparture(makeFormData({ name: "Jane Smith" }))
    expect(result.success).toBe(true)
    expect(sendDepartureNotification).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Jane Smith", sourceUrl: undefined })
    )
  })

  it("accepts and normalizes a typed source without a protocol", async () => {
    const result = await submitDeparture(
      makeFormData({ sourceUrl: "example.com/source" })
    )
    expect(result.success).toBe(true)
    expect(sendDepartureNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Not provided",
        sourceUrl: "https://example.com/source",
      })
    )
  })

  it("rejects an invalid source link", async () => {
    const result = await submitDeparture(
      makeFormData({ name: "Jane Smith", sourceUrl: "not a url" })
    )
    expect(result.success).toBe(false)
    expect(result.message).toBe("Please enter a valid source link")
  })

  it("returns error when email fails", async () => {
    vi.mocked(sendDepartureNotification).mockRejectedValueOnce(new Error("send failed"))
    const result = await submitDeparture(
      makeFormData({ name: "Jane Smith", company: "Acme", role: "Eng", departureDate: "2025-01-01", sourceUrl: "https://example.com/source" })
    )
    expect(result.success).toBe(false)
    expect(result.message).toBe("Something went wrong. Please try again.")
  })
})

describe("updateProfileStatus", () => {
  it("updates to published", async () => {
    const result = await updateProfileStatus("abc-123", "published")
    expect(result.success).toBe(true)
    expect(result.message).toContain("published")
  })

  it("updates to draft", async () => {
    const result = await updateProfileStatus("abc-123", "draft")
    expect(result.success).toBe(true)
    expect(result.message).toContain("updated")
  })

  it("calls update with correct parameters", async () => {
    await updateProfileStatus("abc-123", "published")
    expect(mockUpdate).toHaveBeenCalledWith({ status: "published" })
    expect(mockEq).toHaveBeenCalledWith("id", "abc-123")
  })

  it("returns error on database failure", async () => {
    updateResponse = { error: { message: "DB error" } } as never
    const result = await updateProfileStatus("abc-123", "published")
    expect(result.success).toBe(false)
    expect(result.message).toBe("Failed to update profile status.")
  })
})
