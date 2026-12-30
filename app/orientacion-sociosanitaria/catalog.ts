import { entries } from "./entries";

export type Resource = {
  slug:string; title:string[]; body:string[]; step:string[]; org:string; url:string; phone:string;
  area:number; group:number; tags:string; categories:number[]; profiles:string; reviewed:string;
  town?:string; province?:string; region?:string; county?:string; age?:string; owner?:string; fund?:string;
  address?:string; lat?:number; lon?:number; end?:string; start?:string; suspended?:boolean;
  capacity?:number; register?:string; access?:string[]; price?:string[]; documents?:string[];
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
export const catalog = (entries as Resource[]).filter(e=>!e.suspended).map(e=>({
 ...e,region:e.region??(e.area===3?"":e.area===4?"Madrid":"Cataluña"),
 province:e.province??(e.area<=1?"Barcelona":e.area===4?"Madrid":""),
 county:e.county??(e.area===0?"Maresme":"")
}));
export type Item=typeof catalog[number];
export function territory(e:Item,l:number){
 return [e.town,e.county,e.province===e.town?"":e.province,e.region===e.province?"":e.region==="Cataluña"&&l?"Catalunya":e.region].filter(Boolean).join(" · ") || (l?"Espanya":"España");
}
export function normalize(s:string){
 return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
}
export function matches(e:Item,q:string){
 const keys=[...e.profiles].map(c=>codes.indexOf(c));
 const terms=[...e.title,...e.body,...e.step,e.org,e.address,territory(e,0),territory(e,1),
 ...categories.flatMap(list=>e.categories.map(i=>list[i])),
 ...profiles.flatMap(list=>keys.map(i=>list[i])),
 keys.includes(0)?"alzheimer memoria demencia":"",
 e.tags.includes("d")?"tdah":"",e.tags.includes("l")?"dislexia":"",
 e.tags.includes("t")?"tea autismo autisme":"",e.tags.includes("a")?"altas capacidades altes capacitats":"",
 e.slug==="sad-arenys"?"sad":"",e.slug==="ingreso-minimo-vital"?"imv":""
 ].join(" ");
 const haystack=normalize(terms);
 return normalize(q).split(/\s+/).every(t=>t.length<=3?haystack.split(/[^a-z0-9]+/).includes(t):haystack.includes(t));
}
export function distance(a:number,b:number,e:Item){
 if(e.lat==null||e.lon==null)return Infinity;
 const r=Math.PI/180;
 return 12742*Math.asin(Math.min(1,Math.sqrt(Math.sin((e.lat-a)*r/2)**2+Math.cos(a*r)*Math.cos(e.lat*r)*Math.sin((e.lon-b)*r/2)**2)));
}
export function route(profile:string,region:string,age:string,status:string,today:string){
 const order=[status==="new"?(region==="Cataluña"?"dependencia-catalunya":region==="Madrid"?"dependencia-madrid":"dependencia-espana"):status==="done"?"pia":"",profile==="i"?"apoyo-escolar":profile==="s"?"salud-mental":profile==="v"?"ingreso-minimo-vital":""];
 return catalog.filter(e=>(!e.region||e.region===region)&&(!e.age||e.age===age||(e.age==="senior"&&age==="over80"))&&e.profiles.includes(profile)&&!e.town&&!e.county&&(!e.province||e.region===e.province)
 &&(!e.end||e.end>=today)&&(!e.start||e.start<=today)
 &&(!e.slug.startsWith("dependencia-")||order.includes(e.slug))
 &&(!["pia","cuidados-familiares","pev","convenio-cuidadores"].includes(e.slug)||status==="done"))
 .sort((a,b)=>Number(order.includes(b.slug))-Number(order.includes(a.slug)));
}
