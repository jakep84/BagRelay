"use client";
import {Analytics} from "@vercel/analytics/next";
import {sanitizeAnalyticsUrl} from "@/lib/analytics";
export function SiteAnalytics(){
  if(process.env.NEXT_PUBLIC_ANALYTICS_ENABLED!=="true")return null;
  return <Analytics beforeSend={event=>{const url=sanitizeAnalyticsUrl(event.url);return url?{...event,url}:null;}}/>;
}
