import type {MetadataRoute} from "next";
import {siteUrl,indexable} from "@/lib/config";
import {articles} from "@/lib/articles";
export default function sitemap():MetadataRoute.Sitemap{
if(!indexable)return [];
const pages=["/","/airports/dca","/airports/iad","/finder","/pricing","/guides","/partners/hotels","/partners/airlines","/services/luggage-retrieval","/services/lost-item-recovery","/services/same-day-delivery","/services/shipping","/privacy"];
return [...pages.map(p=>({url:siteUrl+p,changeFrequency:"monthly" as const})),...articles.map(a=>({url:siteUrl+"/guides/"+a.slug,lastModified:a.updated,changeFrequency:"monthly" as const}))];
}
