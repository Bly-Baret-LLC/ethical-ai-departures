// @vitest-environment node
import {createHmac} from 'node:crypto'
import {beforeEach,describe,it,expect,vi} from 'vitest'
const {rpc}=vi.hoisted(()=>({rpc:vi.fn()}))
vi.mock('@/lib/supabase/server',()=>({createServiceClient:()=>({rpc})}))
import {POST} from './route'
const secret=Buffer.from('newsletter-test-signature-secret').toString('base64')
beforeEach(()=>{process.env.RESEND_WEBHOOK_SECRET='whsec_'+secret;process.env.RESEND_API_KEY='test';rpc.mockReset();rpc.mockResolvedValue({error:null})})
function request(valid=true){const id='evt_123';const timestamp=String(Math.floor(Date.now()/1000));const payload=JSON.stringify({type:'contact.updated',created_at:new Date().toISOString(),data:{id:'c',email:'reader@example.com',unsubscribed:true}});const signature=createHmac('sha256',Buffer.from(secret,'base64')).update(`${id}.${timestamp}.${payload}`).digest('base64');return new Request('http://localhost/api/webhooks/resend',{method:'POST',body:payload,headers:{'svix-id':id,'svix-timestamp':timestamp,'svix-signature':valid?'v1,'+signature:'invalid'}})}
describe('signed webhook endpoint',()=>{
 it('accepts valid signatures and persists suppression',async()=>{expect((await POST(request())).status).toBe(200);expect(rpc).toHaveBeenCalled()})
 it('rejects forged notifications before database access',async()=>{expect((await POST(request(false))).status).toBe(400);expect(rpc).not.toHaveBeenCalled()})
 it('returns a retryable response when database write fails',async()=>{rpc.mockResolvedValue({error:{}});expect((await POST(request())).status).toBe(503)})
})
