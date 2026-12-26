// Versioned FreeSud inbox protocol. Standard primitives from noble; no custom crypto.
import { gcm } from '@noble/ciphers/aes.js';
import { ed25519 } from '@noble/curves/ed25519.js';
import { hmac } from '@noble/hashes/hmac.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';

export { bytesToHex as hex, hexToBytes as unhex };
export const MAX_PACKET = 4000;
const encode = (s:string) => new TextEncoder().encode(s);
const decode = (b:Uint8Array) => new TextDecoder('utf-8', {fatal:true}).decode(b);
export const validId = (id:unknown):id is string => typeof id==='string' && /^[a-f0-9]{32}$/.test(id);
export const derive = (seed:Uint8Array, label:string) => {
  if(seed.length!==32)throw Error('Invalid seed');
  return hmac(sha256,seed,encode('FS1/'+label));
};
export const topic = (seed:Uint8Array, returns=false) => bytesToHex(derive(seed,returns?'return-topic':'topic')).slice(0,48);
export function pairing(seed:Uint8Array) {
  const value=bytesToHex(seed); if(seed.length!==32)throw Error('Invalid seed');
  return `FS1-${value}-${bytesToHex(sha256(encode(value))).slice(0,10)}`;
}
export function parsePairing(code:string) {
  const match=/^FS1-([a-f0-9]{64})-([a-f0-9]{10})$/.exec(code.trim());
  if(!match)throw Error('Invalid pairing code');
  const seed=hexToBytes(match[1]);
  if(pairing(seed)!==code.trim())throw Error('Invalid pairing code');
  return seed;
}
export type Category='idea'|'bug'|'other';
export type Message={id:string;kind:'pair'|'suggestion'|'answer';category:Category;text:string;context:string;replyTo?:string};
export type Reply={id:string;requestId:string;kind:'question'|'done';text:string};
function validMessage(m:Message) {
  return m&&validId(m.id)&&['pair','suggestion','answer'].includes(m.kind)&&['idea','bug','other'].includes(m.category)
    &&typeof m.text==='string'&&m.text.length<=600&&encode(m.text).length<=1100
    &&typeof m.context==='string'&&m.context.length<=100
    &&(m.kind==='pair'?m.text==='':m.text.trim().length>0)
    &&(m.kind==='answer'?validId(m.replyTo):m.replyTo===undefined);
}
function seal(seed:Uint8Array, data:unknown, nonce:Uint8Array, returns:boolean) {
  if(nonce.length!==12)throw Error('Invalid nonce');
  const encrypted=gcm(derive(seed,returns?'return-enc':'enc'),nonce,encode(returns?'FS1/return':'FS1/message')).encrypt(encode(JSON.stringify(data)));
  const bytes=new Uint8Array(12+encrypted.length); bytes.set(nonce);bytes.set(encrypted,12);
  const packet=bytesToHex(bytes); if(packet.length>MAX_PACKET)throw Error('Message too long');return packet;
}
function open(seed:Uint8Array,packet:string,returns:boolean):unknown {
  if(typeof packet!=='string'||packet.length>MAX_PACKET||packet.length<56||packet.length%2||!/^[a-f0-9]+$/.test(packet))throw Error('Invalid packet');
  const raw=hexToBytes(packet);
  return JSON.parse(decode(gcm(derive(seed,returns?'return-enc':'enc'),raw.slice(0,12),encode(returns?'FS1/return':'FS1/message')).decrypt(raw.slice(12))));
}
export function pack(seed:Uint8Array,privateKey:Uint8Array,m:Message,nonce:Uint8Array) {
  if(!validMessage(m))throw Error('Invalid message');
  const data=JSON.stringify(m);
  return seal(seed,{publicKey:bytesToHex(ed25519.getPublicKey(privateKey)),signature:bytesToHex(ed25519.sign(encode(data),privateKey)),data},nonce,false);
}
export function unpack(seed:Uint8Array,packet:string,pin?:string) {
  try {
    const e=open(seed,packet,false) as {publicKey:string;signature:string;data:string};
    if(!/^[a-f0-9]{64}$/.test(e.publicKey)||!/^[a-f0-9]{128}$/.test(e.signature)||typeof e.data!=='string'||(pin&&pin!==e.publicKey))return null;
    if(!ed25519.verify(hexToBytes(e.signature),encode(e.data),hexToBytes(e.publicKey)))return null;
    const message=JSON.parse(e.data) as Message;
    return validMessage(message)?{message,publicKey:e.publicKey}:null;
  }catch{return null;}
}
export function packReply(seed:Uint8Array,r:Reply,nonce:Uint8Array) {
  if(!validReply(r))throw Error('Invalid reply');return seal(seed,r,nonce,true);
}
function validReply(r:Reply) {
  return r&&validId(r.id)&&validId(r.requestId)&&['question','done'].includes(r.kind)&&typeof r.text==='string'&&r.text.trim().length>0&&r.text.length<=220;
}
export function unpackReply(seed:Uint8Array,packet:string):Reply|null {
  try{const r=open(seed,packet,true) as Reply;return validReply(r)?r:null;}catch{return null;}
}
