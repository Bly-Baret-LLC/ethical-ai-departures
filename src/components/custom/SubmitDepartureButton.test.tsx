import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { SubmitDepartureButton } from "./SubmitDepartureButton"
import { submitDeparture } from "@/lib/actions/profiles"

vi.mock("@/lib/actions/profiles", () => ({
  submitDeparture: vi.fn(),
}))

afterEach(cleanup)

describe("SubmitDepartureButton", () => {
  it.each(["provider rejection", "transport exception"])("keeps the form and contact email after %s", async (failure) => {
    if (failure === "transport exception") {
      vi.mocked(submitDeparture).mockRejectedValueOnce(new Error("Connection failed"))
    } else {
      vi.mocked(submitDeparture).mockResolvedValueOnce({ success: false, message: "Something went wrong. Please try again." })
    }
    render(<SubmitDepartureButton />)
    fireEvent.click(screen.getByRole("button", { name: "Submit a Departure Tip" }))
    fireEvent.change(screen.getByLabelText("Name (optional)"), { target: { value: "Example Researcher" } })
    const email = screen.getByLabelText("Your email (optional)")
    fireEvent.change(email, { target: { value: "tipster@example.com" } })
    fireEvent.submit(email.closest("form")!)
    expect(await screen.findByText("Something went wrong. Please try again.")).toBeInTheDocument()
    expect(email).toHaveValue("tipster@example.com")
    expect(screen.getByRole("button", { name: /^Submit$/ })).toBeEnabled()
    expect(screen.queryByText(/Thank you/)).not.toBeInTheDocument()
  })

  it("presents the tip call-to-action and opens its dialog", () => {
    render(<SubmitDepartureButton />)

    const trigger = screen.getByRole("button", {
      name: "Submit a Departure Tip",
    })
    expect(screen.getByText("Submit a Departure Tip")).toBeInTheDocument()

    fireEvent.click(trigger)

    expect(
      screen.getByRole("dialog", { name: "Submit a departure tip" })
    ).toBeInTheDocument()
    const email = screen.getByLabelText("Your email (optional)")
    expect(email).toHaveAttribute("type", "email")
    expect(email).not.toBeRequired()
    expect(email).toHaveAccessibleDescription("Only for follow-up about your tip. Not published or added to the newsletter.")
  })
})
