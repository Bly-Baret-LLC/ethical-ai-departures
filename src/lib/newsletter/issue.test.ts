import { describe, expect, it } from "vitest"
import {buildIssue,unsubscribeVariable} from "./issue"
const input={subject:"October",html:'<body><a href="{{UNSUBSCRIBE_URL}}">Unsubscribe</a></body>',text:'Unsubscribe: {{UNSUBSCRIBE_URL}}',from:'Ethical AI Departures <updates@news.ethicalaidepartures.fyi>',replyTo:'owner@example.com',postalAddress:'Test address <Suite 1>',segmentId:'segment'}
describe('newsletter issue',()=>{
 it('includes provider unsubscribe in both alternatives and escapes address HTML',()=>{
  const {payload}=buildIssue(input)
  expect(payload.html).toContain(unsubscribeVariable)
  expect(payload.text).toContain(unsubscribeVariable)
  expect(payload.html).toContain('&lt;Suite 1&gt;')
 })
 it('binds approval to content, sender, reply address and audience',()=>{
  const original=buildIssue(input).hash
  for(const key of ['subject','html','text','replyTo','segmentId','postalAddress'] as const) expect(buildIssue({...input,[key]:input[key]+'changed'}).hash).not.toBe(original)
 })
 it('rejects missing unsubscribe, unknown variables, and missing address',()=>{
  expect(()=>buildIssue({...input,text:'No unsubscribe'})).toThrow()
  expect(()=>buildIssue({...input,html:input.html+'{{UNKNOWN}}'})).toThrow()
  expect(()=>buildIssue({...input,postalAddress:''})).toThrow()
 })
 it('rejects a test sender and injected headers',()=>{
  expect(()=>buildIssue({...input,from:'EAD <onboarding@resend.dev>'})).toThrow()
  expect(()=>buildIssue({...input,subject:'Hi\r\nBcc: stranger@example.com'})).toThrow()
 })
})
