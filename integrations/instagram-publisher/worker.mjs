// Isolated scheduled Worker. No public API; publishing disabled by default.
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
  if (!/^v\d+\.\d+$/.test(env.IG_API_VERSION || '') || !/^\d+$/.test(env.IG_USER_ID || '') || !env.IG_ACCESS_TOKEN || !env.EDITORIAL_DB || !env.MEDIA_PREFIX || env.IG_EXPECTED_USERNAME !== 'carolina_tupsicologa') fail('CONFIGURATION_INCOMPLETE');
}
async function graph(env, path, method = 'GET', params = {}) {
  const url = new URL('https://graph.facebook.com/'+env.IG_API_VERSION+'/'+path);
  const init = {method,headers:{Authorization:'Bearer '+String(env.IG_ACCESS_TOKEN).trim()}};
  if (method === 'POST') { init.body = new URLSearchParams(params); }
  else for (const [k,v] of Object.entries(params)) url.searchParams.set(k,v);
  const response = await request(url,init);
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
async function preflightMedia(raw) {
  const r=await request(raw,{method:'HEAD'});
  const length=Number(r.headers.get('content-length'));
  if (!r.ok || r.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='image/jpeg' || !Number.isFinite(length) || length<=0 || length>8*1024*1024) fail('MEDIA_NOT_PUBLIC_JPEG');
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
    for(const url of job.image_urls) await preflightMedia(url);
    const carousel=job.image_urls.length>1;
    const children=[];
    for(const image_url of job.image_urls) {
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
  async fetch() {return new Response('Not found',{status:404});},
  async scheduled(_event,env,ctx) {ctx.waitUntil(publishNext(env).then(result=>console.log(JSON.stringify(result))));}
};
