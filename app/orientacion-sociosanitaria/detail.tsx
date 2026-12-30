import {question} from "./questions";
import {notFound} from "next/navigation";
import {catalog,categories,names,roots,territory} from "./catalog";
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
 <nav className={styles.jump} aria-label={l?"Dins la fitxa":"En esta ficha"}>
 {[[1,l?"Passos":"Pasos"],[2,l?"Documents":"Documentos"],[3,l?"Cost":"Coste"],[4,l?"Terminis":"Plazos"],[5,l?"Alternatives":"Alternativas"]].map(([i,label])=><a href={"#info-"+i} key={i}>{label}</a>)}
 </nav>
 {e.address&&<><p>{e.address}</p><ul>
 <li>{l?"Capacitat autoritzada":"Capacidad autorizada"} · {e.capacity??missing}</li>
 <li>{l?"Registre":"Registro"} · {e.register||missing}</li>
 <li>{l?"Accessibilitat":"Accesibilidad"} · {e.access?.[l]||missing}</li>
 </ul></>}
 {e.phone&&<a href={"tel:+34"+e.phone.replaceAll(" ","")}>{e.phone}</a>}
 {question(e,l).map(([q,a],i)=><section id={"info-"+i} key={q}><h2>{q}</h2><p>{a}</p></section>)}
 <h2>{l?"Font i revisió":"Fuente y revisión"}</h2>
 <a href={e.url} referrerPolicy="no-referrer">{e.org} ↗</a> · <time>{e.reviewed}</time>
 <p>Carolina Sánchez Girona · COPC 24892 · <a href={root+"#editorial"}>{l?"Política editorial":"Política editorial"}</a></p>
 <Print ca={!!l}/>
 {related.length>0&&<><h2>{l?"Recursos relacionats":"Recursos relacionados"}</h2><ul>{related.map(x=><li key={x.slug}><a href={root+x.slug+"/"}>{x.title[l]}</a></li>)}</ul></>}
 <a href={"mailto:contact@carolinasanchezgirona.com?subject=Directorio%20"+slug}>{l?"Comunica un error sense dades personals":"Comunicar un error sin datos personales"}</a>
 </main>
}
