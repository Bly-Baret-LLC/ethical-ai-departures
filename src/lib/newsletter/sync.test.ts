import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest'
import type {SupabaseClient} from '@supabase/supabase-js'
import type {Resend} from 'resend'
import {syncSubscriber,type Subscriber} from './sync'
const row:Subscriber={id:'s',email:'reader@example.com',status:'subscribed',updated_at:'2026-10-28T00:00:00Z',newsletter_suppressed_at:null}
function fixture(latest={...row,confirmation_token:"11111111-1111-4111-8111-111111111111"}, initial:Subscriber=row){
 const query={select:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),single:vi.fn().mockResolvedValue({data:latest,error:null}),update:vi.fn().mockReturnThis()}
 const db={from:vi.fn(()=>query),rpc:vi.fn().mockResolvedValue({error:null})}
 const provider={contacts:{get:vi.fn().mockResolvedValue({data:{id:'c',email:row.email,unsubscribed:false},error:null}),create:vi.fn(),update:vi.fn().mockResolvedValue({error:null}),segments:{add:vi.fn().mockResolvedValue({error:null})}}}
 return {db,provider,query,run:()=>syncSubscriber(db as unknown as SupabaseClient,provider as unknown as Resend,'segment',initial)}
}
beforeEach(()=>vi.useFakeTimers());afterEach(()=>vi.useRealTimers())
async function finish(p:Promise<unknown>){await vi.runAllTimersAsync();return p}
describe('contact synchronization',()=>{
 it('adds eligible contacts without resetting their subscription flag',async()=>{const f=fixture();await finish(f.run());expect(f.provider.contacts.segments.add).toHaveBeenCalled();expect(f.provider.contacts.update).toHaveBeenCalledWith({id:"c",properties:{EAD_UNSUBSCRIBE_URL:"https://ethicalaidepartures.fyi/unsubscribe?token=11111111-1111-4111-8111-111111111111"}})})
 it('copies provider suppression locally rather than reactivating it',async()=>{const f=fixture();f.provider.contacts.get.mockResolvedValue({data:{id:'c',email:row.email,unsubscribed:true},error:null});await finish(f.run());expect(f.db.rpc).toHaveBeenCalledWith('suppress_newsletter',expect.anything());expect(f.provider.contacts.segments.add).not.toHaveBeenCalled()})
 it('respects a local unsubscribe that occurred during synchronization',async()=>{const f=fixture({...row,confirmation_token:"11111111-1111-4111-8111-111111111111",status:'unsubscribed'});await finish(f.run());expect(f.provider.contacts.update).toHaveBeenCalledWith({id:'c',unsubscribed:true});expect(f.provider.contacts.segments.add).not.toHaveBeenCalled()})
 it('does not mark synchronization successful after provider failure',async()=>{const f=fixture();f.provider.contacts.segments.add.mockResolvedValue({error:{message:'failed'}});const promise=expect(f.run()).rejects.toThrow('Segment synchronization failed');await finish(promise);expect(f.query.update).not.toHaveBeenCalled()})
 it('does not add segment membership or mark success if the unsubscribe link update fails',async()=>{
  const f=fixture()
  f.provider.contacts.update.mockResolvedValue({error:{message:'failed'}})
  const promise=expect(f.run()).rejects.toThrow('Unsubscribe link synchronization failed')
  await finish(promise)
  expect(f.provider.contacts.segments.add).not.toHaveBeenCalled()
  expect(f.query.update).not.toHaveBeenCalled()
 })

})
