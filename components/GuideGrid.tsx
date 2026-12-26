"use client";
import Link from "next/link";
import {useMemo,useState} from "react";
type Guide={slug:string;category:string;title:string;description:string};
export function GuideGrid({guides}:{guides:Guide[]}){
 const [query,setQuery]=useState("");const [category,setCategory]=useState("");
 const categories=Array.from(new Set(guides.map(g=>g.category))).sort();
 const results=useMemo(()=>guides.filter(g=>(!category||g.category===category)&&[g.title,g.description,g.category].join(" ").toLowerCase().includes(query.trim().toLowerCase())),[guides,category,query]);
 return <><div className="guide-filters card"><div className="field"><label htmlFor="guide-search">Search recovery guides</label><input type="search" id="guide-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try TSA, Dulles, Delta…"/></div><div className="field"><label htmlFor="guide-category">Topic</label><select id="guide-category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All topics</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div></div>
 <p className="guide-count" aria-live="polite">{results.length} of {guides.length} guides{results.length===0?" found":""}</p>
 <div className="grid-3">{results.map(a=><Link className="card guide-card" key={a.slug} href={`/guides/${a.slug}`}><p className="eyebrow">{a.category}</p><h3>{a.title}</h3><p>{a.description}</p><span className="text-link">Read guide ↗</span></Link>)}</div>
 {!results.length&&<div className="card"><h3>No guides match your search.</h3><p>Try a different airport, airline or type of item.</p><button className="button secondary" onClick={()=>{setQuery("");setCategory("");}}>Clear filters</button></div>}</>;
}
