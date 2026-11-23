"use client"

import { useRef, useState, useCallback } from "react"
import Link from "next/link"
import { Avatar } from "./Avatar"
import { NewBadge } from "./NewBadge"
import { EVIDENCE_LABELS, type MotiveEvidence } from "@/lib/evidence"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip"

interface ConcernTagInfo {
  id: string
  name: string
  slug: string
}

export interface ProfileCardProps {
  slug: string
  name: string
  role: string
  company: string
  departureDate: string
  photoUrl: string | null
  statedReason: string | null
  createdAt: string
  concernTags: ConcernTagInfo[]
  motiveEvidence?: MotiveEvidence
}

export function ProfileCard({
  slug,
  name,
  role,
  company,
  departureDate,
  photoUrl,
  statedReason,
  createdAt,
  concernTags,
  motiveEvidence,
}: ProfileCardProps) {
  const year = departureDate ? departureDate.slice(0, 4) : "Date uncertain"
  const primaryTag = concernTags[0] ?? null
  const roleText = `${role} · ${company} · ${year}`

  const roleRef = useRef<HTMLParagraphElement>(null)
  const [tooltipOpen, setTooltipOpen] = useState(false)

  const handleOpenChange = useCallback((open: boolean) => {
    if (!open) {
      setTooltipOpen(false)
      return
    }
    const el = roleRef.current
    if (el && el.scrollHeight > el.clientHeight) {
      setTooltipOpen(true)
    }
  }, [])

  return (
    <article className="relative">
      <Link
        href={`/profiles/${slug}`}
        prefetch={false}
        aria-label={`${name}, ${role} at ${company}, ${year}`}
        className="group flex h-[192px] flex-col rounded-lg border border-border-light bg-surface-card p-5 transition-shadow duration-150 hover:shadow-md"
      >
        {/* Top zone — pinned to top */}
        <div className="flex items-start gap-3">
          <Avatar name={name} photoUrl={photoUrl} size={40} />
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-1 font-serif text-lg font-semibold leading-snug text-text-primary group-hover:text-accent-amber">
              {name}
            </h3>
            <Tooltip open={tooltipOpen} onOpenChange={handleOpenChange}>
              <TooltipTrigger asChild>
                <p
                  ref={roleRef}
                  className="mt-0.5 line-clamp-1 text-sm leading-snug text-text-secondary"
                >
                  {roleText}
                </p>
              </TooltipTrigger>
              <TooltipContent>{roleText}</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Bottom zone — pinned to bottom via mt-auto */}
        <div className="mt-auto">
          {statedReason && (
            <blockquote className="mb-3 line-clamp-2 border-l-[3px] border-accent-amber pl-3 text-sm italic leading-relaxed text-text-secondary">
              {statedReason}
            </blockquote>
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            {primaryTag && (
              <span className="rounded-full bg-accent-amber/10 px-2.5 py-0.5 text-xs font-medium text-accent-amber">
                {primaryTag.name}
              </span>
            )}
            {motiveEvidence && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  motiveEvidence === "direct" || motiveEvidence === "reported"
                    ? "border border-accent-amber/40 text-accent-amber"
                    : motiveEvidence === "alleged"
                      ? "border border-accent-red/40 text-accent-red"
                      : "border border-border-light text-text-secondary"
                }`}
              >
                {EVIDENCE_LABELS[motiveEvidence]}
              </span>
            )}
          </div>
        </div>
      </Link>
      <NewBadge createdAt={createdAt} />
    </article>
  )
}
