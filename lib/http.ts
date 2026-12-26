import {siteUrl} from "./config";
export function sameOrigin(req:Request){const origin=req.headers.get("origin");return !origin||origin===new URL(req.url).origin||origin===new URL(siteUrl).origin;}
export async function smallJson(req:Request,max=8192):Promise<unknown>{
  if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))throw new Error("JSON required");
  const claimedLength=Number(req.headers.get("content-length")||"0");if(claimedLength>max)throw new Error("Request is too large.");
  if(!req.body)throw new Error("Empty request.");
  const reader=req.body.getReader();const chunks:Uint8Array[]=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;if(value){size+=value.byteLength;if(size>max){await reader.cancel();throw new Error("Request is too large.");}chunks.push(value);}}
  const buffer=new Uint8Array(size);let at=0;for(const part of chunks){buffer.set(part,at);at+=part.length;}
  return JSON.parse(new TextDecoder().decode(buffer));
}
