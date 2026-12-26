import type {MetadataRoute} from "next";
import {siteUrl,indexable} from "@/lib/config";
export default function robots():MetadataRoute.Robots{return indexable?{rules:[{userAgent:"*",allow:"/",disallow:["/api/","/pay","/payment-return","/quote","/ops","/track"]}],sitemap:siteUrl+"/sitemap.xml"}:{rules:{userAgent:"*",disallow:"/"}}}
