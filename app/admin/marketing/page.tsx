"use client";
import { useEffect, useState } from "react";
import AdminWorkspaceNav from "../workspace-nav";
import PromoCampaigns from "./promo-campaigns";
type Stats = {connected?:boolean; list_found?:boolean; subscriber_count?:number|null; error?:string};
type BookingCounts = { total: number; first: number; activeFirst: number; completedFirst: number; cancelledFirst: number; noShowFirst: number; pendingFirst: number; onlineFirst: number; unknownSource: number; truncated: boolean };
type BookingRow = {patient_type?:string;status?:string;created_by_admin?:boolean|null};
function summarizeBookings(data:BookingRow[]):BookingCounts {
 const rows=data.slice(0,1000); const first=rows.filter(r=>r.patient_type==="new");
 return {total:rows.length,first:first.length,activeFirst:first.filter(r=>!["cancelled","canceled"].includes(r.status||"")).length,completedFirst:first.filter(r=>r.status==="completed").length,cancelledFirst:first.filter(r=>["cancelled","canceled"].includes(r.status||"")).length,noShowFirst:first.filter(r=>r.status==="no_show").length,pendingFirst:first.filter(r=>["confirmed","pending","rescheduled"].includes(r.status||"")).length,onlineFirst:first.filter(r=>r.created_by_admin===false).length,unknownSource:first.filter(r=>typeof r.created_by_admin!=="boolean").length,truncated:data.length>=1000};
}
const sessionKey = "dememoria_admin_session";
export default function MarketingPage(){
 const [stats,setStats]=useState<Stats|null>(null);
 const [state,setState]=useState("Comprobando acceso…");
 const [bookingCounts,setBookingCounts]=useState<BookingCounts|null>(null);
 const [previousCounts,setPreviousCounts]=useState<BookingCounts|null>(null);
 const [bookingStatus,setBookingStatus]=useState("Consultando primeras visitas…");
 useEffect(()=>{
  const load=async()=>{
   try{
    const stored=sessionStorage.getItem(sessionKey);
    const session=stored?JSON.parse(stored):null;
    if(!session?.access_token){setState("Inicia sesión en el panel profesional para acceder a Marketing.");return;}
    const response=await fetch("/api/marketing/brevo-stats",{headers:{Authorization:"Bearer "+session.access_token},cache:"no-store"});
    const data=await response.json();
    if(response.status===401){setState("La sesión ha caducado. Vuelve a iniciar sesión en el panel profesional.");return;}
    setStats(data);
    setState(response.ok?"":"No se han podido cargar las estadísticas.");
   }catch{setState("No se ha podido conectar con el servidor.");}
  };
  void load();
 },[]);
 useEffect(()=>{
   let live=true;
   const loadBookings=async()=>{
     try{
       const saved=sessionStorage.getItem(sessionKey);
       const session=saved?JSON.parse(saved):null;
       if(!session?.access_token){if(live)setBookingStatus("Inicia sesión para consultar las reservas.");return;}
       const now=Date.now(); const day=86400000;
       const loadPeriod=async(start:number,end:number)=>{
         const query=new URLSearchParams({select:"patient_type,status,created_at,created_by_admin",created_at:"gte."+new Date(start).toISOString(),order:"created_at.desc",limit:"1001"});
         query.append("created_at","lt."+new Date(end).toISOString());
         const response=await fetch("https://grgyvdxkjdstdyumdfyg.supabase.co/rest/v1/appointment_bookings?"+query.toString(),{
           headers:{apikey:"sb_publishable_b2MRfP0bPti87V2FXCzHGw_Y9vvcbii",Authorization:"Bearer "+session.access_token},cache:"no-store"
         });
         if(!response.ok)throw Error("No se pueden consultar las reservas.");
         const data=await response.json(); if(!Array.isArray(data))throw Error("Respuesta no válida.");
         return summarizeBookings(data);
       };
       const [current,previous]=await Promise.all([loadPeriod(now-30*day,now),loadPeriod(now-60*day,now-30*day)]);
       if(!live)return; setBookingCounts(current);setPreviousCounts(previous);
       setBookingStatus("");
     }catch{if(live)setBookingStatus("No se ha podido cargar el recuento de reservas. Comprueba tu sesión.");}
   };
   void loadBookings();
   return()=>{live=false;};
 },[]);
 return <main className="admin-marketing-page">
 <div style={{maxWidth:1250,margin:"auto"}}>
 <p style={{color:"var(--admin-action)",fontWeight:700,letterSpacing:".12em",fontSize:13}}>ADMINISTRACIÓN · MARKETING</p>
 <h1 style={{fontFamily:"Georgia,serif",fontSize:"clamp(34px,4vw,52px)",margin:"12px 0"}}>Suscriptores y captación</h1>
 <p style={{fontSize:18,maxWidth:780,lineHeight:1.6}}>Consulta las suscripciones confirmadas de Brevo y accede a las herramientas de difusión de tus recursos gratuitos.</p>
 <AdminWorkspaceNav active="marketing"/>
 <PromoCampaigns/>
 <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:16,margin:"30px 0"}}>
 {["Suscriptores confirmados","Nuevas altas","Bajas","Descargas gratuitas"].map((label,i)=><article key={label} style={{background:"var(--admin-soft)",borderRadius:18,padding:22,minHeight:134}}>
 <h2 style={{fontSize:17,margin:0}}>{label}</h2>
 <p style={{fontSize:i===0?32:18,fontWeight:700,margin:"20px 0 0"}}>{i===0&&typeof stats?.subscriber_count==="number"?stats.subscriber_count: i===0&&stats?.error?stats.error:i===0&&stats&&!stats.list_found?"Lista no localizada":i===0?"Pendiente":"Sin medición"}</p>
 </article>)}
 </section>
 <section aria-labelledby="captacion-reservas-title" style={{margin:"35px 0",padding:"clamp(18px,3vw,28px)",border:"1px solid var(--admin-soft)",borderRadius:18,background:"#fff"}}>
 <p style={{color:"var(--admin-action)",fontSize:12,fontWeight:750,letterSpacing:".08em",margin:"0 0 6px"}}>RESERVAS · ÚLTIMOS 30 DÍAS</p>
 <h2 id="captacion-reservas-title" style={{fontFamily:"Georgia,serif",fontSize:"clamp(22px,3vw,30px)",margin:"0 0 12px"}}>Primeras visitas que entran en la consulta</h2>
 <p style={{color:"var(--admin-muted)",lineHeight:1.6,marginTop:0}}>Datos de tu agenda privada, no de Google Analytics. Se muestran recuentos sin nombres, teléfonos, correos ni información clínica.</p>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12}}>
 {[
   ["Solicitudes de primera visita",bookingCounts?.first],
   ["Primeras citas no canceladas",bookingCounts?.activeFirst],
   ["Primeras visitas realizadas",bookingCounts?.completedFirst],
   ["Primeras citas pendientes o programadas",bookingCounts?.pendingFirst],
   ["Primeras citas canceladas",bookingCounts?.cancelledFirst],
   ["Primeras citas no presentadas",bookingCounts?.noShowFirst],
   ["Primeras reservas no creadas por administración",bookingCounts?.onlineFirst],
   ["Todas las reservas",bookingCounts?.total]
 ].map(([label,value])=><div key={String(label)} style={{padding:17,borderRadius:12,background:"var(--admin-soft)"}}>
   <p style={{fontSize:14,margin:0}}>{label}</p>
   <strong style={{display:"block",fontSize:30,marginTop:8}}>{typeof value==="number"?value:"—"}</strong>
 </div>)}
 </div>
 {bookingStatus?<p role="status" style={{color:"#9e4e43"}}>{bookingStatus}</p>:null}
 {bookingCounts?.truncated?<p role="note" style={{color:"#9e4e43"}}>Se alcanzó el límite de 1.000 registros; el recuento puede estar incompleto.</p>:null}
 {bookingCounts&&previousCounts&&!bookingCounts.truncated&&!previousCounts.truncated?<div style={{marginTop:20}}><h3>Comparación con los 30 días anteriores</h3><div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",textAlign:"left"}}><thead><tr><th scope="col">Indicador</th><th scope="col">Actual</th><th scope="col">Anterior</th><th scope="col">Diferencia</th></tr></thead><tbody>{([["Solicitudes de primera visita","first"],["Realizadas","completedFirst"],["Canceladas","cancelledFirst"],["No presentadas","noShowFirst"],["No creadas por administración","onlineFirst"]] as const).map(([label,key])=><tr key={key}><th scope="row" style={{padding:"10px 6px"}}>{label}</th><td>{bookingCounts[key]}</td><td>{previousCounts[key]}</td><td>{bookingCounts[key]-previousCounts[key]>0?"+":""}{bookingCounts[key]-previousCounts[key]}</td></tr>)}</tbody></table></div><p style={{fontSize:14,color:"var(--admin-muted)"}}>Se agrupan por fecha de creación de la reserva, no por fecha de asistencia. Las citas de la cohorte reciente pueden seguir pendientes; no es una comparación de tasas de asistencia definitivas.</p></div>:null}
 {bookingCounts?.unknownSource?<p style={{fontSize:14}}>Origen administrativo desconocido en {bookingCounts.unknownSource} primeras reservas.</p>:null}
 <p style={{color:"var(--admin-muted)",lineHeight:1.6,fontSize:14}}>«Primera visita» se basa en la opción elegida al reservar. «Realizada» depende de que la cita esté marcada como completada en la agenda. «No creada por administración» describe el campo de origen de la reserva, no identifica el canal publicitario.</p>
 </section>
 <section style={{margin:"26px 0",padding:"22px",border:"1px solid var(--admin-soft)",borderRadius:16,background:"#fff"}}>
 <h2 style={{margin:"0 0 8px",fontSize:21}}>¿En qué parte de la reserva se pierden visitas?</h2>
 <p style={{color:"var(--admin-muted)",lineHeight:1.65,margin:"0 0 13px"}}>Google Analytics registra <strong>booking_click</strong> únicamente en páginas públicas autorizadas y con consentimiento analítico. La página de reserva y las páginas clínicas se excluyen deliberadamente de Google Analytics. Las reservas registradas y realizadas se consultan en los recuentos privados anteriores. No se puede calcular una tasa de conversión individual fiable dividiendo estos recuentos: representan poblaciones distintas.</p>
 <a href="https://analytics.google.com/analytics/web/" target="_blank" rel="noopener noreferrer" style={{display:"inline-block",borderRadius:9,padding:"11px 16px",background:"var(--admin-action)",color:"white",textDecoration:"none"}}>Abrir Google Analytics ↗</a>
 </section>
 {state?<p role="status" style={{color:"#9e4e43"}}>{state} <a href="/admin/clinica/acceso/">Iniciar sesión</a></p>:null}
 <div style={{display:"flex",flexWrap:"wrap",gap:14,marginTop:25}}>
 <a href="/suscribete/" style={{background:"var(--admin-action)",color:"#fff",padding:"14px 22px",borderRadius:10,textDecoration:"none"}}>Ver formulario de suscripción ↗</a>
 <a href="https://app.brevo.com/" target="_blank" rel="noopener noreferrer" style={{background:"var(--admin-action)",color:"#fff",padding:"14px 22px",borderRadius:10,textDecoration:"none"}}>Ver contactos en Brevo ↗</a>
 <a href="/admin/recursos/" style={{border:"1px solid var(--admin-action)",padding:"14px 22px",borderRadius:10,color:"var(--admin-action)",textDecoration:"none"}}>Gestionar recursos</a>
 </div>
 <p style={{marginTop:25,color:"var(--admin-muted)",lineHeight:1.6}}>Solo el contador de suscriptores procede de Brevo. Las métricas de altas, bajas y descargas requieren una implementación de seguimiento adicional.</p>
 </div></main>;
}