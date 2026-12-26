import {PageHeader} from "@/components/Shell";
import {PayForm} from "@/components/PayForm";
import {paymentsEnabled,bookingsEnabled} from "@/lib/config";
export const metadata={title:"Approved quote checkout",robots:{index:false,follow:false}};
export default function Page(){return <><PageHeader eyebrow="Payment" title="Pay an approved quote" description="Use the private code supplied after pickup permission, availability and pricing have been confirmed."/><section className="section"><div className="wrap reading"><PayForm enabled={paymentsEnabled&&bookingsEnabled}/></div></section></>;}
