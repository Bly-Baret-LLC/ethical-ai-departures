/** Short topic introductions; individual accounts and sources live on profiles. */
export const concernGuides = [
  {
    slug: "safety-deprioritization",
    name: "Safety priorities",
    title: "Departures linked to safety priorities",
    description: "Explore EAD records linked to concerns about the priority given to AI safety work.",
    introduction: "These departures are linked to concerns about the priority given to AI safety work. Read each person’s account and the reporting behind it.",
  },
  {
    slug: "inadequate-oversight",
    name: "Oversight and accountability",
    title: "Departures linked to oversight concerns",
    description: "Explore EAD records linked to concerns about oversight and accountability at AI companies.",
    introduction: "These departures are linked to concerns about how AI companies make decisions and who can challenge them. The profiles explain the concerns raised and the evidence connecting them to each departure.",
  },
  {
    slug: "lack-of-transparency",
    name: "Transparency",
    title: "Departures linked to transparency concerns",
    description: "Explore EAD records linked to concerns about sharing research, publishing findings, and speaking openly.",
    introduction: "These departures are linked to concerns about sharing information, publishing research, or speaking openly. The profiles distinguish a wish for greater freedom from allegations that information was concealed.",
  },
] as const

export function getConcernGuide(slug: string) {
  return concernGuides.find((guide) => guide.slug === slug)
}

/** Retain the directory filters for topics without an authored guide. */
export function concernHref(slug: string, evidenceViewParam = "") {
  if (!getConcernGuide(slug)) return `/?concern=${slug}${evidenceViewParam}`
  const anchor = evidenceViewParam.includes("evidence=alleged") ? "#allegations" : ""
  return `/concerns/${slug}${anchor}`
}
