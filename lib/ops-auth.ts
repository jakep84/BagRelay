import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {uuidPattern} from './ops-core';
export function opsEnabled(){return process.env.OPS_ENABLED==='true'&&!!process.env.SUPABASE_URL&&!!process.env.SUPABASE_SECRET_KEY&&!!process.env.SUPABASE_PUBLISHABLE_KEY&&uuidPattern.test(process.env.OPS_ADMIN_USER_ID||'');}
export function isAdmin(id:string|undefined){return !!id&&id.toLowerCase()===process.env.OPS_ADMIN_USER_ID?.toLowerCase();}
export async function authClient(){
 if(!opsEnabled())throw new Error('Operations disabled');
 const jar=await cookies();
 return createServerClient(process.env.SUPABASE_URL!,process.env.SUPABASE_PUBLISHABLE_KEY!,{
  cookieOptions:{name:'bagrelay-ops',httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/'},
  cookies:{getAll:()=>jar.getAll(),setAll:(values)=>{for(const {name,value,options} of values)jar.set(name,value,{...options,httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production'});}}
 });
}
export async function adminId(){if(!opsEnabled())return null;try{const auth=await authClient();const {data,error}=await auth.auth.getUser();return !error&&isAdmin(data.user?.id)?data.user!.id:null;}catch{return null;}}
export function privateJson(body:unknown,status=200){return Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}});}
export function operatorOrigin(req:Request){const origin=req.headers.get('origin');return !!origin&&origin===new URL(req.url).origin;}
