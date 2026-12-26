import Link from "next/link";
import {articles} from "@/lib/articles";
import {PageHeader} from "@/components/Shell";
import {seo} from "@/lib/metadata";
export const metadata=seo("Airport baggage recovery guides","Practical guides to lost property, checked baggage, authorized pickup and delivery from DCA and IAD.","/guides");
export default function Page(){return <><PageHeader eyebrow="Recovery resource center" title="Practical help for missing belongings." description="Independent, researched recovery guides. Find official reporting channels, understand release requirements and plan delivery."/><section className="section"><div className="wrap grid-3">{articles.map(a=><Link className="card guide-card" key={a.slug} href={`/guides/${a.slug}`}><p className="eyebrow">{a.category}</p><h3>{a.title}</h3><p>{a.description}</p><span className="text-link">Read guide ↗</span></Link>)}</div></section></>;}
