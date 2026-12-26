import { isAirport } from "./airports.ts";
export function parseInquiry(value:unknown) {
  if (!value || typeof value!=="object" || Array.isArray(value)) throw new Error("Invalid request.");
  const v=value as Record<string,unknown>;
  const str=(key:string,max:number,required=true)=>{const s=typeof v[key]==="string"?v[key].trim():"";if((required&&!s)||s.length>max)throw new Error("Please complete the required fields.");return s;};
  if(str("company",200,false)) throw new Error("Unable to accept this request.");
  if(!isAirport(v.airport)) throw new Error("Choose DCA or IAD.");
  const email=str("email",254).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
  const name=str("name",100);
  const item=str("item",200);
  const destination=str("destination",160);
  if(v.releaseConfirmed!==true || v.consent!==true) throw new Error("Confirm the item is located and agree to the privacy notice.");
  if(v.type!=="local"&&v.type!=="shipping")throw new Error("Choose a delivery type.");
  if(typeof v.bags!=="number" || !Number.isInteger(v.bags)||v.bags<1||v.bags>10)throw new Error("Choose 1 to 10 items.");
  if(typeof v.priority!=="boolean")throw new Error("Choose a delivery speed.");
  return {airport:v.airport,email,name,item,destination,type:v.type,bags:v.bags,priority:v.priority,release_confirmed:true,status:"requested"};
}
