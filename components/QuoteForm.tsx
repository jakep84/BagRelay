"use client";
import {useState,type FormEvent} from "react";
import {type AirportCode} from "@/lib/airports";
import {type DeliveryType} from "@/lib/pricing";
import Link from "next/link";
export function QuoteForm({enabled,initialAirport,initialType,initialBags,initialPriority}:{enabled:boolean;initialAirport:AirportCode;initialType:DeliveryType;initialBags:number;initialPriority:boolean}){
  const [airport,setAirport]=useState(initialAirport);const [type,setType]=useState(initialType);const [bags,setBags]=useState(initialBags);const [priority,setPriority]=useState(initialPriority);const [pending,setPending]=useState(false);const [error,setError]=useState("");const [reference,setReference]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!enabled||pending)return;setPending(true);setError("");const f=new FormData(e.currentTarget);const payload={airport,type,bags,priority,name:f.get("name"),email:f.get("email"),item:f.get("item"),destination:f.get("destination"),company:f.get("company"),releaseConfirmed:f.get("release")==="on",consent:f.get("consent")==="on"};try{const r=await fetch("/api/quotes",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const data=await r.json();if(!r.ok)throw new Error(data.error||"Unable to submit.");setReference(data.reference);}catch(err){setError(err instanceof Error?err.message:"Please try again.");}finally{setPending(false);}}
  if(reference)return <div className="card info" role="status"><h2>Request received</h2><p>Reference: <strong>{reference}</strong></p><p>This is not a booking or payment. We will review pickup authorization, availability and the final fee before any delivery is scheduled.</p></div>;
  return <form className="card" onSubmit={submit}><h2 style={{fontSize:28}}>Request pickup and delivery</h2>
    {!enabled&&<div className="notice" role="status"><strong>Launch preview.</strong> Quote submission and payments are not open yet. Explore the form and pricing without sending personal information.</div>}
    <div className="form-grid">
      <div className="field"><label htmlFor="q-airport">Pickup airport</label><select id="q-airport" value={airport} onChange={e=>setAirport(e.target.value as AirportCode)}><option value="DCA">DCA</option><option value="IAD">IAD</option></select></div>
      <div className="field"><label htmlFor="q-type">Delivery type</label><select id="q-type" value={type} onChange={e=>setType(e.target.value as DeliveryType)}><option value="local">Local delivery</option><option value="shipping">Retrieve &amp; ship</option></select></div>
      <div className="field"><label htmlFor="q-bags">Number of items</label><select id="q-bags" value={bags} onChange={e=>setBags(Number(e.target.value))}>{Array.from({length:10},(_,i)=><option key={i+1}>{i+1}</option>)}</select></div>
      <div className="field"><label htmlFor="q-dest">Destination city and ZIP code</label><input disabled={!enabled} required maxLength={160} name="destination" id="q-dest" placeholder="Arlington, VA 22202" autoComplete="off"/></div>
    </div>
    <div className="field"><label htmlFor="q-item">General item description</label><input disabled={!enabled} required maxLength={200} id="q-item" name="item" placeholder="Black carry-on suitcase" /></div>
    <label className="field-check"><input type="checkbox" checked={priority} onChange={e=>setPriority(e.target.checked)}/> Priority delivery requested</label>
    <div className="form-grid"><div className="field"><label htmlFor="q-name">Your name</label><input disabled={!enabled} required maxLength={100} id="q-name" name="name" autoComplete="name"/></div><div className="field"><label htmlFor="q-email">Email address</label><input disabled={!enabled} required maxLength={254} id="q-email" name="email" type="email" autoComplete="email"/></div></div>
    <div className="honeypot" aria-hidden="true"><label htmlFor="q-company">Leave empty</label><input name="company" id="q-company" autoComplete="off" tabIndex={-1}/></div>
    <label className="field-check"><input disabled={!enabled} type="checkbox" name="release" required/> The item has been located and I will arrange any required written authorization for pickup.</label>
    <label className="field-check"><input disabled={!enabled} type="checkbox" name="consent" required/> I agree that BagRelay may use these details to review my request, as described in the <Link href="/privacy" className="text-link">privacy notice</Link>.</label>
    <p className="fine">Don't include passport numbers, bag tag numbers, card details, access codes, medical details or other sensitive identifiers.</p>
    {error&&<p className="error" role="alert">{error}</p>}
    <button disabled={!enabled||pending} className="button full" type="submit">{pending?"Sending request…":enabled?"Submit quote request":"Quote requests not open yet"}</button>
  </form>;
}
