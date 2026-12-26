import {adminId,opsEnabled,operatorOrigin,privateJson} from '@/lib/ops-auth';
import {db} from '@/lib/db';
import {newToken,parseAction,uuidPattern} from '@/lib/ops-core';
import {smallJson} from '@/lib/http';
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){
 if(!opsEnabled())return privateJson({error:'Operations is disabled.'},503);
 if(!operatorOrigin(req))return privateJson({error:'Invalid origin.'},403);
 const actor=await adminId();if(!actor)return privateJson({error:'Sign in required.'},401);
 const {id}=await params;if(!uuidPattern.test(id))return privateJson({error:'Invalid order.'},400);
 let input;try{input=parseAction(await smallJson(req,2048));}catch(e){return privateJson({error:e instanceof Error?e.message:'Invalid action.'},400);}
 const credential=input.action==='approve'||input.action==='reissue_tracking'?newToken():null;
 try{
  const result=await db<{id:string;event:string}|null>('rpc/ops_transition',{method:'POST',body:JSON.stringify({p_id:id,p_actor:actor,p_action:input.action,p_amount:input.amount,p_hash:credential?.hash??null,p_verified:input.verified})});
  if(!result)return privateJson({error:'Action no longer allowed. Refresh the order.'},409);
  return privateJson({event:result.event,code:credential?.token??null});
 }catch{return privateJson({error:'Unable to update order.'},503);}
}
