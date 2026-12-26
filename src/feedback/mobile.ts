import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetch } from 'expo/fetch';
import { Category, hex, unhex, pack, parsePairing, topic, unpackReply, Reply } from './protocol';
import { publish, poll } from './relay';
import { ensureSecureRandom } from './secureRandom';
// Noble's scalar blinding also needs secure randomness on Hermes.
if(Platform.OS!=='web')ensureSecureRandom(Crypto.getRandomValues);
export const feedbackAvailable=()=>Constants.expoConfig?.extra?.feedbackEnabled!==false;
const KEY='freesud-feedback-device-v1',STATE='freesud-feedback-state-v1';
type Device={seed:string;privateKey:string};
type State={sent:string[];replies:string[];answered?:string[];outbox?:{packet:string;id:string;replyId?:string;kind:'suggestion'|'answer'}};
const empty=():State=>({sent:[],replies:[]});
async function device():Promise<Device|null>{const value=await SecureStore.getItemAsync(KEY);return value?JSON.parse(value):null;}
async function state():Promise<State>{const value=await AsyncStorage.getItem(STATE);return value?JSON.parse(value):empty();}
const listeners=new Set<()=>void>();
export function subscribeFeedback(listener:()=>void){listeners.add(listener);return()=>listeners.delete(listener);}
function notify(){for(const listener of listeners)listener();}
const save=async(s:State)=>{await AsyncStorage.setItem(STATE,JSON.stringify(s));notify();};
const random=(size:number)=>Crypto.getRandomBytesAsync(size);
async function _feedbackStatus(){const d=await device(),s=await state();return {paired:!!d,pending:!!s.outbox,replies:d?s.replies.map(p=>unpackReply(unhex(d.seed),p)).filter((r):r is Reply=>!!r&&!s.answered?.includes(r.id)):[]};}
async function _pairDevice(code:string){
  if(!feedbackAvailable())throw Error("Disabled in this build");
  if(await device())throw Error('Already paired');
  const seed=parsePairing(code),privateKey=await random(32);
  const packet=pack(seed,privateKey,{id:hex(await random(16)),kind:'pair',category:'other',text:'',context:'FreeSud'},await random(12));
  // Persist identity before attempting registration, so a failed echo never changes it.
  await SecureStore.setItemAsync(KEY,JSON.stringify({seed:hex(seed),privateKey:hex(privateKey)}),{keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY});
  await save(empty());
  await publish(fetch,topic(seed),packet);
}
async function _retryFeedback(){
  if(!feedbackAvailable())throw Error("Disabled in this build");
  const d=await device(),s=await state();if(!d||!s.outbox)throw Error('No pending message');
  await publish(fetch,topic(unhex(d.seed)),s.outbox.packet);
  if(s.outbox.kind==='suggestion')s.sent=[...new Set([...s.sent,s.outbox.id])].slice(-100);
  if(s.outbox.replyId)s.answered=[...new Set([...(s.answered??[]),s.outbox.replyId])].slice(-100);delete s.outbox;await save(s);
}
async function _sendFeedback(category:Category,text:string,context:string,reply?:Reply){
  if(!feedbackAvailable())throw Error("Disabled in this build");
  const d=await device(),s=await state();if(!d||s.outbox)throw Error('Unavailable');
  if(reply&&(!s.sent.includes(reply.requestId)||reply.kind!=='question'))throw Error('Unknown question');
  const id=hex(await random(16)),packet=pack(unhex(d.seed),unhex(d.privateKey),{id,kind:reply?'answer':'suggestion',category,text:text.trim(),context,...(reply?{replyTo:reply.id}:{})},await random(12));
  s.outbox={id:reply?reply.requestId:id,packet,...(reply?{replyId:reply.id}:{}),kind:reply?'answer':'suggestion'};await save(s);await _retryFeedback();
}
async function _refreshReplies(){
  if(!feedbackAvailable())return;
  const d=await device();if(!d)return;const s=await state(),seed=unhex(d.seed);
  const packets=await poll(fetch,topic(seed,true));
  const known=new Map(s.replies.map(p=>[unpackReply(seed,p)?.id,p]));
  for(const p of packets){const r=unpackReply(seed,p);if(r&&s.sent.includes(r.requestId))known.set(r.id,p);}
  s.replies=[...known.values()].slice(-100);await save(s);
}
async function _disconnectFeedback(){await SecureStore.deleteItemAsync(KEY);await AsyncStorage.removeItem(STATE);notify();}

let queue:Promise<unknown>=Promise.resolve();
function serial<T>(task:()=>Promise<T>):Promise<T>{const next=queue.then(task,task);queue=next.catch(()=>{});return next;}
export const feedbackStatus=(...args:Parameters<typeof _feedbackStatus>)=>serial(()=>_feedbackStatus(...args));
export const pairDevice=(...args:Parameters<typeof _pairDevice>)=>serial(()=>_pairDevice(...args));
export const retryFeedback=(...args:Parameters<typeof _retryFeedback>)=>serial(()=>_retryFeedback(...args));
export const sendFeedback=(...args:Parameters<typeof _sendFeedback>)=>serial(()=>_sendFeedback(...args));
export const refreshReplies=(...args:Parameters<typeof _refreshReplies>)=>serial(()=>_refreshReplies(...args));
export const disconnectFeedback=(...args:Parameters<typeof _disconnectFeedback>)=>serial(()=>_disconnectFeedback(...args));
