import "server-only";
import Stripe from "stripe";
export function sandboxStripe(){
  const key=process.env.STRIPE_SECRET_KEY||"";
  if(!/^(rk|sk)_test_/.test(key))throw new Error("A Stripe sandbox secret is required. Live mode is disabled in this release.");
  return new Stripe(key,{apiVersion:"2026-12-16.endive",maxNetworkRetries:2});
}
