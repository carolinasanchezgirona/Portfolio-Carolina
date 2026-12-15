// Isolated scheduled Worker. Only expiring signed JPEG delivery; publishing disabled by default.
const checks = ['clinical','sources','visual','orthography','originality','rights','ai_disclosure','media_transfer'];
const fail = code => { throw new Error(code); };
const request = (url, init = {}) => fetch(url, { ...init, signal: AbortSignal.timeout(20000), redirect: 'error' });
export function validateJob(job, env, now = Date.now()) {
  if (!job || !Array.isArray(job.image_urls) || job.image_urls.length < 1 || job.image_urls.length > 10) fail('INVALID_MEDIA_COUNT');
  if (typeof job.caption !== 'string' || !job.caption.trim() || Array.from(job.caption).length > 2200) fail('INVALID_CAPTION');
  if (!checks.every(key => job.quality_checks?.[key] === true)) fail('QUALITY_CHECKS_INCOMPLETE');
  const scheduled = Date.parse(job.scheduled_at);
  if (!Number.isFinite(scheduled) || scheduled > now || now - scheduled > 12*3600000) fail('OUTSIDE_PUBLICATION_WINDOW');
  if (new Set(job.image_urls).size !== job.image_urls.length) fail('DUPLICATE_IMAGE');
  const prefix = new URL(env.MEDIA_PREFIX);
  if (prefix.protocol !== 'https:' || !prefix.pathname.endsWith('/') || prefix.search || prefix.hash) fail('INVALID_MEDIA_PREFIX');
  for (const raw of job.image_urls) {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.origin !== prefix.origin || !url.pathname.startsWith(prefix.pathname) || url.username || url.password || url.search || url.hash) fail('UNTRUSTED_MEDIA_URL');
  }
}
function config(env) {
  if (!/^v\d+\.\d+$/.test(env.IG_API_VERSION || '') || !/^\d+$/.test(env.IG_USER_ID || '') || !env.IG_ACCESS_TOKEN || !env.EDITORIAL_DB || !env.MEDIA_BUCKET || !env.MEDIA_SIGNING_KEY || String(env.MEDIA_SIGNING_KEY).length < 32 || !env.MEDIA_PREFIX || env.IG_EXPECTED_USERNAME !== 'carolina_tupsicologa') fail('CONFIGURATION_INCOMPLETE');
  const prefix=new URL(env.MEDIA_PREFIX);
  if(prefix.protocol!=='https:' || prefix.pathname!=='/media/' || prefix.search || prefix.hash || prefix.username || prefix.password) fail('INVALID_MEDIA_PREFIX');
}
async function graph(env, path, method = 'GET', params = {}) {
  const url = new URL('https://graph.facebook.com/'+env.IG_API_VERSION+'/'+path);
  const init = {method,headers:{Authorization:'Bearer '+String(env.IG_ACCESS_TOKEN).trim()}};
  if (method === 'POST') { init.body = new URLSearchParams(params); }
  else for (const [k,v] of Object.entries(params)) url.searchParams.set(k,v);
  const response = await request(url,{...init,redirect:'manual'});
  const result = await response.json().catch(()=>({}));
  if (!response.ok || result.error) {
    const code = Number.isInteger(result.error?.code) ? '_'+result.error.code : '';
    fail('META_HTTP_'+response.status+code);
  }
  return result;
}
const numericId = value => { if (!/^\d+$/.test(String(value||''))) fail('META_MISSING_ID'); return String(value); };
async function patch(env,id,expected,body) {
  const keys=Object.keys(body);
  const allowed=new Set(['status','error_code','container_id','media_id','permalink']);
  if(!keys.length || keys.some(k=>!allowed.has(k))) fail('INVALID_QUEUE_PATCH');
  const sql='UPDATE instagram_editorial_queue SET '+keys.map(k=>k+' = ?').join(', ')+', updated_at = ? WHERE id = ? AND status = ?';
  const result=await env.EDITORIAL_DB.prepare(sql).bind(...keys.map(k=>body[k]),new Date().toISOString(),id,expected).run();
  return result.meta.changes===1;
}
async function ready(env,id) {
  for (let i=0;i<5;i++) {
    const r=await graph(env,id,'GET',{fields:'status_code'});
    if (r.status_code==='FINISHED') return;
    if (r.status_code!=='IN_PROGRESS') fail('META_CONTAINER_NOT_READY');
    if(i<4) await new Promise(resolve=>setTimeout(resolve,3000));
  }
  fail('META_CONTAINER_TIMEOUT');
}
// The bucket remains private. Only content-addressed editorial JPEGs can be
// retrieved with a valid short-lived HMAC signature; no list/upload HTTP route.
const encoder=new TextEncoder();
const mediaNamePattern=/^[a-f0-9]{64}\.jpg$/;
const toHex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const fromHex=hex=>Uint8Array.from(hex.match(/../g)||[],x=>parseInt(x,16));
async function signingKey(env) {
  if(typeof env.MEDIA_SIGNING_KEY!=='string' || env.MEDIA_SIGNING_KEY.length<32) fail('MEDIA_SIGNING_UNCONFIGURED');
  return crypto.subtle.importKey('raw',encoder.encode(env.MEDIA_SIGNING_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
function storedMediaName(raw,env) {
  const url=new URL(raw),prefix=new URL(env.MEDIA_PREFIX);
  if(url.origin!==prefix.origin || !url.pathname.startsWith(prefix.pathname) || url.search || url.hash) fail('UNTRUSTED_MEDIA_URL');
  const name=url.pathname.slice(prefix.pathname.length);
  if(!mediaNamePattern.test(name)) fail('INVALID_MEDIA_NAME');
  return name;
}
export async function signedMediaUrl(raw,env,now=Date.now()) {
  const name=storedMediaName(raw,env);
  const object=await env.MEDIA_BUCKET.head('editorial/'+name);
  if(!object || object.httpMetadata?.contentType!=='image/jpeg' || object.size<=0 || object.size>8*1024*1024) fail('INVALID_STORED_JPEG');
  const expires=String(Math.floor(now/1000)+3600);
  const signature=toHex(await crypto.subtle.sign('HMAC',await signingKey(env),encoder.encode(name+'|'+expires)));
  const url=new URL(raw);
  url.searchParams.set('expires',expires);
  url.searchParams.set('sig',signature);
  return url.href;
}
export async function serveMedia(request,env,now=Date.now()) {
  const reject=()=>new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
  try {
    if(!['GET','HEAD'].includes(request.method) || !env.MEDIA_BUCKET || !env.MEDIA_PREFIX) return reject();
    const url=new URL(request.url),prefix=new URL(env.MEDIA_PREFIX);
    if(url.origin!==prefix.origin || prefix.pathname!=='/media/' || !url.pathname.startsWith(prefix.pathname)) return reject();
    const name=url.pathname.slice(prefix.pathname.length),expires=url.searchParams.get('expires'),sig=url.searchParams.get('sig');
    if(!mediaNamePattern.test(name) || !/^\\d{10}$/.test(expires||'') || !/^[a-f0-9]{64}$/.test(sig||'') || url.searchParams.getAll('expires').length!==1 || url.searchParams.getAll('sig').length!==1) return reject();
    const current=Math.floor(now/1000);
    if(Number(expires)<current || Number(expires)>current+3600) return reject();
    if(!await crypto.subtle.verify('HMAC',await signingKey(env),fromHex(sig),encoder.encode(name+'|'+expires))) return reject();
    const object=request.method==='HEAD'?await env.MEDIA_BUCKET.head('editorial/'+name):await env.MEDIA_BUCKET.get('editorial/'+name);
    if(!object || object.httpMetadata?.contentType!=='image/jpeg' || object.size<=0 || object.size>8*1024*1024) return reject();
    return new Response(request.method==='HEAD'?null:object.body,{headers:{'Content-Type':'image/jpeg','Content-Length':String(object.size),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  } catch {return reject();}
}
export async function publishNext(env) {
  if(env.PUBLISH_ENABLED!=='true') return {status:'disabled'};
  config(env);
  // A stuck/ambiguous attempt blocks new publishing until reconciled by an operator.
  const unresolved=await env.EDITORIAL_DB.prepare("SELECT id FROM instagram_editorial_queue WHERE status IN ('publishing','needs_review','published_unverified') LIMIT 1").first();
  if(unresolved) return {status:'blocked_unresolved'};
  const row=await env.EDITORIAL_DB.prepare("SELECT * FROM instagram_editorial_queue WHERE status = 'queued' AND scheduled_at <= ? ORDER BY scheduled_at ASC LIMIT 1").bind(new Date().toISOString()).first();
  if(!row) return {status:'empty'};
  const job={...row,image_urls:JSON.parse(row.image_urls),quality_checks:JSON.parse(row.quality_checks)};
  if(!await patch(env,job.id,'queued',{status:'publishing',error_code:null})) return {status:'not_claimed'};
  let publishAttempted=false;
  let mediaId=null;
  try {
    validateJob(job,env);
    // Guard against accidental authorization to a different account.
    const profile=await graph(env,env.IG_USER_ID,'GET',{fields:'id,username'});
    if(String(profile.id)!==env.IG_USER_ID || profile.username?.toLowerCase()!==env.IG_EXPECTED_USERNAME) fail('ACCOUNT_MISMATCH');
    const deliveryUrls=await Promise.all(job.image_urls.map(url=>signedMediaUrl(url,env)));
    const carousel=job.image_urls.length>1;
    const children=[];
    for(const image_url of deliveryUrls) {
      const params=carousel?{image_url,is_carousel_item:'true'}:{image_url,caption:job.caption};
      const id=numericId((await graph(env,env.IG_USER_ID+'/media','POST',params)).id);
      await ready(env,id);
      children.push(id);
    }
    const container=carousel?numericId((await graph(env,env.IG_USER_ID+'/media','POST',{media_type:'CAROUSEL',children:children.join(','),caption:job.caption})).id):children[0];
    if(carousel) await ready(env,container);
    if(!await patch(env,job.id,'publishing',{container_id:container})) fail('QUEUE_CLAIM_LOST');
    // No automatic retries of media_publish: a network timeout may hide a successful post.
    publishAttempted=true;
    mediaId=numericId((await graph(env,env.IG_USER_ID+'/media_publish','POST',{creation_id:container})).id);
    if(!await patch(env,job.id,'publishing',{media_id:mediaId})) fail('QUEUE_CLAIM_LOST');
    const media=await graph(env,mediaId,'GET',{fields:'id,permalink,media_type'});
    if(String(media.id)!==mediaId || !media.permalink || !/^https:\/\/(www\.)?instagram\.com\//.test(media.permalink)) fail('META_VERIFICATION_FAILED');
    if(!await patch(env,job.id,'publishing',{status:'published',permalink:media.permalink})) fail('QUEUE_CLAIM_LOST');
    return {status:'published',id:job.id};
  } catch(e) {
    const error_code=/^[A-Z_0-9]+$/.test(e?.message||'')?e.message:'UNEXPECTED_ERROR';
    const status=mediaId?'published_unverified':publishAttempted?'needs_review':'blocked';
    await patch(env,job.id,'publishing',{status,error_code,...(mediaId?{media_id:mediaId}:{})});
    return {status,id:job.id,error_code};
  }
}
export default {
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    if(path.startsWith('/media/')) return serveMedia(request,env);
    if(path==='/' && request.method==='GET' && env.PUBLISH_ENABLED==='false') {
      return Response.json({estado:'PUBLICADOR INSTALADO',base_de_datos_vinculada:!!env.EDITORIAL_DB,almacen_vinculado:!!env.MEDIA_BUCKET,publicacion_automatica:false},{headers:{'Cache-Control':'no-store'}});
    }
    return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
  },
  async scheduled(_event,env,ctx) {ctx.waitUntil(publishNext(env).then(result=>console.log(JSON.stringify(result))));}
};
