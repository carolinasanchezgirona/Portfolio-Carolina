import {notFound} from "next/navigation";
import CatalanService,{catalanMetadata} from "../catalan-service";
import {psychologyPages} from "../psychology-pages";
export const dynamicParams=false;
export function generateStaticParams(){return psychologyPages.map(data=>({topic:data.slug}));}
export async function generateMetadata({params}:{params:Promise<{topic:string}>}){const {topic}=await params;const data=psychologyPages.find(d=>d.slug===topic);if(!data)notFound();return catalanMetadata(data);}
export default async function Page({params}:{params:Promise<{topic:string}>}){const {topic}=await params;const data=psychologyPages.find(d=>d.slug===topic);if(!data)notFound();return <CatalanService data={data}/>;}
