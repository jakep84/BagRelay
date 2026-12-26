import {sandboxStripe} from "@/lib/stripe";
import {db,type QuoteRow} from "@/lib/db";
import {paymentsEnabled} from "@/lib/config";
import type Stripe from "stripe";
export const runtime="nodejs";
export async function POST(req:Request){
  if(!paymentsEnabled)return new Response("Disabled",{status:503});
  const secret=process.env.STRIPE_WEBHOOK_SECRET;
  const sig=req.headers.get("stripe-signature");
  if(!sig||!secret)return new Response("Signature required",{status:400});
  let event:Stripe.Event;
  try{event=sandboxStripe().webhooks.constructEvent(await req.text(),sig,secret);}catch{return new Response("Invalid signature",{status:400});}
  if(event.livemode)return new Response("Live mode disabled",{status:400});
  if(!["checkout.session.completed","checkout.session.async_payment_succeeded","checkout.session.async_payment_failed"].includes(event.type))return Response.json({received:true});
  const session=event.data.object as Stripe.Checkout.Session;
  const id=session.metadata?.quote_id;
  if(!id||!/^[0-9a-f-]{36}$/i.test(id))return new Response("Invalid quote",{status:400});
  try{
    const rows=await db<QuoteRow[]>("quotes?id=eq."+id+"&select=id,status,approved_amount_cents,stripe_checkout_id");
    const quote=rows[0];
    if(!quote||quote.stripe_checkout_id!==session.id||session.currency!=="usd"||session.amount_total!==quote.approved_amount_cents)return new Response("Quote mismatch",{status:409});
    if(event.type==="checkout.session.async_payment_failed"){
      if(quote.status==="approved")await db("quotes?id=eq."+id+"&status=eq.approved",{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:"payment_failed"})});
    }else if(session.payment_status==="paid"){
      // Monotonic update; repeated event delivery cannot re-dispatch or regress payment.
      await db("quotes?id=eq."+id+"&status=in.(approved,payment_failed)",{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:"paid",paid_at:new Date().toISOString()})});
    }
    return Response.json({received:true});
  }catch{return new Response("Retry later",{status:503});}
}
