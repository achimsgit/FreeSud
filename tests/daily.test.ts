import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dailyEntries,dailyYears,dailyEntry,dailyUnlocked,daysInMonth,createDailyGame,canResumeDaily,completedDailyDates,monthProgress,monthlyAwards,newlyEarnedMonths} from '../src/game/daily';
import {commitMove,completedRecords,createGame,undoMove} from '../src/game/session';
import {dailySeed,generate,solutions} from '../src/game/engine';
import {units} from '../src/game/hints';
import type {Result} from '../src/game/awards';

const record=(date:string,id=date):Result=>({id,daily:date,dailySeed:dailyEntry(date)!.seed,dailyRules:'hard-v1',level:'Schwer',seconds:120,mistakes:0,hints:0,singlesUsed:0,autoNotesUsed:false});
test('Both fixed calendars cover every real date once with unique seeds and uniquely solvable valid puzzles',()=>{
 assert.deepEqual(dailyYears,[2026,2027]);assert.equal(dailyEntries.length,730);
 assert.equal(new Set(dailyEntries.map(day=>day.date)).size,730);assert.equal(new Set(dailyEntries.map(day=>day.seed)).size,730);assert.equal(new Set(dailyEntries.map(day=>day.puzzle)).size,730);
 for(const year of dailyYears){
  const expected=[];for(let date=new Date(Date.UTC(year,0,1));date.getUTCFullYear()===year;date.setUTCDate(date.getUTCDate()+1))expected.push(date.toISOString().slice(0,10));
  assert.deepEqual(dailyEntries.filter(day=>day.date.startsWith(String(year))).map(day=>day.date),expected);
 }
 for(const entry of dailyEntries){
  assert.equal(entry.seed,dailySeed(`FreeSud:hard-v1:${entry.date}`));assert.match(entry.puzzle,/^[0-9]{81}$/);assert.match(entry.solution,/^[1-9]{81}$/);
  const puzzle=[...entry.puzzle].map(Number),solution=[...entry.solution].map(Number);
  for(const unit of units)assert.equal(new Set(unit.map(i=>solution[i])).size,9);
  for(let i=0;i<81;i++)if(puzzle[i])assert.equal(puzzle[i],solution[i]);
  assert.equal(solutions(puzzle),1,entry.date);
 }
 for(const day of ['2026-01-01','2026-02-28','2026-12-31','2027-01-01','2027-12-31']){
  const entry=dailyEntry(day)!,generated=generate('Schwer',entry.seed);assert.equal(generated.puzzle.join(''),entry.puzzle);assert.equal(generated.solution.join(''),entry.solution);
 }
});
test('Past days are playable, future days and invalid/out-of-calendar dates stay locked',()=>{
 assert.equal(dailyUnlocked('2026-12-19','2026-12-20'),true);assert.equal(dailyUnlocked('2026-12-20','2026-12-20'),true);assert.equal(dailyUnlocked('2026-12-21','2026-12-20'),false);
 assert.equal(dailyUnlocked('2027-01-01','2026-12-31'),false);assert.equal(dailyUnlocked('2027-01-01','2027-01-01'),true);
 for(const day of ['2026-02-29','2027-02-29','2026-13-01','2028-01-01','2026-1-1'])assert.equal(dailyUnlocked(day,'2030-01-01'),false);
 assert.equal(daysInMonth(2026,2).length,28);assert.equal(daysInMonth(2027,2).length,28);
});
test('Daily starts use Hard and strict metadata; only the same unfinished fixed puzzle is resumed',()=>{
 const entry=dailyEntry('2026-01-01')!,game=createDailyGame(entry);assert.equal(game.level,'Schwer');assert.equal(game.dailyRules,'hard-v1');assert.equal(game.dailySeed,entry.seed);assert.equal(game.board.join(''),entry.puzzle);
 assert.equal(canResumeDaily(game,entry),true);assert.equal(canResumeDaily({...game,won:true},entry),false);assert.equal(canResumeDaily({...game,dailyRules:undefined},entry),false);assert.equal(canResumeDaily({...game,level:'Mittel'},entry),false);assert.equal(canResumeDaily(game,dailyEntry('2026-01-02')!),false);
});
test('A wrong daily entry instantly resets the same puzzle, time, notes and undo history without a completion',()=>{
 const entry=dailyEntry('2026-01-01')!,initial=createDailyGame(entry),empty=initial.board.findIndex(n=>!n),board=[...initial.board];board[empty]=initial.solution[empty];
 const progressed={...commitMove(initial,board,initial.notes),seconds:90,notes:initial.notes.map(()=>[1,2]),autoNotesUsed:true};
 const wrong=[...progressed.board];wrong[empty]=initial.solution[empty]%9+1;
 const reset=commitMove(progressed,wrong,progressed.notes);
 assert.notEqual(reset.id,progressed.id);assert.equal(reset.board.join(''),entry.puzzle);assert.equal(reset.solution.join(''),entry.solution);assert.equal(reset.daily,entry.date);assert.equal(reset.dailySeed,entry.seed);
 assert.equal(reset.seconds,0);assert.equal(reset.mistakes,0);assert.equal(reset.hints,0);assert.equal(reset.singlesUsed,0);assert.equal(reset.autoNotesUsed,false);assert.equal(reset.history.length,0);assert.ok(reset.notes.every(notes=>notes.length===0));assert.equal(undoMove(reset),reset);assert.deepEqual(completedRecords([],progressed,reset),[]);
});
test('Strict daily games reject hint and single assistance while allowing pencil notes; normal games keep assistance',()=>{
 const game=createDailyGame(dailyEntry('2026-01-01')!);
 assert.equal(commitMove(game,game.board,game.notes,0,1),game);assert.equal(commitMove(game,game.solution,game.notes,0,0,{singlesUsed:1}),game);
 const notes=game.notes.map(()=>[1,2]);assert.equal(commitMove(game,game.board,notes).notes,notes);assert.equal(commitMove(game,game.board,notes,0,0,{autoNotesUsed:true}).autoNotesUsed,true);
 const normal=createGame({puzzle:game.puzzle,solution:game.solution},'Schwer');assert.equal(commitMove(normal,normal.board,normal.notes,0,1).hints,1);
});
test('Completed daily results retain their proof; legacy, assisted, wrong-level and wrong-seed results do not earn calendar credit',()=>{
 const game=createDailyGame(dailyEntry('2026-01-01')!),won=commitMove(game,game.solution,game.notes),records=completedRecords([],game,won);
 assert.deepEqual([...completedDailyDates(records,'2026-01-01')],['2026-01-01']);
 const valid=record('2026-01-01');
 for(const result of [{...valid,dailyRules:undefined},{...valid,level:'Mittel'},{...valid,dailySeed:0},{...valid,hints:1},{...valid,singlesUsed:1},{...valid,mistakes:1},{...valid,seconds:NaN}])assert.equal(completedDailyDates([result],'2026-01-01').size,0);
 assert.equal(completedDailyDates([valid,valid],'2026-01-01').size,1);assert.equal(completedDailyDates([valid],'2025-12-31').size,0);
});
test('Every month/year earns exactly its own trophy only after all distinct days; future records cannot unlock trophies',()=>{
 assert.equal(monthlyAwards([],'2027-12-31').length,24);
 for(const year of dailyYears)for(let month=1;month<=12;month++){
  const records=daysInMonth(year,month).map(day=>record(day)),today='2027-12-31';
  assert.equal(monthProgress(records.slice(1),year,month,today).earned,false);assert.equal(monthProgress([...records.slice(1),records[1]],year,month,today).earned,false);
  const earned=monthlyAwards(records,today).filter(month=>month.earned);assert.equal(earned.length,1);assert.equal(earned[0].year,year);assert.equal(earned[0].month,month);
  const last=records.at(-1)!;assert.equal(newlyEarnedMonths(records,last.id!,today).length,1);
  assert.equal(newlyEarnedMonths([...records,{...last,id:'replay'}],'replay',today).length,0);
 }
 assert.equal(monthProgress(daysInMonth(2027,1).map(day=>record(day)),2027,1,'2026-12-31').count,0);
});
