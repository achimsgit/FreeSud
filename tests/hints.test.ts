import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generate } from '../src/game/engine.ts';
import { findHint, applyEliminations, Hint, units } from '../src/game/hints.ts';
import { awards } from '../src/game/awards.ts';
test('Hints and candidate eliminations are sound across partially filled boards',()=>{
 const {solution}=generate('Einfach',741);let seed=123;const seen=new Set<string>();
 for(let trial=0;trial<150;trial++){
  const board=solution.map(n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296<0.28?n:0;});let removed:Hint['remove']=[];
  for(let step=0;step<18;step++){
   const hint=findHint(board,solution,removed);if(!hint)break;seen.add(hint.kind);
   if(hint.kind==='fallback')break;
   assert.notEqual(hint.kind,'error');
   if(hint.remove.length){for(const e of hint.remove){assert.equal(board[e.index],0);assert.notEqual(e.value,solution[e.index]);}removed.push(...hint.remove);const notes=applyEliminations(board,{...hint,remove:removed});for(let i=0;i<81;i++)if(!board[i])assert.ok(notes[i].includes(solution[i]));}
   else {assert.equal(hint.value,solution[hint.target]);board[hint.target]=hint.value;}
  }
 }
 for(const kind of ['single','hidden','locked','pair'])assert.ok(seen.has(kind),`Technique exercised: ${kind}`);
});
test('Incorrect entries are diagnosed before making deductions',()=>{const {solution}=generate('Einfach',12);const board=[...solution];board[0]=solution[0]%9+1;assert.equal(findHint(board,solution)?.kind,'error');assert.equal(findHint(solution,solution),null);assert.equal(units.length,27);});
test('Awards use actual results and distinct daily dates',()=>{const results=[{level:'Einfach',seconds:500,mistakes:0,hints:0,daily:'2026-11-30'},{level:'Experte',seconds:1200,mistakes:2,hints:1,daily:'2026-11-30'}];assert.equal(awards.find(a=>a.id==='daily')!.count(results),1);assert.equal(awards.find(a=>a.id==='expert')!.count(results),1);assert.equal(awards.find(a=>a.id==='perfect')!.count(results),1);assert.equal(awards.find(a=>a.id==='notes')!.count([],{}),0);assert.equal(awards.find(a=>a.id==='notes')!.count([],{notesUsed:true}),1);});
