import {normalize,provinces,type Item} from "./catalog";

export const registries={
 mad:["Madrid","Comunidad de Madrid · Registro de centros de atención social","https://datos.comunidad.madrid/dataset/atencion_social_registro_centros","https://creativecommons.org/licenses/by/4.0/"],
 cat:["Cataluña","Generalitat de Catalunya · RESES","https://analisi.transparenciacatalunya.cat/d/ivft-vegh","https://administraciodigital.gencat.cat/ca/dades/dades-obertes/informacio-practica/llicencies/"],
 cyl:["Castilla y León","Junta de Castilla y León","https://datos.gob.es/es/catalogo/a07002862-centros-de-caracter-social1","https://creativecommons.org/licenses/by/4.0/"],
 ar:["Aragón","Gobierno de Aragón","https://datos.gob.es/es/catalogo/a02002834-datos-del-registro-de-entidades-centros-y-servicios-sociales","https://creativecommons.org/licenses/by/4.0/"],
 gal:["Galicia","Xunta de Galicia · RUEPSS","https://abertos.xunta.gal/catalogo/saude-servicios-sociais/-/dataset/0299/centros-para-persoas-maiores","https://creativecommons.org/licenses/by-sa/4.0/"],
 cv:["Comunitat Valenciana","Generalitat Valenciana · Centros inclusivos","https://dadesobertes.gva.es/es/dataset/centros-inclusivos-de-la-comunitat-valenciana","https://dadesobertes.gva.es/es/dataset/centros-inclusivos-de-la-comunitat-valenciana"],
 cmr:["Castilla-La Mancha","JCCM · Residencias · 2025","https://datosabiertos.castillalamancha.es/conjunto-datos/red-publica-de-residencias-para-personas-mayores-en-castilla-la-mancha","https://creativecommons.org/licenses/by-sa/3.0/es/"],
 cmd:["Castilla-La Mancha","JCCM · Centros de día · 2025","https://datosabiertos.castillalamancha.es/conjunto-datos/red-publica-de-centros-de-dia-para-personas-mayores-en-castilla-la-mancha","https://creativecommons.org/licenses/by-sa/3.0/es/"],
 ex:["Extremadura","Junta de Extremadura · 2025","https://datos.gob.es/es/catalogo/a11002926-residencias-de-mayores-en-extremadura","https://creativecommons.org/licenses/by/4.0/"],
 pv:["País Vasco","Open Data Euskadi · 2024","https://opendata.euskadi.eus/catalogo/-/recursos-sociosanitarios-de-euskadi/","https://creativecommons.org/licenses/by/4.0/"],
 and:["Andalucía","Portal de la Junta de Andalucía","https://ws058.juntadeandalucia.es/mss/centros.jsp","https://www.juntadeandalucia.es/informacion/legal.html"],
 cn:["Canarias","Gobierno de Canarias · Red de Centros y Servicios de Dependencia","https://www.gobiernodecanarias.org/derechossociales/dependencia/servicios/index.html","https://www.gobiernodecanarias.org/principal/avisolegal.html"],
 ib:["Illes Balears","Govern de les Illes Balears · Fundació d’Atenció i Suport a la Dependència","https://www.caib.es/seucaib/es/organigrama/138646","https://www.caib.es/webgoib/es/aviso-legal"],
 rj:["La Rioja","Gobierno de La Rioja · Servicios Sociales","https://www.larioja.org/servicios-sociales/es/haz-gestiones/centros/entidades-centros-servicios/residencias-comunidad-autonoma/residencias-cuya-entidad-titular-gobierno-rioja","https://web.larioja.org/aviso-legal"],
 ce:["Ceuta","Imserso · Ceuta","https://imserso.es/es/el-imserso/calidad/cartas-servicios/centros-sociales-mayores-unidad-estancias-diurnas/datos-utiles","https://imserso.es/aviso-legal"],
 ml:["Melilla","Imserso · Melilla","https://imserso.es/es/el-imserso/calidad/cartas-servicios/centros-sociales-mayores-unidad-estancias-diurnas/datos-utiles","https://imserso.es/aviso-legal"],
} as const;
type Code=keyof typeof registries;
const provincial="https://www.juntadeandalucia.es/organismos/serviciossocialesfamiliaseigualdad/areas/pensiones/centros-informacion/paginas/centros-";
function andalusianSource(id:string,province:string){
 return id.startsWith("P")?provincial+normalize(province)+".html":"https://www.juntadeandalucia.es/sites/default/files/inline-files/2026/06/RED_DE_CENTROS_DE_RESPIRO_FAMILIAR.pdf";
}
const modes={
 res:["Residencia","Residència",3],
 house:["Hogar residencia","Llar residència",3],
 day:["Centro de día","Centre de dia",4],
 home:["Vivienda con apoyo","Habitatge amb suport",12]
} as const;
export const target={
 neuro:["daño cerebral o enfermedad neurodegenerativa · mayores de 18 y menores de 55 años","dany cerebral o malaltia neurodegenerativa · majors de 18 i menors de 55 anys","dch"],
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
const islands:Record<string,string[]>={"Las Palmas":["Gran Canaria","Lanzarote","Fuerteventura"],"Santa Cruz de Tenerife":["Tenerife","La Palma","La Gomera","El Hierro"],"Illes Balears":["Ibiza","Mallorca","Menorca","Formentera"]};
const checkName=/[<>@�]|\b(?:vivienda|piso|tutelad[oa]|acogida|menores|refugio|hogar funcional|habitatge)\b/i;
const documents:Record<string,string>={
 "528036":"Can Blai","506319":"Sa Serra","573550":"Son Güells"
};
export function decode(code:Code,data:{imported:string;items:unknown[][]}):Item[]{
 const [region,org,url]=registries[code];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(data.imported)||!data.items.length)throw Error(code);
 const seen=new Set<string>();
 return data.items.map(row=>{
   const [id,name,mode,profile,province,town,county,address,phone,owner,capacity,lat,lon]=row as
     [string,string,keyof typeof modes,keyof typeof target,string,string,string,string,string,string,number|null,number?,number?];
   if(!/^[A-Z0-9]+$/.test(id)||seen.has(id)||!name||!town||!(provinces[region].length?provinces[region].includes(province):province===""&&town===region)||
    !Object.hasOwn(modes,mode)||!Object.hasOwn(target,profile))throw Error(code);
   if(code==="mad"&&(!/^C[0-9]+$/.test(id)||
      !(row.length===11||row.length===13&&typeof address==="string"&&!!address.trim()&&typeof lat==="number"&&typeof lon==="number"&&
        lat>39.8&&lat<41.2&&lon> -4.7&&lon< -3.0)||!["res","day"].includes(mode)||
      !["older","intellectual","physical","mental"].includes(profile)||typeof address!=="string"||
      typeof phone!=="string"||phone!==""&&!/^[89][0-9]{8}$/.test(phone)||
      capacity!==null&&(!Number.isInteger(capacity)||capacity<=0||capacity>=3000)))throw Error(code);
   if(["cv","and","cmr","cmd"].includes(code)){
     const validId=code==="cv"?new RegExp("^"+(mode==="res"?"R":"D")+"[0-9]+$").test(id):
       code==="and"?/^[AP][0-9]+$/.test(id):id.startsWith(code.toUpperCase())&&/^CM[RD][0-9A-F]{12}$/.test(id);
     const validPoint=code==="cv"&&row.length===13&&!!address&&typeof lat==="number"&&lat>37.8&&lat<40.9&&
       typeof lon==="number"&&lon> -1.6&&lon<0.6;
     if(!validId||profile!=="older"||!["res","day"].includes(mode)||owner!==""||
        (code==="cmd"&&mode!=="day")||((code==="and"||code==="cmr")&&mode!=="res")||
        (row.length!==11&&!validPoint)||typeof address!=="string"||(code==="and"&&address!=="")||
        typeof phone!=="string"||(phone!==""&&!/^[89][0-9]{8}$/.test(phone))||
        (capacity!==null&&(code!=="cv"||!Number.isInteger(capacity)||capacity<=0||capacity>=3000)))throw Error(code);
   }
   if(code==="ex"||code==="pv"){
     const basque=code==="pv";
     if(!id.startsWith(code.toUpperCase())||!/^(EX|PV)[A-F0-9]{12}$/.test(id)||profile!=="older"||
       owner!==""||typeof address!=="string"||typeof phone!=="string"||
       (phone!==""&&!/^[89][0-9]{8}$/.test(phone))||(!address&&!phone))throw Error(code);
     if(basque){
       if(mode!=="res"||row.length!==13||!address||phone||capacity===null||!Number.isInteger(capacity)||
          capacity<=0||capacity>=3000||typeof lat!=="number"||typeof lon!=="number"||
          !(lat>42.4&&lat<43.5&&lon> -3.55&&lon< -1.7))throw Error(code);
     }else if(row.length!==11||!["res","day"].includes(mode)||capacity!==null)throw Error(code);
   }
   if(["cn","ib","rj","ce","ml"].includes(code)){
     if(row.length!==11||!["res","day"].includes(mode)||owner!==""||capacity!==null||
        !id.startsWith(code.toUpperCase()+(mode==="res"?"R":"D"))||
        ![name,province,town,county,address,phone].every(s=>typeof s==="string"&&!checkName.test(s))||
        !name.trim()||!town.trim()||!/^9[0-9]{8}$/.test(phone)||(!address.trim()&&id!=="RJR08"))throw Error(code);
     if(code==="cn"||code==="ib"){
       if(!islands[province]?.includes(county))throw Error(code);
     }else if(county||profile!=="older")throw Error(code);
     if(code==="cn"&&(!/^CN[RD][A-F0-9]{12}$/.test(id)||!["older","disability"].includes(profile)||
        !phone.startsWith(province==="Las Palmas"?"928":"922")||!(province==="Las Palmas"?/35[0-9]{3}$/:/38[0-9]{3}$/).test(address)))throw Error(code);
     if(code==="ib"){
       const doc=id.slice(3);
       if(!Object.hasOwn(documents,doc)||!name.endsWith(documents[doc])||!phone.startsWith("971")||
          profile!==(doc==="573550"?"neuro":"older"))throw Error(code);
     }
     if(code==="rj"&&(!/^RJR0[1-8]$/.test(id)||!phone.startsWith("941")))throw Error(code);
     if(code==="ce"&&(id!=="CED01"||!phone.startsWith("956")))throw Error(code);
     if(code==="ml"&&(!["MLD01","MLD02","MLR02"].includes(id)||!phone.startsWith("952")))throw Error(code);
   }else if(profile==="neuro")throw Error(code);
   seen.add(id);
   const m=modes[mode],p=target[profile];
   const body=[m[0]+" · "+p[0],m[1]+" · "+p[1]];
   const guide=code==="ml"&&id.endsWith("02")?"https://imserso.es/documents/d/global/tcs2629_cpoli":
     code==="ib"?"https://www.caib.es/sites/centresiserveisfasd/f/"+id.slice(3):url;
   const step=code==="ce"||code==="ml"
     ?["Consulta con la Dirección Territorial del Imserso qué vía corresponde y si el servicio debe figurar en el programa individual de atención (PIA).","Consulta amb la Direcció Territorial de l’Imserso quina via correspon i si el servei ha de constar al programa individual d’atenció (PIA)."]
     :code==="ib"&&id.endsWith("506319")
     ?["Pide la extensión 66454 de Sa Serra. Confirma la modalidad, los horarios y cómo solicitar una visita.","Demana l’extensió 66454 de Sa Serra. Confirma la modalitat, els horaris i com sol·licitar una visita."]
     :mode==="home"?housing:phone?visit:contact;
   const keywords=normalize([name,...body,town,county,province,region,
    code==="ib"?"Baleares Balears "+(county==="Ibiza"?"Eivissa ":"")+(id.endsWith("506319")?"Sant Antoni de Portmany":id.endsWith("528036")?"Santa Eulària des Riu":"Palma de Mallorca"):"",
    code==="cn"?"Canàries "+(county==="Gran Canaria"?"Gran Canària":""):"",
    code==="ml"?"Imserso":code==="ce"?"Imserso":"",
    code==="pv"?("Euskadi "+(province==="Bizkaia"?"Vizcaya":province==="Álava"?"Araba":"Guipúzcoa")):"",
    region==="Cataluña"?"Catalunya":"",code==="cv"?"Comunidad Valenciana "+(province==="Alicante"?"Alacant":province==="Castellón"?"Castelló":""):"",address.match(/\b\d{5}\b/)?.[0],id,
    m[2]===3?"residencias residencies":m[2]===4?"centros de dia centres de dia":"viviendas habitatges",
    profile==="older"?"mayores geriatrica gent gran":profile==="memory"?"demencia":""
   ].join(" ")).replace(/[^a-z0-9]+/g," ");
   return {slug:"centro-"+code+"-"+id.toLowerCase(),register:id,specialty:profile,registry:code,keywords:" "+keywords+" ",
    title:[name,name],group:1,area:4,region,province,town,county,address,phone,owner,capacity:capacity??undefined,lat,lon,
    body,step,profiles:p[2],tags:"",categories:[m[2]],reviewed:data.imported,
    org,url:code==="and"?andalusianSource(id,province):code==="gal"?"https://ruepss.xunta.gal/XiacWeb/centros/publico/aCentroPublico.do?{actionForm.id_cent}="+id:guide};
 });
}
// Keep address matches outside RESES so that the original import can be refreshed independently.
export const icgc="https://www.icgc.cat/ca/Geoinformacio-i-mapes/Dades-i-productes/Geoinformacio-cartografica/Adreces";
export function locateCatalonia(items:Item[],data:unknown){
 if(!data||typeof data!=="object"||!("points" in data)||!data.points||
    typeof data.points!=="object"||Array.isArray(data.points))throw Error("cat-geo");
 const points=data.points as Record<string,unknown>;
 return items.map(e=>{
   if(e.registry!=="cat"||!e.register||!e.address||e.categories.includes(12)||
      !Object.hasOwn(points,e.register))return e;
   const point=points[e.register];
   if(!Array.isArray(point)||point.length!==4)return e;
   const [town,address,lat,lon]=point;
   if(e.town!==town||e.address!==address||typeof lat!=="number"||typeof lon!=="number"||
      !(lat>40.49&&lat<42.87&&lon>0.1&&lon<3.36))return e;
   return {...e,lat,lon};
 });
}

export async function loadServices(signal:AbortSignal){
 const codes=Object.keys(registries) as Code[];
 async function download(key:string){
   const res=await fetch("/centros/"+key+".json",{signal,credentials:"omit",referrerPolicy:"no-referrer"});
   if(!res.ok)throw Error(key);
   return res.json();
 }
 const geo=download("cat-geo").catch(()=>null);
 let missingPoints=false;
 const results=await Promise.allSettled(codes.map(async code=>{
   const items=decode(code,await download(code));
   if(code!=="cat")return items;
   try{return locateCatalonia(items,await geo)}
   catch{missingPoints=true;return items}
 }));
 const failed:string[]=codes.filter((_,i)=>results[i].status==="rejected").map(key=>key==="cmr"||key==="cmd"?registries[key][1]:registries[key][0]);
 if(missingPoints)failed.push("ICGC · Adreces de Catalunya");
 return {
   items:results.flatMap(result=>result.status==="fulfilled"?result.value:[]),
   failed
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
