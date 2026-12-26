"use client";
import Link from "next/link";
import {trackConversion} from "@/lib/analytics";
export function QuoteLink({href="/quote",className,source,children}:{href?:string;className:string;source:"header"|"home"|"footer"|"finder"|"guide";children:React.ReactNode}){
 return <Link href={href} className={className} onClick={()=>trackConversion("quote_cta_clicked",{source})}>{children}</Link>;
}
