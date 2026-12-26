/** Supply noble's standard RNG API from the platform's secure OS provider. */
export function ensureSecureRandom(getRandomValues:(array:Uint8Array)=>Uint8Array){
  if(typeof globalThis.crypto?.getRandomValues==='function')return;
  if(globalThis.crypto){
    Object.defineProperty(globalThis.crypto,'getRandomValues',{value:getRandomValues,configurable:true,writable:true});
  }else{
    Object.defineProperty(globalThis,'crypto',{value:{getRandomValues},configurable:true,writable:true});
  }
}
