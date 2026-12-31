import {normalize,type Item,roots} from "./catalog";
import points from "./municipal.json";

const slug=(s:string)=>normalize(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export function municipality(e:Item){
 if(e.region!=="Cataluña"||!e.town)return;
 return (points as Record<string,number[]>)[slug(e.town.split(", ").reverse().join(" ")).replaceAll("-","")];
}
function key(e:Item){
 if(!e.registry||!e.address||!e.phone||!e.owner||e.categories.includes(12))return;
 const address=slug(e.address).replace(/^(c|calle|carrer)-/,"").replace(/-i-/g,"-");
 const id=slug(e.title[0].split(/\(servei/i)[0])
   .split("-").filter(w=>!["servei","serveis","centro","centre","centres","gent","gran","tercera","edat","mayores","personas","geriatrica","geriatric","residencia","llar","assistida","residencial","estancias","diurnas","unidad","dia","per","a","de","la","el","d","l","del","les","los","i","para"].includes(w)).join("-");
 if(!id||id.length<3)return;
 const shared=[e.registry,e.province,e.town,e.owner,address,id];
 // Three separate RESES registrations verified at Pompeu Fabra, 48.
 if(e.registry==="cat"&&e.town==="Arenys de Mar"&&id==="itaca-arenys"&&["S03142","S03510","S05490"].includes(e.register||""))return shared.join("|");
 return [...shared,e.phone].join("|");
}
export function identify(data:Item[]){
 const groups=new Map<string,Item[]>();
 for(const e of data){
   const k=key(e);
   if(k){if(!groups.has(k))groups.set(k,[]);groups.get(k)!.push(e)}
 }
 const byId=new Map<string,Item[]>();
 const sites=new Map<string,Item[]>();
 for(const members of groups.values()){
   if(members.length<2||members.length>6||!members.some(e=>e.categories.includes(3)))continue;
   members.sort((a,b)=>a.categories[0]-b.categories[0]||a.slug.localeCompare(b.slug));
   const first=members[0];
   const path=slug(first.town+"-"+displayName(first)).slice(0,87)+"-"+first.slug;
   sites.set(path,members);
   for(const e of members)byId.set(e.slug,members);
 }
 return {byId,sites};
}
export function displayName(e:Item){
 return e.title[0].split(/\(servei/i)[0].trim();
}
export function sitePath(e:Item,l:number){
 return roots[l]+"centros/"+slug(e.town+"-"+displayName(e)).slice(0,87)+"-"+e.slug+"/";
}
export function collapse(data:Item[],groups:Map<string,Item[]>){
 const seen=new Set<string>();
 return data.filter(e=>{
   const id=groups.get(e.slug)?.[0].slug||e.slug;
   if(seen.has(id))return false;
   seen.add(id);return true;
 });
}
