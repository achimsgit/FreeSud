import { MAX_PACKET } from './protocol';
type Fetcher=typeof globalThis.fetch;
const url=(topic:string)=>{if(!/^[a-f0-9]{48}$/.test(topic))throw Error('Invalid topic');return 'https://ntfy.sh/'+topic;};
async function request(fetcher:Fetcher,endpoint:string,options:RequestInit={}) {
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),15000);
  try {
    const response=await fetcher(endpoint,{...options,redirect:'error',signal:controller.signal});
    if(!response.ok||response.redirected)throw Error('Relay unavailable');
    const reader=response.body?.getReader();if(!reader)throw Error('Missing relay response');
    const chunks:Uint8Array[]=[];let size=0;
    try {while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2000000)throw Error('Relay response limit');chunks.push(value);}}
    finally{await reader.cancel();}
    const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
    return new TextDecoder().decode(bytes);
  }finally{clearTimeout(timeout);}
}
export async function publish(fetcher:Fetcher,t:string,packet:string) {
  if(packet.length>MAX_PACKET||!/^[a-f0-9]+$/.test(packet))throw Error('Invalid packet');
  const raw=await request(fetcher,url(t),{method:'POST',headers:{'Content-Type':'text/plain','X-Firebase':'no'},body:packet});
  const echo=JSON.parse(raw);if(echo.topic!==t||echo.message!==packet)throw Error('Invalid relay echo');
}
export async function poll(fetcher:Fetcher,t:string) {
  const raw=await request(fetcher,url(t)+'/json?poll=1&since=all');
  const packets:string[]=[];
  for(const line of raw.split('\n')){
    if(!line)continue;
    try{const item=JSON.parse(line);if(item.event==='message'&&item.topic===t&&typeof item.message==='string'&&item.message.length<=MAX_PACKET)packets.push(item.message);}catch{/* Ignore unrelated transport records. */}
  }
  return packets;
}
