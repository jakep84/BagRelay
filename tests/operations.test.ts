import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {newToken,hashToken,parseAction,tokenPattern,opsFields} from '../lib/ops-core.ts';
import {sanitizeAnalyticsUrl} from '../lib/analytics.ts';
test('tokens are unique and valid; untrusted amounts or actions are rejected',()=>{
 const a=newToken(),b=newToken();assert.match(a.token,tokenPattern);assert.match(a.hash,tokenPattern);assert.notEqual(a.token,a.hash);assert.notEqual(a.token,b.token);assert.equal(hashToken(a.token),a.hash);
 assert.deepEqual(parseAction({action:'approve',amount:6900,verified:true}),{action:'approve',amount:6900,verified:true});
 for(const bad of [{action:'paid'},{action:'approve',amount:100,verified:false},{action:'approve',amount:100.1,verified:true},{action:'approve',amount:100001,verified:true},{action:'approve',amount:'100',verified:true},null])assert.throws(()=>parseAction(bad));
 assert.ok(!opsFields.includes('token_hash'));assert.ok(!opsFields.includes('stripe_checkout_id'));
 for(const path of ['/ops','/ops/orders','/track?secret=abc'])assert.equal(sanitizeAnalyticsUrl(path),null);
});
test('real PostgreSQL schema: role grants, quote limits, atomic transitions, and redacted tracking',async()=>{
 const pg=new PGlite();
 try{
  await pg.exec('create role anon; create role authenticated; create role service_role bypassrls;');
  await pg.exec(await readFile(new URL('../db/bootstrap.sql',import.meta.url),'utf8'));
  await pg.exec(await readFile(new URL('../db/002_operations.sql',import.meta.url),'utf8'));
  await pg.exec(await readFile(new URL('../db/002_operations.sql',import.meta.url),'utf8'));
  const grants=await pg.query("select has_table_privilege('anon','public.quotes','select') as anon, has_table_privilege('authenticated','public.quote_events','select') as authenticated, has_function_privilege('anon','public.track_quote(text)','execute') as track,has_function_privilege('authenticated','public.ops_transition(uuid,uuid,text,integer,text,boolean)','execute') as ops,has_function_privilege('anon','public.submit_quote_v2(jsonb)','execute') as submit");
  assert.deepEqual(grants.rows[0],{anon:false,authenticated:false,track:false,ops:false,submit:false});
  await pg.exec('set role service_role');
  const tracking=newToken(),payment=newToken(),replacement=newToken();const actor='11a11111-1111-4111-8111-111111111111';
  const body={airport:'DCA',name:'Sample Only',email:'sample@example.test',item:'Teal bag',destination:'Arlington, VA',type:'local',bags:1,priority:false,release_confirmed:true,tracking_token_hash:tracking.hash};
  async function submit(payload:object){return (await pg.query<{id:string|null}>('select public.submit_quote_v2($1::jsonb) as id',[JSON.stringify(payload)])).rows[0].id;}
  const id=await submit(body);assert.ok(id);
  assert.equal(await submit({...body,tracking_token_hash:newToken().hash})!==null,true);
  assert.equal(await submit({...body,tracking_token_hash:newToken().hash})!==null,true);
  assert.equal(await submit({...body,tracking_token_hash:newToken().hash}),null);
  async function transition(action:string,amount:number|null=null,hash:string|null=null,verified=false){return (await pg.query<{result:unknown}>('select public.ops_transition($1,$2,$3,$4,$5,$6) as result',[id,actor,action,amount,hash,verified])).rows[0].result;}
  async function track(hash:string){return (await pg.query<{record:Record<string,unknown>|null}>('select public.track_quote($1) as record',[hash])).rows[0].record;}
  assert.equal(await transition('picked_up'),null);
  assert.equal(await transition('approve',6900,payment.hash,false),null);
  assert.ok(await transition('approve',6900,payment.hash,true));
  assert.equal(await transition('approve',100,newToken().hash,true),null);
  assert.equal(await transition('decline'),null);
  assert.equal(await transition('delivered'),null);
  assert.equal(await track(tracking.token),null);
  const record=await track(tracking.hash);assert.ok(record);assert.equal(record.status,'approved');
  assert.deepEqual(Object.keys(record).sort(),['airport','created_at','delivery_type','events','fulfillment_status','paid_at','status'].sort());
  assert.ok(!JSON.stringify(record).includes('sample@example.test'));
  assert.ok(await transition('reissue_tracking',null,replacement.hash));assert.equal(await track(tracking.hash),null);assert.ok(await track(replacement.hash));
  await pg.query("update public.quotes set status='paid',paid_at=now() where id=$1",[id]);
  assert.equal(await transition('in_transit'),null);
  assert.ok(await transition('picked_up'));assert.equal(await transition('picked_up'),null);
  assert.ok(await transition('in_transit'));assert.ok(await transition('delivered'));assert.equal(await transition('delivered'),null);
  const done=await track(replacement.hash);assert.equal(done?.status,'fulfilled');assert.equal(done?.fulfillment_status,'delivered');
  assert.deepEqual((done?.events as {event:string}[]).map(e=>e.event),['requested','approved','picked_up','in_transit','delivered']);
  const audit=await pg.query<{event_type:string;actor:string}>('select event_type,actor from public.quote_events where quote_id=$1 order by id',[id]);
  assert.equal(audit.rows.length,6);assert.equal(audit.rows.at(-1)?.actor,actor);
  await pg.query("update public.quotes set tracking_expires_at=now()-interval '1 second' where id=$1",[id]);assert.equal(await track(replacement.hash),null);
 }finally{await pg.close();}
});
