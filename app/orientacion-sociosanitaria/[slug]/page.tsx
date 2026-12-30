import Detail,{meta} from "../detail";
import {catalog} from "../catalog";
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return catalog.map(({slug})=>({slug}))}
export async function generateMetadata({params}:Props){return meta((await params).slug,0)}
export default async function Page({params}:Props){return <Detail slug={(await params).slug} l={0}/>}
