import type { SupabaseClient } from "@supabase/supabase-js"
import type { Resend } from "resend"
import { z } from "zod"

export interface Subscriber {
  id: string
  email: string
  status: string
  updated_at: string
  newsletter_suppressed_at: string | null
}
async function provider<T>(operation: () => Promise<T>): Promise<T> {
  await new Promise(resolve => setTimeout(resolve, 550))
  return operation()
}
const active = (row: Subscriber) => ["subscribed", "confirmed"].includes(row.status) && !row.newsletter_suppressed_at

/** Never clear a provider suppression, even if a local copy is stale. */
export async function syncSubscriber(db: SupabaseClient, resend: Resend, segmentId: string, row: Subscriber) {
  const lookup = await provider(() => resend.contacts.get({ email: row.email }))
  let contact=lookup.data
  const error=lookup.error
  if (error && error.name !== "not_found") throw new Error("Contact lookup failed")
  if (!contact) {
    if (!active(row)) {
      const saved = await db.from("email_subscriptions").update({newsletter_synced_at:new Date().toISOString()}).eq("id",row.id).eq("updated_at",row.updated_at)
      if(saved.error) throw new Error("Suppression bookkeeping failed")
      return
    }
    const created = await provider(() => resend.contacts.create({ email: row.email }))
    if (created.error || !created.data) throw new Error("Contact creation failed")
    // Re-read: creation can overlap with an unsubscribe or another sync.
    const createdId = created.data.id
    const result = await provider(() => resend.contacts.get({ id: createdId }))
    if (result.error || !result.data) throw new Error("Contact verification failed")
    contact = result.data
  }
  const contactId=contact.id
  if (contact.unsubscribed && active(row)) {
    const result = await db.rpc("suppress_newsletter", {
      p_event_id: `reconcile/${contact.id}/${row.updated_at}`, p_email: row.email,
      p_contact_id: contact.id, p_reason: "provider_unsubscribe",
    })
    if (result.error) throw new Error("Suppression persistence failed")
    return
  }
  // Recheck current local state before granting segment membership.
  const latest = await db.from("email_subscriptions").select("id,email,status,updated_at,newsletter_suppressed_at,confirmation_token").eq("id", row.id).single()
  if (latest.error) throw new Error("Subscription recheck failed")
  if (!active(latest.data)) {
    const result = await provider(() => resend.contacts.update({ id: contactId, unsubscribed: true }))
    if (result.error) throw new Error("Provider suppression failed")
  } else {
    const token = z.string().uuid().parse(latest.data.confirmation_token)
    const personalized = await provider(() => resend.contacts.update({id:contactId,properties:{EAD_UNSUBSCRIBE_URL:`https://ethicalaidepartures.fyi/unsubscribe?token=${token}`}}))
    if(personalized.error) throw new Error("Unsubscribe link synchronization failed")
    const result = await provider(() => resend.contacts.segments.add({ contactId, segmentId }))
    if (result.error) throw new Error("Segment synchronization failed")
  }
  const saved = await db.from("email_subscriptions").update({
    resend_contact_id: contact.id, newsletter_synced_at: new Date().toISOString(),
  }).eq("id", row.id).eq("updated_at", latest.data.updated_at)
  if (saved.error) throw new Error("Sync bookkeeping failed")
}

export async function syncNewsletter(db: SupabaseClient, resend: Resend, segmentId: string, limit = 30) {
  // Oldest first also reconciles provider-side unsubscribes if a webhook was missed.
  const result = await db.from("email_subscriptions")
    .select("id,email,status,updated_at,newsletter_suppressed_at")
    .order("newsletter_synced_at", { ascending: true, nullsFirst: true }).limit(limit)
  if (result.error) throw new Error("Unable to read subscriptions")
  let synced = 0
  for (const row of result.data) {
    await syncSubscriber(db, resend, segmentId, row)
    synced++
    // Resend's account API rate limit applies across endpoints.
    await new Promise(resolve => setTimeout(resolve, 600))
  }
  return synced
}
