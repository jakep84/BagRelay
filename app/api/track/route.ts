import {db} from '@/lib/db';
import {privateJson} from '@/lib/ops-auth';
import {sameOrigin,smallJson} from '@/lib/http';
import {hashToken,tokenPattern,type TrackingRecord} from '@/lib/ops-core';
export async function POST(req:Request){
 if(process.env.TRACKING_ENABLED!=='true')return privateJson({error:'Tracking is not open yet.'},503);
 if(!sameOrigin(req))return privateJson({error:'Invalid origin.'},403);
 let token;try{const b=await smallJson(req,2048) as {token?:unknown};token=b?.token;if(typeof token!=='string'||!tokenPattern.test(token))throw new Error();}catch{return privateJson({error:'Enter a valid tracking code.'},400);}
 try{const result=await db<TrackingRecord|null>('rpc/track_quote',{method:'POST',body:JSON.stringify({p_hash:hashToken(token)})});return result?privateJson(result):privateJson({error:'Tracking code not found or expired.'},404);}catch{return privateJson({error:'Tracking temporarily unavailable.'},503);}
}
