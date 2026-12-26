// Private local receiver. Secrets and inbox are protected by Windows DPAPI.
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, unlinkSync, openSync, closeSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { Message, Reply, hex, packReply, pairing, topic, unpack, validId } from '../src/feedback/protocol';
import { poll, publish } from '../src/feedback/relay';
export type Item={packet:string;question?:Reply;questionPacket?:string;questionAt?:number;answer?:string;version?:string;donePacket?:string;completedAt?:number;held?:boolean};
export type Inbox={pin?:string;items:Record<string,Item>};
export function ingest(seed:Uint8Array,s:Inbox,packet:string){
  const found=unpack(seed,packet,s.pin);if(!found)return;
  const m=found.message;
  if(m.kind==='answer'){
    const item=Object.values(s.items).find(i=>!i.version&&i.question?.id===m.replyTo);
    if(item&&!item.answer){item.answer=packet;delete item.held;}
    return;
  }
  if(!s.pin)s.pin=found.publicKey;
  if(m.kind==='suggestion'&&!s.items[m.id])s.items[m.id]={packet};
}
const root=fileURLToPath(new URL('../../.cache/fs-inbox/',import.meta.url));
function protect(bytes:Buffer,operation:'Protect'|'Unprotect'){
  const script='$ErrorActionPreference="Stop";Add-Type -AssemblyName System.Security;$b=[Convert]::FromBase64String([Console]::ReadLine());[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::'+operation+'($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser))';
  return Buffer.from(execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{input:bytes.toString('base64')+'\n',encoding:'utf8',windowsHide:true}).trim(),'base64');
}
const validVersion=(v:string)=>/^\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/.test(v);
async function main(){
  const [cmd,id,version]=process.argv.slice(2);
  if(!['init','poll','status','read','ask','done','hold','resume'].includes(cmd))throw Error('Use init, poll, status, read, ask, hold, resume or done');
  mkdirSync(root,{recursive:true});
  const lock=join(root,'receiver.lock');
  if(existsSync(lock)){
    const pid=Number(readFileSync(lock,'utf8'));let alive=true;
    try{process.kill(pid,0);}catch(e){if((e as NodeJS.ErrnoException).code==='ESRCH')alive=false;}
    if(alive)return console.log(JSON.stringify({busy:true}));
    unlinkSync(lock);
  }
  const fd=openSync(lock,'wx');writeFileSync(fd,String(process.pid));
  try{
    const key=join(root,'key.dpapi'),state=join(root,'inbox.dpapi'),qr=join(root,'pair.png');
    if(cmd==='init'&&!existsSync(key)){if(existsSync(state))throw Error('Missing key');writeFileSync(key,protect(randomBytes(32),'Protect'),{flag:'wx'});}
    const seed=protect(readFileSync(key),'Unprotect');if(seed.length!==32)throw Error('Invalid key');
    const s:Inbox=existsSync(state)?JSON.parse(protect(readFileSync(state),'Unprotect').toString('utf8')):{items:{}};
    const save=()=>{writeFileSync(state+'.tmp',protect(Buffer.from(JSON.stringify(s)),'Protect'));renameSync(state+'.tmp',state);};
    if(cmd==='init'&&!s.pin){
      const require=createRequire(new URL('../../.cache/qr-tools/index.js',import.meta.url));
      const png=await require('qrcode').toBuffer(pairing(seed),{margin:4,scale:9,errorCorrectionLevel:'M'});
      const decoded=require('pngjs').PNG.sync.read(png);
      if(require('jsqr')(new Uint8ClampedArray(decoded.data),decoded.width,decoded.height)?.data!==pairing(seed))throw Error('QR verification failed');
      writeFileSync(qr,png);save();console.log('Private pairing QR:',qr);return;
    }
    if(cmd==='poll'){
      for(const packet of await poll(fetch,topic(seed)))ingest(seed,s,packet);
      save();if(s.pin&&existsSync(qr))unlinkSync(qr);
      // Reannounce outstanding questions and completions while ntfy's cache may expire.
      for(const item of Object.values(s.items)){
        if(item.version&&Date.now()-(item.completedAt??0)>7*24*3600000){delete item.donePacket;save();continue;}
        const packet=item.donePacket??(!item.answer?item.questionPacket:undefined);
        if(packet&&Date.now()-(item.questionAt??0)>8*3600000){await publish(fetch,topic(seed,true),packet);item.questionAt=Date.now();save();}
      }
    }
    if(['read','ask','done','hold','resume'].includes(cmd)){
      const item=validId(id)?s.items[id]:undefined;
      const message=item&&!item.version&&unpack(seed,item.packet,s.pin)?.message;
      if(!item||!message||message.kind!=='suggestion'||message.id!==id)throw Error('Unknown open item');
      const answer=item.answer?unpack(seed,item.answer,s.pin)?.message:undefined;
      if(cmd==='hold'||cmd==='resume'){item.held=cmd==='hold';save();console.log(cmd==='hold'?'Held for owner review':'Resumed');return;}
      if(cmd==='ask'){
        if(item.question)throw Error('Already asked');
        const text=readFileSync(0,'utf8').trim();
        if(!text||text.length>220||/[\r\n<>]|https?:|FS1-/i.test(text))throw Error('Use a short plain question');
        item.question={id:hex(randomBytes(16)),requestId:id,kind:'question',text};
        item.questionPacket=packReply(seed,item.question,randomBytes(12));save();
        await publish(fetch,topic(seed,true),item.questionPacket);item.questionAt=Date.now();save();console.log('Question sent');return;
      }
      if(item.question&&(!answer||answer.replyTo!==item.question.id))throw Error('Awaiting signed answer');
      if(cmd==='read'){console.log(JSON.stringify({id,category:message.category,context:message.context,text:message.text,question:item.question?.text,answer:answer?.text}));return;}
      if(!validVersion(version))throw Error('Invalid release version');
      const donePacket=packReply(seed,{id:hex(randomBytes(16)),requestId:id,kind:'done',text:version},randomBytes(12));
      // A completion is recorded only after the relay accepted it. Do not lose content on error.
      await publish(fetch,topic(seed,true),donePacket);
      s.items[id]={packet:'',version,donePacket,questionAt:Date.now(),completedAt:Date.now()};save();
    }
    console.log(JSON.stringify({paired:!!s.pin,pending:Object.entries(s.items).filter(([,i])=>!i.version&&!i.held&&(!i.question||i.answer)).map(([id])=>id),waiting:Object.values(s.items).filter(i=>!i.version&&i.question&&!i.answer).length}));
  }finally{closeSync(fd);unlinkSync(lock);}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(()=>{console.error('FreeSud inbox unavailable; no unverified content was used.');process.exitCode=1;});
