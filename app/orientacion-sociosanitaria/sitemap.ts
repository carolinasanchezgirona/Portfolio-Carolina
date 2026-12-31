import {catalog,roots} from "./catalog";
import {facilities} from "./public-sites";
import {sitePath} from "./sites";
export const dynamic="force-static";
export default function sitemap(){
 const base="https://carolinasanchezgirona.com";
 return [
  ...catalog.flatMap(e=>roots.map(root=>({url:base+root+e.slug+"/",lastModified:new Date(e.reviewed)}))),
  ...Array.from(facilities.values()).flatMap(([e])=>[0,1].map(l=>({url:base+sitePath(e,l),lastModified:new Date(e.reviewed)})))
 ];
}
