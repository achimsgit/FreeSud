import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generate, solutions, levels, candidates, dailySeed } from '../src/game/engine.ts';
test('Every level produces a unique valid Sudoku',()=>{for(const level of levels){const {puzzle,solution}=generate(level,123); assert.equal(solutions(puzzle),1); for(let i=0;i<81;i++){assert.ok(solution[i]>=1&&solution[i]<=9); if(puzzle[i]) assert.equal(puzzle[i],solution[i]);} for(let r=0;r<9;r++){assert.equal(new Set(solution.slice(r*9,r*9+9)).size,9); assert.equal(new Set(solution.filter((_,i)=>i%9===r)).size,9);}}});
test('Daily puzzles are reproducible',()=>assert.deepEqual(generate('Mittel',dailySeed('2026-11-30')),generate('Mittel',dailySeed('2026-11-30'))));
test('Candidates exclude peers',()=>{const b=Array(81).fill(0);b[0]=1;assert.ok(!candidates(b,10).includes(1));assert.ok(candidates(b,40).includes(1));});
