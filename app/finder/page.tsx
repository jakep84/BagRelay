import {Finder} from "@/components/Finder";
import {PageHeader} from "@/components/Shell";
import {seo} from "@/lib/metadata";
export const metadata=seo("Free airport lost and found finder","Find the official airport, TSA or airline lost property contact for DCA and IAD.","/finder");
export default function Page(){return <><PageHeader eyebrow="Free recovery tool" title="Where did you lose your item?" description="Choose your airport and the last place you had your belongings. We’ll point you toward the official recovery channel."/><section className="section"><div className="wrap" style={{maxWidth:720}}><Finder/></div></section></>;}
