import test from "node:test";
import assert from "node:assert/strict";
import direction from "../public/admin-direccion.js";
const {madridMidnight,comparison,finance,activity}=direction;
test("closed months use full calendar months, including year rollover",()=>{
 assert.deepEqual(comparison("2026-01","2026-02-05"),{current:{start:"2026-01-01",end:"2026-02-01"},previous:{start:"2025-12-01",end:"2026-01-01"},partial:false});
});
test("current month compares same elapsed calendar days, capped by previous month length",()=>{
 assert.deepEqual(comparison("2026-03","2026-03-30"),{current:{start:"2026-03-01",end:"2026-03-31"},previous:{start:"2026-02-01",end:"2026-03-01"},partial:true});
 assert.throws(()=>comparison("2027-01","2026-12-16"));
});
test("Madrid local midnight follows daylight saving changes",()=>{
 assert.equal(madridMidnight("2026-03-29"),"2026-03-28T23:00:00.000Z");
 assert.equal(madridMidnight("2026-03-30"),"2026-03-29T22:00:00.000Z");
 assert.equal(madridMidnight("2026-10-26"),"2026-10-25T23:00:00.000Z");
});
test("cash and invoices remain distinct and voided external income is excluded",()=>{
 assert.deepEqual(finance({invoices:[{status:"issued",total_cents:8000},{status:"draft",total_cents:null}],receipts:[{amount_cents:6000}],external:[{amount_cents:9000,voided_at:null},{amount_cents:9000,voided_at:"2026-01-01"}],expenses:[{amount_cents:3000}]}),{billed:8000,bookedCash:15000,expenses:3000,cashBalance:12000});
 assert.throws(()=>finance({invoices:[],receipts:[{amount_cents:null}],external:[],expenses:[]}));
});
test("count completed visits by service date but first-visit cohort by booking creation",()=>{
 const visits=[{status:"completed"},{status:"confirmed"},{status:"no_show"}];
 const bookings=[{patient_type:"new",status:"completed"},{patient_type:"new",status:"cancelled"},{patient_type:"new",status:"no_show"},{patient_type:"new",status:"confirmed"},{patient_type:"returning",status:"completed"}];
 assert.deepEqual(activity({visits,bookings}),{completed:1,newBooked:4,newCompleted:1,newCancelled:2,newOpen:1});
});

import {readFileSync} from "node:fs";
import vm from "node:vm";
const code=readFileSync(new URL("../public/admin-direccion.js",import.meta.url),"utf8");
async function browser(gate=true,failExpenses=false){
 const nodes=new Map();
 function node(id){if(!nodes.has(id))nodes.set(id,{textContent:"",value:"",hidden:true,disabled:false,addEventListener(){}});return nodes.get(id);}
 const calls=[];
 const respond=(data,status=200)=>({ok:status>=200&&status<300,status,json:async()=>data});
 const fetch=async(url,options)=>{
   const uri=new URL(url,"https://carolinasanchezgirona.com");
   calls.push({uri,options});
   if(uri.pathname.endsWith("/auth/v1/user"))return respond({id:"9d2cfdb1-fed6-4f76-b47a-d58507eb14f2"});
   if(uri.pathname.endsWith("/rpc/admin_mobile_gate"))return respond(gate);
   if(uri.pathname==="/api/admin/seo")return respond({connected:true,totals:{clicks:6,impressions:200,ctr:0.03,position:10},previous:{clicks:4,impressions:100,ctr:0.04,position:12}});
   if(failExpenses&&uri.pathname.endsWith("/billing_expenses"))return respond({},500);
   if(uri.pathname.endsWith("/billing_invoices"))return respond([{status:"issued",total_cents:5000}]);
   if(uri.pathname.endsWith("/billing_receipts"))return respond([{amount_cents:5000}]);
   if(uri.pathname.endsWith("/appointment_bookings"))return respond([{status:"completed",patient_type:"new"}]);
   return respond([]);
 };
 vm.runInNewContext(code,{document:{getElementById:node},sessionStorage:{getItem:()=>JSON.stringify({access_token:"TEST_ONLY"})},fetch,Intl,Date,URLSearchParams,AbortSignal,addEventListener(){}});
 for(let i=0;i<100&&node("direction-refresh").disabled;i++)await new Promise(r=>setTimeout(r,5));
 return {node,calls};
}
test("owner must pass the mobile gate before any business source is queried",async()=>{
 const {node,calls}=await browser(false);
 assert.equal(node("direction-content").hidden,true);
 assert.equal(node("direction-access").hidden,false);
 assert.equal(calls.length,2);
});
test("authorized load requests only necessary financial and appointment columns and does not write",async()=>{
 const {node,calls}=await browser(true);
 assert.equal(node("direction-content").hidden,false);
 assert.match(node("direction-bookedCash").textContent,/50,00/);
 assert.equal(node("direction-completed").textContent,"1");
 assert.equal(node("direction-seo-clicks").textContent,"6");
 for(const {uri,options} of calls.filter(c=>c.uri.pathname.includes("/rest/v1/")&&!c.uri.pathname.includes("/rpc/"))){
   assert.equal(options.method,undefined);
   assert.doesNotMatch(uri.searchParams.get("select"),/name|email|patient_id|description|concept/);
   if(uri.pathname.endsWith("/appointment_bookings"))assert.match(uri.searchParams.get("or"),/bloqueo@agenda.interno/);
 }
});
test("a missing accounting source leaves financial amounts unavailable rather than showing zero",async()=>{
 const {node}=await browser(true,true);
 assert.equal(node("direction-bookedCash").textContent,"—");
 assert.match(node("direction-fin-note").textContent,/No se ha podido/);
 assert.equal(node("direction-completed").textContent,"1");
});
