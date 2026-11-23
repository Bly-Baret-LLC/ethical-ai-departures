import type { SupabaseClient } from "@supabase/supabase-js"
import { z } from "zod"
const contact = z.object({ type: z.enum(["contact.updated", "contact.deleted"]), data: z.object({
  id: z.string(), email: z.string().email(), unsubscribed: z.boolean().optional(),
}) })
const failed = z.object({ type: z.enum(["email.bounced", "email.complained", "email.suppressed"]), data: z.object({ to: z.array(z.string().email()).min(1) }) })
export async function applyNewsletterEvent(db: SupabaseClient, eventId: string, event: unknown) {
  const c = contact.safeParse(event)
  const f = failed.safeParse(event)
  const suppressions: {email: string; id: string | null; reason: string}[] = []
  if (c.success && (c.data.data.unsubscribed || c.data.type === "contact.deleted")) {
    suppressions.push({email:c.data.data.email,id:c.data.data.id,reason:c.data.type})
  } else if (f.success) {
    for (const email of f.data.data.to) suppressions.push({email,id:null,reason:f.data.type})
  }
  for (let index=0; index<suppressions.length; index++) {
    const item=suppressions[index]
    const result=await db.rpc("suppress_newsletter",{p_event_id:`${eventId}/${index}`,p_email:item.email,p_contact_id:item.id,p_reason:item.reason})
    if(result.error) throw new Error("Unable to persist subscription event")
  }
}
