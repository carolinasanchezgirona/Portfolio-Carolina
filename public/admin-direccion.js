(() => {
  "use strict";
  const ZONE = "Europe/Madrid";
  const SUPA = "https://grgyvdxkjdstdyumdfyg.supabase.co";
  const KEY = "sb_publishable_b2MRfP0bPti87V2FXCzHGw_Y9vvcbii";
  const OWNER = "9d2cfdb1-fed6-4f76-b47a-d58507eb14f2";
  const SESSION = "dememoria_admin_session";
  const count = (rows, predicate) => rows.filter(predicate).length;
  const sum = (rows, field) => rows.reduce((total,row) => {
    const value = Number(row[field]);
    if (row[field] == null || !Number.isSafeInteger(value)) throw new Error("Importe no válido");
    return total + value;
  },0);
  const completed = row => row.status === "completed";
  const cancelled = row => ["cancelled","canceled","no_show"].includes(row.status);
  const first = row => row.patient_type === "new";

  function madridDay(date = new Date()) {
    return new Intl.DateTimeFormat("sv-SE",{timeZone:ZONE,year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
  }
  function monthOffset(month, offset) {
    const [y,m] = month.split("-").map(Number);
    return new Date(Date.UTC(y,m-1+offset,1)).toISOString().slice(0,7);
  }
  function addDays(day, offset) {
    return new Date(Date.parse(day+"T12:00:00Z")+offset*86400000).toISOString().slice(0,10);
  }
  function period(month, today, partialDays=null) {
    const start=month+"-01", next=monthOffset(month,1)+"-01";
    let end=month===today.slice(0,7)?addDays(today,1):next;
    if(partialDays!==null) {
      const proposed=addDays(start,partialDays);
      if(proposed<end)end=proposed;
    }
    return {start,end};
  }
  function comparison(month,today) {
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month<"2025-01" || month>today.slice(0,7)) throw new Error("Selecciona un mes válido.");
    const partial=month===today.slice(0,7)?Number(today.slice(8)):null;
    return {current:period(month,today),previous:period(monthOffset(month,-1),today,partial),partial:partial!==null};
  }
  function madridMidnight(day) {
    // Resolve local midnight using the Europe/Madrid offset at the resulting instant.
    const target=Date.parse(day+"T00:00:00Z");
    let guess=target;
    const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:ZONE,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
    for(let i=0;i<3;i++){
      const p=Object.fromEntries(fmt.formatToParts(new Date(guess)).map(x=>[x.type,x.value]));
      const local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
      guess+=target-local;
    }
    return new Date(guess).toISOString();
  }
  function finance({invoices,receipts,external,expenses}) {
    const billed=sum(invoices.filter(r=>r.status==="issued"),"total_cents");
    const bookedCash=sum(receipts,"amount_cents")+sum(external.filter(r=>!r.voided_at),"amount_cents");
    const spent=sum(expenses,"amount_cents");
    return {billed,bookedCash,expenses:spent,cashBalance:bookedCash-spent};
  }
  function activity({visits,bookings}) {
    const cohort=bookings.filter(first);
    return {
      completed:count(visits,completed),newBooked:cohort.length,newCompleted:count(cohort,completed),
      newCancelled:count(cohort,cancelled),
      newOpen:count(cohort,r=>!completed(r)&&!cancelled(r))
    };
  }
  if(typeof module!=="undefined"&&module.exports){
    module.exports={madridDay,madridMidnight,comparison,finance,activity};
  }
  if(typeof document==="undefined")return;
  const $=id=>document.getElementById(id);
  const root=$("direction-content"),status=$("direction-status");
  if(!root||!status)return;
  const picker=$("direction-month"),refresh=$("direction-refresh"),access=$("direction-access");
  const euro=new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"});
  const nf=new Intl.NumberFormat("es-ES",{maximumFractionDigits:2});
  const pretty=day=>day.split("-").reverse().join("/");
  const rangeLabel=range=>pretty(range.start)+" – "+pretty(addDays(range.end,-1));
  const finKeys=["bookedCash","billed","expenses","cashBalance"];
  const actKeys=["completed","newBooked","newCompleted","newCancelled"];
  const seoKeys=["clicks","impressions","ctr","position"];
  function reset(){
    for(const key of [...finKeys,...actKeys]){
      $("direction-"+key).textContent="—";$("direction-prev-"+key).textContent="Sin comparación";
    }
    for(const key of seoKeys){
      $("direction-seo-"+key).textContent="—";$("direction-seo-prev-"+key).textContent="Sin comparación";
    }
    for(const group of ["fin","act","seo"])$("direction-"+group+"-note").textContent="Consultando…";
    $("direction-seo-period").textContent="Periodo independiente de Search Console (últimos 28 días disponibles).";
  }
  function getToken(){
    try{return JSON.parse(sessionStorage.getItem(SESSION)||"null")?.access_token||null;}catch{return null;}
  }
  class AccessError extends Error {}
  async function json(url,token,options={}){
    const sameOrigin=url.startsWith("/");
    const r=await fetch(url,{
      cache:"no-store",signal:AbortSignal.timeout(20000),...options,
      headers:{...(sameOrigin?{}:{apikey:KEY}),Authorization:"Bearer "+token,...(options.headers||{})}
    });
    if(r.status===401||r.status===403)throw new AccessError("La sesión no está autorizada.");
    if(!r.ok)throw new Error("Fuente no disponible.");
    return r.json();
  }
  async function authorize(token){
    if(!token)throw new AccessError("Inicia sesión.");
    const user=await json(SUPA+"/auth/v1/user",token);
    if(user?.id!==OWNER)throw new AccessError("Acceso no autorizado.");
    const gate=await json(SUPA+"/rest/v1/rpc/admin_mobile_gate",token,{
      method:"POST",headers:{"Content-Type":"application/json"},body:"{}"
    });
    if(gate!==true)throw new AccessError("Verifica el acceso profesional.");
  }
  async function rows(token,table,select,field,range,{timestamp=false,booking=false,issued=false}={}){
    const pageSize=500;
    const start=timestamp?madridMidnight(range.start):range.start;
    const end=timestamp?madridMidnight(range.end):range.end;
    const result=[];
    for(let offset=0;offset<100000;offset+=pageSize){
      const params=new URLSearchParams({select,order:"id.asc",limit:String(pageSize),offset:String(offset)});
      params.append(field,"gte."+start);params.append(field,"lt."+end);
      if(booking)params.set("or","(patient_email.is.null,patient_email.neq.bloqueo@agenda.interno)");
      if(issued)params.set("status","eq.issued");
      const batch=await json(SUPA+"/rest/v1/"+table+"?"+params.toString(),token);
      if(!Array.isArray(batch))throw new Error("Respuesta no válida.");
      result.push(...batch);
      if(batch.length<pageSize)return result;
    }
    throw new Error("Límite de registros alcanzado.");
  }
  async function loadFinance(token,range){
    const [invoices,receipts,external,expenses]=await Promise.all([
      rows(token,"billing_invoices","status,total_cents","issue_date",range,{issued:true}),
      rows(token,"billing_receipts","amount_cents","paid_date",range),
      rows(token,"billing_external_income","amount_cents,voided_at","received_date",range),
      rows(token,"billing_expenses","amount_cents","expense_date",range)
    ]);
    return finance({invoices,receipts,external,expenses});
  }
  async function loadActivity(token,range){
    const [visits,bookings]=await Promise.all([
      rows(token,"appointment_bookings","status","starts_at",range,{timestamp:true,booking:true}),
      rows(token,"appointment_bookings","status,patient_type","created_at",range,{timestamp:true,booking:true})
    ]);
    return activity({visits,bookings});
  }
  async function loadPair(fn,token,range){
    const [current,previous]=await Promise.all([fn(token,range.current),fn(token,range.previous)]);
    return {current,previous};
  }
  function displayPair(keys,pair,isCurrency){
    const format=value=>isCurrency?euro.format(value/100):nf.format(value);
    for(const key of keys){
      $("direction-"+key).textContent=format(pair.current[key]);
      const change=pair.current[key]-pair.previous[key];
      $("direction-prev-"+key).textContent="Anterior: "+format(pair.previous[key])+" · "+(change>0?"+":"")+format(change);
    }
  }
  function displaySeo(data){
    const current=data?.totals,previous=data?.previous,period=data?.periods;
    if(!data?.connected||!current){
      $("direction-seo-note").textContent="Sin datos disponibles de Search Console. Comprueba la conexión en SEO y captación.";
      return;
    }
    if(period?.current&&period?.previous){
      $("direction-seo-period").textContent="Google: "+period.current.startDate+" a "+period.current.endDate+" · anterior: "+period.previous.startDate+" a "+period.previous.endDate;
    }
    for(const key of seoKeys){
      const format=value=>typeof value==="number"&&Number.isFinite(value)?nf.format(key==="ctr"?value*100:value)+(key==="ctr"?" %":""):"—";
      $("direction-seo-"+key).textContent=format(current[key]);
      $("direction-seo-prev-"+key).textContent="Anterior: "+format(previous?.[key]);
    }
    $("direction-seo-note").textContent="Fuente: Google Search Console. No atribuye reservas a búsquedas.";
  }
  let sequence=0;
  async function load(){
    const n=++sequence;
    const token=getToken();
    refresh.disabled=true;picker.disabled=true;root.hidden=true;access.hidden=true;reset();
    status.textContent="Comprobando acceso profesional…";
    try{
      await authorize(token);
      if(n!==sequence)return;
      const today=madridDay();
      picker.max=today.slice(0,7);
      if(!picker.value)picker.value=monthOffset(today.slice(0,7),-1);
      const range=comparison(picker.value,today);
      $("direction-period").textContent="Periodo: "+rangeLabel(range.current)+" · Comparación: "+rangeLabel(range.previous)+(range.partial?" · Mes en curso; comparación hasta el mismo día disponible.":" · Meses completos.");
      status.textContent="Actualizando indicadores…";root.hidden=false;
      const results=await Promise.allSettled([
        loadPair(loadFinance,token,range),loadPair(loadActivity,token,range),
        json("/api/admin/seo",token)
      ]);
      if(n!==sequence)return;
      if(getToken()!==token||results.some(r=>r.status==="rejected"&&r.reason instanceof AccessError))throw new AccessError("Sesión no autorizada.");
      const [financial,appointments,seo]=results;
      if(financial.status==="fulfilled"){
        displayPair(finKeys,financial.value,true);
        $("direction-fin-note").textContent="Fuente: registros de Contabilidad.";
      }else $("direction-fin-note").textContent="No se ha podido consultar Contabilidad. No se muestran importes estimados.";
      if(appointments.status==="fulfilled"){
        displayPair(actKeys,appointments.value,false);
        $("direction-act-note").textContent="Primeras reservas todavía sin estado final: "+appointments.value.current.newOpen+". Fuente: Agenda.";
      }else $("direction-act-note").textContent="No se ha podido consultar la Agenda.";
      if(seo.status==="fulfilled")displaySeo(seo.value);
      else $("direction-seo-note").textContent="Sin datos disponibles de Search Console. Consulta SEO y captación.";
      status.textContent=results.some(r=>r.status==="rejected")?"Alguna fuente no está disponible; puedes volver a actualizar.":"Datos actualizados.";
    }catch(error){
      if(n!==sequence)return;
      root.hidden=true;reset();access.hidden=false;
      status.textContent=error instanceof AccessError?"Acceso no autorizado. Inicia sesión y verifica el acceso.":"No se pudo verificar el acceso o cargar el periodo. Vuelve a intentarlo.";
    }finally{
      if(n===sequence){refresh.disabled=false;picker.disabled=false;}
    }
  }
  refresh.addEventListener("click",load);
  picker.addEventListener("change",load);
  addEventListener("pagehide",()=>{sequence++;reset();root.hidden=true;});
  addEventListener("pageshow",e=>{if(e.persisted)void load();});
  void load();
})();