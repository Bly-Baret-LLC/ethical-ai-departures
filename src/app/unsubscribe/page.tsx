import type { Metadata } from "next"
import Link from "next/link"
import { z } from "zod"
import { createServiceClient } from "@/lib/supabase/server"
import { UnsubscribeForm } from "./UnsubscribeForm"
export const dynamic="force-dynamic"
export const metadata: Metadata = {title:"Unsubscribe from Ethical AI Departures",robots:{index:false,follow:false},referrer:"no-referrer"}
export default async function UnsubscribePage({searchParams}:{searchParams:Promise<{token?:string|string[]}>}) {
  const parsed=z.string().uuid().safeParse((await searchParams).token)
  let record:{status:string;newsletter_suppressed_at:string|null}|null=null
  let unavailable=false
  if(parsed.success) {
    try {
      const result=await createServiceClient().from('email_subscriptions').select('status,newsletter_suppressed_at').eq('confirmation_token',parsed.data).maybeSingle()
      unavailable=!!result.error
      record=result.data
    } catch { unavailable=true }
  }
  return <main className="mx-auto max-w-xl px-6 py-20 text-center">
    {parsed.success && record && !unavailable ? <UnsubscribeForm token={parsed.data} alreadyUnsubscribed={record.status==='unsubscribed'||!!record.newsletter_suppressed_at}/> : <>
      <h1 className="font-serif text-3xl font-semibold text-text-primary">{unavailable?'We couldn’t check your subscription.':'Unsubscribe link not recognized'}</h1>
      <p className="mt-4 leading-relaxed text-text-secondary">{unavailable?'Please try again shortly. Your subscription has not been changed.':'Please use the complete link in your email, or contact us for help.'}</p>
    </>}
    <Link href="/" className="mt-8 inline-flex text-sm text-accent-info underline">Return to Ethical AI Departures</Link>
    <p className="mt-4"><a href="mailto:hello@ethicalaidepartures.fyi" className="text-sm text-accent-info underline">Contact us</a></p>
  </main>
}
