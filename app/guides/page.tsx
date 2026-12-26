import {articles} from "@/lib/articles";
import {PageHeader} from "@/components/Shell";
import {GuideGrid} from "@/components/GuideGrid";
import {seo} from "@/lib/metadata";
export const metadata=seo("Airport baggage recovery guides","Practical guides to lost property, checked baggage, authorized pickup and delivery from DCA and IAD.","/guides");
export default function Page(){return <><PageHeader eyebrow="Recovery resource center" title="Practical help for missing belongings." description="Independent, researched recovery guides. Find official reporting channels, understand release requirements and plan delivery."/><section className="section"><div className="wrap"><GuideGrid guides={articles.map(({slug,title,description,category})=>({slug,title,description,category}))}/></div></section></>;}
