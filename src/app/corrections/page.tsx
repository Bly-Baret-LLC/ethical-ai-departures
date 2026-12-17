import { socialMetadata } from "@/lib/social-metadata"
import type { Metadata } from "next"
import { getCorrections, type Correction } from "@/lib/queries/corrections"

export const revalidate = 3600 // 1-hour ISR

export const metadata: Metadata = {
  title: "Corrections Log",
  description: "Public log of corrections made to Ethical AI Departures profiles.",
  ...socialMetadata("Corrections Log", "Public log of corrections made to Ethical AI Departures profiles.", "/corrections"),
}

const severityLabel: Record<string, string> = {
  minor: "Minor",
  major: "Major",
  critical: "Critical",
}

const severityColor: Record<string, string> = {
  minor: "text-text-secondary",
  major: "text-accent-amber",
  critical: "text-status-error",
}

const sitewideCorrections = [
  {
    id: "2026-12-17-kokotajlo-equity",
    date: "2026-12-17",
    severity: "major",
    description:
      "We reported that Daniel Kokotajlo forfeited about $1.7 million in vested equity. He risked losing it by declining to sign a non-disparagement agreement but ultimately kept it. We corrected his profile and our summary of What 2026 Looks Like.",
  },
  {
    id: "2026-12-17-korbak-dismissal",
    date: "2026-12-17",
    severity: "minor",
    description:
      "We previously said OpenAI cited Tomek Korbak’s contact with METR. Korbak said OpenAI did not identify the third party or channel. He understood the reference to mean his Signal exchanges with METR’s Ryan Greenblatt.",
  },
  {
    id: "2026-12-17-sharma-departure-date",
    date: "2026-12-17",
    severity: "minor",
    description:
      "Corrected Mrinank Sharma’s departure date from February 11 to February 9, 2026, the last day he gave in his resignation letter.",
  },
  {
    id: "2026-11-08-kim-date-and-company-response",
    date: "2026-11-08",
    severity: "minor",
    description:
      "Corrected Devin Kim’s stored departure date from September 30 to September 15, 2025, as stated in his complaint. Removed the unsupported statement that xAI disputed his account and added its representative’s October 2026 testimony that she was unfamiliar with his case. His record remains an unresolved allegation, excluded from the headline count.",
  },
  {
    id: "2026-10-28-adler-departure-precision",
    date: "2026-10-28",
    severity: "minor",
    description:
      "Changed Steven Adler’s departure date from an unsupported exact day to year precision. In parliamentary testimony, Adler described leaving OpenAI in late 2024. His departure year and evidence classification are unchanged.",
  },
  {
    id: "2026-10-26-hinton-forecast-criteria",
    date: "2026-10-26",
    severity: "major",
    description:
      "Corrected the criteria attached to Geoffrey Hinton’s extinction-risk forecast. The earlier criteria treated existential risk or near misses as qualifying evidence. The forecast concerns extinction itself. His probability estimate and time horizon are unchanged, and the record remains open and excluded from binary accuracy scores.",
  },
  {
    id: "2026-10-26-suchir-publication-summary",
    date: "2026-10-26",
    severity: "minor",
    description:
      "Corrected the summary of Suchir Balaji’s fair-use essay. The earlier summary included examples involving stock photography and copywriting that the essay did not establish. The revised summary reflects his case-specific analysis of ChatGPT and market substitution.",
  },
  {
    id: "2026-09-10-context-profile-audit",
    date: "2026-09-10",
    severity: "major",
    description:
      "We completed a sitewide audit of Context only profiles. Three records with person-level evidence were reclassified as Explicitly stated or Reported connection; 26 unsupported person records were archived; and one record was returned to draft pending primary-source verification. Organizational team dissolutions and reorganizations now appear in a separate record. The review changed the headline count from 69 published person records to 39 evidence-linked departures, with unresolved allegations shown separately. Jonathan Richard Schwarz's subsequently added, evidence-linked record brings the current count to 40.",
  },
] as const

export default async function CorrectionsPage() {
  let corrections: Correction[]
  try {
    corrections = await getCorrections()
  } catch {
    corrections = []
  }

  const displayedCorrections = [...sitewideCorrections, ...corrections]

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-serif text-3xl font-semibold text-text-primary">
        Corrections Log
      </h1>
      <p className="mt-2 text-text-secondary">
        We are committed to accuracy. This is a public record of all
        corrections made to Ethical AI Departures content.
      </p>

      {displayedCorrections.length === 0 ? (
        <div className="mt-10 rounded-lg border border-border-light bg-surface-card px-6 py-12 text-center">
          <p className="text-text-secondary">
            No corrections have been issued. If you believe any information is
            inaccurate, please contact us.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {displayedCorrections.map((correction) => (
            <li
              key={correction.id}
              className="rounded-lg border border-border-light bg-surface-card p-5"
            >
              <div className="flex items-center gap-3">
                <time className="text-sm text-text-secondary">
                  {correction.date}
                </time>
                <span
                  className={`text-xs font-medium ${severityColor[correction.severity] ?? "text-text-secondary"}`}
                >
                  {severityLabel[correction.severity] ?? correction.severity}
                </span>
              </div>
              <p className="mt-2 text-text-primary">{correction.description}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
