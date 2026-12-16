"use client";
import {useEffect,useState} from "react";
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from "../lib/supabase-public";
export default function NextAvailability({lang="es"}:{lang?:"es"|"ca"}){
 const [slot,setSlot]=useState<string|null>(null);
 useEffect(()=>{
   const controller=new AbortController();
   const timeout=window.setTimeout(()=>controller.abort(),8000);
   fetch(SUPABASE_URL+"/rest/v1/rpc/get_public_appointment_starts",{method:"POST",headers:{apikey:SUPABASE_PUBLISHABLE_KEY,"Content-Type":"application/json"},body:"{}",cache:"no-store",signal:controller.signal})
   .then(async r=>{if(!r.ok)throw Error();return r.json();})
   .then(rows=>{
     if(!Array.isArray(rows)||controller.signal.aborted)return;
     const dates=rows.map(row=>Date.parse(row?.starts_at)).filter(n=>Number.isFinite(n)&&n>Date.now()).sort((a,b)=>a-b);
     if(dates.length)setSlot(new Intl.DateTimeFormat(lang==="ca"?"ca-ES":"es-ES",{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Madrid"}).format(new Date(dates[0])));
   }).catch(()=>{}).finally(()=>window.clearTimeout(timeout));
   return()=>{window.clearTimeout(timeout);controller.abort();};
 },[lang]);
 return <p className="home-next-availability" role="status">{slot?<><strong>{lang==="ca"?"Proper horari orientatiu:":"Próximo horario orientativo:"}</strong> {slot}. {lang==="ca"?"Subjecte a disponibilitat en reservar.":"Sujeto a disponibilidad al reservar."}</>:null}</p>;
}
