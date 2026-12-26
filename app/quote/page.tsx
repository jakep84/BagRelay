import {PageHeader} from "@/components/Shell";
import {QuoteForm} from "@/components/QuoteForm";
import {Estimate} from "@/components/Estimate";
import {bookingsEnabled} from "@/lib/config";
import {isAirport} from "@/lib/airports";
import {seo} from "@/lib/metadata";
export const metadata={...seo("Request an airport baggage delivery quote","Estimate or request retrieval and delivery of confirmed recovered baggage.","/quote"),robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const q=await searchParams;const airport=isAirport(q.airport)?q.airport:"DCA";const n=Number(q.bags);return <><PageHeader eyebrow="Delivery request" title="Let's bring it back." description="Once an airport or airline confirms that your belongings are available for release, request an authorized pickup."/><section className="section"><div className="wrap grid-2"><QuoteForm enabled={bookingsEnabled} initialAirport={airport} initialType={q.type==="shipping"?"shipping":"local"} initialBags={Number.isInteger(n)&&n>=1&&n<=10?n:1} initialPriority={q.priority==="true"}/><div><Estimate initialAirport={airport}/></div></div></section></>;}
