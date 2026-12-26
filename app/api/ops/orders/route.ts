import {adminId,opsEnabled,privateJson} from '@/lib/ops-auth';
import {db} from '@/lib/db';
import {opsFields,type OpsOrder} from '@/lib/ops-core';
export async function GET(req:Request){
 if(!opsEnabled())return privateJson({error:'Operations is disabled.'},503);
 if(!await adminId())return privateJson({error:'Sign in required.'},401);
 const page=Number(new URL(req.url).searchParams.get('page')||'0');if(!Number.isInteger(page)||page<0||page>10000)return privateJson({error:'Invalid page.'},400);
 try{const rows=await db<OpsOrder[]>(`quotes?select=${opsFields}&order=created_at.desc,id.desc&offset=${page*50}&limit=51`);return privateJson({orders:rows.slice(0,50),hasMore:rows.length>50});}catch{return privateJson({error:'Could not load orders. Check database setup.'},503);}
}
