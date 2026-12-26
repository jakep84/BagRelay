import {authClient,operatorOrigin,privateJson} from '@/lib/ops-auth';
export async function POST(req:Request){if(!operatorOrigin(req))return privateJson({error:'Invalid origin.'},403);try{const auth=await authClient();const {error}=await auth.auth.signOut({scope:'local'});if(error)throw error;return privateJson({ok:true});}catch{return privateJson({error:'Sign-out unavailable.'},503);}}
