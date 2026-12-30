import {catalog,roots,names} from "../orientacion-sociosanitaria/catalog";
export const dynamic="force-static";
const xml=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
export function GET(){
 const url="https://carolinasanchezgirona.com"+roots[0];
 const items=[...catalog].sort((a,b)=>b.reviewed.localeCompare(a.reviewed)).map(e=>{
   const link=url+e.slug+"/";
   return "<item><title>"+xml(e.title[0])+"</title><link>"+link+"</link><guid isPermaLink=\"false\">"+link+e.reviewed+"</guid><description>"+xml(e.body[0])+"</description><pubDate>"+new Date(e.reviewed).toUTCString()+"</pubDate></item>";
 });
 return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>'+names[0]+'</title><link>'+url+'</link><description>Revisiones del directorio</description>'+items.join("")+'</channel></rss>',{headers:{"Content-Type":"application/rss+xml; charset=utf-8"}});
}
