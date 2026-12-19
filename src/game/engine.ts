export const levels = ['Einfach', 'Mittel', 'Schwer', 'Experte'] as const;
export type Level = typeof levels[number];
export function peers(a: number, b: number) { return Math.floor(a/9) === Math.floor(b/9) || a%9 === b%9 || (Math.floor(a/27) === Math.floor(b/27) && Math.floor(a%9/3) === Math.floor(b%9/3)); }
export function candidates(board: number[], i: number) { return board[i] ? [] : [1,2,3,4,5,6,7,8,9].filter(n => !board.some((v,j) => v === n && peers(i,j))); }
const rowOf=Array.from({length:81},(_,i)=>Math.floor(i/9));
const columnOf=Array.from({length:81},(_,i)=>i%9);
const boxOf=Array.from({length:81},(_,i)=>Math.floor(i/27)*3+Math.floor(i%9/3));
const digitCounts=new Uint8Array(1024);
for(let mask=1;mask<digitCounts.length;mask++)digitCounts[mask]=digitCounts[mask>>1]+(mask&1);
function* solutionSteps(input: number[], limit = 2): Generator<void, number> {
 if(input.length!==81||limit<1)return 0;
 const b=[...input],rows=new Uint16Array(9),columns=new Uint16Array(9),boxes=new Uint16Array(9);let count=0;
 for(let i=0;i<81;i++){
  const value=b[i];if(!Number.isInteger(value)||value<0||value>9)return 0;if(!value)continue;
  const bit=1<<value,row=rowOf[i],column=columnOf[i],box=boxOf[i];
  if((rows[row]|columns[column]|boxes[box])&bit)return 0;
  rows[row]|=bit;columns[column]|=bit;boxes[box]|=bit;
 }
 function* visit():Generator<void,void>{
  yield;let best=-1,options=0,fewest=10;
  for(let i=0;i<81;i++)if(!b[i]){
   const available=0x3fe&~(rows[rowOf[i]]|columns[columnOf[i]]|boxes[boxOf[i]]);
   if(!available)return;
   const size=digitCounts[available];if(size<fewest){best=i;options=available;fewest=size;}
  }
  if(best<0){count++;return;}
  const row=rowOf[best],column=columnOf[best],box=boxOf[best];
  for(let remaining=options;remaining&&count<limit;remaining&=remaining-1){
   const bit=remaining&-remaining;b[best]=31-Math.clz32(bit);
   rows[row]|=bit;columns[column]|=bit;boxes[box]|=bit;
   yield* visit();
   rows[row]^=bit;columns[column]^=bit;boxes[box]^=bit;b[best]=0;
  }
 }
 yield* visit();return count;
}
export function solutions(input: number[], limit = 2): number {
 const steps=solutionSteps(input,limit);let next=steps.next();while(!next.done)next=steps.next();return next.value;
}
export type Puzzle = { puzzle:number[]; solution:number[] };
export function* generateSteps(level: Level, seed = Date.now()): Generator<void, Puzzle> {
 yield;
 let state=seed>>>0; const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296;};
 function shuffle<T>(a:T[]):T[] {for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a;}
 const order=()=>shuffle([0,1,2]).flatMap(g=>shuffle([0,1,2]).map(x=>3*g+x));
 const rows=order(), cols=order(), digits=shuffle([1,2,3,4,5,6,7,8,9]);
 const solution=rows.flatMap(r=>cols.map(c=>digits[(r*3+Math.floor(r/3)+c)%9]));
 const puzzle=[...solution]; const target=[42,34,28,25][levels.indexOf(level)]; let clues=81;
 for(const i of shuffle(Array.from({length:81},(_,i)=>i))) { yield; const old=puzzle[i]; puzzle[i]=0; if((yield* solutionSteps(puzzle))!==1) puzzle[i]=old; else clues--; if(clues<=target) break; }
 return {puzzle,solution};
}
export function generate(level: Level, seed = Date.now()): Puzzle {
 const steps=generateSteps(level,seed);let next=steps.next();while(!next.done)next=steps.next();return next.value;
}
export class GenerationCancelled extends Error {
 constructor(){super('Sudoku generation cancelled');this.name='GenerationCancelled';}
}
/** Yield even inside uniqueness search so rendering and cancellation stay responsive. */
export async function generateAsync(level:Level, seed=Date.now(), options:{signal?:AbortSignal;yieldToUI?:()=>Promise<void>;now?:()=>number}={}):Promise<Puzzle> {
 const check=()=>{if(options.signal?.aborted)throw new GenerationCancelled();};
 const yieldToUI=options.yieldToUI??(()=>new Promise<void>(resolve=>setTimeout(resolve,0)));
 const now=options.now??Date.now;
 check();await yieldToUI();check();
 const steps=generateSteps(level,seed);
 try {
  while(true){
   const started=now();
   do{
    check();const next=steps.next();if(next.done){check();return next.value;}
   }while(now()-started<8);
   await yieldToUI();check();
  }
 } finally {steps.return({puzzle:[],solution:[]});}
}
export function dateKey(d = new Date()) {return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function dailySeed(key:string) {return [...key].reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0)|0,0);}
