import "server-only";
const project=(process.env.SUPABASE_URL||"").replace(/\/$/,"");
const key=process.env.SUPABASE_SECRET_KEY||"";
export async function db<T>(path:string,options:RequestInit={}):Promise<T>{
  if(!project||!key)throw new Error("Database is not configured");
  const root=new URL(project);
  if(root.protocol!=="https:"&&root.hostname!=="localhost"&&root.hostname!=="127.0.0.1")throw new Error("Invalid database URL");
  const headers=new Headers(options.headers);
  headers.set("apikey",key);
  // Legacy service role JWTs go in Authorization. New sb_secret keys use apikey.
  if(!key.startsWith("sb_secret_"))headers.set("Authorization","Bearer "+key);
  headers.set("Content-Type","application/json");
  const response=await fetch(project+"/rest/v1/"+path,{...options,headers,cache:"no-store",signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error("Database request failed ("+response.status+")");
  return (response.status===204?null:await response.json()) as T;
}
export type QuoteRow={id:string;status:string;approved_amount_cents:number|null;payment_token_expires_at:string|null;stripe_checkout_id:string|null;airport:"DCA"|"IAD"};
