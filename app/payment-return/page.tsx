import Link from "next/link";
import {PageHeader} from "@/components/Shell";
export const metadata={title:"Payment status",robots:{index:false,follow:false}};
export default function Page(){return <><PageHeader eyebrow="Sandbox checkout" title="Payment status pending confirmation" description="Returning from checkout does not confirm that a payment succeeded. The signed payment event is the authoritative status. No delivery is automatically dispatched."/><section className="section"><div className="wrap"><Link className="button" href="/">Return home</Link></div></section></>;}
