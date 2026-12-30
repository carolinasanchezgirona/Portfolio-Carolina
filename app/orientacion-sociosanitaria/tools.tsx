"use client";
import {useState} from "react";
import styles from "./directory.module.css";

export default function Tools({ca}:{ca:boolean}){
 const [cost,set]=useState(["","","",""]);
 const t=(es:string,cat:string)=>ca?cat:es;
 const questions=ca?[
 "Verifica el registre, el tipus de plaça i el criteri d’admissió.",
 "Demana el pressupost escrit amb suplements i condicions de baixa.",
 "Pregunta qui atén les nits, les caigudes i els canvis de conducta.",
 "Comprova el bany, les transferències i l’accés a l’exterior.",
 "Pregunta com s’acorden les rutines, les visites i el pla d’atenció.",
 "Acorda una persona de contacte i una data de seguiment."
 ]:[
 "Verifica el registro, el tipo de plaza y el criterio de admisión.",
 "Pide el presupuesto escrito con suplementos y condiciones de baja.",
 "Pregunta quién atiende por la noche, ante caídas o cambios de conducta.",
 "Comprueba el baño, las transferencias y el acceso al exterior.",
 "Pregunta cómo se acuerdan las rutinas, las visitas y el plan de atención.",
 "Acuerda una persona de contacto y una fecha de seguimiento."
 ];
 const amounts=cost.map(x=>Math.max(0,Number(x)||0));
 const currency=new Intl.NumberFormat(ca?"ca-ES":"es-ES",{style:"currency",currency:"EUR"});
 const total=currency.format(Math.max(0,amounts[0]+amounts[1]+amounts[2]-amounts[3]));
 return <section className={styles.guideTool}>
 <h2>{t("Visita a una residencia","Visita a una residència")}</h2>
 {questions.map(q=><label key={q} className={styles.check}><input type="checkbox"/>{q}</label>)}
 <h2>{t("Presupuesto mensual","Pressupost mensual")}</h2>
 <div className={styles.filters}>
 {(ca?["Quota","Suplements","Transport","Ajuts confirmats"]:["Cuota","Suplementos","Transporte","Ayudas confirmadas"]).map((label,i)=>
 <label key={label}>{label} (€)<input type="number" step="0.01" min="0" placeholder="0" value={cost[i]} onChange={ev=>set(cost.map((v,j)=>j===i?ev.target.value:v))}/></label>)}
 </div>
 <p role="status">{t("Gasto estimado","Despesa estimada")} · <strong>{total}</strong></p>
 <p>{t("Resta solo ayudas ya confirmadas que no se hayan descontado de la cuota. Los datos se borran al salir de esta sección.","Resta només ajuts ja confirmats que no s’hagin descomptat de la quota. Les dades s’esborren en sortir d’aquesta secció.")}</p>
 <button onClick={()=>window.print()}>{t("Imprimir o guardar como PDF","Imprimeix o desa en PDF")}</button>
 </section>
}
