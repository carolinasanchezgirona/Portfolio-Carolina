import {notFound} from "next/navigation";
import {catalog,categories,names,roots,territory,type Item} from "./catalog";
import styles from "./directory.module.css";
import Print from "./print";

const base="https://carolinasanchezgirona.com";
function get(slug:string){
 const e=catalog.find(x=>x.slug===slug);
 if(!e)notFound();
 return e;
}
export function meta(slug:string,l:number){
 const e=get(slug);
 const [es,ca]=roots.map(root=>root+slug+"/");
 return {title:{absolute:e.title[l]+" · "+territory(e,l)},description:e.body[l],alternates:{canonical:l?ca:es,languages:{es,ca}}};
}
function question(e:Item,l:number){
 const t=(es:string,ca:string)=>l?ca:es;
 const admin=e.group===0||e.group===2;
 return [
 [t("¿Qué es y para quién?","Què és i a qui s’adreça?"),e.body[l]],
 [t("¿Cómo empezar?","Com començar?"),e.step[l]],
 [t("Requisitos y documentación","Requisits i documentació"),[e.requirements?.[l],e.documents?.[l]].filter(Boolean).join(" ")||
 (admin?t("Comprueba en el formulario vigente qué justificantes se requieren en tu caso y si debes acreditar la representación. El diagnóstico por sí solo no confirma el acceso.","Comprova al formulari vigent quins justificants calen en el teu cas i si has d’acreditar la representació. El diagnòstic per si sol no confirma l’accés."):t("Antes de enviar informes, confirma con la entidad si exige derivación, residencia en la zona o valoración previa.","Abans d’enviar informes, confirma amb l’entitat si exigeix derivació, residència a la zona o valoració prèvia."))],
 [t("Coste y financiación","Cost i finançament"),e.price?.[l]||((e.fund==="partial"?t("Plazas residenciales de financiación parcial y total, y diurnas de financiación total. ","Places residencials de finançament parcial i total, i diürnes de finançament total. "):e.fund==="total"?t("Plazas de financiación total. ","Places de finançament total. "):"")+t("Sin importe verificado. Confirma tasas, aportaciones o gastos adicionales con la entidad.","Sense import verificat. Confirma taxes, aportacions o despeses addicionals amb l’entitat."))],
 [t("Plazos y seguimiento","Terminis i seguiment"),[e.end?t("Fin de solicitud · ","Fi de sol·licitud · ")+e.end:"",e.deadline?.[l]||t("Sin estimación verificada de espera.","Sense estimació verificada d’espera."),e.outcome?.[l]||(admin?t("Guarda el justificante y revisa las notificaciones de subsanación y resolución.","Desa el justificant i revisa les notificacions d’esmena i resolució."):t("Acuerda quién te contactará y qué alternativa tienes mientras esperas.","Acorda qui et contactarà i quina alternativa tens mentre esperes."))].join(" ")],
 [t("¿Y si no puedo acceder?","I si no hi puc accedir?"),e.appeal?.[l]||(admin?t("Anota la fecha de notificación. Comprueba en la resolución el motivo, el órgano y el plazo para impugnar. Si no está claro, solicita orientación jurídica cuanto antes.","Anota la data de notificació. Comprova a la resolució el motiu, l’òrgan i el termini per impugnar. Si no és clar, demana orientació jurídica tan aviat com puguis."):t("Pregunta por otra modalidad, lista de espera y entidades cercanas que cubran la misma necesidad.","Pregunta per una altra modalitat, llista d’espera i entitats properes que cobreixin la mateixa necessitat."))]
 ];
}
export default function Detail({slug,l}:{slug:string;l:number}){
 const e=get(slug),root=roots[l];
 const missing=l?"Sense dades verificades":"Sin datos verificados";
 const related=catalog.filter(x=>x!==e&&(!x.region||x.region===e.region)&&(x.categories.some(c=>e.categories.includes(c))||(e.categories.includes(1)&&x.address))).slice(0,5);
 const ld={"@context":"https://schema.org","@type":"WebPage",name:e.title[l],description:e.body[l],url:base+root+slug+"/",inLanguage:l?"ca":"es",citation:e.url,author:{"@type":"Person",name:"Carolina Sánchez Girona"},lastReviewed:e.reviewed};
 return <main className={styles.guide+" "+styles.detail} lang={ld.inLanguage}>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,"\\u003c")}}/>
 <nav><a href={root}>← {names[l]}</a><a href={roots[1-l]+slug+"/"}>{l?"Castellano":"Català"}</a></nav>
 <p>{territory(e,l)} · {e.categories.map(c=>categories[l][c]).join(" · ")}</p>
 <h1>{e.title[l]}</h1>
 {e.address&&<><p>{e.address}</p><ul>
 <li>{l?"Capacitat autoritzada":"Capacidad autorizada"} · {e.capacity??missing}</li>
 <li>{l?"Registre":"Registro"} · {e.register||missing}</li>
 <li>{l?"Accessibilitat":"Accesibilidad"} · {e.access?.[l]||missing}</li>
 </ul></>}
 {e.phone&&<a href={"tel:+34"+e.phone.replaceAll(" ","")}>{e.phone}</a>}
 {question(e,l).map(([q,a])=><section key={q}><h2>{q}</h2><p>{a}</p></section>)}
 <h2>{l?"Font i revisió":"Fuente y revisión"}</h2>
 <a href={e.url} referrerPolicy="no-referrer">{e.org} ↗</a> · <time>{e.reviewed}</time>
 <p>Carolina Sánchez Girona · COPC 24892 · <a href={root+"#editorial"}>{l?"Política editorial":"Política editorial"}</a></p>
 <Print ca={!!l}/>
 {related.length>0&&<><h2>{l?"Recursos relacionats":"Recursos relacionados"}</h2><ul>{related.map(x=><li key={x.slug}><a href={root+x.slug+"/"}>{x.title[l]}</a></li>)}</ul></>}
 <a href={"mailto:contact@carolinasanchezgirona.com?subject=Directorio%20"+slug}>{l?"Comunica un error sense dades personals":"Comunicar un error sin datos personales"}</a>
 </main>
}
