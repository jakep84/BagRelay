import type { Metadata } from "next";
import { siteUrl,indexable } from "./config";
export function seo(title:string,description:string,path:string):Metadata {
  return {
    title, description, alternates:{canonical:siteUrl+path},
    openGraph:{title,description,url:siteUrl+path,siteName:"BagRelay",type:"website",images:[{url:"/opengraph-image",alt:"BagRelay airport recovery and delivery"}]},
    twitter:{card:"summary_large_image",title,description},
    robots:{index:indexable,follow:indexable}
  };
}
