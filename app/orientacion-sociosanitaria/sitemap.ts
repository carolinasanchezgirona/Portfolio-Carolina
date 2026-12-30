import {catalog,roots} from "./catalog";
export const dynamic="force-static";
export default function sitemap(){
 return catalog.flatMap(e=>roots.map(root=>({url:"https://carolinasanchezgirona.com"+root+e.slug+"/",lastModified:new Date(e.reviewed)})));
}
