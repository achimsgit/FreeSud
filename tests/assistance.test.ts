import assert from 'node:assert/strict';
import { test } from 'node:test';
import { candidates, generate, generateAsync, GenerationCancelled, levels, solutions } from '../src/game/engine.ts';
import { findHint, solveAllSingles, units } from '../src/game/hints.ts';
import { achievementCategories, achievementStats, milestones, qualifies, type Result } from '../src/game/awards.ts';
import { commitMove, completedRecords, createGame, selectedNotes, undoMove } from '../src/game/session.ts';

test('Selecting an empty cell highlights its own notes; filled and paused cells do not',()=>{
 const board=Array(81).fill(0),notes=Array.from({length:81},()=>[] as number[]);
 notes[0]=[2,5,8];notes[1]=[1,9];
 assert.deepEqual(selectedNotes({board,notes},0),[2,5,8]);
 assert.deepEqual(selectedNotes({board,notes},1),[1,9]);
 assert.deepEqual(selectedNotes({board,notes},2),[]);
 assert.deepEqual(selectedNotes({board,notes},0,true),[]);
 board[0]=4;assert.deepEqual(selectedNotes({board,notes},0),[]);
 assert.deepEqual(notes[0],[2,5,8]);
});

test('Single solver inserts exactly the singles present at the time of the tap',()=>{
 let newSinglesRemain=false;
 for(const level of levels){
  const {puzzle,solution}=generate(level,941);
  const original=[...puzzle],result=solveAllSingles(puzzle,solution);
  assert.deepEqual(puzzle,original);
  assert.equal(result.errorIndex,-1);
  const options=puzzle.map((_,i)=>candidates(puzzle,i));
  const expected=options.flatMap((values,index)=>{
   if(!values.length)return [];
   const naked=values.length===1;
   const hidden=units.filter(unit=>unit.includes(index)).some(unit=>values.some(value=>unit.filter(i=>options[i].includes(value)).length===1));
   return naked||hidden?[index]:[];
  });
  assert.deepEqual(result.placements.map(p=>p.index).sort((a,b)=>a-b),expected);
  assert.equal(new Set(result.placements.map(p=>p.index)).size,result.placements.length);
  for(const placement of result.placements)assert.equal(placement.value,solution[placement.index]);
  const second=solveAllSingles(result.board,solution);
  for(const placement of second.placements){
   assert.equal(puzzle[placement.index],0);
   assert.equal(result.board[placement.index],0,'A newly unlocked single must wait for the next tap');
   assert.ok(!expected.includes(placement.index));
  }
  if(second.placements.length)newSinglesRemain=true;
 }
 assert.ok(newSinglesRemain,'Fixture must leave newly unlocked singles for the next tap');
});

test('Single solver refuses incorrect entries and never fills an unconstrained cell',()=>{
 const {solution}=generate('Einfach',742);
 const board=Array(81).fill(0);
 assert.equal(solveAllSingles(board,solution).placements.length,0);
 board[0]=solution[0]%9+1;
 const result=solveAllSingles(board,solution);
 assert.equal(result.errorIndex,0);assert.equal(result.placements.length,0);assert.deepEqual(result.board,board);
});

test('Single solver includes hidden singles, not only one-candidate cells',()=>{
 let exercised=false;
 for(let seed=1;seed<=25;seed++){
  const {puzzle,solution}=generate('Experte',seed);
  const board=[...puzzle];
  while(true){
   const step=findHint(board,solution);
   if(!step||!['single','hidden'].includes(step.kind))break;
   if(step.kind==='hidden'){
    assert.ok(candidates(board,step.target).length>1);
    const result=solveAllSingles(board,solution);
    assert.ok(result.placements.some(p=>p.index===step.target&&p.value===step.value));
    exercised=true;break;
   }
   board[step.target]=step.value;
  }
  if(exercised)break;
 }
 assert.ok(exercised,'Fixture must exercise an actual hidden single');
});

test('New games record assistance, and undo cannot erase its use',()=>{
 const game=createGame(generate('Einfach',33),'Einfach');
 const assisted=commitMove(game,[...game.board],game.notes.map(n=>[...n]),0,1,{singlesUsed:3,autoNotesUsed:true});
 const undone=undoMove(assisted);
 assert.equal(undone.hints,1);assert.equal(undone.singlesUsed,3);assert.equal(undone.autoNotesUsed,true);
 const restored=JSON.parse(JSON.stringify(undone));
 assert.equal(restored.singlesUsed,3);assert.equal(restored.autoNotesUsed,true);
 assert.equal(qualifies(restored,'unassisted'),false);
 assert.equal(game.singlesUsed,0);assert.equal(game.autoNotesUsed,false);
});

test('A solved game is recorded once with its assistance and elapsed time',()=>{
 const data=generate('Einfach',71),game={...createGame(data,'Einfach'),seconds:189,hints:2};
 const won=commitMove(game,[...data.solution],game.notes,0,0,{singlesUsed:4});
 const records=completedRecords([],game,won);
 assert.equal(records.length,1);assert.equal(records[0].seconds,189);assert.equal(records[0].singlesUsed,4);assert.equal(records[0].hints,2);
 assert.equal(completedRecords(records,game,won),records);
 assert.equal(completedRecords(records,won,won),records);
 assert.equal(commitMove(won,Array(81).fill(0),game.notes),won);
});

test('Counts and fastest solves are independent for each difficulty and assistance category',()=>{
 const clean={level:'Einfach',seconds:20,mistakes:0,hints:0,singlesUsed:0,autoNotesUsed:false};
 const records:Result[]=[clean,{...clean,seconds:10,singlesUsed:3,autoNotesUsed:true},{...clean,seconds:8,hints:1},{...clean,level:'Mittel',seconds:1},{level:'Einfach',seconds:5,mistakes:0,hints:0}];
 assert.deepEqual(achievementStats(records,'Einfach','solved'),{count:4,bestSeconds:5});
 assert.deepEqual(achievementStats(records,'Einfach','noHints'),{count:3,bestSeconds:5});
 assert.deepEqual(achievementStats(records,'Einfach','noSingles'),{count:2,bestSeconds:8});
 assert.deepEqual(achievementStats(records,'Einfach','noAutoNotes'),{count:2,bestSeconds:8});
 assert.deepEqual(achievementStats(records,'Einfach','unassisted'),{count:1,bestSeconds:20});
 assert.deepEqual(achievementStats(records,'Experte','unassisted'),{count:0,bestSeconds:null});
});

test('Historical missing assistance flags do not grant new no-assistance achievements',()=>{
 const old:Result={level:'Einfach',seconds:40,mistakes:0,hints:0};
 assert.equal(qualifies(old,'solved'),true);assert.equal(qualifies(old,'noHints'),true);
 for(const category of ['noSingles','noAutoNotes','unassisted'] as const)assert.equal(qualifies(old,category),false);
 const current=createGame(generate('Einfach',18),'Einfach');
 delete current.singlesUsed;delete current.autoNotesUsed;
 const afterUndo=undoMove(commitMove(current,current.board,current.notes));
 assert.equal(afterUndo.singlesUsed,undefined);assert.equal(afterUndo.autoNotesUsed,undefined);
});

test('All milestone boundaries work for all five categories and four levels',()=>{
 for(const level of levels)for(const category of achievementCategories)for(const target of milestones){
  const records:Result[]=Array.from({length:target},()=>({level,seconds:120,mistakes:0,hints:0,singlesUsed:0,autoNotesUsed:false}));
  assert.equal(achievementStats(records.slice(1),level,category).count>=target,false);
  assert.equal(achievementStats(records,level,category).count>=target,true);
 }
});

test('Cooperative generator preserves seeded puzzles and uniqueness on every level',async()=>{
 for(const level of levels){
  let yields=0,clock=0;
  const result=await generateAsync(level,123,{now:()=>clock++,yieldToUI:async()=>{yields++;}});
  assert.deepEqual(result,generate(level,123));assert.equal(solutions(result.puzzle),1);
  assert.ok(yields>1,'Generation must yield after starting, including during search');
 }
});

test('Puzzle generation can be cancelled before starting or during uniqueness search',async()=>{
 const before=new AbortController();before.abort();
 await assert.rejects(generateAsync('Experte',88,{signal:before.signal}),GenerationCancelled);
 const during=new AbortController();let yields=0,clock=0;
 await assert.rejects(generateAsync('Experte',88,{signal:during.signal,now:()=>clock++,yieldToUI:async()=>{if(++yields===3)during.abort();}}),GenerationCancelled);
 assert.equal(yields,3);
 const resumed=await generateAsync('Einfach',88,{yieldToUI:async()=>{}});
 assert.deepEqual(resumed,generate('Einfach',88));
});
