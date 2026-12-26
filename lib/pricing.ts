import { airports, type AirportCode } from "./airports.ts";
export type DeliveryType = "local" | "shipping";
export type QuoteInputs = {airport:AirportCode; distance:number; bags:number; priority:boolean; type:DeliveryType};
export function estimate(input:QuoteInputs) {
  if (!Number.isFinite(input.distance) || input.distance<0 || input.distance>100 || !Number.isInteger(input.bags) || input.bags<1 || input.bags>10) throw new Error("Invalid estimate inputs.");
  const base=airports[input.airport].base;
  const extraMiles=input.type==="local" ? Math.max(0,Math.ceil(input.distance)-10) : 0;
  const extraBags=(input.bags-1)*15;
  const priority=input.priority?35:0;
  return {base,extraMiles, mileage:extraMiles*2,extraBags,priority,total:base+extraMiles*2+extraBags+priority};
}

export type QuoteParams = Record<string,string|string[]|undefined>;
function scalar(value:QuoteParams[string]) {return typeof value==="string"?value:undefined;}
export function parseQuoteParams(q:QuoteParams):QuoteInputs {
  const airport=scalar(q.airport)==="IAD"?"IAD":"DCA";
  const miles=scalar(q.distance), count=scalar(q.bags);
  const distance=miles?.trim()?Number(miles):NaN;
  const bags=count?.trim()?Number(count):NaN;
  return {airport,distance:Number.isFinite(distance)&&distance>=0&&distance<=100?distance:10,bags:Number.isInteger(bags)&&bags>=1&&bags<=10?bags:1,priority:scalar(q.priority)==="true",type:scalar(q.type)==="shipping"?"shipping":"local"};
}
export function quoteHref(input:QuoteInputs) {
  return "/quote?"+new URLSearchParams({airport:input.airport,type:input.type,distance:String(input.distance),bags:String(input.bags),priority:String(input.priority)}).toString();
}
