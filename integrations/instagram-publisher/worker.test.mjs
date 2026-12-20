import test from 'node:test';
import assert from 'node:assert/strict';
import {validateJob,publishNext} from './worker.mjs';
const now=Date.parse('2026-12-15T09:00:00Z');
const env={MEDIA_PREFIX:'https://assets.example.com/editorial/'};
const job={scheduled_at:'2026-12-15T08:00:00Z',caption:'Una prueba.',image_urls:['https://assets.example.com/editorial/a.jpg'],quality_checks:Object.fromEntries(['clinical','sources','visual','orthography','originality','rights','ai_disclosure','media_transfer'].map(k=>[k,true]))};
test('disabled by default without network or credentials',async()=>assert.deepEqual(await publishNext({}),{status:'disabled'}));
test('valid photo',()=>assert.doesNotThrow(()=>validateJob(job,env,now)));
test('quality incomplete blocks',()=>assert.throws(()=>validateJob({...job,quality_checks:{}},env,now),/QUALITY_CHECKS_INCOMPLETE/));
test('other host blocks',()=>assert.throws(()=>validateJob({...job,image_urls:['https://wrong.example.com/editorial/a.jpg']},env,now),/UNTRUSTED_MEDIA_URL/));
test('outside editorial folder blocks',()=>assert.throws(()=>validateJob({...job,image_urls:['https://assets.example.com/clinical/a.jpg']},env,now),/UNTRUSTED_MEDIA_URL/));
test('duplicate slides block',()=>assert.throws(()=>validateJob({...job,image_urls:[job.image_urls[0],job.image_urls[0]]},env,now),/DUPLICATE_IMAGE/));
test('future and stale jobs block',()=>{assert.throws(()=>validateJob(job,env,now-7200000),/OUTSIDE_PUBLICATION_WINDOW/);assert.throws(()=>validateJob(job,env,now+86400000),/OUTSIDE_PUBLICATION_WINDOW/);});
test('enabled without credentials fails closed',async()=>assert.rejects(()=>publishNext({PUBLISH_ENABLED:'true'}),/CONFIGURATION_INCOMPLETE/));

import worker from './worker.mjs';
test('anonymous intake denied before touching bindings',async()=>{
  for(const path of ['/editorial/health','/editorial/image','/editorial/jobs']){
    const res=await worker.fetch(new Request('https://example.com'+path),{});
    assert.equal(res.status,401);
  }
});
test('wrong editorial credential denied',async()=>{
  const res=await worker.fetch(new Request('https://example.com/editorial/health',{headers:{Authorization:'Bearer '+'b'.repeat(64)}}),{EDITORIAL_INGEST_KEY:'a'.repeat(64)});
  assert.equal(res.status,401);
});
test('authorized intake fails closed without config',async()=>{
  const key='a'.repeat(64);
  const res=await worker.fetch(new Request('https://example.com/editorial/health',{headers:{Authorization:'Bearer '+key}}),{EDITORIAL_INGEST_KEY:key});
  assert.equal(res.status,400);
  assert.equal((await res.json()).error,'CONFIGURATION_INCOMPLETE');
});

import {signedMediaUrl,serveMedia,infrastructureDiagnostics,madridDay,queueExisting,recoverBlocked} from './worker.mjs';
test('signed R2 JPEG is served and tampering is denied',async()=>{
  const bytes=new Uint8Array([255,216,255,217]);
  const object={size:bytes.length,httpMetadata:{contentType:'image/jpeg'},body:bytes};
  const mediaEnv={MEDIA_PREFIX:'https://assets.example.com/media/',MEDIA_SIGNING_KEY:'a'.repeat(64),MEDIA_BUCKET:{head:async()=>object,get:async()=>object}};
  const url=await signedMediaUrl(mediaEnv.MEDIA_PREFIX+'a'.repeat(64)+'.jpg',mediaEnv,now);
  const response=await serveMedia(new Request(url),mediaEnv,now);
  assert.equal(response.status,200);
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()),bytes);
  const tampered=new URL(url);tampered.searchParams.set('sig','0'.repeat(64));
  assert.equal((await serveMedia(new Request(tampered),mediaEnv,now)).status,404);
  assert.equal((await serveMedia(new Request(url),mediaEnv,now+3601000)).status,404);
});
test('missing R2 image fails before publication',async()=>{
  const mediaEnv={MEDIA_PREFIX:'https://assets.example.com/media/',MEDIA_SIGNING_KEY:'a'.repeat(64),MEDIA_BUCKET:{head:async()=>null}};
  await assert.rejects(()=>signedMediaUrl(mediaEnv.MEDIA_PREFIX+'a'.repeat(64)+'.jpg',mediaEnv,now),/INVALID_STORED_JPEG/);
});

test('authenticated diagnostics use only GET and HEAD and never publish',async()=>{
  const original=globalThis.fetch;
  const key='a'.repeat(64), name='b'.repeat(64)+'.jpg';
  const object={key:'editorial/'+name,size:4,httpMetadata:{contentType:'image/jpeg'}};
  const e={IG_API_VERSION:'v27.0',IG_USER_ID:'123',IG_ACCESS_TOKEN:'test-only',IG_EXPECTED_USERNAME:'carolina_tupsicologa',EDITORIAL_INGEST_KEY:key,MEDIA_SIGNING_KEY:key,MEDIA_PREFIX:'https://assets.example.com/media/',EDITORIAL_DB:{},MEDIA_BUCKET:{list:async()=>({objects:[object]}),head:async()=>object}};
  const calls=[];
  globalThis.fetch=async(url,init)=>{
    calls.push(init.method);
    assert.equal(init.redirect,'manual');
    if(new URL(url).hostname==='graph.facebook.com') {
      assert.equal(init.headers.Authorization,'Bearer test-only');
      return Response.json(new URL(url).pathname.endsWith('/media')?{data:[]}:{id:'123',username:'carolina_tupsicologa'});
    }
    return new Response(null,{headers:{'Content-Type':'image/jpeg','Content-Length':'4'}});
  };
  try{
    const req=()=>new Request('https://assets.example.com/editorial/diagnostics',{headers:{Authorization:'Bearer '+key}});
    const res=await worker.fetch(req(),e);
    assert.equal(res.status,200);
    assert.deepEqual(calls,['GET','GET','HEAD']);
    assert.deepEqual((await res.json()).results,{configuration:{ok:true},meta_profile:{ok:true},meta_feed_read:{ok:true},r2_lookup_and_sign:{ok:true},r2_signed_read:{ok:true},r2_external_delivery:{ok:true}});
    globalThis.fetch=async()=>{throw new TypeError('secret test-only');};
    const failed=await worker.fetch(req(),e);
    assert.equal(failed.status,503);
    const failure=await failed.json();
    assert.equal(failure.results.meta_profile.stage,'META_PROFILE');
    assert.equal(failure.results.meta_profile.error_code,'UNEXPECTED_ERROR');
    assert.ok(!JSON.stringify(failure).includes('secret'));
    assert.ok(!JSON.stringify(failure).includes('test-only'));
  }finally{globalThis.fetch=original;}
});
test('anonymous diagnostics denied',async()=>{
  assert.equal((await worker.fetch(new Request('https://assets.example.com/editorial/diagnostics'),{})).status,401);
});

test('Madrid daily key handles timezone boundary',()=>assert.equal(madridDay('2026-12-19T23:30:00Z'),'2026-12-20'));
test('disabled publication cannot queue or recover',async()=>{
  await assert.rejects(()=>queueExisting({PUBLISH_ENABLED:'false'},{}),/AUTOMATIC_PUBLISHING_NOT_ENABLED/);
  await assert.rejects(()=>recoverBlocked({PUBLISH_ENABLED:'false'},{}),/AUTOMATIC_PUBLISHING_NOT_ENABLED/);
});
test('diagnostic cron requires explicit disable and never publishes',async()=>{
  const orig=console.log;const logs=[];console.log=(s)=>logs.push(JSON.parse(s));
  try{
    await worker.scheduled({}, {DIAGNOSTICS_ENABLED:'true',PUBLISH_ENABLED:'true'}, {waitUntil(){assert.fail('must not proceed')}});
    assert.equal(logs[0].error_code,'DIAGNOSTICS_REQUIRES_PUBLICATION_DISABLED');
    let promise;
    await worker.scheduled({}, {DIAGNOSTICS_ENABLED:'true',PUBLISH_ENABLED:'false'}, {waitUntil(p){promise=p}});
    await promise;
    assert.equal(logs[1].results.configuration.ok,false);
  }finally{console.log=orig}
});
test('missing sample fails independently of Meta and never writes',async()=>{
  const orig=globalThis.fetch; const calls=[];
  globalThis.fetch=async (url,init)=>{calls.push(init.method);return Response.json(new URL(url).pathname.endsWith('/media')?{data:[]}:{id:'123',username:'carolina_tupsicologa'})};
  try{
    const r=await infrastructureDiagnostics({IG_API_VERSION:'v27.0',IG_USER_ID:'123',IG_ACCESS_TOKEN:'test-only',IG_EXPECTED_USERNAME:'carolina_tupsicologa',MEDIA_SIGNING_KEY:'a'.repeat(64),MEDIA_PREFIX:'https://assets.example.com/media/',EDITORIAL_DB:{},MEDIA_BUCKET:{list:async()=>({objects:[]})}});
    assert.deepEqual(calls,['GET','GET']);assert.equal(r.results.r2_lookup_and_sign.error_code,'NO_EDITORIAL_JPEG_SAMPLE');assert.equal(r.results.meta_profile.ok,true);
  }finally{globalThis.fetch=orig}
});
