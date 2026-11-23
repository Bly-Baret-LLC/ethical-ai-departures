import { Resend } from "resend"
import { createServiceClient } from "@/lib/supabase/server"
import { applyNewsletterEvent } from "@/lib/newsletter/webhook"
export const runtime = "nodejs"
export async function POST(request: Request) {
  if (!process.env.RESEND_WEBHOOK_SECRET) return new Response("Unavailable", { status: 503 })
  const payload = await request.text()
  if (payload.length > 100000) return new Response("Too large", { status: 413 })
  let event
  const id=request.headers.get("svix-id") ?? ""
  try {
    event=new Resend(process.env.RESEND_API_KEY).webhooks.verify({payload,headers:{id,
      timestamp:request.headers.get("svix-timestamp") ?? "",signature:request.headers.get("svix-signature") ?? ""},
      webhookSecret:process.env.RESEND_WEBHOOK_SECRET})
  } catch { return new Response("Invalid signature", {status:400}) }
  try {
    await applyNewsletterEvent(createServiceClient(),id,event)
    return Response.json({received:true})
  } catch { return new Response("Retry later",{status:503}) }
}
