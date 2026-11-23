"use client"
import { useActionState } from "react"
import { unsubscribe } from "./actions"
export function UnsubscribeForm({token,alreadyUnsubscribed=false}:{token:string;alreadyUnsubscribed?:boolean}) {
  const [state,action,pending]=useActionState(unsubscribe,{success:false,message:""})
  if(alreadyUnsubscribed || state.success) return <section role="status">
    <h1 className="font-serif text-3xl font-semibold text-text-primary">You’ve been unsubscribed from Ethical AI Departures.</h1>
    <p className="mt-4 leading-relaxed text-text-secondary">You won’t receive future EAD newsletters. No further action is needed.</p>
  </section>
  return <section>
    <h1 className="font-serif text-3xl font-semibold text-text-primary">Unsubscribe from Ethical AI Departures?</h1>
    <p className="mt-4 leading-relaxed text-text-secondary">Select Unsubscribe to stop receiving EAD newsletters.</p>
    <form action={action} className="mt-6">
      <input type="hidden" name="token" value={token}/>
      <button disabled={pending} className="rounded-sm bg-accent-red px-6 py-3 text-white disabled:opacity-60">{pending ? "Unsubscribing…" : "Unsubscribe"}</button>
      {state.message && <p role="alert" className="mt-4">{state.message}</p>}
    </form>
  </section>
}
