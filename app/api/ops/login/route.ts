import {authClient,isAdmin,opsEnabled,operatorOrigin,privateJson} from '@/lib/ops-auth';
import {smallJson} from '@/lib/http';
export const runtime='nodejs';
export async function POST(req:Request){
 if(!opsEnabled())return privateJson({error:'Operations is disabled.'},503);
 if(!operatorOrigin(req))return privateJson({error:'Invalid origin.'},403);
 try{
  const body=await smallJson(req,2048) as {email?:unknown;password?:unknown};
  if(typeof body?.email!=='string'||body.email.length>254||typeof body.password!=='string'||body.password.length>512||!body.password.length)return privateJson({error:'Invalid credentials.'},400);
  const auth=await authClient();const {data,error}=await auth.auth.signInWithPassword({email:body.email.trim(),password:body.password});
  if(error||!isAdmin(data.user?.id)){if(data.session)await auth.auth.signOut({scope:'local'});return privateJson({error:'Sign-in failed.'},401);}
  return privateJson({ok:true});
 }catch{return privateJson({error:'Sign-in unavailable.'},503);}
}
