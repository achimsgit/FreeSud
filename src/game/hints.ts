import { candidates, peers } from './engine';
export const units = [
 ...Array.from({length:9},(_,r)=>Array.from({length:9},(_,c)=>r*9+c)),
 ...Array.from({length:9},(_,c)=>Array.from({length:9},(_,r)=>r*9+c)),
 ...Array.from({length:9},(_,b)=>Array.from({length:9},(_,i)=>(Math.floor(b/3)*3+Math.floor(i/3))*9+(b%3)*3+i%3)),
];
export type Technique='single'|'hidden'|'locked'|'pair'|'hiddenPair'|'triple'|'hiddenTriple'|'xwing'|'xywing'|'error'|'fallback';
export type Hint={kind:Technique;target:number;value:number;focus:number[];unit:number;remove:{index:number;value:number}[];choices:number[];baseUnits?:number[]};
type Options=readonly (readonly number[])[];
const make=(kind:Technique,target:number,value:number,focus:number[],unit=-1,remove:Hint['remove']=[],choices:number[]=[]):Hint=>({kind,target,value,focus,unit,remove,choices});
function* combinations<T>(items:readonly T[],size:number,start=0,prefix:T[]=[]):Generator<T[]> {
 if(!size){yield prefix;return;}
 for(let i=start;i<=items.length-size;i++)yield* combinations(items,size-1,i+1,[...prefix,items[i]]);
}
function* singleHints(options:Options):Generator<Hint> {
 for(let i=0;i<81;i++)if(options[i].length===1)yield {kind:'single',target:i,value:options[i][0],focus:[i],unit:-1,remove:[],choices:[...options[i]]};
 for(let u=0;u<units.length;u++)for(let value=1;value<=9;value++){
  const positions=units[u].filter(i=>options[i].includes(value));
  if(positions.length===1)yield {kind:'hidden',target:positions[0],value,focus:units[u],unit:u,remove:[],choices:[...options[positions[0]]]};
 }
}
function singleHint(options:Options):Hint|null {
 const next=singleHints(options).next();return next.done?null:next.value;
}
function hiddenGroup(options:Options,size:2|3):Hint|null {
 for(let u=0;u<units.length;u++){
  const positions=Array.from({length:9},(_,i)=>units[u].filter(cell=>options[cell].includes(i+1)));
  const digits=Array.from({length:9},(_,i)=>i+1).filter(n=>positions[n-1].length>=2&&positions[n-1].length<=size);
  for(const choices of combinations(digits,size)){
   const focus=[...new Set(choices.flatMap(n=>positions[n-1]))].sort((a,b)=>a-b);
   if(focus.length!==size)continue;
   const remove=focus.flatMap(index=>options[index].filter(n=>!choices.includes(n)).map(value=>({index,value})));
   if(remove.length)return make(size===2?'hiddenPair':'hiddenTriple',focus[0],choices[0],focus,u,remove,choices);
  }
 }
 return null;
}
/** Logical deductions from complete candidates, without consulting the solution. */
export function findLogicalHint(options:Options):Hint|null {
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
  if(remove.length)return make('pair',a,options[a][0],pair,u,remove,[...options[a]]);
 }
 const hiddenPair=hiddenGroup(options,2);if(hiddenPair)return hiddenPair;
 for(let u=0;u<units.length;u++){
  const cells=units[u].filter(i=>options[i].length>=2&&options[i].length<=3);
  for(const focus of combinations(cells,3)){
   const choices=[...new Set(focus.flatMap(i=>options[i]))].sort();if(choices.length!==3)continue;
   const remove=units[u].filter(i=>!focus.includes(i)).flatMap(index=>options[index].filter(n=>choices.includes(n)).map(value=>({index,value})));
   if(remove.length)return make('triple',focus[0],choices[0],focus,u,remove,choices);
  }
 }
 const hiddenTriple=hiddenGroup(options,3);if(hiddenTriple)return hiddenTriple;
 for(const offset of [0,9])for(let n=1;n<=9;n++){
  const lines=Array.from({length:9},(_,i)=>i+offset).map(unit=>({unit,cells:units[unit].filter(i=>options[i].includes(n))})).filter(line=>line.cells.length===2);
  const cross=(i:number)=>offset===0?9+i%9:Math.floor(i/9);
  for(const [a,b] of combinations(lines,2)){
   const covers=a.cells.map(cross);if(!b.cells.every((cell,i)=>cross(cell)===covers[i]))continue;
   const focus=[...a.cells,...b.cells];
   const remove=covers.flatMap(unit=>units[unit].filter(i=>!focus.includes(i)&&options[i].includes(n)).map(index=>({index,value:n})));
   if(remove.length)return {...make('xwing',focus[0],n,focus,a.unit,remove,[n]),baseUnits:[a.unit,b.unit]};
  }
 }
 const bivalue=Array.from({length:81},(_,i)=>i).filter(i=>options[i].length===2);
 for(const pivot of bivalue){
  const [x,y]=options[pivot],wings=bivalue.filter(i=>i!==pivot&&peers(i,pivot));
  for(const a of wings){
   if(!options[a].includes(x)||options[a].includes(y))continue;
   const z=options[a].find(n=>n!==x)!;
   for(const b of wings){
    if(b===a||!options[b].includes(y)||!options[b].includes(z))continue;
    const focus=[pivot,a,b];
    const remove=Array.from({length:81},(_,i)=>i).filter(i=>!focus.includes(i)&&options[i].includes(z)&&peers(i,a)&&peers(i,b)).map(index=>({index,value:z}));
    if(remove.length)return make('xywing',pivot,z,focus,-1,remove,[x,y,z]);
   }
  }
 }
 return null;
}
export function findHint(board:number[], solution:number[], eliminated:Hint['remove']=[]):Hint|null {
 const error=board.findIndex((v,i)=>v!==0&&v!==solution[i]);
 if(error>=0)return make('error',error,solution[error],[error]);
 const options=board.map((_,i)=>candidates(board,i).filter(n=>!eliminated.some(e=>e.index===i&&e.value===n)));
 const logical=findLogicalHint(options);if(logical)return logical;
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
