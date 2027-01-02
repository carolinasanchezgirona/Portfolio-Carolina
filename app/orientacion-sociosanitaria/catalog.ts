import { entries } from "./entries";

export type Resource = {
  slug:string; title:string[]; body:string[]; step:string[]; org:string; url:string; phone:string;
  area:number; group:number; tags:string; categories:number[]; profiles:string; reviewed:string;
  town?:string; province?:string; region?:string; county?:string; age?:string; owner?:string; fund?:string;
  address?:string; lat?:number; lon?:number; end?:string; start?:string; suspended?:boolean;
  specialty?:string; registry?:string; keywords?:string; capacity?:number; register?:string; access?:string[]; price?:string[]; documents?:string[];
  deadline?:string[]; appeal?:string[]; outcome?:string[]; requirements?:string[];
};
export const roots=["/orientacion-sociosanitaria/","/ca/orientacio-sociosanitaria/"];
export const names=["Directorio Nacional de Recursos Sociosanitarios","Directori Nacional de Recursos Sociosanitaris"];
export const profiles=[
 ["Deterioro cognitivo y demencias","Discapacidad y dependencia","Salud mental","Infancia y neurodesarrollo","Familiares y cuidadores","Personas mayores","Vulnerabilidad económica","Enfermedades crónicas"],
 ["Deteriorament cognitiu i demències","Discapacitat i dependència","Salut mental","Infància i neurodesenvolupament","Familiars i cuidadors","Gent gran","Vulnerabilitat econòmica","Malalties cròniques"]
];
export const codes="mdsicgvh";
export const categories=[
 "Ayudas económicas|Dependencia|Discapacidad|Residencias|Centros de día|Atención domiciliaria|Atención sanitaria|Salud mental|Neurodesarrollo|Asociaciones|Empleo|Educación|Vivienda|Transporte|Asesoramiento jurídico|Cuidadores|Cuidados paliativos|Productos de apoyo",
 "Ajuts econòmics|Dependència|Discapacitat|Residències|Centres de dia|Atenció domiciliària|Atenció sanitària|Salut mental|Neurodesenvolupament|Associacions|Ocupació|Educació|Habitatge|Transport|Assessorament jurídic|Cuidadors|Cures pal·liatives|Productes de suport"
].map(s=>s.split("|"));
export const provinces:Record<string,string[]> = {
 Andalucía:["Almería","Cádiz","Córdoba","Granada","Huelva","Jaén","Málaga","Sevilla"],
 Aragón:["Huesca","Teruel","Zaragoza"], Asturias:["Asturias"],"Illes Balears":["Illes Balears"],
 Canarias:["Las Palmas","Santa Cruz de Tenerife"],Cantabria:["Cantabria"],
 "Castilla-La Mancha":["Albacete","Ciudad Real","Cuenca","Guadalajara","Toledo"],
 "Castilla y León":["Ávila","Burgos","León","Palencia","Salamanca","Segovia","Soria","Valladolid","Zamora"],
 Cataluña:["Barcelona","Girona","Lleida","Tarragona"],"Comunitat Valenciana":["Alicante","Castellón","Valencia"],
 Extremadura:["Badajoz","Cáceres"],Galicia:["A Coruña","Lugo","Ourense","Pontevedra"],
 Madrid:["Madrid"],Murcia:["Murcia"],Navarra:["Navarra"],"País Vasco":["Álava","Bizkaia","Gipuzkoa"],
 "La Rioja":["La Rioja"],Ceuta:[],Melilla:[]
};
// Fail the static export instead of publishing malformed or contradictory records.
function checked(resources:Resource[]){
 const seen=new Set<string>();
 const validDate=(date:string)=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date;
 for(const e of resources){
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug)||seen.has(e.slug)) throw Error("Slug no válido o repetido: "+e.slug);
  seen.add(e.slug);
  if(e.suspended)continue;
  const fail=(field:string)=>{throw Error("Directorio: "+e.slug+" · "+field)};
  if(!e.org.trim()||new URL(e.url).protocol!=="https:")fail("fuente");
  if(!validDate(e.reviewed)||(e.end&&!validDate(e.end))||(e.start&&!validDate(e.start))||(e.start&&e.end&&e.end<e.start))fail("fechas");
  if(!e.categories.length||e.categories.some(i=>!categories[0][i])||!e.profiles||[...e.profiles].some(c=>!codes.includes(c))||![0,1,2,3].includes(e.group))fail("clasificación");
  for(const field of [e.title,e.body,e.step,e.price,e.access,e.documents,e.outcome,e.deadline,e.appeal,e.requirements]){
   if(field!==undefined&&(field.length!==2||field.some(v=>!v.trim())))fail("traducción");
  }
  if(e.region&&!provinces[e.region]||e.region&&e.province&&!provinces[e.region].includes(e.province)||e.area===3&&(e.region||e.province||e.town||e.county))fail("territorio");
  if((e.lat==null)!==(e.lon==null)||e.lat!=null&&Math.abs(e.lat)>90||e.lon!=null&&Math.abs(e.lon)>180)fail("coordenadas");
 }
 return resources.filter(e=>!e.suspended);
}
export const catalog = checked(entries as Resource[]).map(e=>({
 ...e,region:e.region??(e.area===3?"":e.area===4?"Madrid":"Cataluña"),
 province:e.province??(e.area<=1?"Barcelona":e.area===4?"Madrid":""),
 county:e.county??(e.area===0?"Maresme":"")
}));
export type Item=typeof catalog[number];
export function territory(e:Item,l:number){
 return [e.town,e.county,e.province===e.town?"":e.province,e.region===e.province||e.region===e.town?"":e.region==="Cataluña"&&l?"Catalunya":e.region].filter(Boolean).join(" · ") || (l?"Espanya":"España");
}
export function normalize(s:string){
 return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
}
function searchText(e:Item){
 const keys=[...e.profiles].map(c=>codes.indexOf(c));
 const terms=[...e.title,...e.body,...e.step,e.org,e.address,territory(e,0),territory(e,1),
 ...categories.flatMap(list=>e.categories.map(i=>list[i])),
 ...profiles.flatMap(list=>keys.map(i=>list[i])),
 keys.includes(0)?"alzheimer memoria demencia":"",
 e.tags.includes("d")?"tdah":"",e.tags.includes("l")?"dislexia":"",
 e.tags.includes("t")?"tea autismo autisme":"",e.tags.includes("a")?"altas capacidades altes capacitats":"",
 e.slug==="sad-arenys"?"sad ajuda a domicili":"",e.slug==="ingreso-minimo-vital"?"imv":""
 ].join(" ");
 return normalize(terms);
}
// Build once per catalogue, including bilingual terms and acronyms.
const index = new Map(catalog.map(e=>{
 const text=searchText(e);
 return [e.slug,{text,words:new Set(text.split(/[^a-z0-9]+/)),title:normalize(e.title.join(" ")+(e.slug==="sad-arenys"?" ajuda a domicili":""))}] as const;
}));
const stop=new Set(["a","de","la","el","en","los","las","del","para","per","les","els","al","y","i","un","una"]);
export function search(q:string){
 const raw=normalize(q);
 const intent=raw.replace(/\b(busco|quiero|necesito|buscar|cerca de|cerco|vull|necessito|a prop de|mi|madre|padre|tiene|tinc|tiene que|la meva|mare|el meu|pare|te|para mi familiar)\b/g," ")
   .replace(/\b(residencia|geriatrico)\b/g,"residencias")
   .replace(/\b(descansar|descanso|respiro familiar|desconnectar|descans)\b.*/,"respir")
   .replace(/\b(ayuda en casa|ayuda para cuidarla|ajuda a casa)\b/,"sad");
 const input=intent.split(/[^a-z0-9]+/).filter(Boolean);
 const owner=input.some(w=>["publica","publicas","publiques"].includes(w))?"public":input.some(w=>["privada","privadas","privades"].includes(w))?"private":"";
 const useful=input.filter(w=>!stop.has(w)&&!["publica","publicas","publiques","privada","privadas","privades"].includes(w));
 if(!useful.length&&!owner&&raw)useful.push(...raw.split(/[^a-z0-9]+/).filter(Boolean));
 const words=useful;
 const locality=normalize(q).match(/\b(?:en|a)\s+(.+)$/)?.[1];
 const place=locality&&[...Object.keys(provinces),...Object.values(provinces).flat()].find(p=>normalize(p)===locality);
 return (e:Item)=>{
   if(owner&&e.owner!==owner)return -1;
   if(place&&e.registry&&e.region!==place&&e.province!==place&&e.town!==place)return -1;
   if(!words.length)return 0;
   if(e.keywords){
     let score=0;
     for(const w of words){
       const exact=e.keywords.includes(" "+w+" ");
       if(!exact&&(w.length<=3||!e.keywords.includes(w)))return -1;
       if(exact)score++;
     }
     const name=normalize(e.title[0]);
     return score+words.filter(w=>name.includes(w)).length*10;
   }
   const row=index.get(e.slug)!;
   let score=0;
   for(const w of words){
     if(w.length<=3&&!row.words.has(w)||w.length>3&&!row.text.includes(w))return -1;
     if(row.title.includes(w))score+=10;
     if(row.words.has(w))score++;
   }
   return score;
 };
}
export function matches(e:Item,q:string){return search(q)(e)>=0}
export function distance(a:number,b:number,e:Item){
 if(e.lat==null||e.lon==null)return Infinity;
 const r=Math.PI/180;
 return 12742*Math.asin(Math.min(1,Math.sqrt(Math.sin((e.lat-a)*r/2)**2+Math.cos(a*r)*Math.cos(e.lat*r)*Math.sin((e.lon-b)*r/2)**2)));
}
export function route(profile:string,region:string,age:string,status:string,today:string,place={province:"",county:"",town:""}){
 const regional=catalog.find(e=>e.region===region&&e.slug.startsWith("dependencia-"));
 const order=[status==="new"?(regional?.slug??"dependencia-espana"):status==="done"?"pia":"",profile==="i"?"apoyo-escolar":profile==="s"?"salud-mental":profile==="v"?"ingreso-minimo-vital":""];
 return catalog.filter(e=>(!e.region||e.region===region)&&(!e.age||e.age===age||(e.age==="senior"&&age==="over80"))&&e.profiles.includes(profile)
 &&(!e.town||e.town===place.town)
 &&(!e.county||e.county===place.county||catalog.some(x=>x.town===place.town&&x.county===e.county&&x.region===region))
 &&(!e.province||e.region===e.province||e.province===place.province||catalog.some(x=>x.region===region&&x.province===e.province&&((place.county&&x.county===place.county)||(place.town&&x.town===place.town))))
 &&(!e.end||e.end>=today)&&(!e.start||e.start<=today)
 &&(!e.slug.startsWith("dependencia-")||order.includes(e.slug))
 &&(!["pia","cuidados-familiares","pev","convenio-cuidadores"].includes(e.slug)||status==="done"))
 .sort((a,b)=>Number(order.includes(b.slug))-Number(order.includes(a.slug)));
}
