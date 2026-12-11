import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {defaultConfig,validateAiConfig,materialFromAi,searchMaterials} from '../app/admin/residencia/material-generator.ts';
import * as privacy from '../clinical-privacy.ts';
import * as generator from '../app/admin/residencia/material-generator.ts';
const require=createRequire(import.meta.url),ts=require('typescript');
const compiled=ts.transpileModule(fs.readFileSync(new URL('../residence-material-ai.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const module={exports:{}};
new Function('require','module','exports',compiled)(name=>name.includes('material-generator')?generator:privacy,module,module.exports);
const {residenceMaterialAi}=module.exports;
const brief=()=>({...structuredClone(defaultConfig),domains:['Memoria'],aiInstructions:'Una ficha de memoria sobre una compra con cuatro alimentos.'});
const proposal=()=>({title:'Recuerda la compra',warnings:[],exercises:[{domain:'Memoria',title:'Lista de la compra',instruction:'Lee y tapa la lista; después recuerda los productos.',body:'pan · leche · arroz · manzanas',answer:'pan, leche, arroz y manzanas',kind:'text',cells:null,columns:null}]});
const request=config=>new Request('https://example.org/api/residence/material-generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({config})});
test('normalizes only the generation brief and preserves instructions in saved/searchable material',()=>{
 const config=validateAiConfig({...brief(),resident:{name:'SHOULD NOT BE SENT'}});assert.equal('resident' in config,false);
 const material=materialFromAi(proposal(),config);assert.equal(material.data.reviewed,false);assert.equal(material.data.generator,'residence-ai-v1');assert.deepEqual(material.links,[]);
 assert.equal(material.data.config.aiInstructions,config.aiInstructions);assert.equal(searchMaterials([material],'cuatro alimentos','','','').length,1);
 assert.throws(()=>validateAiConfig({...brief(),aiInstructions:'corta'}));assert.throws(()=>validateAiConfig({...brief(),domains:['No permitida']}));
});
test('rejects wrong page counts, malformed grids and unrelated domains before preview',()=>{
 assert.throws(()=>materialFromAi(proposal(),{...brief(),format:'Cuaderno',pages:3}));
 const bad=proposal();bad.exercises[0].domain='Cálculo';assert.throws(()=>materialFromAi(bad,brief()));
 const grid=proposal();Object.assign(grid.exercises[0],{domain:'Atención',kind:'grid',columns:3,cells:['A','B','C','D'],body:''});assert.throws(()=>materialFromAi(grid,{...brief(),domains:['Atención']}));
 grid.exercises[0].cells=['A','B','C','D','E','F'];assert.equal(materialFromAi(grid,{...brief(),domains:['Atención']}).data.exercises[0].cells.length,6);
});
test('retired endpoint returns 410 without reading data, authenticating or calling any provider',async()=>{
 const original=globalThis.fetch;
 let calls=0,auth=0,reads=0;
 try{
  globalThis.fetch=async()=>{calls++;throw Error('Network calls forbidden');};
  for(const path of ['/api/residence/material-generate','/api/residence/material-generate/']){
   for(const method of ['GET','POST']){
    const req=new Request('https://example.org'+path,{method,...(method==='POST'?{body:JSON.stringify({config:brief()})}:{})});
    req.text=async()=>{reads++;throw Error('Body must not be read');};
    const response=await residenceMaterialAi(req,{OPENAI_API_KEY:'TEST'},async()=>{auth++;return true;});
    assert.equal(response.status,410);
    assert.equal(response.headers.get('Cache-Control'),'no-store');
    assert.match((await response.json()).error,/desactivada/);
   }
  }
  assert.equal(calls,0);assert.equal(auth,0);assert.equal(reads,0);
 }finally{globalThis.fetch=original;}
});
