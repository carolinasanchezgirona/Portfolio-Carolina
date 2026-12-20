// Isolated scheduled Worker. Only expiring signed JPEG delivery; publishing disabled by default.
const checks = ['clinical','sources','visual','orthography','originality','rights','ai_disclosure','media_transfer'];
const fail = code => { const error=new Error(code); error.editorialCode=true; throw error; };
// Cloudflare dates before 2026-12-22 may reject redirect:error before any I/O.
// manual is supported and never follows a redirect or forwards credentials.
const request = (url, init = {}) => fetch(url, { ...init, signal: AbortSignal.timeout(20000), redirect: 'manual' });
function safeFailure(error,stage) {
  const message=String(error?.message||'');
  const known=error?.editorialCode===true && /^[A-Z_0-9]{1,100}$/.test(message);
  const reason=/redirect/i.test(message)?'REDIRECT_RUNTIME_ERROR':/AbortSignal|timeout.*function/i.test(message)?'TIMEOUT_API_ERROR':/header/i.test(message)?'HEADER_RUNTIME_ERROR':'UNEXPECTED_ERROR';
  return {stage,error_code:known?message:reason,error_name:['TypeError','RangeError','TimeoutError','AbortError','SyntaxError','Error'].includes(error?.name)?error.name:'Error'};
}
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
// retrieved with a valid short-lived HMAC signature; no anonymous list/upload HTTP route.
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
    if(!mediaNamePattern.test(name) || !/^\d{10}$/.test(expires||'') || !/^[a-f0-9]{64}$/.test(sig||'') || url.searchParams.getAll('expires').length!==1 || url.searchParams.getAll('sig').length!==1) return reject();
    const current=Math.floor(now/1000);
    if(Number(expires)<current || Number(expires)>current+3600) return reject();
    if(!await crypto.subtle.verify('HMAC',await signingKey(env),fromHex(sig),encoder.encode(name+'|'+expires))) return reject();
    const object=request.method==='HEAD'?await env.MEDIA_BUCKET.head('editorial/'+name):await env.MEDIA_BUCKET.get('editorial/'+name);
    if(!object || object.httpMetadata?.contentType!=='image/jpeg' || object.size<=0 || object.size>8*1024*1024) return reject();
    return new Response(request.method==='HEAD'?null:object.body,{headers:{'Content-Type':'image/jpeg','Content-Length':String(object.size),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  } catch {return reject();}
}
export const madridDay = raw => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(raw));
export async function jobFingerprint(job) {
  const canonical=JSON.stringify([job.editorial_key,job.scheduled_at,job.caption,job.image_urls,checks.map(key=>job.quality_checks?.[key]===true)]);
  return toHex(await crypto.subtle.digest('SHA-256',encoder.encode(canonical)));
}
function parsedJob(row) {
  return {...row,image_urls:JSON.parse(row.image_urls),quality_checks:JSON.parse(row.quality_checks)};
}
export async function publishNext(env) {
  if(env.PUBLISH_ENABLED!=='true') return {status:'disabled'};
  config(env);
  // A stuck/ambiguous attempt blocks new publishing until reconciled by an operator.
  const unresolved=await env.EDITORIAL_DB.prepare("SELECT id FROM instagram_editorial_queue WHERE status IN ('publishing','needs_review','published_unverified') LIMIT 1").first();
  if(unresolved) return {status:'blocked_unresolved'};
  const row=await env.EDITORIAL_DB.prepare("SELECT * FROM instagram_editorial_queue WHERE status = 'queued' AND scheduled_at <= ? ORDER BY scheduled_at ASC LIMIT 1").bind(new Date().toISOString()).first();
  if(!row) return {status:'empty'};
  let job;
  try {job=parsedJob(row);} catch {
    await patch(env,row.id,'queued',{status:'blocked',error_code:'INVALID_STORED_JOB'});
    return {status:'blocked',id:row.id,error_code:'INVALID_STORED_JOB'};
  }
  if(!await patch(env,job.id,'queued',{status:'publishing',error_code:null})) return {status:'not_claimed'};
  let publishAttempted=false;
  let mediaId=null;
  let stage='VALIDATE';
  try {
    validateJob(job,env);
    if(job.editorial_key!=='ig-'+madridDay(Date.now()) || madridDay(job.scheduled_at)!==madridDay(Date.now())) fail('WRONG_PUBLICATION_DAY');
    // Guard against accidental authorization to a different account.
    stage='META_PROFILE';
    const profile=await graph(env,env.IG_USER_ID,'GET',{fields:'id,username'});
    if(String(profile.id)!==env.IG_USER_ID || profile.username?.toLowerCase()!==env.IG_EXPECTED_USERNAME) fail('ACCOUNT_MISMATCH');
    {
      stage='META_RECENT_FEED';
      const recent=await graph(env,env.IG_USER_ID+'/media','GET',{fields:'id,timestamp,permalink',limit:'25'});
      if(!Array.isArray(recent.data)) fail('ACCOUNT_CONTENT_NOT_VERIFIED');
      const today=madridDay(Date.now());
      if(recent.data.some(item=>!Number.isFinite(Date.parse(item.timestamp)))) fail('ACCOUNT_CONTENT_NOT_VERIFIED');
      if(recent.data.some(item=>madridDay(item.timestamp)===today)) fail('ACCOUNT_ALREADY_PUBLISHED_TODAY');
    }
    stage='SIGNED_MEDIA';
    const deliveryUrls=await Promise.all(job.image_urls.map(url=>signedMediaUrl(url,env)));
    const carousel=job.image_urls.length>1;
    const children=[];
    for(const image_url of deliveryUrls) {
      const params=carousel?{image_url,is_carousel_item:'true'}:{image_url,caption:job.caption};
      stage='META_MEDIA_CONTAINER';
      const id=numericId((await graph(env,env.IG_USER_ID+'/media','POST',params)).id);
      await ready(env,id);
      children.push(id);
    }
    stage='META_PARENT_CONTAINER';
    const container=carousel?numericId((await graph(env,env.IG_USER_ID+'/media','POST',{media_type:'CAROUSEL',children:children.join(','),caption:job.caption})).id):children[0];
    if(carousel) await ready(env,container);
    if(!await patch(env,job.id,'publishing',{container_id:container})) fail('QUEUE_CLAIM_LOST');
    // No automatic retries of media_publish: a network timeout may hide a successful post.
    stage='META_PUBLISH';
    publishAttempted=true;
    mediaId=numericId((await graph(env,env.IG_USER_ID+'/media_publish','POST',{creation_id:container})).id);
    if(!await patch(env,job.id,'publishing',{media_id:mediaId})) fail('QUEUE_CLAIM_LOST');
    stage='META_VERIFY_PUBLICATION';
    const media=await graph(env,mediaId,'GET',{fields:'id,permalink,media_type'});
    if(String(media.id)!==mediaId || !media.permalink || !/^https:\/\/(www\.)?instagram\.com\//.test(media.permalink)) fail('META_VERIFICATION_FAILED');
    if(!await patch(env,job.id,'publishing',{status:'published',permalink:media.permalink})) fail('QUEUE_CLAIM_LOST');
    return {status:'published',id:job.id,media_id:mediaId,permalink:media.permalink};
  } catch(e) {
    const diagnostic=safeFailure(e,stage),error_code=diagnostic.error_code;
    const status=mediaId?'published_unverified':publishAttempted?'needs_review':'blocked';
    await patch(env,job.id,'publishing',{status,error_code,...(mediaId?{media_id:mediaId}:{})});
    return {status,id:job.id,...diagnostic};
  }
}

// Separate producer credential; never expose tokens or allow anonymous writes.
const responseJson=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function intakeAuthorized(request,env) {
  const key=env.EDITORIAL_INGEST_KEY,header=request.headers.get('Authorization')||'';
  if(typeof key!=='string'||!/^[a-f0-9]{64}$/.test(key)||!/^Bearer [a-f0-9]{64}$/.test(header)) return false;
  const [a,b]=await Promise.all([key,header.slice(7)].map(x=>crypto.subtle.digest('SHA-256',encoder.encode(x))));
  const left=new Uint8Array(a),right=new Uint8Array(b);
  let diff=0; for(let i=0;i<left.length;i++) diff|=left[i]^right[i];
  return diff===0;
}
async function boundedBody(request,max) {
  const length=request.headers.get('Content-Length');
  if(length!==null&&(!/^\d+$/.test(length)||Number(length)>max)) fail('BODY_TOO_LARGE');
  if(!request.body) fail('EMPTY_BODY');
  const reader=request.body.getReader(), chunks=[];
  let size=0;
  try {
    for(;;) {
      const {done,value}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>max) { await reader.cancel(); fail('BODY_TOO_LARGE'); }
      chunks.push(value);
    }
  } finally {reader.releaseLock();}
  if(!size) fail('EMPTY_BODY');
  const out=new Uint8Array(size);
  let offset=0; for(const chunk of chunks){out.set(chunk,offset);offset+=chunk.byteLength;}
  return out;
}
async function jsonBody(request) {
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||'')) fail('JSON_REQUIRED');
  try {return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await boundedBody(request,32768)));}
  catch(e) {if(e?.message==='BODY_TOO_LARGE') throw e;fail('INVALID_JOB_JSON');}
}
async function findEditorialJob(env,key) {
  if(!/^[a-zA-Z0-9_-]{1,200}$/.test(key||'')) fail('INVALID_EDITORIAL_KEY');
  const row=await env.EDITORIAL_DB.prepare('SELECT * FROM instagram_editorial_queue WHERE editorial_key = ? LIMIT 1').bind(key).first();
  if(!row) fail('EDITORIAL_JOB_NOT_FOUND');
  return row;
}
export async function replaceDraft(env,body) {
  const required=['editorial_key','expected_fingerprint','caption','image_urls','quality_checks'];
  if(!body || typeof body!=='object' || Array.isArray(body) || Object.keys(body).length!==required.length || required.some(k=>!Object.hasOwn(body,k)) || !/^[a-f0-9]{64}$/.test(body.expected_fingerprint||'')) fail('INVALID_CORRECTION');
  const row=await findEditorialJob(env,body.editorial_key),old=parsedJob(row);
  if(row.status!=='draft' || row.container_id || row.media_id || row.permalink) fail('ONLY_UNATTEMPTED_DRAFT_CAN_CHANGE');
  if(await jobFingerprint(old)!==body.expected_fingerprint) fail('DRAFT_VERSION_CONFLICT');
  const quality=body.quality_checks;
  if(!quality || Object.keys(quality).length!==checks.length || checks.some(k=>typeof quality[k]!=='boolean')) fail('QUALITY_CHECKS_INVALID');
  const updated={...old,caption:body.caption,image_urls:body.image_urls,quality_checks:quality};
  validateJob(updated,env,Date.parse(row.scheduled_at));
  for(const image of updated.image_urls) await signedMediaUrl(image,env);
  const values=[updated.caption,JSON.stringify(updated.image_urls),JSON.stringify(quality),new Date().toISOString(),row.id,row.caption,row.image_urls,row.quality_checks,row.scheduled_at];
  const result=await env.EDITORIAL_DB.prepare("UPDATE instagram_editorial_queue SET caption = ?, image_urls = ?, quality_checks = ?, updated_at = ? WHERE id = ? AND status = 'draft' AND container_id IS NULL AND media_id IS NULL AND permalink IS NULL AND caption = ? AND image_urls = ? AND quality_checks = ? AND scheduled_at = ?").bind(...values).run();
  if(result.meta.changes!==1) fail('DRAFT_VERSION_CONFLICT');
  return {estado:'BORRADOR_CORREGIDO',editorial_key:updated.editorial_key,status:'draft',fingerprint:await jobFingerprint(updated),publicacion_automatica:env.PUBLISH_ENABLED==='true'};
}
export async function queueExisting(env,body) {
  if(env.PUBLISH_ENABLED!=='true') fail('AUTOMATIC_PUBLISHING_NOT_ENABLED');
  if(!body || typeof body!=='object' || Object.keys(body).length!==2 || !/^[a-f0-9]{64}$/.test(body.fingerprint||'')) fail('INVALID_QUEUE_REQUEST');
  const row=await findEditorialJob(env,body.editorial_key),job=parsedJob(row);
  if(await jobFingerprint(job)!==body.fingerprint) fail('CONTENT_VERSION_CONFLICT');
  if(row.status==='published' && row.media_id && row.permalink) return {status:'published',media_id:row.media_id,permalink:row.permalink};
  if(!['draft','queued'].includes(row.status) || row.container_id || row.media_id || row.permalink) fail('QUEUE_REQUIRES_UNATTEMPTED_CONTENT');
  if(job.editorial_key!=='ig-'+madridDay(job.scheduled_at) || madridDay(job.scheduled_at)<madridDay(Date.now())) fail('WRONG_PUBLICATION_DAY');
  validateJob(job,env,Date.parse(job.scheduled_at));
  for(const image of job.image_urls) await signedMediaUrl(image,env);
  if(row.status==='draft' && !await patch(env,row.id,'draft',{status:'queued',error_code:null})) fail('QUEUE_CLAIM_LOST');
  return {estado:'EN_COLA_VERIFICADO',editorial_key:job.editorial_key,status:'queued',fingerprint:body.fingerprint,publicacion_automatica:true};
}
// Private read-only preflight: no D1/R2 writes and no Meta POST or containers.
export async function diagnoseJob(env,key) {
  let stage='CONFIGURATION',legacy_redirect_error_supported=false;
  const passed=[];
  try {
    config(env);
    try {new Request('https://graph.facebook.com/',{redirect:'error'});legacy_redirect_error_supported=true;} catch {}
    stage='LOAD_JOB';
    const row=await findEditorialJob(env,key),job=parsedJob(row);
    stage='VALIDATE';
    validateJob(job,env);
    if(key!=='ig-'+madridDay(Date.now()) || madridDay(job.scheduled_at)!==madridDay(Date.now())) fail('WRONG_PUBLICATION_DAY');
    passed.push(stage);
    stage='META_PROFILE';
    const profile=await graph(env,env.IG_USER_ID,'GET',{fields:'id,username'});
    if(String(profile.id)!==env.IG_USER_ID || profile.username?.toLowerCase()!==env.IG_EXPECTED_USERNAME) fail('ACCOUNT_MISMATCH');
    passed.push(stage);
    stage='META_RECENT_FEED';
    const recent=await graph(env,env.IG_USER_ID+'/media','GET',{fields:'id,timestamp,permalink',limit:'25'});
    if(!Array.isArray(recent.data)||recent.data.some(item=>!Number.isFinite(Date.parse(item.timestamp)))) fail('ACCOUNT_CONTENT_NOT_VERIFIED');
    if(recent.data.some(item=>madridDay(item.timestamp)===madridDay(Date.now()))) fail('ACCOUNT_ALREADY_PUBLISHED_TODAY');
    passed.push(stage);
    stage='SIGNED_MEDIA';
    for(const raw of job.image_urls) {
      const signed=await signedMediaUrl(raw,env);
      if((await serveMedia(new Request(signed,{method:'HEAD'}),env)).status!==200) fail('SIGNED_MEDIA_NOT_VERIFIED');
    }
    passed.push(stage);
    return {estado:'PREFLIGHT_VERIFICADO',diagnostics_revision:'diag-2',editorial_key:key,read_only:true,passed,legacy_redirect_error_supported};
  } catch(error) {
    return {estado:'PREFLIGHT_BLOQUEADO',diagnostics_revision:'diag-2',editorial_key:key,read_only:true,passed,legacy_redirect_error_supported,...safeFailure(error,stage)};
  }
}
export async function recoverBlocked(env,body) {
  if(env.PUBLISH_ENABLED!=='true') fail('AUTOMATIC_PUBLISHING_NOT_ENABLED');
  if(!body || Object.keys(body).length!==2 || !/^[a-f0-9]{64}$/.test(body.fingerprint||'')) fail('INVALID_RECOVERY_REQUEST');
  const row=await findEditorialJob(env,body.editorial_key),job=parsedJob(row);
  if(await jobFingerprint(job)!==body.fingerprint) fail('CONTENT_VERSION_CONFLICT');
  if(row.status!=='blocked' || row.error_code!=='UNEXPECTED_ERROR' || row.container_id || row.media_id || row.permalink) fail('RECOVERY_REQUIRES_PREPUBLICATION_RUNTIME_FAILURE');
  const preflight=await diagnoseJob(env,body.editorial_key);
  if(preflight.estado!=='PREFLIGHT_VERIFICADO') fail('RECOVERY_PREFLIGHT_FAILED');
  const changed=await env.EDITORIAL_DB.prepare("UPDATE instagram_editorial_queue SET status = 'queued', error_code = NULL, updated_at = ? WHERE id = ? AND status = 'blocked' AND error_code = 'UNEXPECTED_ERROR' AND container_id IS NULL AND media_id IS NULL AND permalink IS NULL AND caption = ? AND image_urls = ? AND quality_checks = ? AND scheduled_at = ?").bind(new Date().toISOString(),row.id,row.caption,row.image_urls,row.quality_checks,row.scheduled_at).run();
  if(changed.meta.changes!==1) fail('QUEUE_CLAIM_LOST');
  return {status:'queued',editorial_key:body.editorial_key,fingerprint:body.fingerprint};
}
// Independent, read-only infrastructure checks. No editorial job is selected,
// modified or retried; Meta is only contacted with GET and media with HEAD.
export async function infrastructureDiagnostics(env) {
  const results={};
  const probe=async(name,stage,fn)=>{
    try { await fn(); results[name]={ok:true}; }
    catch(error) { results[name]={ok:false,...safeFailure(error,stage)}; }
  };
  await probe('configuration','CONFIGURATION',async()=>config(env));
  if(!results.configuration.ok) return {mode:'read_only',results};
  await probe('meta_profile','META_PROFILE',async()=>{
    const profile=await graph(env,env.IG_USER_ID,'GET',{fields:'id,username'});
    if(String(profile.id)!==env.IG_USER_ID || profile.username?.toLowerCase()!==env.IG_EXPECTED_USERNAME) fail('ACCOUNT_MISMATCH');
  });
  await probe('meta_feed_read','META_RECENT_FEED',async()=>{
    const feed=await graph(env,env.IG_USER_ID+'/media','GET',{fields:'id,timestamp',limit:'1'});
    if(!Array.isArray(feed.data)||feed.data.some(item=>!Number.isFinite(Date.parse(item.timestamp)))) fail('ACCOUNT_CONTENT_NOT_VERIFIED');
  });
  let signed, object;
  await probe('r2_lookup_and_sign','R2_SIGN',async()=>{
    const listing=await env.MEDIA_BUCKET.list({limit:10,prefix:'editorial/'});
    object=listing.objects.find(item=>item.key.startsWith('editorial/')&&mediaNamePattern.test(item.key.slice('editorial/'.length)));
    if(!object) fail('NO_EDITORIAL_JPEG_SAMPLE');
    signed=await signedMediaUrl(new URL(object.key.slice('editorial/'.length),env.MEDIA_PREFIX).href,env);
  });
  if(results.r2_lookup_and_sign.ok) {
    await probe('r2_signed_read','R2_INTERNAL_HEAD',async()=>{
      const response=await serveMedia(new Request(signed,{method:'HEAD'}),env);
      if(!response.ok||response.headers.get('Content-Type')!=='image/jpeg'||response.headers.get('Content-Length')!==String(object.size)) fail('SIGNED_MEDIA_NOT_VERIFIED');
    });
    await probe('r2_external_delivery','R2_EXTERNAL_HEAD',async()=>{
      const response=await request(signed,{method:'HEAD'});
      if(!response.ok) fail('MEDIA_HTTP_'+response.status);
      if(response.headers.get('Content-Type')!=='image/jpeg'||response.headers.get('Content-Length')!==String(object.size)) fail('SIGNED_MEDIA_NOT_VERIFIED');
    });
  }
  return {mode:'read_only',results};
}
async function editorialIntake(request,env) {
  if(!await intakeAuthorized(request,env)) return responseJson({error:'NOT_AUTHORIZED'},401);
  try {
    config(env);
    const url=new URL(request.url);
    const prefix=new URL(env.MEDIA_PREFIX);
    if(url.origin!==prefix.origin) return responseJson({error:'WRONG_ORIGIN'},403);
    if(url.pathname==='/editorial/diagnostics'&&request.method==='GET'){
      const report=await infrastructureDiagnostics(env);
      return responseJson(report,Object.values(report.results).every(x=>x.ok)?200:503);
    }
    if(url.pathname==='/editorial/diagnose'&&request.method==='GET') return responseJson(await diagnoseJob(env,url.searchParams.get('editorial_key')));
    if(url.pathname==='/editorial/recover'&&request.method==='POST') return responseJson(await recoverBlocked(env,await jsonBody(request)));
    if(url.pathname==='/editorial/jobs'&&request.method==='GET') {
      const row=await findEditorialJob(env,url.searchParams.get('editorial_key')),job=parsedJob(row);
      return responseJson({editorial_key:job.editorial_key,scheduled_at:job.scheduled_at,caption:job.caption,image_urls:job.image_urls,quality_checks:job.quality_checks,status:job.status,container_id:job.container_id,media_id:job.media_id,permalink:job.permalink,error_code:job.error_code,fingerprint:await jobFingerprint(job)});
    }
    if(url.pathname==='/editorial/jobs'&&request.method==='PATCH') return responseJson(await replaceDraft(env,await jsonBody(request)));
    if(url.pathname==='/editorial/queue'&&request.method==='POST') return responseJson(await queueExisting(env,await jsonBody(request)));
    if(url.pathname==='/editorial/publish-once') return responseJson({error:'REPLACED_BY_DAILY_QUEUE'},410);
    if(url.pathname==='/editorial/health'&&request.method==='GET'){
      const db=await env.EDITORIAL_DB.prepare("SELECT COUNT(*) AS n FROM instagram_editorial_queue").first();
      await env.MEDIA_BUCKET.list({limit:1,prefix:'editorial/'});
      await signingKey(env);
      return responseJson({estado:'INFRAESTRUCTURA_VERIFICADA',version:'daily-1',diagnostics_revision:'diag-2',base_de_datos:true,almacen:true,firma_configurada:true,publicaciones_registradas:db.n,publicacion_automatica:env.PUBLISH_ENABLED==='true'});
    }
    if(url.pathname==='/editorial/image'&&request.method==='POST') {
      if(request.headers.get('Content-Type')!=='image/jpeg') return responseJson({error:'JPEG_REQUIRED'},415);
      const bytes=await boundedBody(request,8*1024*1024);
      if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217) fail('INVALID_JPEG_SIGNATURE');
      const name=toHex(await crypto.subtle.digest('SHA-256',bytes))+'.jpg';
      const key='editorial/'+name;
      await env.MEDIA_BUCKET.put(key,bytes,{httpMetadata:{contentType:'image/jpeg'},onlyIf:{etagDoesNotMatch:'*'}});
      const object=await env.MEDIA_BUCKET.head(key);
      if(!object||object.size!==bytes.length||object.httpMetadata?.contentType!=='image/jpeg') fail('MEDIA_WRITE_NOT_VERIFIED');
      return responseJson({estado:'IMAGEN_GUARDADA',url:new URL(name,env.MEDIA_PREFIX).href});
    }
    if(url.pathname==='/editorial/jobs'&&request.method==='POST') {
      if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||'')) return responseJson({error:'JSON_REQUIRED'},415);
      let job;
      try{job=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await boundedBody(request,32768)));}catch{fail('INVALID_JOB_JSON');}
      if(!job||typeof job!=='object'||Array.isArray(job)) fail('INVALID_JOB');
      if(!/^[a-zA-Z0-9_-]{1,200}$/.test(job.editorial_key||'')) fail('INVALID_EDITORIAL_KEY');
      if(!['draft','queued'].includes(job.status)) fail('INVALID_STATUS');
      if(job.status==='queued' && env.PUBLISH_ENABLED!=='true') fail('AUTOMATIC_PUBLISHING_NOT_ENABLED');
      if(typeof job.scheduled_at!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(job.scheduled_at)) fail('UTC_TIMESTAMP_REQUIRED');
      const timestamp=Date.parse(job.scheduled_at),now=Date.now();
      if(!Number.isFinite(timestamp)||new Date(timestamp).toISOString()!==job.scheduled_at||timestamp<now||timestamp>now+30*86400000) fail('INVALID_SCHEDULE');
      if(job.status==='queued' && (job.editorial_key!=='ig-'+madridDay(timestamp) || madridDay(timestamp)<madridDay(now))) fail('WRONG_PUBLICATION_DAY');
      // Reuse publication validation at the intended publication time, but allow
      // incomplete checks only for drafts. Producer must actually verify each check.
      if(job.status==='queued'&&!checks.every(key=>job.quality_checks?.[key]===true)) fail('QUALITY_CHECKS_INCOMPLETE');
      const quality=Object.fromEntries(checks.map(key=>[key,job.quality_checks?.[key]===true]));
      validateJob({...job,quality_checks:Object.fromEntries(checks.map(key=>[key,true]))},env,timestamp);
      for(const image of job.image_urls){
        const name=storedMediaName(image,env),object=await env.MEDIA_BUCKET.head('editorial/'+name);
        if(!object||object.size<=0||object.size>8*1024*1024||object.httpMetadata?.contentType!=='image/jpeg') fail('INVALID_STORED_JPEG');
      }
      const values=[job.editorial_key,job.scheduled_at,job.caption,JSON.stringify(job.image_urls),JSON.stringify(quality),job.status];
      // Never overwrite an existing queued or published item or silently replace a slot.
      const result=await env.EDITORIAL_DB.prepare("INSERT INTO instagram_editorial_queue (id,editorial_key,scheduled_at,caption,image_urls,quality_checks,status,updated_at,created_at) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING").bind(crypto.randomUUID(),...values,new Date(now).toISOString(),new Date(now).toISOString()).run();
      if(result.meta.changes!==1) return responseJson({error:'DUPLICATE_KEY_OR_SLOT'},409);
      return responseJson({estado:'CONTENIDO_REGISTRADO',editorial_key:job.editorial_key,status:job.status,publicacion_automatica:env.PUBLISH_ENABLED==='true'},201);
    }
    return responseJson({error:'NOT_FOUND'},404);
  }catch(e){const code=/^[A-Z_0-9]+$/.test(e?.message||'')?e.message:'EDITORIAL_OPERATION_FAILED';return responseJson({error:code},400);}
}

export default {
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    if(path.startsWith('/editorial/')) return editorialIntake(request,env);
    if(path.startsWith('/media/')) return serveMedia(request,env);
    if(path==='/' && request.method==='GET') {
      return Response.json({estado:env.PUBLISH_ENABLED==='true'?'PUBLICADOR AUTOMATICO ACTIVADO':'PUBLICADOR INSTALADO',version:'daily-1',diagnostics_revision:'diag-2',base_de_datos_vinculada:!!env.EDITORIAL_DB,almacen_vinculado:!!env.MEDIA_BUCKET,publicacion_automatica:env.PUBLISH_ENABLED==='true'},{headers:{'Cache-Control':'no-store'}});
    }
    return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
  },
  async scheduled(_event,env,ctx) {
    if(env.DIAGNOSTICS_ENABLED==='true'){
      if(env.PUBLISH_ENABLED!=='false') {
        console.log(JSON.stringify({mode:'read_only',error_code:'DIAGNOSTICS_REQUIRES_PUBLICATION_DISABLED'}));
        return;
      }
      ctx.waitUntil(infrastructureDiagnostics(env).then(result=>console.log(JSON.stringify(result))).catch(error=>console.error(JSON.stringify(safeFailure(error,'DIAGNOSTICS')))));
      return;
    }
    ctx.waitUntil(publishNext(env).then(result=>console.log(JSON.stringify(result))).catch(error=>console.error(JSON.stringify(safeFailure(error,'SCHEDULED')))));
  }
};