import {facilities,Facility,info} from "@/app/orientacion-sociosanitaria/public-sites";
export const dynamicParams=false;
type Props={params:Promise<{id:string}>};
export function generateStaticParams(){return Array.from(facilities.keys(),id=>({id}))}
export async function generateMetadata({params}:Props){return info((await params).id,1)}
export default async function Page({params}:Props){return <Facility id={(await params).id} l={1}/>}
