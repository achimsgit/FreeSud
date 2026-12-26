import assert from 'node:assert/strict';
import {test} from 'node:test';
import {findHint,findLogicalHint,applyEliminations, type Hint, units} from '../src/game/hints';
import fixtures from './fixtures/advanced-hints.json';
import {advancedExamples} from '../src/game/techniqueExamples';
import {peers} from '../src/game/engine';

const all=()=>Array.from({length:81},()=>[1,2,3,4,5,6,7,8,9]);
const transpose=(i:number)=>i%9*9+Math.floor(i/9);
test('All five added techniques are reached through in-game hints on actual generated Hard puzzles',()=>{
 assert.deepEqual(fixtures.map(fixture=>fixture.kind).sort(),['hiddenPair','hiddenTriple','triple','xwing','xywing']);
 for(const fixture of fixtures){
  const hint=findHint(fixture.board,fixture.solution,fixture.eliminated);assert.ok(hint);assert.equal(hint.kind,fixture.kind);
  assert.ok(hint.remove.length>0);for(const item of hint.remove)assert.notEqual(item.value,fixture.solution[item.index]);
  const notes=applyEliminations(fixture.board,{...hint,remove:[...fixture.eliminated,...hint.remove]});
  for(let i=0;i<81;i++)if(!fixture.board[i])assert.ok(notes[i].includes(fixture.solution[i]));
  const next=findHint(fixture.board,fixture.solution,[...fixture.eliminated,...hint.remove]);
  assert.ok(next);assert.notDeepEqual(next.remove,hint.remove,'Applying a deduction must not offer the same exclusions again');
 }
});
test('Every new illustrated pattern produces its named logical deduction and exact example exclusions',()=>{
 for(const example of advancedExamples){
  const before=JSON.stringify(example.options),hint=findLogicalHint(example.options);assert.ok(hint);assert.equal(hint.kind,example.kind);
  assert.deepEqual([...hint.focus].sort((a,b)=>a-b),[...example.focus].sort((a,b)=>a-b));
  for(const removed of example.remove)assert.ok(hint.remove.some(item=>item.index===removed.index&&item.value===removed.value),`${example.kind}: ${JSON.stringify(removed)}`);
  assert.equal(JSON.stringify(example.options),before);
 }
});

// Independent oracle: enumerate all allowed permutations in the affected unit.
function verifyUnit(options:number[][],hint:Hint){
 let assignments=0;const assignment=new Map<number,number>();
 function visit(position:number,used:Set<number>){
  if(position===9){assignments++;for(const item of hint.remove)assert.notEqual(assignment.get(item.index),item.value);return;}
  const cell=units[hint.unit][position];
  for(const value of options[cell])if(!used.has(value)){assignment.set(cell,value);used.add(value);visit(position+1,used);used.delete(value);}
 }
 visit(0,new Set());assert.ok(assignments>0,'The example must admit valid assignments');
}
test('Hidden pairs and both triple types preserve every possible assignment of their unit',()=>{
 for(const example of advancedExamples.filter(e=>!e.board)){
  const hint=findLogicalHint(example.options)!;verifyUnit(example.options,hint);
  const options=example.options.map(()=>[] as number[]);example.options.forEach((values,i)=>{options[transpose(i)]=[...values];});
  const transposed=findLogicalHint(options)!;assert.equal(transposed.kind,example.kind);verifyUnit(options,transposed);
 }
});
test('Near-matches with four digits or too many positions are not mistaken for subsets',()=>{
 const options=all();options[0]=[2,4];options[3]=[4,7];options[6]=[2,8];assert.equal(findLogicalHint(options),null);
 const hidden=all();for(let i=0;i<9;i++)if(![0,3,6].includes(i))hidden[i]=hidden[i].filter(n=>n!==2&&n!==4);
 assert.equal(findLogicalHint(hidden),null);
});
test('X-Wing works in rows and columns; its exclusions survive all placements of the fish digit',()=>{
 for(const transposed of [false,true]){
  const source=advancedExamples.find(e=>e.kind==='xwing')!.options;
  const options=all();source.forEach((values,i)=>{options[transposed?transpose(i):i]=[...values];});
  const hint=findLogicalHint(options)!;assert.equal(hint.kind,'xwing');let placements=0;
  const cols=new Set<number>(),boxes=new Set<number>(),placed=new Map<number,number>();
  function visit(r:number){
   if(r===9){placements++;for(const item of hint.remove)assert.notEqual(placed.get(Math.floor(item.index/9)),item.index%9);return;}
   for(let c=0;c<9;c++){const box=Math.floor(r/3)*3+Math.floor(c/3);if(cols.has(c)||boxes.has(box)||!options[r*9+c].includes(5))continue;
    cols.add(c);boxes.add(box);placed.set(r,c);visit(r+1);cols.delete(c);boxes.delete(box);
   }
  }
  visit(0);assert.ok(placements>0);
 }
});
test('A third fish candidate or misaligned corners do not qualify as an X-Wing',()=>{
 const original=advancedExamples.find(e=>e.kind==='xwing')!.options;
 const third=original.map(values=>[...values]);third[8].push(5);assert.equal(findLogicalHint(third),null);
 const shifted=original.map(values=>[...values]);shifted[33]=shifted[33].filter(n=>n!==5);shifted[34].push(5);assert.equal(findLogicalHint(shifted),null);
});
test('XY-Wing exclusions are forced by the local peer constraints, without reading a solution',()=>{
 const options=advancedExamples.find(e=>e.kind==='xywing')!.options,hint=findLogicalHint(options)!;assert.equal(hint.kind,'xywing');
 for(const item of hint.remove){
  const cells=[...hint.focus,item.index];let valid=0;
  function visit(values:number[]){
   if(values.length===cells.length){valid++;assert.notEqual(values[3],item.value);return;}
   const i=values.length;
   for(const n of options[cells[i]])if(values.every((v,j)=>v!==n||!peers(cells[i],cells[j])))visit([...values,n]);
  }
  visit([]);assert.ok(valid>0);
 }
});
test('XY-Wing requires each wing to see the pivot and a target to see both wings',()=>{
 const original=advancedExamples.find(e=>e.kind==='xywing')!.options;
 const moved=original.map(values=>[...values]);moved[37]=moved[36];moved[36]=[1,2,3,4,5,6,7,8,9];assert.equal(findLogicalHint(moved),null);
 const hint=findLogicalHint(original)!;assert.ok(!hint.remove.some(item=>item.index===8),'One visible wing alone is insufficient');
});
