import { timingSafeEqual } from "node:crypto"
import { Resend } from "resend"
import { createServiceClient } from "@/lib/supabase/server"
import { syncNewsletter } from "@/lib/newsletter/sync"
export const runtime="nodejs"
export const maxDuration=60
export async function GET(request:Request) {
  const expected=process.env.CRON_SECRET ? `Bearer ${process.env.CRON_SECRET}` : ""
  const actual=request.headers.get("authorization") ?? ""
  if(!expected || Buffer.byteLength(actual)!==Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(actual),Buffer.from(expected))) return new Response("Unauthorized",{status:401})
  if(process.env.NEWSLETTER_SYNC_ENABLED!=="true" || !process.env.RESEND_NEWSLETTER_SEGMENT_ID) return Response.json({status:"disabled"})
  try {
    const count=await syncNewsletter(createServiceClient(),new Resend(process.env.RESEND_API_KEY),process.env.RESEND_NEWSLETTER_SEGMENT_ID,10)
    return Response.json({synced:count},{headers:{"Cache-Control":"no-store"}})
  } catch { return Response.json({status:"sync_failed"},{status:503}) }
}
