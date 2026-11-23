import Link from "next/link"
import { getCompanyBySlug, companySlug } from "@/lib/queries/companies"
import { EVIDENCE_LABELS, isHeadlineCounted } from "@/lib/evidence"

/** Company membership is the relationship here, not a shared departure motive. */
export async function CompanyRecords({ company, currentSlug }: {
  company: string
  currentSlug: string
}) {
  const slug = companySlug(company)
  const detail = await getCompanyBySlug(slug)
  if (!detail) return null

  const eligible = detail.profiles.filter((profile) => profile.status === "published" &&
    (isHeadlineCounted(profile) || profile.motiveEvidence === "alleged"))
  // Start with the next records in the company's date-ordered list, wrapping at
  // the end so older profiles also lead readers back to recent records.
  const currentIndex = eligible.findIndex((profile) => profile.slug === currentSlug)
  const records = [...eligible.slice(currentIndex + 1), ...eligible.slice(0, currentIndex + 1)]
    .filter((profile) => profile.slug !== currentSlug)
    .slice(0, 3)

  return (
    <nav aria-label={`More records from ${company}`} className="mt-10 border-t border-border-light pt-6">
      <h2 className="font-serif text-xl font-semibold text-text-primary">
        More from {company}
      </h2>
      {records.length > 0 && (
        <ul className="mt-4 divide-y divide-border-light">
          {records.map((profile) => (
            <li key={profile.slug} className="py-3 first:pt-0">
              <Link href={`/profiles/${profile.slug}`} className="text-accent-info hover:underline">
                {profile.name}
              </Link>
              <p className="mt-1 text-sm text-text-secondary">
                {profile.departureDate.slice(0, 4) || "Date uncertain"} · {EVIDENCE_LABELS[profile.motiveEvidence]}
              </p>
            </li>
          ))}
        </ul>
      )}
      <Link href={`/companies/${slug}`} className="mt-4 inline-block text-sm text-accent-info hover:underline">
        All {company} records →
      </Link>
    </nav>
  )
}
