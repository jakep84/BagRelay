import {ImageResponse} from "next/og";
export const size={width:1200,height:630};
export const contentType="image/png";
export default function Image(){return new ImageResponse(<div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"center",padding:90,background:"#12343e",color:"white",fontFamily:"sans-serif"}}><div style={{display:"flex",fontSize:34,color:"#9de3cd",fontWeight:700}}>BagRelay</div><div style={{display:"flex",fontSize:72,fontWeight:800,marginTop:40,maxWidth:1000}}>Left something at the airport?</div><div style={{display:"flex",fontSize:32,color:"#d9eee7",marginTop:36}}>Independent baggage retrieval and delivery · DCA &amp; IAD</div></div>,size);}
