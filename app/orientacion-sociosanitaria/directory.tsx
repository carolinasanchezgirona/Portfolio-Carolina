"use client";
import {useEffect,useState} from "react";
import {catalog,categories,codes,distance,matches,names,profiles,provinces,roots,route,territory,type Item} from "./catalog";
import styles from "./directory.module.css";

const empty={q:"",region:"",province:"",town:"",county:"",kind:"",profile:"",age:"",status:"",owner:"",fund:"",radius:"",only:false};
const toggle=(a:string[],id:string)=>a.includes(id)?a.filter(s=>s!==id):[...a,id];
const anchors=["ajuts","serveis","drets","xarxes"];
function dateNow(){
 return new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Madrid"}).format(new Date());
}
export default function Directory({ca}:{ca:boolean}){
 const l=ca?1:0, t=(es:string,cat:string)=>ca?cat:es;
 const [f,set]=useState(empty);
 const [liked,like]=useState<string[]>([]);
 const [comparison,compare]=useState<string[]>([]);
 const [center,locate]=useState<number[]>([]);
 const [map,show]=useState("");
 const [error,warn]=useState("");
 const [today,day]=useState("");
 const [plan,open]=useState(false);
 const [expanded,expand]=useState(false);
 useEffect(()=>{if(window.location.hash==="#ruta")expand(true)},[]);
 const groups=ca?["Ajuts i prestacions","Serveis assistencials","Drets i tràmits","Associacions i xarxes"]:["Ayudas y prestaciones","Servicios asistenciales","Derechos y trámites","Asociaciones y redes"];
 const key="directorio-favoritos-v1";
 useEffect(()=>{
   day(dateNow());
   try{const a=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(a))like(a)}catch{}
 },[]);
 function change(p:Partial<typeof empty>){set({...f,...p});open(false);show("");warn("")}
 function favorite(id:string){
   const next=toggle(liked,id);like(next);
   try{localStorage.setItem(key,JSON.stringify(next))}catch{warn(t("Solo se guardan en esta visita.","Només es desen en aquesta visita."))}
 }
 function field(k:Exclude<keyof typeof empty,"only"|"q">,label:string,list:string[],values=list){
   return <label>{label}<select value={f[k]} onChange={ev=>change({[k]:ev.target.value,
    ...(["region","province","county"].includes(k)?{town:""}:{}),
    ...(["region","province"].includes(k)?{county:""}:{}),...(k==="region"?{province:""}:{})})}>
    <option value="">—</option>{list.map((s,i)=><option key={s} value={values[i]}>{ca&&s==="Cataluña"?"Catalunya":s}</option>)}</select></label>
 }
 const areas=catalog.filter(e=>!f.region||!e.region||e.region===f.region);
 const local=areas.filter(e=>!f.province||!e.province||e.province===f.province);
 const county=local.filter(e=>!f.county||!e.county||e.county===f.county);
 const km=(e:Item)=>distance(center[0],center[1],e);
 const results=county.filter(e=>(!f.town||!e.town||e.town===f.town)
 &&(!f.town||!e.county||county.some(x=>x.town===f.town&&x.county===e.county))
 &&(!f.profile||e.profiles.includes(f.profile))&&(!f.kind||e.categories.includes(Number(f.kind)))
 &&(!f.only||liked.includes(e.slug))
 &&(!f.owner||f.owner===e.owner)&&(!f.fund||e.fund===f.fund||f.fund==="total"&&e.fund==="partial")
 &&(!f.radius||center.length>0&&km(e)<=Number(f.radius))&&(!f.q||matches(e,f.q)));
 const list=route(f.profile,f.region,f.age,f.status,today,f);
 const regional=catalog.filter(e=>e.slug==="dependencia-catalunya"||e.slug==="dependencia-madrid"||e.slug==="dependencia-espana");
 const chosen=catalog.filter(e=>comparison.includes(e.slug));
 const current=results.find(e=>e.slug===map);
 const link=(e:Item)=><a href={roots[l]+e.slug+"/"}>{e.title[l]}</a>;
 const finance=(e:Item)=>e.fund==="partial"?t("Residencia parcial o total, día total","Residència parcial o total, dia total"):e.fund==="total"?t("Plazas de financiación total","Places de finançament total"):t("Por verificar","Per verificar");
 const all=(a:(string|undefined)[])=>Array.from(new Set(a.filter((s):s is string=>!!s)));
 const places=<>
 {f.region&&provinces[f.region].length>0&&field("province",t("Provincia","Província"),provinces[f.region])}
 {f.region&&all(local.map(e=>e.county)).length>0&&field("county","Comarca",all(local.map(e=>e.county)))}
 {f.region&&all(county.map(e=>e.town)).length>0&&field("town",t("Municipio","Municipi"),all(county.map(e=>e.town)))}
 </>;
 const events=catalog.filter(e=>e.end).sort((a,b)=>a.end!.localeCompare(b.end!));
 const print=t("Imprimir o guardar como PDF","Imprimeix o desa en PDF");
 const about=t("Observatorio","Observatori");
 return <main className={styles.guide} lang={ca?"ca":"es"}>
 <div className={plan?styles.hidePrint:undefined}>
 <nav><a href="#buscar">{t("Directorio","Directori")}</a><a href="#ruta" onClick={()=>expand(true)}>{t("Mi ruta","La meva ruta")}</a><a href="#actualidad">{about}</a><a href="#guias">{t("Guías","Guies")}</a></nav>
 <h1>{names[l]}</h1>
 <p className={styles.lead}>{t("Busca por necesidad o por recurso. Incluimos orientación estatal y una selección de servicios de Cataluña y Madrid. La cobertura local es parcial.","Cerca per necessitat o per recurs. Incloem orientació estatal i una selecció de serveis de Catalunya i Madrid. La cobertura local és parcial.")}</p>
 <h2 id="buscar">{t("¿En qué podemos orientarte?","En què et podem orientar?")}</h2>
 <label className={styles.search}>{t("Buscar ayudas, servicios o trámites","Cerca ajuts, serveis o tràmits")}
 <input type="search" placeholder="Alzheimer, TDAH, PIA…" value={f.q} onChange={e=>change({q:e.target.value})}/></label>
 <div className={styles.tiles}>{profiles[l].map((p,i)=><button key={p} aria-pressed={f.profile===codes[i]} onClick={()=>change({profile:f.profile===codes[i]?"":codes[i]})}>{p}</button>)}</div>
 <div className={styles.filters}>
 {field("kind",t("Tipo de recurso","Tipus de recurs"),categories[l],categories[l].map((_,i)=>String(i)))}
 {field("region",t("Comunidad o ciudad autónoma","Comunitat o ciutat autònoma"),Object.keys(provinces))}
 {places}
 </div>
 <p>{t("Incluye recursos de ámbito superior. Un resultado no confirma el derecho de acceso.","Inclou recursos d’àmbit superior. Un resultat no confirma el dret d’accés.")}</p>
 <details><summary>{t("Titularidad, financiación y distancia","Titularitat, finançament i distància")}</summary>
 <div className={styles.filters}>
 {field("owner",t("Titularidad","Titularitat"),["Social",t("Pública","Pública"),"Privada"],["social","public","private"])}
 {field("fund",t("Financiación de plazas","Finançament de places"),["Total","Parcial"],["total","partial"])}
 <button onClick={()=>{
 const fail=()=>warn(t("Ubicación no disponible. Usa los filtros territoriales.","Ubicació no disponible. Utilitza els filtres territorials."));
 if(!navigator.geolocation)return fail();
 navigator.geolocation.getCurrentPosition(pos=>{locate([pos.coords.latitude,pos.coords.longitude]);warn("")},fail,{timeout:10000});
 }}>{t("Usar mi ubicación","Utilitza la meva ubicació")}</button>
 {center.length>0&&field("radius",t("Radio en línea recta","Radi en línia recta"),["10 km","25 km","50 km","100 km","250 km"],["10","25","50","100","250"])}
 </div><p>{t("Solo se filtran datos documentados. El radio excluye fichas sin coordenadas. La posición se calcula en tu dispositivo.","Només es filtren dades documentades. El radi exclou fitxes sense coordenades. La posició es calcula al dispositiu.")}</p>
 </details>
 <div className={styles.actions}><button aria-pressed={f.only} onClick={()=>change({only:!f.only})}>{t("Favoritos locales","Preferits locals")} ({liked.length})</button>
 <button onClick={()=>{change(empty);locate([])}}>{t("Quitar filtros","Neteja filtres")}</button></div>
 <p role="alert">{error}</p>
 <details id="ruta" className={styles.route} open={expanded} onToggle={ev=>{expand(ev.currentTarget.open);if(!ev.currentTarget.open)open(false)}}>
 <summary>{t("Mi ruta · Orientador sociosanitario","La meva ruta · Orientador sociosanitari")}</summary>
 <p>{t("La ruta utiliza la situación y el territorio elegidos, sin registro. Los demás filtros solo afectan al catálogo.","La ruta utilitza la situació i el territori triats, sense registre. Els altres filtres només afecten el catàleg.")}</p>
 <div className={styles.filters}>
 {field("region",t("Territorio","Territori"),Object.keys(provinces))}
 {places}
 {field("profile",t("Situación","Situació"),profiles[l],codes.split(""))}
 {field("age",t("Edad","Edat"),["< 18","18–64","65","66–80","> 80"],["child","adult","65","senior","over80"])}
 {field("status",t("Dependencia","Dependència"),ca?["Sense sol·licitar","En tràmit","Reconeguda"]:["Sin solicitar","En trámite","Reconocida"],["new","waiting","done"])}
 <button disabled={!f.region||!f.age||!f.profile||!f.status} onClick={()=>open(true)}>{t("Crear mi ruta","Crea la ruta")}</button>
 </div></details></div>
 {plan&&<section aria-live="polite" className={styles.plan}>
 <h2>{t("Mi hoja de ruta","El meu full de ruta")} · {f.town||f.county||f.province||f.region}</h2>
 <p>{profiles[l][codes.indexOf(f.profile)]} · {t("Orientación sin garantía de acceso. Revisa edad y municipio en cada ficha.","Orientació sense garantia d’accés. Revisa edat i municipi a cada fitxa.")}</p>
 <p>{f.status==="waiting"?t("Recupera el resguardo y consulta el estado y los requerimientos pendientes con el órgano gestor.","Recupera el resguard i consulta l’estat i els requeriments pendents amb l’òrgan gestor."):t("Empieza por servicios sociales municipales. Lleva una lista de necesidades y apoyos disponibles.","Comença per serveis socials municipals. Porta una llista de necessitats i suports disponibles.")}</p>
 <ol>{list.map(e=><li key={e.slug}>{link(e)} · {territory(e,l)}<p>{e.body[l]} {e.step[l]}</p><small>{e.url}</small></li>)}</ol>
 <button onClick={()=>window.print()}>{print}</button></section>}
 <div className={plan?styles.hidePrint:undefined}>
 <p role="status"><strong>{results.length} / {catalog.length} {t("fichas","fitxes")}</strong> · {results.filter(e=>e.address).length} {t("centros comparables","centres comparables")}</p>
 {!results.length&&<p>{t("Sin coincidencias documentadas. Prueba a ampliar el territorio o quitar filtros.","Sense coincidències documentades. Prova d’ampliar el territori o treure filtres.")}</p>}
 <nav>{groups.map((g,i)=>results.some(e=>e.group===i)&&<a key={g} href={"#"+anchors[i]}>{g}</a>)}</nav>
 {chosen.length>0&&<section id="comparar"><h2>{t("Comparar centros","Compara centres")}</h2>
 <div className={styles.grid}>{chosen.map(e=><article key={e.slug}>{link(e)}<small>{e.address} · {e.phone}</small><p>{e.body[l]}</p>{finance(e)}<button onClick={()=>compare(toggle(comparison,e.slug))}>{t("Quitar","Treu")}</button></article>)}</div></section>}
 {current&&<section id="mapa"><h2>{current.title[l]}</h2><p>{current.address}</p>
 <iframe title={current.title[l]} loading="lazy" referrerPolicy="no-referrer" src={"https://www.openstreetmap.org/export/embed.html?bbox="+[current.lon!-.012,current.lat!-.008,current.lon!+.012,current.lat!+.008].join(",")+"&layer=mapnik&marker="+current.lat+","+current.lon}/>
 <button onClick={()=>show("")}>{t("Cerrar mapa","Tanca el mapa")}</button></section>}
 {groups.map((g,i)=>results.some(e=>e.group===i)&&<section key={g}>
 <h2 id={anchors[i]}>{g}</h2><div className={styles.grid}>{results.filter(e=>e.group===i).map(e=><article key={e.slug}>
 <small>{territory(e,l)} · {e.org}</small><h3>{link(e)}</h3><p>{e.body[l]}</p>
 {e.address&&<><small>{e.address} {center.length>0&&" · "+km(e).toFixed(1)+" km"}</small>
 <a href="#mapa" onClick={()=>show(e.slug)}>{t("Abrir mapa","Obre el mapa")} · OpenStreetMap</a>
 <button aria-pressed={comparison.includes(e.slug)} onClick={()=>compare(toggle(comparison,e.slug))}>{t("Comparar","Compara")}</button>
 {comparison.length>0&&<a href="#comparar">{t("Ver selección","Veure selecció")} ({comparison.length})</a>}</>}
 <div className={styles.actions}><a href={roots[l]+e.slug+"/"}>{t("Ver ficha","Veure fitxa")} →</a>
 <button aria-label={t("Favorito","Preferit")+" · "+e.title[l]} aria-pressed={liked.includes(e.slug)} onClick={()=>favorite(e.slug)}>{liked.includes(e.slug)?"★":"☆"} {t("Guardar","Desa")}</button></div>
 <small>{t("Revisión","Revisió")} · {e.reviewed}</small></article>)}</div></section>)}
 <h2 id="actualidad">{about}</h2>
 <p>{t("Calendario de convocatorias con fecha documentada","Calendari de convocatòries amb data documentada")}</p>
 {events.map(e=><p key={e.slug}>{link(e)} · {e.end} · {today&&today>e.end!?t("Cerrada","Tancada"):t("Consultar plazo","Consulta el termini")}</p>)}
 <details><summary>{t("Última revisión por ficha","Última revisió per fitxa")}</summary>
 <ul>{[...catalog].sort((a,b)=>b.reviewed.localeCompare(a.reviewed)).map(e=><li key={e.slug}><time>{e.reviewed}</time> · {link(e)}</li>)}</ul></details>
 <a href="/directorio.xml">{t("Suscribirse a novedades por RSS","Subscriu-te a novetats per RSS")}</a>
 <h2>{t("Dependencia por territorio","Dependència per territori")}</h2>
 <nav>{regional.map(e=><span key={e.slug}>{link(e)}</span>)}</nav>
 <h2 id="guias">{t("Biblioteca de guías","Biblioteca de guies")}</h2>
 <nav>{catalog.filter(e=>["pia","regcess","vivienda","apoyo-escolar","ceapat","justicia-gratuita"].includes(e.slug)).map(e=><span key={e.slug}>{link(e)}</span>)}</nav>
 <h2>{t("Glosario","Glossari")}</h2>
 <p>{ca?"PIA · Programa individual d’atenció. SAD · Servei d’ajuda a domicili. PEV · Prestació econòmica vinculada al servei.":"PIA · Programa individual de atención. SAD · Servicio de ayuda a domicilio. PEV · Prestación económica vinculada al servicio."}</p>
 <h2 id="editorial">{t("Política editorial","Política editorial")}</h2>
 <p>Carolina Sánchez Girona · COPC 24892</p>
 <p>{t("Acceso gratuito y sin posiciones de pago. Cada ficha identifica la administración o entidad de origen y su fecha de revisión. Contrastamos cambios con la fuente competente y apartamos datos contradictorios. La autorización de un centro no acredita disponibilidad ni calidad comparativa.","Accés gratuït i sense posicions de pagament. Cada fitxa identifica l’administració o entitat d’origen i la data de revisió. Contrastem canvis amb la font competent i apartem dades contradictòries. L’autorització d’un centre no acredita disponibilitat ni qualitat comparativa.")}</p>
 <a href="mailto:contact@carolinasanchezgirona.com?subject=Directorio">{t("Comunicar un error sin datos personales","Comunica un error sense dades personals")}</a>
 </div></main>
}
