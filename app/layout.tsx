import type {Metadata} from "next";
import {Header,Footer} from "@/components/Shell";
import {siteUrl,indexable} from "@/lib/config";
import "./globals.css";
import {SiteAnalytics} from "@/components/SiteAnalytics";
export const metadata:Metadata={
  metadataBase:new URL(siteUrl),title:{default:"BagRelay | Airport baggage retrieval & delivery",template:"%s | BagRelay"},
  description:"Independent airport baggage recovery and delivery for Washington Reagan National and Dulles International. Find the right lost property office and estimate authorized pickup.",
  robots:{index:indexable,follow:indexable},applicationName:"BagRelay",
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><Header/><main id="main">{children}</main><Footer/><SiteAnalytics/></body></html>;}
