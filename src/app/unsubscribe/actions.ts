"use server"
import { z } from "zod"
import { Resend } from "resend"
import { createServiceClient } from "@/lib/supabase/server"
import { syncSubscriber } from "@/lib/newsletter/sync"
export async function unsubscribe(_previous: {success:boolean;message:string},form:FormData) {
  const token=z.string().uuid().safeParse(form.get("token"))
  if(!token.success) return {success:false,message:"This unsubscribe link isn’t valid."}
  const db=createServiceClient()
  const result=await db.rpc("unsubscribe_newsletter",{p_token:token.data})
  if(result.error || result.data!==true) return {success:false,message:"We couldn’t unsubscribe you. Please try again or contact us."}
  if(process.env.NEWSLETTER_SYNC_ENABLED==="true" && process.env.RESEND_NEWSLETTER_SEGMENT_ID) {
    try {
      const row=await db.from("email_subscriptions").select("id,email,status,updated_at,newsletter_suppressed_at").eq("confirmation_token",token.data).single()
      if(row.error) throw new Error("Lookup failed")
      await syncSubscriber(db,new Resend(process.env.RESEND_API_KEY),process.env.RESEND_NEWSLETTER_SEGMENT_ID,row.data)
    } catch { /* Persisted suppression is retried by reconciliation and checked before sending. */ }
  }
  return {success:true,message:"You won’t receive further Ethical AI Departures updates at this address."}
}
