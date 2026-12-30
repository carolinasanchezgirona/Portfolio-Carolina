import type {Item} from "./catalog";
export function question(e:Item,l:number){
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
