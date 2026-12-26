import {performance} from 'node:perf_hooks';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {generate,generateAsync,generateSteps,levels} from '../src/game/engine.ts';

async function main(){
 generate('Mittel',1);
 const records=[];
 for(const level of levels)for(const seed of [1,18,88,123,941]){
  let started=performance.now(),steps=0;
  const work=generateSteps(level,seed);let next=work.next();
  while(!next.done){steps++;next=work.next();}
  const cpuMs=performance.now()-started,puzzle=next.value.puzzle.join('');
  let pauses=0,waitMs=0;started=performance.now();
  const result=await generateAsync(level,seed,{yieldToUI:async()=>{pauses++;const start=performance.now();await new Promise<void>(resolve=>setTimeout(resolve,0));waitMs+=performance.now()-start;}});
  assert.equal(result.puzzle.join(''),puzzle);
  records.push({level,seed,cpuMs,steps,asyncMs:performance.now()-started,pauses,waitMs,puzzle});
 }
 const tag=process.argv[2]??'current';
 assert.match(tag,/^[a-z0-9-]+$/);mkdirSync('.cache',{recursive:true});
 writeFileSync(`.cache/generation-${tag}.json`,JSON.stringify(records,null,2)+'\n');
 for(const level of levels){const rows=records.filter(row=>row.level===level);const median=(name:'cpuMs'|'asyncMs'|'pauses'|'waitMs')=>rows.map(row=>row[name]).sort((a,b)=>a-b)[2];console.log(JSON.stringify({level,cpuMedian:median('cpuMs'),elapsedMedian:median('asyncMs'),pausesMedian:median('pauses'),waitMedian:median('waitMs'),worstElapsed:Math.max(...rows.map(row=>row.asyncMs))}));}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
