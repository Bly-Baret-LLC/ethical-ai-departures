import { timingSafeEqual } from "node:crypto"
import { Resend } from "resend"
import { z } from "zod"
import { createServiceClient } from "@/lib/supabase/server"
import { buildIssue } from "@/lib/newsletter/issue"
export const runtime="nodejs"
const input=z.object({id:z.string().regex(/^[a-z0-9-]{1,80}$/),subject:z.string().min(1).max(200),html:z.string().min(1).max(90000),text:z.string().min(1).max(50000)})
/** Draft-only endpoint. There is intentionally no send endpoint. */
export async function POST(request:Request) {
 const expected=process.env.NEWSLETTER_ADMIN_SECRET ? `Bearer ${process.env.NEWSLETTER_ADMIN_SECRET}` : ""
 const actual=request.headers.get("authorization")??""
 if(!expected || Buffer.byteLength(actual)!==Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(actual),Buffer.from(expected))) return new Response("Unauthorized",{status:401})
 const raw=await request.text()
 if(raw.length>160000) return new Response("Too large",{status:413})
 try {
  const data=input.parse(JSON.parse(raw))
  const {payload,hash}=buildIssue({...data,from:process.env.NEWSLETTER_FROM??"",replyTo:process.env.NEWSLETTER_REPLY_TO??"",postalAddress:process.env.NEWSLETTER_POSTAL_ADDRESS??"",segmentId:process.env.RESEND_NEWSLETTER_SEGMENT_ID??""})
  if(!payload.segmentId) throw new Error("Missing segment")
  const db=createServiceClient()
  const reservation=await db.from("newsletter_issues").insert({id:data.id,content_hash:hash,segment_id:payload.segmentId})
  if(reservation.error) return Response.json({error:"Issue already reserved or database unavailable; inspect before retrying"},{status:409})
  const created=await new Resend(process.env.RESEND_API_KEY).broadcasts.create({...payload,name:data.id,send:false})
  if(created.error || !created.data) return Response.json({error:"Draft creation uncertain; inspect provider before retrying"},{status:503})
  const saved=await db.from("newsletter_issues").update({broadcast_id:created.data.id,state:"draft"}).eq("id",data.id).eq("state","preparing")
  if(saved.error) return Response.json({error:"Draft exists; ledger needs reconciliation"},{status:503})
  return Response.json({state:"draft",id:data.id,broadcastId:created.data.id,approvalHash:hash},{headers:{"Cache-Control":"no-store"}})
 } catch {return Response.json({error:"Invalid draft or missing newsletter configuration"},{status:400})}
}
