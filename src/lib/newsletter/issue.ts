import { createHash } from "node:crypto"
export const unsubscribeVariable="{{{contact.EAD_UNSUBSCRIBE_URL}}}"
export function buildIssue(input:{subject:string;html:string;text:string;from:string;replyTo:string;postalAddress:string;segmentId:string}) {
  if(!input.postalAddress.trim()) throw new Error("Newsletter postal address is required")
  if(!input.from.includes("@news.ethicalaidepartures.fyi>") || /[\r\n]/.test(input.from+input.subject+input.replyTo)) throw new Error("Review newsletter sender configuration")
  if(!input.html.includes("{{UNSUBSCRIBE_URL}}") || !input.text.includes("{{UNSUBSCRIBE_URL}}")) throw new Error("Unsubscribe variable missing")
  const escape=(s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")
  const html=input.html.replaceAll("{{UNSUBSCRIBE_URL}}",unsubscribeVariable).replace('</body>',`<p style="font:12px/1.6 Arial,sans-serif;text-align:center;color:#69635d;">${escape(input.postalAddress)}</p></body>`)
  const text=input.text.replaceAll("{{UNSUBSCRIBE_URL}}",unsubscribeVariable)+`\n${input.postalAddress}\n`
  if(/\{\{/.test((html+text).replaceAll(unsubscribeVariable,""))) throw new Error("Unresolved template variables")
  const payload={from:input.from,replyTo:input.replyTo,subject:input.subject,segmentId:input.segmentId,html,text}
  const hash=createHash("sha256").update(JSON.stringify(payload)).digest("hex")
  return {payload,hash}
}
