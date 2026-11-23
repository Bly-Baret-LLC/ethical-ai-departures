import {describe,it,expect,vi} from 'vitest'
import type {SupabaseClient} from '@supabase/supabase-js'
import {applyNewsletterEvent} from './webhook'
describe('newsletter webhook application',()=>{
 it('suppresses contact unsubscribe and never reverses it on an older active event',async()=>{
  const rpc=vi.fn().mockResolvedValue({error:null});const db={rpc} as unknown as SupabaseClient
  await applyNewsletterEvent(db,'event',{type:'contact.updated',data:{id:'c',email:'reader@example.com',unsubscribed:true}})
  expect(rpc).toHaveBeenCalledWith('suppress_newsletter',expect.objectContaining({p_event_id:'event/0',p_email:'reader@example.com'}))
  await applyNewsletterEvent(db,'older',{type:'contact.updated',data:{id:'c',email:'reader@example.com',unsubscribed:false}})
  expect(rpc).toHaveBeenCalledTimes(1)
 })
 it('suppresses all bounced recipients and retries DB failures',async()=>{
  const rpc=vi.fn().mockResolvedValue({error:null});const db={rpc} as unknown as SupabaseClient
  const event={type:'email.bounced',data:{to:['a@example.com','b@example.com']}}
  await applyNewsletterEvent(db,'bounce',event);expect(rpc).toHaveBeenCalledTimes(2)
  rpc.mockResolvedValue({error:{}});await expect(applyNewsletterEvent(db,'bounce2',event)).rejects.toThrow()
 })
 it('ignores malformed data and unrelated delivered events',async()=>{
  const rpc=vi.fn();const db={rpc} as unknown as SupabaseClient
  await applyNewsletterEvent(db,'x',{type:'email.delivered',data:{to:['a@example.com']}})
  await applyNewsletterEvent(db,'y',{type:'contact.updated',data:{email:'invalid',unsubscribed:true}})
  expect(rpc).not.toHaveBeenCalled()
 })
})
