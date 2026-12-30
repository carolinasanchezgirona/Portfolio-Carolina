import {readFileSync} from "node:fs";
import {join} from "node:path";
import {notFound} from "next/navigation";
import {registries,decode} from "./registry";
import {roots,territory,type Item} from "./catalog";
import {identify,displayName,sitePath} from "./sites";
import Print from "./print";
import styles from "./directory.module.css";

const records=(Object.keys(registries) as Array<keyof typeof registries>).flatMap(code=>
 decode(code,JSON.parse(readFileSync(join(process.cwd(),"public","centros",code+".json"),"utf8"))));
export const facilities=identify(records).sites;
function get(id:string){
 const group=facilities.get(id);
 if(!group)notFound();
 return group;
}
function title(e:Item){return displayName(e)+" · "+e.town}
export function info(id:string,l:number){
 const group=get(id),first=group[0];
 return {title:{absolute:title(first)},description:group.map(e=>e.body[l]+" ("+e.register+")").join(". "),
  alternates:{canonical:sitePath(first,l),languages:{es:sitePath(first,0),ca:sitePath(first,1)}}};
}
export function Facility({id,l}:{id:string;l:number}){
 const group=get(id),first=group[0],root=roots[l],lang=l?"ca":"es";
 const t=(es:string,ca:string)=>l?ca:es;
 const related=[...facilities.values()].filter(([e])=>e!==first&&e.province===first.province&&e.town===first.town).slice(0,4);
 const ld={"@context":"https://schema.org","@type":"WebPage",name:title(first),inLanguage:lang,
   url:"https://carolinasanchezgirona.com"+sitePath(first,l),citation:first.url,
   mainEntity:{"@type":"ItemList",itemListElement:group.map((e,i)=>({"@type":"ListItem",position:i+1,name:e.title[l],identifier:e.register}))}};
 return <main className={styles.guide+" "+styles.detail} lang={lang}>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,"\\u003c")}}/>
 <nav><a href={root}>← {t("Directorio","Directori")}</a><a href={sitePath(first,1-l)}>{l?"Castellano":"Català"}</a></nav>
 <p>{territory(first,l)}</p><h1>{displayName(first)}</h1>
 <p>{first.address} · {first.owner==="public"?"Pública":first.owner==="social"?"Iniciativa social":"Privada"}</p>
 <a href={"https://www.openstreetmap.org/search?query="+encodeURIComponent(first.address+", "+first.town+", España")} referrerPolicy="no-referrer">{t("Consultar dirección","Consulta l’adreça")} ↗</a>
 <h2>{t("Servicios en esta dirección","Serveis en aquesta adreça")}</h2>
 <p>{t("Agrupación editorial por coincidencia de datos. Cada inscripción conserva su propia capacidad. Consulta las vacantes con el centro.","Agrupació editorial per coincidència de dades. Cada inscripció conserva la seva capacitat. Consulta les vacants amb el centre.")}</p>
 {group.map(e=><section key={e.slug} id={e.slug}>
 <h2>{e.body[l]}</h2><p>{e.title[l]}</p>
 <p>{t("Referencia","Referència")} · {e.register} · {t("Capacidad registrada","Capacitat registrada")} · {e.capacity??t("Por confirmar","Per confirmar")}</p>
 <nav><a href={"tel:+34"+e.phone}>{e.phone}</a><a href={root+"#"+e.slug}>{t("Ver inscripción","Veure inscripció")}</a></nav>
 </section>)}
 <h2>{t("Antes de la visita","Abans de la visita")}</h2>
 <p>{t("Indica qué servicio necesitas y pregunta por la lista de espera y el precio con suplementos. Si buscas atención diurna, confirma el transporte y los horarios. Para una estancia, pregunta por la atención nocturna y la adaptación al ingreso.","Indica quin servei necessites i pregunta per la llista d’espera i el preu amb suplements. Si busques atenció diürna, confirma el transport i els horaris. Per a una estada, pregunta per l’atenció nocturna i l’adaptació a l’ingrés.")}</p>
 <p><a href={first.url} referrerPolicy="no-referrer">{first.org}</a> · {t("Importación","Importació")} {first.reviewed} · <a href={root+"#editorial"}>{t("Fuentes y licencias","Fonts i llicències")}</a></p>
 <Print ca={!!l}/>
 {related.length>0&&<><h2>{t("Otros centros en","Altres centres a")} {first.town}</h2><ul>{related.map(([e])=><li key={e.slug}><a href={sitePath(e,l)}>{displayName(e)}</a></li>)}</ul></>}
 </main>
}
