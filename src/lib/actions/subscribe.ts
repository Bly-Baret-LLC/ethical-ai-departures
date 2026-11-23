"use server"

import { createServiceClient } from "@/lib/supabase/server"
import { after } from "next/server"
import { Resend } from "resend"
import { syncSubscriber } from "@/lib/newsletter/sync"
import { subscribeInputSchema } from "@/lib/schemas/subscription"

export interface SubscribeResult {
  success: boolean
  message: string
}

export async function subscribeEmail(formData: FormData): Promise<SubscribeResult> {
  const parsed = subscribeInputSchema.safeParse({ email: formData.get("email") })
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message }
  }
  try {
    // Email delivery is not a condition of subscribing.
    const { error } = await createServiceClient().rpc("subscribe_email", {
      p_email: parsed.data.email,
    })
    if (error?.message === "subscription_suppressed") {
      return {success:false,message:"This address is unsubscribed. Please contact us if you’d like to rejoin."}
    }
    if (error) throw error
    if (process.env.NEWSLETTER_SYNC_ENABLED === "true" && process.env.RESEND_NEWSLETTER_SEGMENT_ID) {
      after(async () => {
        try {
          const db=createServiceClient()
          const result=await db.from("email_subscriptions").select("id,email,status,updated_at,newsletter_suppressed_at").eq("email",parsed.data.email).single()
          if(result.error) return
          await syncSubscriber(db,new Resend(process.env.RESEND_API_KEY),process.env.RESEND_NEWSLETTER_SEGMENT_ID!,result.data)
        } catch { /* Reconciliation retries without affecting signup success. */ }
      })
    }
    return { success: true, message: "You’re subscribed. Thanks for following Ethical AI Departures." }
  } catch {
    return { success: false, message: "Something went wrong. Please try again." }
  }
}
