import Link from "next/link";
import {PageHeader} from "@/components/Shell";
export default function NotFound(){return <><PageHeader eyebrow="Page not found" title="This page isn't here." description="Find your airport or browse the recovery guides."/><section className="section"><div className="wrap button-row"><Link className="button" href="/">Back to home</Link><Link className="button secondary" href="/finder">Lost and found finder</Link></div></section></>;}
