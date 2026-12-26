import {createHash} from "node:crypto";
import {paymentsEnabled,bookingsEnabled,siteUrl} from "@/lib/config";
import {sandboxStripe} from "@/lib/stripe";
import {db,type QuoteRow} from "@/lib/db";
import {sameOrigin,smallJson} from "@/lib/http";
export const runtime="nodejs";
export async function POST(req:Request){
  if(!paymentsEnabled||!bookingsEnabled)return Response.json({error:"Payments are not open."},{status:503});
  if(!sameOrigin(req))return Response.json({error:"Invalid origin."},{status:403});
  let hash:string;
  try{const body=await smallJson(req,2048) as {token?:unknown};if(typeof body?.token!=="string"||!/^[a-f0-9]{64}$/.test(body.token))throw new Error();hash=createHash("sha256").update(body.token).digest("hex");}catch{return Response.json({error:"Invalid approved quote code."},{status:400});}
  try{
    const rows=await db<QuoteRow[]>("quotes?select=id,status,approved_amount_cents,payment_token_expires_at,stripe_checkout_id,airport&payment_token_hash=eq."+hash+"&limit=1");
    const quote=rows[0];
    if(!quote||quote.status!=="approved"||!quote.payment_token_expires_at||Date.parse(quote.payment_token_expires_at)<=Date.now()||!quote.approved_amount_cents||quote.approved_amount_cents<100||quote.approved_amount_cents>100000)return Response.json({error:"This quote is not available for payment. Contact the operator."},{status:409});
    const stripe=sandboxStripe();
    if(quote.stripe_checkout_id){const existing=await stripe.checkout.sessions.retrieve(quote.stripe_checkout_id);if(existing.status==="open"&&existing.url)return Response.json({url:existing.url});return Response.json({error:"The checkout session is no longer open. Do not pay again."},{status:409});}
    const session=await stripe.checkout.sessions.create({
      mode:"payment",line_items:[{price_data:{currency:"usd",unit_amount:quote.approved_amount_cents,product_data:{name:"BagRelay authorized airport retrieval and delivery (sandbox)"}},quantity:1}],
      success_url:siteUrl+"/payment-return",cancel_url:siteUrl+"/pay",
      metadata:{quote_id:quote.id},integration_identifier:"bagrelay-checkout-kjzvpmrq"
    },{idempotencyKey:"bagrelay-quote-"+quote.id});
    if(!session.url)throw new Error();
    // Store the trusted session ID before providing the checkout URL.
    const updated=await db<QuoteRow[]>("quotes?id=eq."+quote.id+"&status=eq.approved&stripe_checkout_id=is.null&select=id,stripe_checkout_id",{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify({stripe_checkout_id:session.id})});
    if(!updated.length){const rows=await db<QuoteRow[]>("quotes?id=eq."+quote.id+"&select=id,stripe_checkout_id,status");if(rows[0]?.stripe_checkout_id!==session.id||rows[0]?.status!=="approved")throw new Error();}
    return Response.json({url:session.url});
  }catch{return Response.json({error:"Checkout is temporarily unavailable."},{status:503});}
}
