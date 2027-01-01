"use client";
import {useState,useRef,useEffect} from "react";
import {icgc} from "./registry";
import type {Item} from "./catalog";
import {municipality} from "./sites";
import css from "./directory.module.css";

function point(e:Item){
 const coords=e.lat!=null&&e.lon!=null?[e.lat,e.lon]:municipality(e);
 if(!coords)return [];
 const [lat,lon]=coords;
 return [{x:(lon+180)/360,y:(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2,e}];
}
type Point=ReturnType<typeof point>[number];
export default function ResultsMap({items,l,href}:{items:Item[];l:number;href:(e:Item)=>string}){
 const ref=useRef<HTMLDivElement>(null);
 const [width,resize]=useState(320);
 const [camera,move]=useState<number[]>([]);
 const [picked,pick]=useState("");
 const t=(s:string,c:string)=>l?c:s;
 useEffect(()=>{
   if(!ref.current)return;
   const ro=new ResizeObserver(([entry])=>resize(entry.contentRect.width));
   ro.observe(ref.current);return ()=>ro.disconnect();
 },[items]);
 const pts=items.flatMap(point);
 if(!pts.length)return <p>{t("Sin coordenadas para esta selección. Consulta los resultados en la lista.","Sense coordenades per a aquesta selecció. Consulta els resultats a la llista.")}</p>;
 const height=380;
 const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const fit=Math.max(4,Math.min(14,Math.floor(Math.log2(Math.min((width-90)/(right-left),(height-90)/(bottom-top))/256))));
 const [x,y,z]=camera.length?camera:[(left+right)/2,(top+bottom)/2,fit];
 const scale=256*2**z,ox=x*scale-width/2,oy=y*scale-height/2;
 const shift=(dx:number,dy:number,dz=0)=>{move([x+dx/scale,y+dy/scale,Math.max(4,Math.min(17,z+dz))]);pick("")};
 const clusters=new Map<string,Point[]>();
 const tiles=[];
 if(pts.length){
   for(let i=Math.floor(ox/256);i*256<ox+width;i++)for(let j=Math.floor(oy/256);j*256<oy+height;j++){
     if(i>=0&&j>=0&&i<2**z&&j<2**z)tiles.push(<img alt="" key={[i,j,z].join("/")} width="256" height="256" referrerPolicy="origin" src={"https://tile.openstreetmap.org/"+z+"/"+i+"/"+j+".png"} style={{left:i*256-ox,top:j*256-oy}}/>);
   }
   for(const p of pts){
     const u=p.x*scale-ox,v=p.y*scale-oy;
     if(u<0||u>width||v<0||v>height)continue;
     const key=Math.floor(u/54)+":"+Math.floor(v/54);
     if(!clusters.has(key))clusters.set(key,[]);
     clusters.get(key)!.push(p);
   }
 }
 const selected=clusters.get(picked);
 return <section>
 <p>{pts.length} / {items.length} {t("resultados con ubicación. Verde indica la ubicación aproximada del centro y ocre el núcleo municipal.","resultats amb ubicació. El verd indica la ubicació aproximada del centre i l’ocre el nucli municipal.")}</p>
 <div className={css.controls}>
 {[[0,0,1,"+",t("Acercar","Apropa")],[0,0,-1,"−",t("Alejar","Allunya")],[-130,0,0,"←","O"],[0,-130,0,"↑","N"],[0,130,0,"↓","S"],[130,0,0,"→","E"]].map(([a,b,c,label,name])=><button key={label} aria-label={String(name)} onClick={()=>shift(+a,+b,+c)}>{label}</button>)}
 <button onClick={()=>{move([]);pick("")}}>{t("Encuadrar","Enquadra")}</button>
 </div>
 <div ref={ref} className={css.map}>
 {tiles}
 {Array.from(clusters,([key,group])=>{
   const p=group[0],approx=group.some(r=>r.e.lat==null);
   return <button key={key} aria-pressed={key===picked} data-approx={approx} aria-label={p.e.town+" · "+group.length} onClick={()=>pick(key)} style={{left:Math.max(22,Math.min(width-22,p.x*scale-ox)),top:Math.max(22,Math.min(height-35,p.y*scale-oy))}}>{group.length}</button>
 })}
 <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
 </div>
 <div aria-live="polite">{selected?<><h3>{selected[0].e.town} · {selected.length}</h3>
 <button onClick={()=>{move([selected[0].x,selected[0].y,Math.min(17,z+3)]);pick("")}}>{t("Ampliar zona","Amplia la zona")}</button>
 <ul className={css.locations}>{selected.map(({e})=><li key={e.slug}><a href={href(e)}>{e.title[l]}</a> · {e.town} {e.lat==null?t("(municipio)","(municipi)"):""}</li>)}</ul></>:<p>{t("Selecciona un punto para ver las fichas.","Selecciona un punt per veure les fitxes.")}</p>}</div>
 {items.some(e=>e.registry==="cat"&&e.lat!=null)&&<small><a href={icgc}>Administració Local de Catalunya · ICGC · Adreces · CC BY 4.0</a></small>}
 {items.some(e=>e.registry==="pv")&&<small><a href="https://opendata.euskadi.eus/catalogo/-/recursos-sociosanitarios-de-euskadi/">Open Data Euskadi · 2024 · CC BY 4.0</a></small>}
 {items.some(e=>e.registry==="cv"&&e.lat!=null)&&<small><a href="https://dadesobertes.gva.es/es/dataset/centros-inclusivos-de-la-comunitat-valenciana">Generalitat Valenciana · Centros inclusivos · CC BY</a> · {t("Coordenadas convertidas a WGS84","Coordenades convertides a WGS84")}</small>}
 {items.some(e=>e.registry==="mad"&&e.lat!=null)&&<small><a href="https://www.comunidad.madrid/geoportal/idem">Comunidad de Madrid · IDEM</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · {t("Ubicación aproximada del portal","Ubicació aproximada del portal")}</small>}
 {items.some(e=>e.region==="Cataluña")&&<small><a href="https://analisi.transparenciacatalunya.cat/d/wpyq-we8x">ICGC · Capitals de municipi</a></small>}
 </section>
}
