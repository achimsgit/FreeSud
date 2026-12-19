import assert from 'node:assert/strict';
import { test } from 'node:test';
import fixtures from './fixtures/generated-puzzles.json';
import { generate,generateAsync,levels,solutions } from '../src/game/engine';

test('Faster generation preserves all previously recorded seeded puzzles',()=>{
 for(const fixture of fixtures){
  const level=levels.find(level=>level===fixture.level);assert.ok(level);
  const {puzzle,solution}=generate(level,fixture.seed);
  assert.equal(puzzle.join(''),fixture.puzzle,`${level} seed ${fixture.seed} must stay compatible`);
  assert.equal(solutions(puzzle),1);
  for(let i=0;i<81;i++)if(puzzle[i])assert.equal(puzzle[i],solution[i]);
 }
});

test('Uniqueness checks count alternatives, reject conflicts and keep the input intact',()=>{
 const {solution}=generate('Mittel',123);
 assert.equal(solutions(solution),1);
 assert.equal(solutions(Array(81).fill(0)),2);
 assert.equal(solutions(Array(81).fill(0),1),1);
 const duplicate=[...solution];duplicate[1]=duplicate[0];assert.equal(solutions(duplicate),0);
 const incomplete=[...solution];incomplete[0]=0;const copy=[...incomplete];
 assert.equal(solutions(incomplete),1);assert.deepEqual(incomplete,copy);
 assert.equal(solutions([1,2,3]),0);
 assert.equal(solutions(incomplete,0),0);
});

test('Generation does not add timer pauses when the work fits in one time slice',async()=>{
 let pauses=0;
 const result=await generateAsync('Einfach',123,{now:()=>0,yieldToUI:async()=>{pauses++;}});
 assert.equal(pauses,1,'Only the initial UI yield is needed before the work budget expires');
 assert.deepEqual(result,generate('Einfach',123));
});
