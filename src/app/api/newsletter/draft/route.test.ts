// @vitest-environment node
import {beforeEach,describe,it,expect,vi} from 'vitest'
const {insert,update,create}=vi.hoisted(()=>({insert:vi.fn(),update:vi.fn(),create:vi.fn()}))
vi.mock('@/lib/supabase/server',()=>({createServiceClient:()=>({from:()=>({insert,update})})}))
vi.mock('resend',()=>({Resend:class{broadcasts={create}}}))
import {POST} from './route'
const input={id:'2026-11-01',subject:'October',html:'<body>{{UNSUBSCRIBE_URL}}</body>',text:'{{UNSUBSCRIBE_URL}}'}
const request=(auth='Bearer secret')=>new Request('http://localhost/api/newsletter/draft',{method:'POST',body:JSON.stringify(input),headers:{authorization:auth}})
beforeEach(()=>{process.env.NEWSLETTER_ADMIN_SECRET='secret';process.env.NEWSLETTER_FROM='EAD <updates@news.ethicalaidepartures.fyi>';process.env.NEWSLETTER_REPLY_TO='owner@example.com';process.env.NEWSLETTER_POSTAL_ADDRESS='Test address';process.env.RESEND_NEWSLETTER_SEGMENT_ID='segment';vi.clearAllMocks();insert.mockResolvedValue({error:null});const q={eq:vi.fn().mockReturnThis()};update.mockReturnValue(q);create.mockResolvedValue({data:{id:'broadcast'},error:null})})
describe('draft-only API',()=>{
 it('requires operator authentication',async()=>{expect((await POST(request('wrong'))).status).toBe(401);expect(create).not.toHaveBeenCalled()})
 it('creates an unsent draft with a content hash',async()=>{const result=await POST(request());expect(result.status).toBe(200);expect(create).toHaveBeenCalledWith(expect.objectContaining({send:false}));expect((await result.json()).approvalHash).toHaveLength(64)})
 it('never creates another provider draft if the reservation already exists',async()=>{insert.mockResolvedValue({error:{}});expect((await POST(request())).status).toBe(409);expect(create).not.toHaveBeenCalled()})
 it('refuses a draft missing required sender information',async()=>{delete process.env.NEWSLETTER_POSTAL_ADDRESS;expect((await POST(request())).status).toBe(400);expect(create).not.toHaveBeenCalled()})
})
