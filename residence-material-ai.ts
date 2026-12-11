// Retired at the owner's request. Keep the compatibility export for older callers.
type AiEnv={OPENAI_API_KEY?:string;OPENAI_TEXT_MODEL?:string;OPENAI_CLINICAL_MODEL?:string};
export async function residenceMaterialAi(_request:Request,_env:AiEnv,_verifyOwner:(request:Request)=>Promise<boolean>):Promise<Response>{
 return new Response(JSON.stringify({error:"La IA clínica está desactivada. La edición manual permanece disponible."}),{status:410,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
}
