import {createHash,randomBytes} from 'node:crypto';
export const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const tokenPattern=/^[0-9a-f]{64}$/;
export const hashToken=(token:string)=>createHash('sha256').update(token).digest('hex');
export function newToken(){const token=randomBytes(32).toString('hex');return {token,hash:hashToken(token)};}
export type Action='approve'|'decline'|'reissue_tracking'|'picked_up'|'in_transit'|'delivered';
export type OpsOrder={id:string;created_at:string;updated_at:string;airport:'DCA'|'IAD';name:string;email:string;item:string;destination:string;type:'local'|'shipping';bags:number;priority:boolean;status:string;fulfillment_status:string;approved_amount_cents:number|null;release_verified_at:string|null;payment_token_expires_at:string|null;tracking_expires_at:string|null;paid_at:string|null};
export const opsFields='id,created_at,updated_at,airport,name,email,item,destination,type,bags,priority,status,fulfillment_status,approved_amount_cents,release_verified_at,payment_token_expires_at,tracking_expires_at,paid_at';
export type TrackingRecord={airport:'DCA'|'IAD';delivery_type:'local'|'shipping';status:string;fulfillment_status:string;created_at:string;paid_at:string|null;events:{event:string;at:string}[]};
export function parseAction(input:unknown):{action:Action;amount:number|null;verified:boolean}{
 if(!input||typeof input!=='object')throw new Error('Invalid action');
 const b=input as Record<string,unknown>;
 if(typeof b.action!=='string'||!['approve','decline','reissue_tracking','picked_up','in_transit','delivered'].includes(b.action))throw new Error('Invalid action');
 if(b.action==='approve'&&(!Number.isInteger(b.amount)||Number(b.amount)<100||Number(b.amount)>100000||b.verified!==true))throw new Error('Enter $1 to $1,000 and confirm release authorization and availability.');
 return {action:b.action as Action,amount:b.action==='approve'?Number(b.amount):null,verified:b.action==='approve'};
}
