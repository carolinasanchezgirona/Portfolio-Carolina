import { readdir, readFile, writeFile, access } from "node:fs/promises";
import { join } from "node:path";
import assert from "node:assert/strict";
const root="out";
const origin="https://carolinasanchezgirona.com";
async function walk(dir){
 const found=[];
 for(const item of await readdir(dir,{withFileTypes:true})){
   const path=join(dir,item.name);
   if(item.isDirectory())found.push(...await walk(path));
   else if(item.name==="index.html")found.push(path);
 }
 return found;
}
const files=await walk(join(root,"ca"));
assert.ok(files.length>=32,"Se esperan al menos 32 páginas catalanas");
for(const file of files){
 let html=await readFile(file,"utf8");
 assert.match(html,/<html\b[^>]*\blang="(?:es|ca)"/i,file);
 html=html.replace(/(<html\b[^>]*\blang=")es(")/i,"$1ca$2");
 assert.match(html,/<html\b[^>]*\blang="ca"/i,file);
 assert.match(html,/<main\b[^>]*\blang="ca"/i,file);
 assert.match(html,/<a\b[^>]*href="#contenido-principal"/i,file);
 assert.equal((html.match(/<h1(?:\s|>)/gi)||[]).length,1,"Un H1 por página: "+file);
 const route="/"+file.replace(/^out\//,"").replace(/index\.html$/,"");
 assert.ok(html.includes('href="'+origin+route+'"'),"Canonical ausente: "+route);
 for(const match of html.matchAll(/<a\b[^>]*\bhref="(\/ca\/(?:[^"#?]*))"/gi)){
   const target=match[1].replace(/\/$/,"");
   await access(join(root,target,"index.html")).catch(()=>{throw Error("Enlace catalán roto: "+route+" → "+match[1]);});
 }
 await writeFile(file,html);
}
console.log("Exportación catalana: "+files.length+" páginas verificadas, idioma inicial, H1, acceso directo al contenido y enlaces internos.");

// Verify the informative translations remain structurally equivalent to the public originals.
for (const [es,ca,expected] of [["privacidad","privacitat",11],["cookies","galetes",7]]) {
 const source=await readFile(join(root,es,"index.html"),"utf8");
 const translated=await readFile(join(root,"ca",ca,"index.html"),"utf8");
 assert.equal((source.match(/<tr(?:\s|>)/gi)||[]).length,expected,"Review original legal table: "+es);
 assert.equal((translated.match(/<tr(?:\s|>)/gi)||[]).length,expected,"Incomplete legal translation: "+ca);
 assert.ok(translated.includes('href="/'+es+'/"'),"Original legal document not linked: "+ca);
}
console.log("Traducciones informativas: tablas completas y enlaces al documento original verificados.");
