import {PageHeader} from "@/components/Shell";
import {QuoteForm} from "@/components/QuoteForm";
import {bookingsEnabled} from "@/lib/config";
import {parseQuoteParams} from "@/lib/pricing";
import {seo} from "@/lib/metadata";
export const metadata={...seo("Request an airport baggage delivery quote","Estimate or request retrieval and delivery of confirmed recovered baggage.","/quote"),robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const initial=parseQuoteParams(await searchParams);
 return <><PageHeader eyebrow="Delivery request" title="Let's bring it back." description="Once an airport or airline confirms that your belongings are available for release, request an authorized pickup."/><section className="section"><div className="wrap"><QuoteForm enabled={bookingsEnabled} initial={initial}/></div></section></>;
}
