import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const axePath=require.resolve("axe-core/axe.min.js");
import { mkdir, writeFile } from "node:fs/promises";
const origin="http://127.0.0.1:4173";
const output="audit-public";
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const report=[];
const errors=[];
const accessibility=[];
const routes=["/","/psicologia/","/neuropsicologia/","/articulos/","/recursos/","/primera-visita/","/cita/","/ca/","/ca/psicologia/","/ca/cita/","/privacidad/","/cookies/","/ca/privacitat/","/ca/galetes/"];
const tomorrow=new Date(Date.now()+86400000);
tomorrow.setUTCHours(10,0,0,0);
const starts_at=tomorrow.toISOString(), ends_at=new Date(tomorrow.getTime()+3600000).toISOString();
try{
 for(const width of [360,768,1440]){
  const context=await browser.newContext({viewport:{width,height:900},locale:"es-ES",serviceWorkers:"block"});
  await context.route("**/*",async route=>{
   const url=new URL(route.request().url());
   if(url.origin===origin)return route.continue();
   const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"POST,GET,OPTIONS","access-control-allow-headers":"apikey,content-type,authorization"};
   if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers});
   if(url.pathname.endsWith("/rpc/get_public_appointment_starts"))return route.fulfill({status:200,headers,contentType:"application/json",body:JSON.stringify([{starts_at,ends_at}])});
   if(url.pathname.endsWith("/rpc/quote_booking_promo"))return route.fulfill({status:200,headers,contentType:"application/json",body:"0"});
   if(url.pathname.includes("create_public_booking_quick")){errors.push("Unexpected reservation submission");return route.abort();}
   if(url.pathname.includes("digital_resources"))return route.fulfill({status:200,headers,contentType:"application/json",body:"[]"});
   return route.abort();
  });
  const page=await context.newPage();
  for(const path of routes){
   const label=width+"-"+(path.replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"inicio");
   try{
    const response=await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    assert.equal(response?.status(),200,path);
    await page.locator("h1").first().waitFor({state:"visible"});
    await page.waitForTimeout(600);
    const reject=page.getByRole("button",{name:/^(Rechazar|Rebutjar)$/});
    if(await reject.isVisible())await reject.click();
    assert.equal(await page.locator("h1").count(),1,"H1 count");
    const geometry=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,lang:document.documentElement.lang}));
    assert.equal(geometry.lang,path.startsWith("/ca/")?"ca":"es");
    const result={path,width,overflow:Math.max(0,geometry.scrollWidth-geometry.viewport),checks:[]};
    assert.ok(result.overflow<=1,"Horizontal overflow");
    await page.addScriptTag({path:axePath});
    const axe=await page.evaluate(async()=>await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}}));
    accessibility.push({path,width,violations:axe.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
    if(/\/(privacidad|cookies|privacitat|galetes)\/$/.test(path)){
      const table=page.locator(".legal-table-wrap table").first();await table.waitFor({state:"visible"});
      assert.equal(await table.locator("tr").count(),/privacidad|privacitat/.test(path)?11:7);
      result.checks.push("legal table integrity");
    }
    if(path==="/"){
      const nav=width===1440?page.locator(".site-global-nav .site-nav-group").first():page.locator(".site-mobile-nav");
      await nav.locator("summary").first().focus();
      await page.keyboard.press("Enter");
      if(width!==1440){await nav.locator(".site-mobile-nav-section summary").first().focus();await page.keyboard.press("Enter");}
      const link=nav.getByRole("link",{name:"Psicología sanitaria",exact:true});
      await link.waitFor({state:"visible"});
      result.checks.push("service navigation");
      await page.screenshot({path:output+"/"+label+"-menu.png"});
      await nav.locator("summary").first().click();
    }
    if(path.endsWith("/cita/")){
      await page.locator(".first-slot-button").waitFor({state:"visible"});
      await page.locator('input[name="service_code"][value="neuropsicologia"]').check();
      assert.match(await page.locator("#selected-service-price").innerText(),/75/);
      assert.match(await page.locator(".first-slot-price").innerText(),/75/);
      await page.locator(".first-slot-button").click();
      assert.equal(await page.locator("#booking-submit").isEnabled(),true);
      assert.match(await page.locator("#selection-summary").innerText(),/75/);
      const toggle=page.locator("#toggle-calendar"); await toggle.focus();await page.keyboard.press("Enter");
      assert.equal(await toggle.getAttribute("aria-expanded"),"true");
      const day=page.locator(".calendar-day.has-slots").first();await day.waitFor({state:"visible"});await day.focus();await page.keyboard.press("Enter");
      assert.equal(await day.getAttribute("aria-pressed"),"true");
      assert.equal(await day.evaluate(el=>el===document.activeElement),true,"Calendar focus is retained");
      await page.locator(".time-option").first().waitFor({state:"visible"});
      result.checks.push("mock availability, neuropsychology price, selection, calendar; no submission");
    }
    await page.screenshot({path:output+"/"+label+".png"});
    report.push(result);
   }catch(error){errors.push(label+": "+error.message);await page.screenshot({path:output+"/"+label+"-error.png"}).catch(()=>{});}
  }
  await context.close();
 }
 // Test the exported professional layout without running auth or fetching any real clinical data.
 for(const width of [900,1440]){
   const context=await browser.newContext({viewport:{width,height:900},javaScriptEnabled:false,serviceWorkers:"block"});
   await context.route("**/*",route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
   const page=await context.newPage();
   try{
     await page.goto(origin+"/admin/clinica/?panel=1&view=patients",{waitUntil:"domcontentloaded"});
     await page.evaluate(()=>{document.querySelector("#clinic-app").hidden=false;document.querySelector(".clinic-more-menu").open=false;});
     const summary=page.locator(".clinic-more-menu>summary");
     const closed=await summary.boundingBox();
     assert.ok(closed&&closed.height>=40&&closed.height<=80,"Closed tools trigger must remain compact");
     await page.evaluate(()=>{document.querySelector(".clinic-more-menu").open=true;});
     const expanded=await summary.boundingBox();
     assert.ok(expanded&&Math.abs(expanded.height-closed.height)<=2,"Expanded tools trigger must retain its height");
     await page.screenshot({path:output+"/"+width+"-admin-tools-expanded.png"});
     report.push({path:"/admin/clinica/ (static layout, no patient data)",width,checks:["tools trigger compact in both states"]});
   }catch(error){errors.push(width+"-admin-tools: "+error.message);}
   finally{await context.close();}
 }
}finally{await browser.close();await writeFile(output+"/report.json",JSON.stringify({report,errors,accessibility},null,2));}
console.log(JSON.stringify({report,errors,accessibility},null,2));
if(errors.length || accessibility.some(entry=>entry.violations.length>0))process.exitCode=1;
