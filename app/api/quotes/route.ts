import {bookingsEnabled} from "@/lib/config";
import {db} from "@/lib/db";
import {parseInquiry} from "@/lib/validation";
import {smallJson,sameOrigin} from "@/lib/http";
export const runtime="nodejs";
export async function POST(req:Request){
  if(!bookingsEnabled)return Response.json({error:"Quote intake is not open yet."},{status:503});
  if(!sameOrigin(req))return Response.json({error:"Invalid request origin."},{status:403});
  let data;
  try{data=parseInquiry(await smallJson(req));}catch(err){return Response.json({error:err instanceof Error?err.message:"Invalid request."},{status:400});}
  try{
    const reference=await db<string|null>("rpc/submit_quote",{method:"POST",body:JSON.stringify({payload:data})});
    if(!reference)return Response.json({error:"Too many recent requests. Please wait before trying again."},{status:429});
    return Response.json({reference},{status:201});
  }catch{return Response.json({error:"We could not accept your request right now. Please try again later."},{status:503});}
}
