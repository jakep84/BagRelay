import {TrackForm} from '@/components/TrackForm';
import {PageHeader} from '@/components/Shell';
export const dynamic='force-dynamic';
export const metadata={title:'Track your delivery | BagRelay',robots:{index:false,follow:false}};
export default function Page(){return <><PageHeader eyebrow="Delivery tracking" title="Know where things stand." description="Check the progress of an authorized BagRelay retrieval and delivery."/><section className="section"><div className="wrap reading"><TrackForm enabled={process.env.TRACKING_ENABLED==='true'}/></div></section></>;}
