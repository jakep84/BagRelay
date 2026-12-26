import {track} from "@vercel/analytics";
import type {AirportCode} from "./airports";
import type {DeliveryType} from "./pricing";
type Conversion =
  | {event:"estimate_request"; airport:AirportCode;type:DeliveryType;priority:boolean}
  | {event:"quote_request_accepted"; airport:AirportCode;type:DeliveryType;priority:boolean}
  | {event:"official_resource_opened";airport:AirportCode;place:"terminal"|"plane"|"tsa"|"baggage"|"other"}
  | {event:"quote_cta_clicked";source:"header"|"home"|"footer"|"finder"|"guide"};
type Name=Conversion["event"];
type Properties<N extends Name>=Omit<Extract<Conversion,{event:N}>, "event">;
// Only fixed events and non-personal operational categories. No form values,
// URLs, claim references, user identifiers, exact addresses or payment details.
export function trackConversion<N extends Name>(event:N,properties:Properties<N>){
  if(process.env.NEXT_PUBLIC_ANALYTICS_ENABLED!=="true"||process.env.NEXT_PUBLIC_CUSTOM_EVENTS_ENABLED!=="true")return;
  try{track(event,properties as Record<string,string|boolean>);}catch{/* analytics must not interrupt navigation or requests */}
}
export function sanitizeAnalyticsUrl(value:string):string|null{
  try{
    const url=new URL(value,"https://bag-relay-opal.vercel.app");
    if(/^\/(?:api(?:\/|$)|pay(?:\/|$)|payment-return(?:\/|$)|ops(?:\/|$)|track(?:\/|$))/.test(url.pathname))return null;
    url.search="";url.hash="";return url.href;
  }catch{return null;}
}
