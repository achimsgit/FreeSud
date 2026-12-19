import { candidates } from './engine';
export const units = [
 ...Array.from({length:9},(_,r)=>Array.from({length:9},(_,c)=>r*9+c)),
 ...Array.from({length:9},(_,c)=>Array.from({length:9},(_,r)=>r*9+c)),
 ...Array.from({length:9},(_,b)=>Array.from({length:9},(_,i)=>(Math.floor(b/3)*3+Math.floor(i/3))*9+(b%3)*3+i%3)),
];
export type Technique='single'|'hidden'|'locked'|'pair'|'error'|'fallback';
export type Hint={kind:Technique;target:number;value:number;focus:number[];unit:number;remove:{index:number;value:number}[];choices:number[]};
function* singleHints(options:number[][]):Generator<Hint> {
 for(let i=0;i<81;i++)if(options[i].length===1)yield {kind:'single',target:i,value:options[i][0],focus:[i],unit:-1,remove:[],choices:options[i]};
 for(let u=0;u<units.length;u++)for(let value=1;value<=9;value++){
  const positions=units[u].filter(i=>options[i].includes(value));
  if(positions.length===1)yield {kind:'hidden',target:positions[0],value,focus:units[u],unit:u,remove:[],choices:options[positions[0]]};
 }
}
function singleHint(options:number[][]):Hint|null {
 const next=singleHints(options).next();return next.done?null:next.value;
}
export function findHint(board:number[], solution:number[], eliminated:Hint['remove']=[]):Hint|null {
 const error=board.findIndex((v,i)=>v!==0&&v!==solution[i]);
 const make=(kind:Technique,target:number,value:number,focus:number[],unit=-1,remove:Hint['remove']=[],choices:number[]=[]):Hint=>({kind,target,value,focus,unit,remove,choices});
 if(error>=0)return make('error',error,solution[error],[error]);
 const options=board.map((_,i)=>candidates(board,i).filter(n=>!eliminated.some(e=>e.index===i&&e.value===n)));
 const single=singleHint(options);if(single)return single;
 for(let u=18;u<27;u++)for(let n=1;n<=9;n++){
  const positions=units[u].filter(i=>options[i].includes(n));if(positions.length<2)continue;
  for(const line of [Math.floor(positions[0]/9),9+positions[0]%9]){
   if(!positions.every(i=>units[line].includes(i)))continue;
   const remove=units[line].filter(i=>!units[u].includes(i)&&options[i].includes(n)).map(index=>({index,value:n}));
   if(remove.length)return make('locked',positions[0],n,positions,u,remove);
  }
 }
 for(let u=0;u<units.length;u++)for(const a of units[u]){
  if(options[a].length!==2)continue;
  const pair=units[u].filter(i=>options[i].length===2&&options[i].join()===options[a].join());if(pair.length!==2||pair[0]!==a)continue;
  const remove=units[u].filter(i=>!pair.includes(i)).flatMap(index=>options[index].filter(n=>options[a].includes(n)).map(value=>({index,value})));
  if(remove.length)return make('pair',a,options[a][0],pair,u,remove,options[a]);
 }
 const target=board.findIndex(v=>!v);return target<0?null:make('fallback',target,solution[target],[target],-1,[],options[target]);
}
export function applyEliminations(board:number[],hint:Hint):number[][] {
 const notes=board.map((_,i)=>candidates(board,i));for(const item of hint.remove)notes[item.index]=notes[item.index].filter(n=>n!==item.value);return notes;
}
/** Take one snapshot of all current singles; newly unlocked singles await another tap. */
export function solveAllSingles(input:number[],solution:number[],eliminated:Hint['remove']=[]) {
 const board=[...input],placements:{index:number;value:number}[]=[],foundSingles=new Map<number,number>();
 const errorIndex=board.findIndex((value,i)=>value!==0&&value!==solution[i]);
 if(errorIndex>=0)return {board,placements,errorIndex};
 const options=input.map((_,i)=>candidates(input,i).filter(n=>!eliminated.some(e=>e.index===i&&e.value===n)));
 for(const found of singleHints(options)){
  // A corrupt/stale elimination must never cause us to insert a wrong value.
  if(found.value!==solution[found.target])return {board:[...input],placements:[],errorIndex:found.target};
  foundSingles.set(found.target,found.value);
 }
 for(const [index,value] of foundSingles){board[index]=value;placements.push({index,value});}
 return {board,placements,errorIndex:-1};
}
