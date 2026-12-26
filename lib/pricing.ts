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
