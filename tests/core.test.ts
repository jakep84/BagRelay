import {test} from "node:test";
import assert from "node:assert/strict";
import {estimate} from "../lib/pricing.ts";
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
test("all ten original articles have sources, unique URLs and valid related links",()=>{
 assert.equal(articles.length,10);assert.equal(new Set(articles.map(a=>a.slug)).size,articles.length);
 for(const a of articles){assert.ok(a.sources.length>=2);assert.ok(a.sections.length>=3);for(const r of a.related)assert.ok(getArticle(r));}
});
