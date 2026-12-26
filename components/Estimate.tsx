"use client";
import {useState} from "react";
import Link from "next/link";
import {trackConversion} from "@/lib/analytics";
import {type AirportCode} from "@/lib/airports";
import {estimate,quoteHref,type DeliveryType} from "@/lib/pricing";
export function Estimate({initialAirport="DCA",compact=false}:{initialAirport?:AirportCode;compact?:boolean}){
  const [airport,setAirport]=useState<AirportCode>(initialAirport);
  const [distance,setDistance]=useState(10);
  const [bags,setBags]=useState(1);
  const [priority,setPriority]=useState(false);
  const [type,setType]=useState<DeliveryType>("local");
  const [milesText,setMilesText]=useState("10");
  const price=estimate({airport,distance,bags,priority,type});
  return <div className="estimate-card"><h2>Estimate your delivery</h2><p>For belongings already located and ready for authorized pickup.</p>
    <div className="field"><label htmlFor="estimate-airport">Pickup airport</label><select id="estimate-airport" value={airport} onChange={e=>setAirport(e.target.value as AirportCode)}><option value="DCA">DCA · Reagan National</option><option value="IAD">IAD · Dulles International</option></select></div>
    <div className="field"><label htmlFor="estimate-type">Delivery method</label><select id="estimate-type" value={type} onChange={e=>setType(e.target.value as DeliveryType)}><option value="local">Local delivery</option><option value="shipping">Retrieve and ship nationwide</option></select></div>
    <div className="form-grid">{type==="local"&&<div className="field"><label htmlFor="estimate-mile">Approx. road miles</label><input id="estimate-mile" type="number" min={0} max={100} step="any" value={milesText} onChange={e=>{setMilesText(e.target.value);const n=Number(e.target.value);if(e.target.value.trim()&&Number.isFinite(n)&&n>=0&&n<=100)setDistance(n);}} onBlur={()=>setMilesText(String(distance))}/></div>}
    <div className="field"><label htmlFor="estimate-bags">Number of items</label><select id="estimate-bags" value={bags} onChange={e=>setBags(Number(e.target.value))}>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></div></div>
    <label className="field-check"><input type="checkbox" checked={priority} onChange={e=>setPriority(e.target.checked)}/> Priority request (+$35)</label>
    <div className="estimate-total" aria-live="polite"><div><small>Estimated service subtotal</small>{type==="shipping"?"Shipping charged separately":"Not a confirmed quote"}</div><strong>${price.total}</strong></div>
    <Link className="button full" href={quoteHref({airport,distance,bags,priority,type})} onClick={()=>trackConversion("estimate_request",{airport,type,priority})}>Request this delivery ↗</Link>
    <p className="fine" style={{marginTop:12,marginBottom:0}}>Estimate only. Availability, parking, tolls, waiting, extra handling and final distance may change the quote.{compact?"":` Base $${price.base}; mileage $${price.mileage}; extra items $${price.extraBags}; priority $${price.priority}.`}</p>
  </div>;
}
