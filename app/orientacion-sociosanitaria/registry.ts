import {normalize,provinces,type Item} from "./catalog";

export const registries={
 mad:["Madrid","Comunidad de Madrid · Registro de centros de atención social","https://datos.comunidad.madrid/dataset/atencion_social_registro_centros","https://creativecommons.org/licenses/by/4.0/"],
 cat:["Cataluña","Generalitat de Catalunya · RESES","https://analisi.transparenciacatalunya.cat/d/ivft-vegh","https://administraciodigital.gencat.cat/ca/dades/dades-obertes/informacio-practica/llicencies/"],
 cyl:["Castilla y León","Junta de Castilla y León","https://datos.gob.es/es/catalogo/a07002862-centros-de-caracter-social1","https://creativecommons.org/licenses/by/4.0/"],
 ar:["Aragón","Gobierno de Aragón","https://datos.gob.es/es/catalogo/a02002834-datos-del-registro-de-entidades-centros-y-servicios-sociales","https://creativecommons.org/licenses/by/4.0/"],
 gal:["Galicia","Xunta de Galicia · RUEPSS","https://abertos.xunta.gal/catalogo/saude-servicios-sociais/-/dataset/0299/centros-para-persoas-maiores","https://creativecommons.org/licenses/by-sa/4.0/"]
} as const;
type Code=keyof typeof registries;
const modes={
 res:["Residencia","Residència",3],
 house:["Hogar residencia","Llar residència",3],
 day:["Centro de día","Centre de dia",4],
 home:["Vivienda con apoyo","Habitatge amb suport",12]
} as const;
export const target={
 older:["personas mayores","gent gran","gc"],
 intellectual:["discapacidad intelectual","discapacitat intel·lectual","dc"],
 physical:["discapacidad física","discapacitat física","dc"],
 mental:["salud mental","salut mental","scd"],
 disability:["discapacidad","discapacitat","dc"],
 memory:["Alzheimer","Alzheimer","mcg"],
 autism:["autismo (TEA)","autisme (TEA)","idc"]
} as const;
const visit=["Llama antes de desplazarte. Pregunta por admisión, coste mensual, financiación y lista de espera. Pide una visita y confirma si ofrecen el apoyo que necesitas.","Truca abans de desplaçar-te. Pregunta per admissió, cost mensual, finançament i llista d’espera. Demana una visita i confirma si ofereixen el suport que necessites."];
const contact=["Solicita los datos de contacto al registro de origen o a servicios sociales. Confirma la admisión y los costes antes de desplazarte.","Demana les dades de contacte al registre d’origen o a serveis socials. Confirma l’admissió i els costos abans de desplaçar-te."];
const housing=["Consulta a servicios sociales del municipio cómo acceder, qué apoyos incluye y qué gastos asume la persona. La ubicación se muestra solo a escala municipal.","Consulta als serveis socials del municipi com accedir-hi, quins suports inclou i quines despeses assumeix la persona. La ubicació es mostra només a escala municipal."];
export function decode(code:Code,data:{imported:string;items:unknown[][]}):Item[]{
 const [region,org,url]=registries[code];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(data.imported)||!data.items.length)throw Error(code);
 const seen=new Set<string>();
 return data.items.map(row=>{
   const [id,name,mode,profile,province,town,county,address,phone,owner,capacity,lat,lon]=row as
     [string,string,keyof typeof modes,keyof typeof target,string,string,string,string,string,string,number|null,number?,number?];
   if(!/^[A-Z0-9]+$/.test(id)||seen.has(id)||!name||!town||!provinces[region].includes(province)||
    !Object.hasOwn(modes,mode)||!Object.hasOwn(target,profile))throw Error(code);
   if(code==="mad"&&(!/^C[0-9]+$/.test(id)||
      !(row.length===11||row.length===13&&typeof address==="string"&&!!address.trim()&&typeof lat==="number"&&typeof lon==="number"&&
        lat>39.8&&lat<41.2&&lon> -4.7&&lon< -3.0)||!["res","day"].includes(mode)||
      !["older","intellectual","physical","mental"].includes(profile)||typeof address!=="string"||
      typeof phone!=="string"||phone!==""&&!/^[89][0-9]{8}$/.test(phone)||
      capacity!==null&&(!Number.isInteger(capacity)||capacity<=0||capacity>=3000)))throw Error(code);
   seen.add(id);
   const m=modes[mode],p=target[profile];
   const body=[m[0]+" · "+p[0],m[1]+" · "+p[1]];
   const keywords=normalize([name,...body,town,county,province,region,region==="Cataluña"?"Catalunya":"",address.match(/\b\d{5}\b/)?.[0],id,
    m[2]===3?"residencias residencies":m[2]===4?"centros de dia centres de dia":"viviendas habitatges",
    profile==="older"?"mayores geriatrica gent gran":profile==="memory"?"demencia":""
   ].join(" ")).replace(/[^a-z0-9]+/g," ");
   return {slug:"centro-"+code+"-"+id.toLowerCase(),register:id,specialty:profile,registry:code,keywords:" "+keywords+" ",
    title:[name,name],group:1,area:4,region,province,town,county,address,phone,owner,capacity:capacity??undefined,lat,lon,
    body,step:mode==="home"?housing:phone?visit:contact,profiles:p[2],tags:"",categories:[m[2]],reviewed:data.imported,
    org,url:code==="gal"?"https://ruepss.xunta.gal/XiacWeb/centros/publico/aCentroPublico.do?{actionForm.id_cent}="+id:url};
 });
}
export async function loadServices(signal:AbortSignal){
 const codes=Object.keys(registries) as Code[];
 const results=await Promise.allSettled(codes.map(async code=>{
   const res=await fetch("/centros/"+code+".json",{signal,credentials:"omit",referrerPolicy:"no-referrer"});
   if(!res.ok)throw Error(code);
   return decode(code,await res.json());
 }));
 return {
   items:results.flatMap(result=>result.status==="fulfilled"?result.value:[]),
   failed:codes.filter((_,i)=>results[i].status==="rejected").map(key=>registries[key][0])
 };
}


// Editorial profiles remain accessible if the Madrid download fails or a filter excludes its records.
const vallecas=new Map<string,string>([
 ...["C1179","C2664"].map((id):[string,string]=>[id,"residencia-mayores-vallecas"]),
 ...["C4835","C4836"].map((id):[string,string]=>[id,"residencia-centro-dia-ensanche-vallecas"]),
 ...["C3213","C3214"].map((id):[string,string]=>[id,"residencia-centro-dia-amavir-vallecas"])
]);
export function editorialProfile(e:Item){
 return e.registry==="mad"?vallecas.get(e.register||""):undefined;
}
export function distinctServices(items:Item[]){
 const represented=new Set(items.map(editorialProfile).filter(Boolean));
 return represented.size?items.filter(e=>!represented.has(e.slug)):items;
}
