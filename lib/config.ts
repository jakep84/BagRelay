export const brand = "BagRelay";
const publicOrigin="https://bag-relay-opal.vercel.app";
export function resolveSiteUrl(env:Record<string,string|undefined>) {
  const explicit=env.SITE_URL?.trim();
  if(explicit) {
    try {
      const url=new URL(explicit);
      const local=url.hostname==="localhost"||url.hostname==="127.0.0.1";
      if(!url.username&&!url.password&&!url.search&&!url.hash&&url.pathname==="/"&&
        (url.protocol==="https:"||(!env.VERCEL_ENV&&env.NODE_ENV!=="production"&&local&&url.protocol==="http:"))&&
        !(local&&(env.VERCEL_ENV||env.NODE_ENV==="production")))return url.origin;
    } catch {}
  }
  return env.VERCEL==="1"||env.VERCEL_ENV||env.NODE_ENV==="production"?publicOrigin:"http://localhost:3000";
}
export const siteUrl = resolveSiteUrl(process.env);
export const indexable = process.env.SITE_INDEXABLE === "true" && /^https:\/\//.test(siteUrl) && (!process.env.VERCEL_ENV||process.env.VERCEL_ENV==="production");
export const bookingsEnabled = process.env.BOOKINGS_ENABLED === "true";
export const paymentsEnabled = process.env.PAYMENTS_ENABLED === "true";
