"use client";
import {identify,collapse,sitePath,displayName} from "./sites";
import ResultsMap from "./results-map";
import Tools from "./tools";
import {icgc,target,registries,loadServices,distinctServices,editorialProfile} from "./registry";
import {useEffect,useState,useMemo} from "react";
import {catalog,categories,codes,distance,search,names,normalize,profiles,provinces,roots,route,territory,type Item} from "./catalog";
import {question} from "./questions";
import styles from "./directory.module.css";

// Regional directories are links, never counted as imported centres or vacancies.
const regionalLinks:Record<string,[string,string,string]>={
 Asturias:["https://socialasturias.asturias.es/buscador-de-recursos","En Socialasturias, elige el concejo y filtra por tipo de recurso. Puedes consultar aparte la red residencial ERA.","A Socialasturias, tria el municipi i filtra per tipus de recurs. Pots consultar a banda la xarxa residencial ERA."],
 "Illes Balears":["https://apps.caib.es/maparecdepfront/","En el mapa del Govern, selecciona isla, municipio, tipo de centro y población destinataria.","Al mapa del Govern, tria illa, municipi, tipus de centre i persones destinatàries."],
 Canarias:["https://www.gobiernodecanarias.org/derechossociales/dependencia/servicios/index.html","Busca en la red de dependencia por isla y tipo de servicio.","Cerca a la xarxa de dependència per illa i tipus de servei."],
 Cantabria:["https://www.serviciossocialescantabria.org/index.php?page=centros_de_atencion","Elige el municipio en el listado de centros de atención de Cantabria.","Tria el municipi al llistat de centres d’atenció de Cantàbria."],
 Murcia:["https://regiondemurciasocial.carm.es/areas-personas-mayores","En Murcia Social, consulta Personas Mayores y la relación de residencias del IMAS en el apartado de traslados.","A Murcia Social, consulta Personas Mayores i la relació de residències de l’IMAS a l’apartat de trasllats."],
 Navarra:["https://www.navarra.es/es/derechos-sociales/personas-mayores/plazas-residenciales-concertadas-en-centros-privados","Localiza por municipio residencias privadas con plazas concertadas en el listado del Gobierno de Navarra.","Localitza per municipi residències privades amb places concertades al llistat del Govern de Navarra."],
 "La Rioja":["https://www.larioja.org/servicios-sociales/es/haz-gestiones/centros/entidades-centros-servicios/residencias-comunidad-autonoma/residencias-cuya-entidad-titular-gobierno-rioja","Consulta las residencias de titularidad del Gobierno de La Rioja.","Consulta les residències de titularitat del Govern de La Rioja."],
 Ceuta:["https://imserso.es/centros/centros-personas-mayores/servicio-centro-dia-noche","Consulta la unidad de estancias diurnas del Imserso en Ceuta y confirma con la Dirección Territorial si corresponde incluirla en el PIA.","Consulta la unitat d’estades diürnes de l’Imserso a Ceuta i confirma amb la Direcció Territorial si correspon incloure-la al PIA."],
 Melilla:["https://imserso.es/centros/centros-personas-mayores/servicio-centro-dia-noche","Consulta los servicios de día y de noche del Imserso en Melilla y confirma la vía de acceso con la Dirección Territorial.","Consulta els serveis de dia i de nit de l’Imserso a Melilla i confirma la via d’accés amb la Direcció Territorial."]
};
const alternatives:Record<string,[string,string,string]>={
 Asturias:["https://socialasturias.asturias.es/personasmayores_era","Consultar la red ERA","Consulta la xarxa ERA"],
 Cantabria:["https://www.serviciossocialescantabria.org/index.php?page=registro-de-centros","Consultar el registro por tipo de centro","Consulta el registre per tipus de centre"],
 Navarra:["https://www.navarra.es/es/tramites/on/-/line/Atencion-diurna-para-personas-mayores","Acceso a la atención diurna","Accés a l’atenció diürna"],
 Murcia:["https://sede.carm.es/web/pagina?IDCONTENIDO=2489&IDTIPO=240&RASTRO=c%24m40288","Atención presencial del IMAS","Atenció presencial de l’IMAS"]
};
const included=new Set<string>(Object.values(registries).map(row=>row[0]));
const empty={q:"",region:"",province:"",town:"",county:"",kind:"",profile:"",age:"",status:"",owner:"",fund:"",radius:"",only:false};
const toggle=(a:string[],id:string)=>a.includes(id)?a.filter(s=>s!==id):[...a,id];
const alphabetical=[0,1].map(l=>[...catalog].sort((a,b)=>a.title[l].localeCompare(b.title[l],l?"ca":"es")));
const anchors=["ajuts","serveis","drets","xarxes"];
function dateNow(){
 return new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Madrid"}).format(new Date());
}
export default function Directory({ca}:{ca:boolean}){
 const l=ca?1:0, t=(es:string,cat:string)=>ca?cat:es;
 const [catalogFilters,setCatalog]=useState(empty);
 const [routeFilters,setRoute]=useState(empty);
 const [external,loaded]=useState<Item[]>([]);
 const [failed,unavailable]=useState<string[]>([]);
 const [loading,busy]=useState(true);
 const [selected,selectService]=useState("");
 const [ungrouped,split]=useState(false);
 const [overview,toggleMap]=useState(false);
 const [notes,annotate]=useState<Record<string,string>>({});
 const [checks,mark]=useState<Record<string,string[]>>({});
 const [preferences,prefer]=useState<string[]>([]);
 const [specialty,specialize]=useState("");
 const {byId}=useMemo(()=>identify(external),[external]);
 const hints=useMemo(()=>Array.from(new Set(external.flatMap(e=>[e.town,e.address?.match(/\b\d{5}\b/)?.[0]||""]).filter(Boolean))).sort(),[external]);
 const totals=useMemo(()=>{
   const counts=new Map<string,number>();
   for(const e of external)counts.set(e.region,(counts.get(e.region)||0)+1);
   return counts;
 },[external]);
 const combined=useMemo(()=>catalog.concat(external),[external]);
 useEffect(()=>{
   const abort=new AbortController();
   loadServices(abort.signal).then(result=>{
     if(abort.signal.aborted)return;
     loaded(result.items);unavailable(result.failed);busy(false);
   });
   return ()=>abort.abort();
 },[]);
 const [liked,like]=useState<string[]>([]);
 const [comparison,compare]=useState<string[]>([]);
 const [center,locate]=useState<number[]>([]);
 const [map,show]=useState("");
 const [error,warn]=useState("");
 const [today,day]=useState("");
 const [plan,open]=useState(false);
 const [centersOnly,centers]=useState(false);
 const [panel,view]=useState("buscar");
 const f=panel==="ruta"?routeFilters:catalogFilters;
 const set=panel==="ruta"?setRoute:setCatalog;
 const [limit,more]=useState(6);
 const [sort,order]=useState("");
 const [quick,preview]=useState("");
 const [filters,expand]=useState(false);
 const [group,selectGroup]=useState(-1);
 useEffect(()=>{
   function sync(){
     const id=window.location.hash.slice(1);
     if(id.startsWith("centro-")){
       selectService(id);view("service");
       requestAnimationFrame(()=>document.getElementById("directorio")?.scrollIntoView());
       return;
     }
     if(["ruta","guias","actualidad","buscar","comparar",...anchors].includes(id)||!id){
       view(["ruta","guias","actualidad"].includes(id)?id:"buscar");
       selectGroup(anchors.indexOf(id));
       more(6);
       if(id)requestAnimationFrame(()=>document.getElementById(id==="comparar"?"comparar":"directorio")?.scrollIntoView());
     }
   }
   sync();
   window.addEventListener("hashchange",sync);
   return ()=>window.removeEventListener("hashchange",sync);
 },[]);
 const groups=ca?["Ajuts i prestacions","Serveis assistencials","Drets i tràmits","Associacions i xarxes"]:["Ayudas y prestaciones","Servicios asistenciales","Derechos y trámites","Asociaciones y redes"];
 const key="directorio-favoritos-v1";
 useEffect(()=>{
   day(dateNow());
   try{const a=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(a))like(a)}catch{}
 },[]);
 function enter(id:string){
   if(id==="ruta"&&panel==="buscar"&&!plan&&!routeFilters.region&&!routeFilters.profile){
     const {region,province,county,town,profile}=catalogFilters;
     setRoute({...routeFilters,region,province,county,town,profile});
   }
   view(id);
 }
 function change(p:Partial<typeof empty>){set({...f,...p});more(6);preview("");if(panel==="ruta")open(false);show("");warn("")}
 function favorite(id:string){
   const next=toggle(liked,id);like(next);
   try{localStorage.setItem(key,JSON.stringify(next))}catch{warn(t("Solo se guardan en esta visita.","Només es desen en aquesta visita."))}
 }
 function field(k:Exclude<keyof typeof empty,"only"|"q">,label:string,list:string[],values=list){
   return <label>{label}<select value={f[k]} onChange={ev=>change({[k]:ev.target.value,
    ...(["region","province","county"].includes(k)?{town:""}:{}),
    ...(["region","province"].includes(k)?{county:""}:{}),...(k==="region"?{province:""}:{})})}>
    <option value="">{panel==="ruta"?t("Selecciona…","Selecciona…"):t("Cualquiera","Qualsevol")}</option>{list.map((s,i)=><option key={s} value={values[i]}>{ca&&s==="Cataluña"?"Catalunya":s}</option>)}</select></label>
 }
 const areas=useMemo(()=>combined.filter(e=>!f.region||!e.region||e.region===f.region),[combined,f.region]);
 const local=useMemo(()=>areas.filter(e=>!f.province||!e.province||e.province===f.province),[areas,f.province]);
 const county=useMemo(()=>local.filter(e=>!f.county||!e.county||e.county===f.county),[local,f.county]);
 const matchedCounties=new Set(county.filter(e=>e.town===f.town).map(e=>e.county));
 const km=(e:Item)=>distance(center[0],center[1],e);

 const score=search(f.q);
 const queryWords=" "+normalize(f.q).replace(/[^a-z0-9]+/g," ")+" ";
 const viaText=Object.keys(alternatives).filter(region=>queryWords.includes(" "+normalize(region)+" "));
 const lookup=f.region||(viaText.length===1&&/\b(residenci[a-z]*|centr[oes]+|geri[a-z]*)\b/.test(queryWords)?viaText[0]:"");


 const results=(panel==="buscar"?county:[]).filter(e=>(!f.town||!e.town||e.town===f.town)
 &&(!f.town||!e.county||matchedCounties.has(e.county))
 &&(!f.profile||e.profiles.includes(f.profile))&&(!f.kind||e.categories.includes(Number(f.kind)))
 &&(!specialty||e.specialty===specialty)
 &&(!f.only||liked.includes(e.slug))
 &&(!f.owner||f.owner===e.owner)&&(!f.fund||e.fund===f.fund||f.fund==="total"&&e.fund==="partial")
 &&(!f.radius||center.length>0&&km(e)<=Number(f.radius))&&(!centersOnly||!!e.address||!!e.registry))
 .map(e=>({e,rank:score(e)})).filter(({rank})=>rank>=0)
 .sort((a,b)=>{
   if(sort==="az")return a.e.title[l].localeCompare(b.e.title[l],ca?"ca":"es");
   if(sort==="recent")return b.e.reviewed.localeCompare(a.e.reviewed);
   if(center.length&&f.radius&&km(a.e)!==km(b.e))return km(a.e)-km(b.e);
   const priority=(e:Item)=>Number(Boolean(f.region&&e.region))+Number(Boolean(f.town&&e.town))*2;
   return Number(!!a.e.end&&a.e.end<today)-Number(!!b.e.end&&b.e.end<today)||b.rank-a.rank||priority(b.e)-priority(a.e);
 }).map(x=>x.e);
 const services=distinctServices(results.filter(e=>group===-1||e.group===group));
 const visible=ungrouped?services:collapse(services,byId);
 const officialOnly=!!lookup&&!included.has(lookup)&&!f.only&&!visible.length&&(centersOnly||!!viaText.length);
 function members(e:Item){return ungrouped?[e]:byId.get(e.slug)||[e]}
 const displayed=(e:Item)=>members(e)[0];
 const compareId=(e:Item)=>displayed(e).slug;
 const reset=()=>{change(empty);specialize("");locate([]);selectGroup(-1);order("");centers(false);expand(false)};
 const count=[f.profile,f.kind,f.region,f.owner,f.fund,f.radius,centersOnly,specialty].filter(Boolean).length;
 const list=plan&&panel==="ruta"?route(f.profile,f.region,f.age,f.status,today,f):[];
 const requested=preferences.includes("residence")||preferences.includes("relief");
 const nearby=plan&&panel==="ruta"&&f.age!=="child"&&!!f.region&&(f.town||requested)?county.filter(e=>
   e.registry&&e.region===f.region&&(!f.town||e.town===f.town)&&e.profiles.includes(f.profile)&&
   (e.specialty!=="neuro"||f.age==="adult")&&(!e.profiles.includes("g")||["65","senior","over80"].includes(f.age))&&
   (!requested||(preferences.includes("residence")&&e.categories.includes(3))||(preferences.includes("relief")&&e.categories.includes(4)))):[];
 const browseArea=(region:string,kind="",routePlace=false)=>{
   setCatalog({...empty,region,kind,...(routePlace?{town:f.town,province:f.province,county:f.county}:{})});
   centers(true);specialize("");locate([]);order("");toggleMap(false);expand(true);start();
 };
 const regional=(panel==="guias"?catalog:[]).filter(e=>e.slug.startsWith("dependencia-")).sort((a,b)=>Number(b.slug==="dependencia-espana")-Number(a.slug==="dependencia-espana")||a.title[l].localeCompare(b.title[l],ca?"ca":"es"));
 const chosen=comparison.length?combined.filter(e=>comparison.includes(e.slug)):[];
 const current=visible.find(e=>e.slug===map);
 const href=(e:Item)=>members(e).length>1?sitePath(displayed(e),l):e.registry?"#"+e.slug:roots[l]+e.slug+"/";
 const editorialLink=(e:Item)=>{
   const slug=editorialProfile(e);
   return slug?<a href={roots[l]+slug+"/"}>{t("Guía de acceso al centro","Guia d’accés al centre")}</a>:null;
 };
 const active=panel==="service"?external.find(e=>e.slug===selected):undefined;
 const ownerName=(e:Item)=>e.owner==="public"?"Pública":e.owner==="private"?"Privada":e.owner==="social"?t("Iniciativa social","Iniciativa social"):t("Sin confirmar","Sense confirmar");
 const coverage=(region:string)=>{
   const source=regionalLinks[region];
   const alt=alternatives[region];
   if(source)return <aside className={styles.coverage}><strong>{t("Centros en ","Centres a ")}{region}</strong><br/>
     {loading?t("Consultando el catálogo… ","Consultant el catàleg… "):!included.has(region)
       ?t("Consulta en el portal oficial. Aún no hay fichas locales en este buscador. ","Consulta al portal oficial. Encara no hi ha fitxes locals en aquest cercador. ")
       :failed.includes(region)?t("No se pudo cargar el listado. ","No s’ha pogut carregar el llistat. ")
       :t("Selección parcial. ","Selecció parcial. ")}
     {t(source[1],source[2])}{" "}
     <a referrerPolicy="no-referrer" href={source[0]}>{t("Consultar la fuente oficial","Consulta la font oficial")} ↗</a>
     <small className={styles.printUrl}>{source[0]}</small>
     {alt&&<> · <a href={alt[0]} referrerPolicy="no-referrer">{alt[l+1]} ↗</a><small className={styles.printUrl}>{alt[0]}</small></>}
     </aside>;
   if(region==="País Vasco")return <p>{t("Residencias para mayores del catálogo de 2024. Confirma con el centro que los datos siguen vigentes.","Residències per a gent gran del catàleg de 2024. Confirma amb el centre que les dades continuen vigents.")} <a href={registries.pv[2]}>Open Data Euskadi ↗</a></p>;
   if(region==="Extremadura")return <p>{t("Selección de residencias y centros de día de 2025 contrastada con el listado de mayo de 2026.","Selecció de residències i centres de dia de 2025 contrastada amb el llistat de maig de 2026.")} <a href="https://saludextremadura.ses.es/filescms/sepad/uploaded_files/CustomContentResources/TOTAL%20CENTROS%20ACREDITADOS%28F%29_2766.pdf" referrerPolicy="no-referrer">SEPAD (PDF) ↗</a></p>;
   if(region==="Cataluña")return <p>{t("Solo se calcula la distancia si la dirección coincide con un punto del callejero. Para ver también los demás centros, busca por municipio sin radio.","Només es calcula la distància si l’adreça coincideix amb un punt de la guia de carrers. Per veure també els altres centres, cerca per municipi sense radi.")}</p>;
   if(region==="Andalucía")return <p>{t("Selección de residencias para mayores. Para buscar también centros de día, elige la provincia y el tipo de recurso en el mapa de la Junta.","Selecció de residències per a gent gran. Per cercar també centres de dia, tria la província i el tipus de recurs al mapa de la Junta.")} <a href="https://www.juntadeandalucia.es/agenciadeserviciossocialesydependencia/maparecursos/index_recursos.php" referrerPolicy="no-referrer">{t("Mapa de dependencia","Mapa de dependència")} ↗</a></p>;
   if(region==="Castilla-La Mancha")return <p>{t("Red pública de 2025. Elige un municipio y llama antes de desplazarte. Pertenecer a la red no indica quién gestiona el centro.","Xarxa pública de 2025. Tria un municipi i truca abans de desplaçar-t’hi. Pertànyer a la xarxa no indica qui gestiona el centre.")}</p>;
   if(region==="Comunitat Valenciana")return <p>{t("Residencias y centros de día para mayores. El mapa y el radio solo incluyen servicios con ubicación disponible.","Residències i centres de dia per a gent gran. El mapa i el radi només inclouen serveis amb ubicació disponible.")} <a href="https://geocentrossociales.gva.es/" referrerPolicy="no-referrer">{t("Visor de la Generalitat","Visor de la Generalitat")} ↗</a></p>;
   return null;
 };
 const provenance=(e:Item)=>{
   if(e.registry&&["cn","ib","rj","ce","ml"].includes(e.registry)){
     const key=e.registry as keyof typeof registries;
     return <small>{t("Referencia interna. Selección de la fuente oficial.","Referència interna. Selecció de la font oficial.")}{" "}
       <a href={registries[key][3]} referrerPolicy="no-referrer">{key==="ib"?"CC BY-SA":t("Condiciones de reutilización","Condicions de reutilització")}</a></small>;
   }
   if(e.registry==="cat"&&e.lat!=null)return <small>Generalitat de Catalunya. Departament de Drets Socials i Inclusió · RESES · 31/12/2026. {t("Ubicación aproximada del edificio o parcela según la dirección de RESES.","Ubicació aproximada de l’edifici o parcel·la segons l’adreça del RESES.")} <a href={icgc}>Administració Local de Catalunya · ICGC · CC BY 4.0</a></small>;
   if(e.registry==="pv"||e.registry==="ex")return <small>{t("Referencia interna. Confirma la vigencia de los datos antes de desplazarte.","Referència interna. Confirma la vigència de les dades abans de desplaçar-t’hi.")} <a href={registries[e.registry][3]}>CC BY 4.0</a></small>;
   if(e.registry==="and")return <small>Información obtenida del Portal de la Junta de Andalucía. {e.register?.startsWith("A")&&t("Listado de 2022 contrastado con el mapa. Confirma los servicios actuales con el centro.","Llistat de 2022 contrastat amb el mapa. Confirma els serveis actuals amb el centre.")} <a href={registries.and[2]} referrerPolicy="no-referrer">{t("Comprobar en el mapa de servicios sociales","Comprova-ho al mapa de serveis socials")} ↗</a> · <a href={registries.and[3]}>CC BY 3.0 ES</a></small>;
   if(e.registry==="cmd"||e.registry==="cmr")return <small>{t("Referencia interna. Datos de 2025. Confirma que el centro sigue prestando el servicio.","Referència interna. Dades de 2025. Confirma que el centre continua prestant el servei.")} <a href={registries[e.registry][3]}>CC BY-SA 3.0 ES</a></small>;
   if(e.registry==="cv")return <small>{t("Número de centro en la fuente","Número de centre a la font")} · {e.register?.slice(1)} · <a href={registries.cv[3]}>CC BY</a></small>;
   return null;
 };
 const link=(e:Item)=><a href={href(e)}>{e.title[l]}</a>;
 const telephone=(e:Item)=>e.phone&&<a href={"tel:+34"+e.phone.replaceAll(" ","")}>{e.phone}{e.registry==="ib"&&e.register?.endsWith("506319")?" · ext. 66454":""}</a>;
 const visitChecks=(e:Item)=>{
   const labels=[
     t("He confirmado los apoyos y la accesibilidad","He confirmat els suports i l’accessibilitat"),
     members(e).some(item=>item.categories.includes(4))?t("He consultado horarios y transporte","He consultat els horaris i el transport"):t("He consultado la atención nocturna","He consultat l’atenció nocturna"),
     t("Tengo el coste y los extras por escrito","Tinc el cost i els extres per escrit"),
     t("Sé cómo solicitar plaza y qué hacer mientras espero","Sé com demanar plaça i què fer mentre espero")
   ];
   const id=compareId(e);
   const done=checks[id]||[];
   return <fieldset className={styles.visit}><legend>{t("Mi visita","La meva visita")} · {done.length}/{labels.length}</legend>
     {labels.map((label,i)=><label key={i} className={styles.check}><input type="checkbox" checked={done.includes(String(i))}
       onChange={()=>mark(prev=>({...prev,[id]:toggle(prev[id]||[],String(i))}))}/>{label}</label>)}
   </fieldset>;
 };
 const finance=(e:Item)=>e.fund==="partial"?t("Residencia parcial o total, día total","Residència parcial o total, dia total"):e.fund==="total"?t("Plazas de financiación total","Places de finançament total"):t("Por verificar","Per verificar");
 const all=(a:(string|undefined)[])=>Array.from(new Set(a.filter((s):s is string=>!!s))).sort((a,b)=>a.localeCompare(b,ca?"ca":"es"));
 const counties=useMemo(()=>all(local.map(e=>e.county)),[local,l]);
 const towns=useMemo(()=>all(county.map(e=>e.town)),[county,l]);
 const places=<>
 {f.region&&provinces[f.region].length>0&&field("province",t("Provincia","Província"),provinces[f.region])}
 {f.region&&counties.length>0&&field("county",["Illes Balears","Canarias"].includes(f.region)?t("Isla","Illa"):"Comarca",counties)}
 {f.region&&towns.length>0&&field("town",t("Municipio","Municipi"),towns)}
 </>;
 const events=(panel==="actualidad"?catalog:[]).filter(e=>e.end).sort((a,b)=>a.end!.localeCompare(b.end!));
 const print=t("Imprimir o guardar como PDF","Imprimeix o desa en PDF");
 const about=t("Observatorio","Observatori");
 const tabs=[
   ["buscar",t("Buscar","Cerca"),"M10 17a7 7 0 1 0 0-14 7 7 0 1 0 0 14m5-2 6 6"],
   ["ruta",t("Mi ruta","La meva ruta"),"M6 9a3 3 0 1 0 0-6 3 3 0 1 0 0 6m12 12a3 3 0 1 0 0-6 3 3 0 1 0 0 6M9 6h7a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h7"],
   ["guias",t("Guías","Guies"),"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
   ["actualidad",about,"M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2M8 17h2"]
 ];
 const icon=(path:string)=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>;
 const resetLabel=t("Limpiar filtros","Neteja filtres");
 const printing=plan&&panel==="ruta";
 const start=()=>{selectGroup(-1);more(6);preview("");show("");};
 function chooseGroup(i:number){
   start();selectGroup(i);
   window.history.replaceState(window.history.state,"","#"+(anchors[i]||"buscar"));
 }
 return <main className={styles.guide} lang={ca?"ca":"es"} id="directorio">
 <div className={printing?styles.hidePrint:undefined}>
 <h1>{names[l]}</h1>
 <nav className={styles.tabs} aria-label={names[l]}>
 {tabs.map(([id,label,path])=><a key={id} href={"#"+id} aria-current={panel===id?"page":undefined} onClick={()=>{enter(id);start()}}>{icon(path)}{label}</a>)}
 </nav>
 </div>
 {panel==="service"&&<section className={styles.library}>
 <a href="#buscar">← {t("Volver al buscador","Torna al cercador")}</a>
 {active?<><h2>{active.title[l]}</h2>
 {editorialLink(active)}
 {byId.has(active.slug)&&<a href={sitePath(byId.get(active.slug)![0],l)}>{t("Todos los servicios del centro","Tots els serveis del centre")} →</a>}
 <p>{active.body[l]} · {territory(active,l)}</p>
 {active.address&&<p>{active.address}</p>}
 {(active.registry==="mad"||active.registry==="cv"||active.registry==="cat"||active.registry==="pv")&&active.lat!=null&&active.lon!=null&&<a referrerPolicy="no-referrer" href={"https://www.openstreetmap.org/?mlat="+active.lat+"&mlon="+active.lon+"#map=17/"+active.lat+"/"+active.lon}>{t("Ver ubicación aproximada","Veure ubicació aproximada")} ↗</a>}
 {telephone(active)}
 {active.specialty==="neuro"&&<p>{t("Confirma la edad exacta y los criterios de dependencia y apoyo de Son Güells antes de solicitar el servicio.","Confirma l’edat exacta i els criteris de dependència i suport de Son Güells abans de sol·licitar el servei.")}</p>}
 <div className={styles.actions}>
 <button disabled={comparison.length>=4&&!comparison.includes(compareId(active))} aria-pressed={comparison.includes(compareId(active))} onClick={()=>compare(toggle(comparison,compareId(active)))}>{t("Comparar","Compara")}</button>
 {comparison.length>0&&<a href="#comparar">{t("Ver selección","Veure selecció")} ({comparison.length})</a>}
 {active.region&&<a href="#buscar" onClick={()=>browseArea(active.region,String(active.categories[0]),false)}>{t("Más opciones en ","Més opcions a ")+active.region}</a>}
 </div>
 <p>{t("Referencia","Referència")} · {active.register} · {t("Titularidad","Titularitat")} · {ownerName(active)}</p>
 <p>{t("Capacidad registrada","Capacitat registrada")} · {active.capacity??t("Sin confirmar","Sense confirmar")}</p>
 <p>{t("La capacidad no indica vacantes. Confirma la vigencia, las plazas concertadas y los precios directamente con el servicio.","La capacitat no indica vacants. Confirma la vigència, les places concertades i els preus directament amb el servei.")}</p>
 <details><summary>{t("Preparar la visita","Prepara la visita")}</summary>
 <p>{t("Las marcas se conservan al comparar y se borran al recargar la página.","Les marques es conserven en comparar i s’esborren en recarregar la pàgina.")}</p>
 {visitChecks(active)}</details>
 {question(active,l).slice(1).map(([q,a])=><section key={q}><h2>{q}</h2><p>{a}</p></section>)}
 <a href={active.url} referrerPolicy="no-referrer">{active.org} ↗</a> · {t("Importación","Importació")} {active.reviewed}
 {provenance(active)}
 <div className={styles.actions}><button onClick={()=>window.print()}>{print}</button>
 <button aria-pressed={liked.includes(active.slug)} onClick={()=>favorite(active.slug)}>{t("Favorito","Preferit")}</button></div></>:<p role="status">{loading?t("Cargando…","Carregant…"):t("Ficha no disponible. Comprueba el registro de origen.","Fitxa no disponible. Comprova el registre d’origen.")}</p>}
 </section>}
 {panel==="buscar"&&<>
 <div className={styles.hero} id="buscar">
 <div className={styles.heroContent}>
 <form role="search" onSubmit={ev=>{ev.preventDefault();document.getElementById("resultados")?.focus()}}>
 <label htmlFor="consulta">{t("¿Qué necesitas encontrar?","Què necessites trobar?")}</label>
 <div className={styles.bar}>
 {icon(tabs[0][2])}
 <datalist id="municipios">{f.q.length>=2&&hints.filter((h): h is string=>typeof h==="string"&&h.toLocaleLowerCase().startsWith(f.q.toLocaleLowerCase())).slice(0,12).map(h=><option key={h} value={h}/>)}</datalist>
 <input list="municipios" type="search" id="consulta" autoComplete="off" placeholder={t("Recurso, municipio o código postal…","Recurs, municipi o codi postal…")} value={f.q} onChange={ev=>change({q:ev.target.value})}/>
 <button className={styles.primary}>{t("Buscar","Cerca")}</button>
 </div></form>
 <div className={styles.examples}>
 {[t("Residencias","Residències"),"Alzheimer",t("Dependencia","Dependència"),t("Ayuda a domicilio","Ajuda a domicili"),"TDAH"].map(q=>
 <button key={q} aria-pressed={f.q===q} onClick={()=>{chooseGroup(-1);change({q:f.q===q?"":q})}}>{q}</button>)}
 </div>
 </div>
 <img className={styles.heroPhoto} src="/images/neuro-familia.webp" width={706} height={718} alt="" decoding="async"/>
 </div>
 <details className={styles.territories}>
 <summary>{t("Buscar centros por comunidad o ciudad autónoma","Cerca centres per comunitat o ciutat autònoma")}</summary>
 <p>{t("Elige una zona para empezar una búsqueda nueva. Cada cifra cuenta servicios, incluidos los que comparten edificio. La cobertura es parcial.","Tria una zona per començar una cerca nova. Cada xifra compta serveis, inclosos els que comparteixen edifici. La cobertura és parcial.")}</p>
 <div>{Object.keys(provinces).map(region=><button key={region} aria-pressed={centersOnly&&f.region===region} onClick={ev=>{
   const details=ev.currentTarget.closest("details");if(details)details.open=false;
   browseArea(region);chooseGroup(-1);requestAnimationFrame(()=>document.getElementById("resultados")?.focus());
 }}>{ca&&region==="Cataluña"?"Catalunya":region}<small>{!included.has(region)?t("Guía oficial","Guia oficial"):loading?"…":failed.includes(region)?t("Consultar en origen","Consulta a la font"):(totals.get(region)||0)+" "+(totals.get(region)===1?t("servicio","servei"):t("servicios","serveis"))}</small></button>)}</div>
 </details>
 <div className={styles.toolbar}>
 <button onClick={()=>expand(!filters)} aria-expanded={filters} aria-controls="opciones">{icon("M3 6h18M3 12h18M3 18h18M8 4v4m8 2v4m-5 2v4")}{t("Filtros","Filtres")}{count>0?" ("+count+")":""}</button>
 <button aria-pressed={f.only} onClick={()=>{chooseGroup(-1);change({only:!f.only})}}>{icon("M6 3h12v18l-6-4-6 4z")}{t("Favoritos","Preferits")} ({liked.length})</button>
 <button aria-pressed={centersOnly} onClick={()=>{chooseGroup(-1);centers(!centersOnly)}}>{t("Solo centros","Només centres")}</button>
 <button aria-pressed={overview} onClick={()=>toggleMap(!overview)}>{overview?t("Ocultar mapa","Amaga mapa"):"Mapa"}</button>
 <button aria-pressed={ungrouped} onClick={()=>{split(!ungrouped);compare([]);more(6)}}>{ungrouped?t("Agrupar por centro","Agrupa per centre"):t("Separar servicios","Separa serveis")}</button>
 {(count>0||f.q||f.only||group!==-1)&&<button className={styles.clear} onClick={()=>{chooseGroup(-1);reset()}}>{resetLabel}</button>}
 </div>
 {count>0&&<div className={styles.applied}>
 {([["profile",profiles[l][codes.indexOf(f.profile)]],["kind",categories[l][Number(f.kind)]],["region",f.town||f.county||f.province||f.region],["owner",f.owner==="social"?"Social":f.owner==="public"?"Pública":"Privada"],["fund",f.fund==="total"?"Total":"Parcial"],["radius",f.radius+" km"]] as const).map(([k,label])=>f[k]&&<button key={k} aria-label={t("Quitar ","Treu ")+label} onClick={()=>change(k==="region"?{region:"",province:"",county:"",town:""}:{[k]:""})}>{label} ×</button>)}
 </div>}
 <div className={styles.layout}>
 <aside aria-label={t("Filtros","Filtres")} id="opciones" className={styles.side} data-expanded={filters}>
 <div className={styles.filters}>
 {field("profile",t("Situación personal","Situació personal"),profiles[l],codes.split(""))}
 <label>{t("Colectivo del registro","Col·lectiu del registre")}<select value={specialty} onChange={ev=>{specialize(ev.target.value);more(6)}}>
 <option value="">{t("Todos","Tots")}</option>
 {Object.entries(target).map(([v,item])=><option key={v} value={v}>{item[l]}</option>)}
 </select></label>
 {field("kind",t("Tipo de recurso","Tipus de recurs"),categories[l],categories[l].map((_,i)=>String(i)))}
 {field("region",t("Comunidad autónoma","Comunitat autònoma"),Object.keys(provinces))}
 {places}
 </div>
  <details><summary>{t("Titularidad, financiación y distancia","Titularitat, finançament i distància")}</summary>
 <div className={styles.filters}>
 {field("owner",t("Titularidad","Titularitat"),["Social",t("Pública","Pública"),"Privada"],["social","public","private"])}
 {field("fund",t("Financiación de plazas","Finançament de places"),["Total","Parcial"],["total","partial"])}
 <button onClick={()=>{
 const fail=()=>warn(t("Ubicación no disponible. Usa los filtros territoriales.","Ubicació no disponible. Utilitza els filtres territorials."));
 if(!navigator.geolocation)return fail();
 navigator.geolocation.getCurrentPosition(pos=>{locate([pos.coords.latitude,pos.coords.longitude]);warn("")},fail,{timeout:10000});
 }}>{t("Usar mi ubicación","Utilitza la meva ubicació")}</button>
 {center.length>0&&field("radius",t("Radio en línea recta","Radi en línia recta"),["5 km","10 km","25 km","50 km","100 km","250 km"],["5","10","25","50","100","250"])}
 </div><p>{t("Solo se filtran datos documentados. El radio excluye fichas sin coordenadas. La posición se calcula en tu dispositivo.","Només es filtren dades documentades. El radi exclou fitxes sense coordenades. La posició es calcula al dispositiu.")}</p>
 </details>

 <button className={styles.apply} onClick={()=>{expand(false);document.getElementById("resultados")?.focus()}}>{t("Ver resultados","Veure resultats")} ({visible.length})</button>
 <p>{t("Cobertura parcial. Un mismo centro puede tener varios servicios inscritos. Las plazas registradas no son vacantes.","Cobertura parcial. Un mateix centre pot tenir diversos serveis inscrits. Les places registrades no són vacants.")}</p>
 <a href="#ruta" onClick={()=>enter("ruta")}>{t("¿Por dónde empiezo? Crea tu ruta","Per on començo? Crea la teva ruta")} →</a>
 </aside>
 <div className={styles.results}>
 <p role="alert">{error}</p>
 {loading&&<p role="status">{t("Cargando registros de centros…","Carregant registres de centres…")}</p>}
 {failed.length>0&&<p role="alert">{t("Registros no disponibles","Registres no disponibles")} · {failed.join(", ")}</p>}
 <div className={styles.count} id="resultados" tabIndex={-1}>
 <div role="status"><h2>{officialOnly?t("Consulta oficial","Consulta oficial"):<>{visible.length} {visible.length===1?t("recurso","recurs"):"recursos"}</>}</h2></div>
 <select aria-label={t("Ordenar por","Ordena per")} value={sort} onChange={ev=>{order(ev.target.value);more(6)}}>
 <option value="">{f.radius?t("Distancia","Distància"):t("Relevancia","Rellevància")}</option>
 <option value="az">A – Z</option><option value="recent">{t("Última revisión","Última revisió")}</option></select>
 </div>
 {(centersOnly||!f.kind||["3","4"].includes(f.kind))&&coverage(lookup)}
 {f.radius&&f.region==="Cataluña"&&<button onClick={()=>{change({radius:""});more(6)}}>{t("Quitar el radio y mantener la zona","Treu el radi i mantén la zona")}</button>}
 {["Comunitat Valenciana","Castilla-La Mancha","Andalucía","Extremadura","País Vasco","Canarias","Illes Balears","La Rioja","Melilla","Ceuta"].includes(f.region)&&
 (f.owner||f.fund||(f.radius&&!["Comunitat Valenciana","País Vasco"].includes(f.region)))&&
 <p>{t("Hay centros sin estos datos que quedan fuera de la búsqueda.","Hi ha centres sense aquestes dades que queden fora de la cerca.")} <button onClick={()=>{setCatalog({...catalogFilters,owner:"",fund:"",radius:["Comunitat Valenciana","País Vasco"].includes(f.region)?f.radius:""});more(6)}}>{t("Quitar filtros sin datos y conservar la zona","Treu els filtres sense dades i conserva la zona")}</button></p>}
 {services.length!==visible.length&&<p>{services.length} {t("fichas antes de agrupar. Cada servicio conserva sus plazas y referencia.","fitxes abans d’agrupar. Cada servei conserva les places i la referència.")}</p>}
 {overview&&<ResultsMap key={JSON.stringify([f,group,specialty,ungrouped,centersOnly,visible.length])} items={visible.filter(e=>e.registry||e.address)} href={href} l={l}/>}
  <div className={styles.categories}>
 {[t("Todos","Tots"),...groups].map((label,i)=>
 <button key={label} id={anchors[i-1]} aria-pressed={group===i-1} onClick={()=>chooseGroup(i-1)}>{label}</button>)}
 </div>
 {!loading&&!visible.length&&officialOnly?<div className={styles.empty}>
 <h3>{t("¿Necesitas ayuda para pedir plaza?","Necessites ajuda per demanar plaça?")}</h3>
 <p>{t("Consulta la guía de dependencia de tu comunidad para preparar la solicitud o la revisión.","Consulta la guia de dependència de la teva comunitat per preparar la sol·licitud o la revisió.")}</p>
 {catalog.filter(e=>e.region===lookup&&e.slug.startsWith("dependencia-")).map(e=><span key={e.slug}>{link(e)}</span>)}
 </div>:!loading&&!visible.length&&<div className={styles.empty}>
 <h3>{f.only&&!liked.length?t("Todavía no tienes favoritos","Encara no tens preferits"):t("Sin coincidencias","Sense coincidències")}</h3>
 <p>{f.only&&!liked.length?t("Usa el marcador de una ficha para guardarla en este navegador.","Fes servir el marcador d’una fitxa per desar-la al navegador."):t("Prueba con menos palabras o amplía la zona de búsqueda.","Prova amb menys paraules o amplia la zona de cerca.")}</p>
 {f.region&&included.has(f.region)&&<button onClick={()=>{browseArea(f.region);chooseGroup(-1)}}>{t("Ver centros en ","Veure centres a ")+f.region}</button>}
 <button onClick={()=>{chooseGroup(-1);reset()}}>{t("Ver todo el catálogo","Veure tot el catàleg")}</button></div>}
  {chosen.length>0&&<section id="comparar"><h2>{t("Comparar centros","Compara centres")}</h2>
 <p>{t("Hasta cuatro centros. Las marcas y las notas se pierden al recargar la página. Evita incluir datos personales.","Fins a quatre centres. Les marques i les notes es perden en recarregar la pàgina. Evita incloure dades personals.")}</p>
 <div className={styles.grid}>{chosen.map(e=><article key={e.slug}><h3>{link(e)}</h3>
 <small>{e.address||e.town} · {ownerName(e)} {center.length>0&&e.lat!=null?" · "+km(e).toFixed(1)+" km":""}</small>
 {members(e).map(service=><div key={service.slug}><strong>{service.body[l]}</strong><p>{service.register} · {service.capacity??"—"} {t("plazas","places")} {telephone(service)}</p><a href={service.url} referrerPolicy="no-referrer">{t("Fuente oficial","Font oficial")} ↗</a></div>)}
 <small>{t("Financiación","Finançament")} · {finance(e)}<br/>{t("Tarifa","Tarifa")} · {e.price?.[l]??t("Por confirmar","Per confirmar")}<br/>{e.org} · {e.reviewed}</small>
 {visitChecks(e)}
 <textarea aria-label={t("Notas sobre ","Notes sobre ")+e.title[l]} placeholder={t("Notas de la visita","Notes de la visita")} value={notes[e.slug]||""} onChange={ev=>annotate({...notes,[e.slug]:ev.target.value})}/>
 <p className={styles.printUrl}>{notes[e.slug]}</p>
 <button onClick={()=>compare(toggle(comparison,e.slug))}>{t("Quitar","Treu")}</button></article>)}</div>
 <button onClick={()=>window.print()}>{print}</button></section>}
  {current&&<section id="mapa"><h2>{current.title[l]}</h2><p>{current.address}</p>
 <iframe title={current.title[l]} loading="lazy" referrerPolicy="no-referrer" src={"https://www.openstreetmap.org/export/embed.html?bbox="+[current.lon!-.012,current.lat!-.008,current.lon!+.012,current.lat!+.008].join(",")+"&layer=mapnik&marker="+current.lat+","+current.lon}/>
 <button onClick={()=>show("")}>{t("Cerrar mapa","Tanca el mapa")}</button></section>}

 <div className={styles.grid}>
 {visible.slice(0,limit).map((e,i)=><article key={e.slug} id={"item-"+i} tabIndex={-1} data-group={e.group}>
 <div className={styles.meta}><small>{categories[l][e.categories[0]]}</small>
 <button title={t("Favorito","Preferit")} aria-label={t("Favorito","Preferit")+" · "+e.title[l]} aria-pressed={liked.includes(e.slug)} onClick={()=>favorite(e.slug)}>{icon("M6 3h12v18l-6-4-6 4z")}</button></div>
 <h3>{members(e).length>1?<a href={href(e)}>{displayName(displayed(e))}</a>:link(e)}</h3>
 <small>{territory(e,l)} · {e.registry==="and"?"Información obtenida del Portal de la Junta de Andalucía":e.org}</small>
 {e.registry==="and"&&e.register?.startsWith("A")&&<small>{t("Listado de 2022 contrastado con el mapa","Llistat de 2022 contrastat amb el mapa")}</small>}
 {e.end&&today&&e.end<today&&<strong>{t("Convocatoria cerrada","Convocatòria tancada")}</strong>}
 {members(e).length>1?<><strong>{members(e).length} {t("servicios en el centro","serveis al centre")}</strong>
 {members(e).map(x=><small key={x.slug}><a href={"#"+x.slug}>{x.body[l]}</a> · {x.register} · {x.capacity??"—"} {t("plazas","places")}</small>)}</>:<p>{e.body[l]}</p>}
 {e.registry&&members(e).length===1&&<small>{ownerName(e)} · {e.register}{e.capacity?" · "+e.capacity+t(" plazas registradas"," places registrades"):""}</small>}
 {(e.address||e.registry)&&<>
 {e.address&&<small>{e.address} {center.length>0&&e.lat!=null&&" · "+km(e).toFixed(1)+" km"}</small>}
 {telephone(e)}
 {e.lat!=null&&e.lon!=null?<>
 <a href="#mapa" onClick={ev=>{ev.preventDefault();show(e.slug);requestAnimationFrame(()=>document.getElementById("mapa")?.scrollIntoView())}}>{t("Abrir mapa","Obre el mapa")} · OpenStreetMap</a></>:e.address?<a referrerPolicy="no-referrer" href={"https://www.openstreetmap.org/search?query="+encodeURIComponent(e.address+", "+e.town+", España")}>{t("Buscar dirección en el mapa","Cerca adreça al mapa")} ↗</a>:null}
 <button disabled={comparison.length>=4&&!comparison.includes(compareId(e))} aria-pressed={comparison.includes(compareId(e))} onClick={()=>compare(toggle(comparison,compareId(e)))}>{t("Comparar","Compara")}</button>
 {comparison.length>0&&<a href="#comparar">{t("Ver selección","Veure selecció")} ({comparison.length})</a>}</>}

 <div className={styles.actions}>
 <button aria-expanded={quick===e.slug} onClick={()=>preview(quick===e.slug?"":e.slug)}>{quick===e.slug?t("Ocultar pasos","Amaga passos"):t("Ver pasos","Veure passos")} {quick===e.slug?"−":"+"}</button>
 {editorialLink(e)}
 <a href={href(e)}>{t("Ficha completa","Fitxa completa")} →</a>
 </div>
 {quick===e.slug&&<div className={styles.steps}>
 {question(e,l).slice(1).map(([q,a])=><div key={q}><strong>{q}</strong><p>{a}</p></div>)}
 <a href={e.url} referrerPolicy="no-referrer">{e.org} ↗</a> · {e.reviewed}{provenance(e)}</div>}
 </article>)}</div>
 {visible.length>limit&&<button className={styles.more} onClick={()=>{more(limit+6);requestAnimationFrame(()=>document.getElementById("item-"+limit)?.focus({preventScroll:true}))}}>{t("Ver más recursos","Veure més recursos")} · {limit} / {visible.length}</button>}
 <a className={styles.back} href="#directorio">{t("Volver arriba","Torna a dalt")} ↑</a>
 </div></div></>}
 {panel==="ruta"&&<>
 <div id="ruta" className={plan?styles.hidePrint:styles.route}>
 <h2>{t("Crea tu hoja de ruta","Crea el teu full de ruta")}</h2>
 <p>{t("Elige territorio, situación, edad y estado de la dependencia. Puedes concretar la zona si hay recursos locales. No necesitas registrarte.","Tria territori, situació, edat i estat de la dependència. Pots concretar la zona si hi ha recursos locals. No cal registrar-te.")}</p>
  <div className={styles.filters}>
 {field("region",t("Territorio","Territori"),Object.keys(provinces))}
 {places}
 {field("profile",t("Situación","Situació"),profiles[l],codes.split(""))}
 {field("age",t("Edad","Edat"),["< 18","18–64","65","66–80","> 80"],["child","adult","65","senior","over80"])}
 {field("status",t("Dependencia","Dependència"),ca?["Sense sol·licitar","En tràmit","Reconeguda"]:["Sin solicitar","En trámite","Reconocida"],["new","waiting","done"])}
 <fieldset><legend>{t("Prioridades opcionales","Prioritats opcionals")}</legend>
 {["home","relief","residence","support"].map((id,i)=><label className={styles.check} key={id}><input type="checkbox" checked={preferences.includes(id)} onChange={()=>{prefer(toggle(preferences,id));open(false)}}/>{(ca?["Continuar a casa","Descans del cuidador","Buscar residència","Necessito supervisió"]:["Seguir en casa","Respiro del cuidador","Buscar residencia","Necesito supervisión"])[i]}</label>)}</fieldset>
 <button disabled={!f.region||!f.age||!f.profile||!f.status} onClick={()=>{open(true);requestAnimationFrame(()=>document.getElementById("plan")?.focus())}}>{t("Crear mi ruta","Crea la ruta")}</button>
 </div></div>
 {plan&&<section id="plan" tabIndex={-1} aria-live="polite" className={styles.plan}>
 <h2>{t("Mi hoja de ruta","El meu full de ruta")} · {f.town||f.county||f.province||f.region}</h2>
 <p>{profiles[l][codes.indexOf(f.profile)]} · {t("Orientación sin garantía de acceso. Revisa edad y municipio en cada ficha.","Orientació sense garantia d’accés. Revisa edat i municipi a cada fitxa.")}</p>
 <p>{f.status==="waiting"?t("Recupera el resguardo y consulta el estado y los requerimientos pendientes con el órgano gestor.","Recupera el resguard i consulta l’estat i els requeriments pendents amb l’òrgan gestor."):t("Empieza por servicios sociales municipales. Lleva una lista de necesidades y apoyos disponibles.","Comença per serveis socials municipals. Porta una llista de necessitats i suports disponibles.")}</p>
 {!list.length&&<p>{t("No hay fichas específicas para esta combinación. Puedes consultar el catálogo general.","No hi ha fitxes específiques per a aquesta combinació. Pots consultar el catàleg general.")}</p>}
 {preferences.includes("home")&&<p>{t("Pregunta por ayuda domiciliaria, teleasistencia y adaptación de la vivienda.","Pregunta per ajuda domiciliària, teleassistència i adaptació de l’habitatge.")}</p>}
 {preferences.includes("relief")&&<p>{t("Prepara fechas de descanso y consulta estancias temporales y centros de día.","Prepara dates de descans i consulta estades temporals i centres de dia.")}</p>}
 {preferences.includes("support")&&<p>{t("Anota en qué tareas y franjas horarias falta supervisión y acuerda un apoyo de sustitución.","Anota en quines tasques i franges horàries falta supervisió i acorda un suport de substitució.")}</p>}
 {preferences.includes("residence")&&<p><a href="#guias">{t("Preparar la visita y calcular el coste","Prepara la visita i calcula el cost")}</a></p>}
 <ol>{list.map(e=><li key={e.slug}>{link(e)} · {territory(e,l)}<p>{e.body[l]} {e.step[l]}</p><a href={e.url} referrerPolicy="no-referrer">{e.org} ↗</a><small className={styles.printUrl}>{e.url}</small></li>)}</ol>
 {requested&&f.age!=="child"&&coverage(f.region)}
 {requested&&!loading&&f.age!=="child"&&included.has(f.region)&&!nearby.length&&<>
 <p>{t("No hay coincidencias para todos tus criterios. Consulta otras opciones de la zona y confirma si se adaptan a tus necesidades.","No hi ha coincidències per a tots els criteris. Consulta altres opcions de la zona i confirma si s’adapten a les teves necessitats.")}</p>
 <a href="#buscar" onClick={()=>browseArea(f.region)}>{t("Explorar todos los centros de ","Explora tots els centres de ")+f.region}</a></>}
 {nearby.length>0&&<><h3>{t("Servicios para consultar en ","Serveis per consultar a ")}{f.town||f.county||f.province||f.region} ({nearby.length})</h3>
 <p>{t("Comprueba edad, requisitos y disponibilidad. Si buscas respiro, pregunta si ofrecen estancias temporales.","Comprova edat, requisits i disponibilitat. Si busques descans, pregunta si ofereixen estades temporals.")}</p>
 <ul>{nearby.sort((a,b)=>Number(b.categories.includes(preferences.includes("residence")?3:4))-Number(a.categories.includes(preferences.includes("residence")?3:4))).slice(0,6).map(e=><li key={e.slug}>{link(e)} · {e.body[l]} · {e.town} {telephone(e)}<small className={styles.printUrl}>{e.url}</small></li>)}</ul>
 <a href="#buscar" onClick={()=>browseArea(f.region,"",true)}>{t("Ver todos los centros de la zona","Veure tots els centres de la zona")}</a></>}
 <button onClick={()=>window.print()}>{print}</button></section>}

 </>}
 {panel==="actualidad"&&<section className={styles.library}> <h2 id="actualidad">{about}</h2>
 <p>{t("Calendario de convocatorias con fecha documentada","Calendari de convocatòries amb data documentada")}</p>
 {events.map(e=><p key={e.slug}>{link(e)} · {e.end} · {today&&today>e.end!?t("Cerrada","Tancada"):t("Consultar plazo","Consulta el termini")}</p>)}
 <details><summary>{t("Última revisión por ficha","Última revisió per fitxa")}</summary>
 <ul>{[...catalog].sort((a,b)=>b.reviewed.localeCompare(a.reviewed)).map(e=><li key={e.slug}><time>{e.reviewed}</time> · {link(e)}</li>)}</ul></details>
 <a href="/directorio.xml">{t("Suscribirse a novedades por RSS","Subscriu-te a novetats per RSS")}</a>
</section>}
 {panel==="guias"&&<section id="guias" className={styles.library}><Tools ca={ca}/> <h2>{t("Dependencia por territorio","Dependència per territori")}</h2>
 <nav>{regional.map(e=><span key={e.slug}>{link(e)}</span>)}</nav>
 <h2>{t("Guías prácticas","Guies pràctiques")}</h2>
 <nav>{catalog.filter(e=>["pia","regcess","vivienda","apoyo-escolar","ceapat","justicia-gratuita"].includes(e.slug)).map(e=><span key={e.slug}>{link(e)}</span>)}</nav>
 <h2>{t("Salud mental · Autolesiones","Salut mental · Autolesions")}</h2>
 <p>{t("Dos guías gratuitas del Ministerio de Sanidad para jóvenes y su entorno. Materiales de apoyo, no sustituyen una valoración clínica.","Dues guies gratuïtes del Ministeri de Sanitat per a joves i el seu entorn. Materials de suport, no substitueixen una valoració clínica.")}</p>
 <nav>{catalog.filter(e=>["autolesiones-guia-jovenes","autolesiones-guia-familias-entorno"].includes(e.slug)).map(e=><span key={e.slug}>{link(e)} · <a href={e.url} referrerPolicy="no-referrer">{t("PDF oficial (castellano)","PDF oficial (castellà)")} ↗</a></span>)}</nav>
 <h2>{t("Glosario","Glossari")}</h2>
 <p>{ca?"PIA · Programa individual d’atenció. SAD · Servei d’ajuda a domicili. PEV · Prestació econòmica vinculada al servei.":"PIA · Programa individual de atención. SAD · Servicio de ayuda a domicilio. PEV · Prestación económica vinculada al servicio."}</p>
</section>}
 {panel==="buscar"&&<details className={styles.index}>
 <summary>{t("Índice de guías y fichas editoriales","Índex de guies i fitxes editorials")} · {catalog.length}</summary>
 <ul>{alphabetical[l].map(e=><li key={e.slug}>{link(e)}</li>)}</ul>
 </details>}
 <div className={printing?styles.hidePrint:styles.footer} id="editorial">
 <h2>{t("Política editorial","Política editorial")}</h2>
 <p>Carolina Sánchez Girona · COPC 24892</p>
 <details><summary>{t("Registros de centros y licencias","Registres de centres i llicències")}</summary>
 <p>{t("Datos abiertos seleccionados, normalizados y traducidos por tipo de servicio. Cada conjunto conserva la licencia indicada. La fecha es de importación, no de comprobación telefónica.","Dades obertes seleccionades, normalitzades i traduïdes per tipus de servei. Cada conjunt conserva la llicència indicada. La data és d’importació, no de comprovació telefònica.")}</p>
 <p>{t("Madrid · Selección de residencias y centros de día. Se omiten viviendas, clubes y recursos de acogida. Algunas direcciones y teléfonos se reservan por privacidad. La búsqueda por radio requiere coordenadas verificadas.","Madrid · Selecció de residències i centres de dia. S’ometen habitatges, clubs i recursos d’acollida. Algunes adreces i telèfons es reserven per privacitat. La cerca per radi requereix coordenades verificades.")}</p>
 <p>{t("Madrid · Coordenadas del registro contrastadas con el callejero por municipio, vía y portal. Las distancias se miden en línea recta y pueden diferir del recorrido real.","Madrid · Coordenades del registre contrastades amb el carrerer per municipi, via i portal. Les distàncies es mesuren en línia recta i poden diferir del recorregut real.")} <a href="https://www.comunidad.madrid/geoportal/idem">Comunidad de Madrid · IDEM · Aproximaciones postales</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
 <p>Información obtenida del Portal de la Junta de Andalucía. {t("Se conserva esta atribución en los derivados. Se contrastan los textos provinciales y el listado de 2022 con el mapa de servicios sociales. Las fichas no garantizan respiro familiar.","Es conserva aquesta atribució en els derivats. Es contrasten els textos provincials i el llistat de 2022 amb el mapa de serveis socials. Les fitxes no garanteixen respir familiar.")}</p>
 <p>{t("Castilla-La Mancha · Listados de 2025 con referencias internas. Comunitat Valenciana · Coordenadas del registro convertidas a WGS84. Algunas ubicaciones se omiten por privacidad.","Castella-la Manxa · Llistats de 2025 amb referències internes. Comunitat Valenciana · Coordenades del registre convertides a WGS84. Algunes ubicacions s’ometen per privacitat.")}</p>
 <p>Generalitat de Catalunya. Departament de Drets Socials i Inclusió · <a href={registries.cat[2]}>RESES · 31/12/2026</a> · {t("Direcciones utilizadas para localizar los servicios.","Adreces utilitzades per localitzar els serveis.")}</p>
 <p><a href={icgc}>Administració Local de Catalunya · Institut Cartogràfic i Geològic de Catalunya · Adreces municipals</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · {t("Octubre de 2026. Coordenadas convertidas a WGS84 tras contrastar municipio, vía, número y código postal. El punto municipal no interviene en la distancia.","Octubre de 2026. Coordenades convertides a WGS84 després de contrastar municipi, via, número i codi postal. El punt municipal no intervé en la distància.")}</p>
 <p>{t("País Vasco · Coordenadas redondeadas y capacidades de febrero de 2024. Extremadura · Datos de marzo de 2025 contrastados con el listado del SEPAD de mayo de 2026. Ambas selecciones usan referencias internas.","País Basc · Coordenades arrodonides i capacitats de febrer de 2024. Extremadura · Dades de març de 2025 contrastades amb el llistat del SEPAD de maig de 2026. Ambdues seleccions fan servir referències internes.")}</p>
 <p>{t("Canarias, Illes Balears, La Rioja, Ceuta y Melilla · Selección parcial con identificadores internos. Las fichas de Baleares se han adaptado bajo CC BY-SA. Para el Centro Polivalente de Melilla se ha consultado la carta del Imserso de 2026–2029.","Canàries, Illes Balears, La Rioja, Ceuta i Melilla · Selecció parcial amb identificadors interns. Les fitxes de les Balears s’han adaptat sota CC BY-SA. Per al Centre Polivalent de Melilla s’ha consultat la carta de l’Imserso de 2026–2029.")}</p>
 {Object.entries(registries).map(([code,[,name,url,license]])=><p key={code}><a href={url}>{name}</a> · <a href={license}>{code==="ib"?"CC BY-SA":["cn","ce","ml","rj"].includes(code)?t("Condiciones de uso","Condicions d’ús"):code==="and"?"CC BY 3.0 ES":code==="cv"?"CC BY":code==="cmd"||code==="cmr"?"CC BY-SA 3.0 ES":code==="gal"?"CC BY-SA 4.0":code==="cat"?t("Licencia","Llicència"):"CC BY 4.0"}</a> · {external.find(e=>e.registry===code)?.reviewed}</p>)}
 </details>
 <p>{t("Acceso gratuito y sin posiciones de pago. Cada ficha identifica la administración o entidad de origen y su fecha de revisión. Contrastamos cambios con la fuente competente y apartamos datos contradictorios. La autorización de un centro no acredita disponibilidad ni calidad comparativa.","Accés gratuït i sense posicions de pagament. Cada fitxa identifica l’administració o entitat d’origen i la data de revisió. Contrastem canvis amb la font competent i apartem dades contradictòries. L’autorització d’un centre no acredita disponibilitat ni qualitat comparativa.")}</p>
 <a href="mailto:contact@carolinasanchezgirona.com?subject=Directorio">{t("Comunicar un error sin datos personales","Comunica un error sense dades personals")}</a>

 </div></main>
}
