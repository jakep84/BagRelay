import {OpsConsole} from '@/components/OpsConsole';
import {opsEnabled} from '@/lib/ops-auth';
export const dynamic='force-dynamic';
export const metadata={title:'Operator console | BagRelay',robots:{index:false,follow:false}};
export default function Page(){return <section className="section"><div className="wrap"><OpsConsole enabled={opsEnabled()}/></div></section>;}
