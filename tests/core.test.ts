import {test} from "node:test";
import assert from "node:assert/strict";
import {estimate,parseQuoteParams,quoteHref} from "../lib/pricing.ts";
import {resolveSiteUrl} from "../lib/config.ts";
import {sanitizeAnalyticsUrl} from "../lib/analytics.ts";
import {parseInquiry} from "../lib/validation.ts";
import {articles,getArticle} from "../lib/articles.ts";
test("DCA and IAD base estimates",()=>{
 assert.equal(estimate({airport:"DCA",distance:10,bags:1,priority:false,type:"local"}).total,69);
 assert.equal(estimate({airport:"IAD",distance:10,bags:1,priority:false,type:"local"}).total,99);
});
test("distance, extra items, priority and shipping",()=>{
 assert.equal(estimate({airport:"IAD",distance:25,bags:2,priority:true,type:"local"}).total,179);
 assert.equal(estimate({airport:"DCA",distance:100,bags:2,priority:false,type:"shipping"}).total,84);
 assert.throws(()=>estimate({airport:"DCA",distance:-1,bags:1,priority:false,type:"local"}));
 assert.throws(()=>estimate({airport:"DCA",distance:2,bags:11,priority:false,type:"local"}));
});
test("validate inquiry and discard client prices/status",()=>{
 const v={airport:"DCA",email:" EXAMPLE@example.com ",name:"Example",item:"Suitcase",destination:"Arlington, VA",type:"local",bags:1,priority:false,releaseConfirmed:true,consent:true,price:1,status:"paid"};
 const q=parseInquiry(v);assert.equal(q.email,"example@example.com");assert.equal(q.status,"requested");assert.ok(!("price" in q));
 assert.throws(()=>parseInquiry({...v,releaseConfirmed:false}));assert.throws(()=>parseInquiry({...v,airport:"BWI"}));assert.throws(()=>parseInquiry({...v,company:"bot"}));assert.throws(()=>parseInquiry({...v,email:"bad"}));
});
test("all twenty articles have sources, unique URLs and valid related links",()=>{
 assert.equal(articles.length,20);assert.equal(new Set(articles.map(a=>a.slug)).size,articles.length);
 for(const a of articles){assert.ok(a.sources.length>=2);assert.ok(a.sections.length>=3);for(const r of a.related)assert.ok(getArticle(r));}
});

test("quote URL retains all estimate inputs and the same total",()=>{
 const original={airport:"IAD",distance:25,bags:2,priority:true,type:"local"} as const;
 const q=Object.fromEntries(new URL(quoteHref(original),"https://example.com").searchParams);
 const next=parseQuoteParams(q);
 assert.deepEqual(next,original);
 assert.equal(estimate(next).total,179);
 const shipping={...original,type:"shipping"} as const;
 assert.deepEqual(parseQuoteParams(Object.fromEntries(new URL(quoteHref(shipping),"https://example.com").searchParams)),shipping);
});
test("malformed estimate values fall back safely",()=>{
 assert.deepEqual(parseQuoteParams({airport:"BWI",distance:"NaN",bags:"11",priority:"yes",type:"other"}),parseQuoteParams({}));
 assert.deepEqual(parseQuoteParams({airport:["IAD"],distance:"",bags:["2"],priority:["true"]}),parseQuoteParams({}));
 assert.equal(parseQuoteParams({distance:"0"}).distance,0);
 assert.equal(parseQuoteParams({distance:"25.5"}).distance,25.5);
});
test("canonical public origin is stable and preview-safe",()=>{
 assert.equal(resolveSiteUrl({NODE_ENV:"production"}),"https://bag-relay-opal.vercel.app");
 assert.equal(resolveSiteUrl({VERCEL_ENV:"preview",SITE_URL:"http://localhost:3000"}),"https://bag-relay-opal.vercel.app");
 assert.equal(resolveSiteUrl({NODE_ENV:"production",SITE_URL:"https://bagrelay.example/"}),"https://bagrelay.example");
 assert.equal(resolveSiteUrl({NODE_ENV:"production",SITE_URL:"https://bad.example/path"}),"https://bag-relay-opal.vercel.app");
 assert.equal(resolveSiteUrl({NODE_ENV:"development"}),"http://localhost:3000");
});
test("analytics removes query and fragment; private payment routes are excluded",()=>{
 assert.equal(sanitizeAnalyticsUrl("https://bag-relay-opal.vercel.app/quote?airport=IAD&secret=TEST#x"),"https://bag-relay-opal.vercel.app/quote");
 for(const path of ["/pay?code=secret","/api/quotes","/payment-return"])assert.equal(sanitizeAnalyticsUrl(path),null);
});
