"use client";
export default function Print({ca}:{ca:boolean}){
 return <button onClick={()=>window.print()}>{ca?"Imprimeix o desa en PDF":"Imprimir o guardar como PDF"}</button>
}
