import { ensureSecureRandom } from '../src/feedback/secureRandom';
import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto, randomBytes, createDecipheriv, createPublicKey, verify } from 'node:crypto';
import { hex, unhex, pack, unpack, packReply, unpackReply, pairing, parsePairing, derive, topic, Message } from '../src/feedback/protocol';
import { ingest, Inbox } from '../scripts/feedback';
import { poll, publish } from '../src/feedback/relay';
const seed=randomBytes(32),key=randomBytes(32);
const message:Message={id:'a'.repeat(32),kind:'suggestion',category:'idea',text:'Mehr Farben für die Notizen 🙂',context:'FreeSud test / de'};
const packet=()=>pack(seed,key,message,randomBytes(12));
test('Pairing codes are versioned and checked; topics separate projects and directions',()=>{
  assert.deepEqual(parsePairing(pairing(seed)),new Uint8Array(seed));
  assert.throws(()=>parsePairing(pairing(seed).replace('FS1','TL1')));
  assert.throws(()=>parsePairing(pairing(seed).slice(0,-1)+'x'));
  assert.notEqual(topic(seed),topic(seed,true));
});
test('Native-independent message format interoperates with Node AES-GCM and Ed25519',()=>{
  const raw=unhex(packet());const d=createDecipheriv('aes-256-gcm',derive(seed,'enc'),raw.slice(0,12));
  d.setAAD(Buffer.from('FS1/message'));d.setAuthTag(raw.slice(-16));
  const inner=JSON.parse(Buffer.concat([d.update(raw.slice(12,-16)),d.final()]).toString());
  const publicKey=createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),Buffer.from(inner.publicKey,'hex')]),format:'der',type:'spki'});
  assert.ok(verify(null,Buffer.from(inner.data),publicKey,Buffer.from(inner.signature,'hex')));
  assert.deepEqual(JSON.parse(inner.data),message);
});
test('A paired inbox accepts one device, preserves duplicate IDs and ignores unrelated answers',()=>{
  const s:Inbox={items:{}};const p=packet();ingest(seed,s,p);assert.ok(s.pin);ingest(seed,s,p);assert.equal(Object.keys(s.items).length,1);
  ingest(seed,s,pack(seed,randomBytes(32),{...message,id:'b'.repeat(32)},randomBytes(12)));assert.equal(Object.keys(s.items).length,1);
  ingest(seed,s,pack(seed,key,{...message,id:'c'.repeat(32),kind:'answer',replyTo:'d'.repeat(32)},randomBytes(12)));assert.equal(Object.keys(s.items).length,1);
  s.items[message.id].held=true; s.items[message.id].question={id:'d'.repeat(32),requestId:message.id,kind:'question',text:'Welche Farbe?'};
  ingest(seed,s,pack(seed,key,{...message,id:'c'.repeat(32),kind:'answer',replyTo:'d'.repeat(32)},randomBytes(12)));
  assert.ok(s.items[message.id].answer);assert.equal(s.items[message.id].held,undefined);
});
test('Invalid packets and modified ciphertext fail closed',()=>{
  const p=packet();assert.equal(unpack(randomBytes(32),p),null);
  const last=p.endsWith('00')?'01':'00';assert.equal(unpack(seed,p.slice(0,-2)+last),null);
  assert.equal(unpack(seed,'x'.repeat(4001)),null);assert.equal(unpack(seed,'00'),null);
});
test('Questions and completion notices use the separate authenticated return channel',()=>{
  const r={id:hex(randomBytes(16)),requestId:message.id,kind:'question' as const,text:'Welche Farbe?'};
  const p=packReply(seed,r,randomBytes(12));assert.deepEqual(unpackReply(seed,p),r);assert.equal(unpack(seed,p),null);assert.equal(unpackReply(seed,packet()),null);
});
test('Messages enforce bounded text and valid IDs before sending',()=>{
  assert.throws(()=>pack(seed,key,{...message,text:'x'.repeat(601)},randomBytes(12)));
  assert.throws(()=>pack(seed,key,{...message,text:'😀'.repeat(280)},randomBytes(12)));
  assert.throws(()=>pack(seed,key,{...message,id:'../file'},randomBytes(12)));
});
test('Relay uses a fixed HTTPS endpoint and validates its echo without exposing plaintext',async()=>{
  const t=topic(seed),p=packet();const mock:typeof fetch=async(input,init)=>{
    assert.equal(input,'https://ntfy.sh/'+t);assert.equal(init?.body,p);assert.equal(init?.redirect,'error');
    return new Response(JSON.stringify({topic:t,message:p}));
  };
  await publish(mock,t,p);
  await assert.rejects(publish(async()=>new Response('{}'),t,p));
  await assert.rejects(publish(mock,'https://evil.invalid',p));
});
test('Relay polling ignores malformed and wrong-topic messages',async()=>{
  const t=topic(seed),p=packet();const mock:typeof fetch=async()=>new Response('bad\n'+JSON.stringify({event:'message',topic:'other',message:p})+'\n'+JSON.stringify({event:'message',topic:t,message:p}));
  assert.deepEqual(await poll(mock,t),[p]);
});

test('Secure OS RNG adapter supports the full protocol on a runtime without browser WebCrypto',()=>{
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'crypto');
  const nonce=randomBytes(12);
  try{
    Object.defineProperty(globalThis,'crypto',{value:undefined,configurable:true});
    let calls=0;
    ensureSecureRandom(array=>{calls++;array.set(webcrypto.getRandomValues(new Uint8Array(array.byteLength)));return array;});
    const encoded=pack(seed,key,message,nonce);
    assert.ok(calls>0);
    assert.deepEqual(unpack(seed,encoded)?.message,message);
  }finally{
    if(descriptor)Object.defineProperty(globalThis,'crypto',descriptor);
  }
});

test('The OS RNG adapter preserves an existing standard secure provider',()=>{
 const original=globalThis.crypto.getRandomValues;
 ensureSecureRandom(()=>{throw Error('Must preserve existing provider');});
 assert.equal(globalThis.crypto.getRandomValues,original);
});
