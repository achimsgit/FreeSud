import assert from 'node:assert/strict';
import { test } from 'node:test';
import { completionReport, resultTime } from '../src/game/completion';
import type { Result } from '../src/game/awards';

const clean:Result={id:'current',level:'Einfach',seconds:120,mistakes:0,hints:0,singlesUsed:0,autoNotesUsed:false};

test('A first solve unlocks each eligible milestone and records first times',()=>{
 const records=[clean],report=completionReport(records,'current')!;
 assert.equal(report.categories.length,5);
 for(const category of report.categories){assert.equal(category.count,1);assert.deepEqual(category.newMilestones,[1]);assert.equal(category.record,'first');assert.equal(category.bestSeconds,120);}
 assert.ok(report.newAwards.some(award=>award.id==='first'));
 assert.ok(report.newAwards.some(award=>award.id==='perfect'));
 assert.equal(report.newAchievementCount,report.newAwards.length+5);
 assert.deepEqual(completionReport(records,'current'),report,'Reopening must not add another completion');
 assert.equal(records.length,1);
});

test('A tenth solve unlocks only crossed milestones, not older ones',()=>{
 const earlier=Array.from({length:9},(_,i)=>({...clean,id:`old-${i}`,seconds:90}));
 const report=completionReport([...earlier,clean],'current')!;
 assert.deepEqual(report.categories[0].newMilestones,[10]);
 assert.equal(report.categories[0].count,10);
 assert.equal(report.categories[0].record,'unchanged');
 assert.equal(report.categories[0].difference,30);
 assert.deepEqual(report.newAwards.map(award=>award.id),['ten']);
});

test('Improved, tied and slower times compare only the same level and eligible category',()=>{
 const earlier={...clean,id:'before',seconds:100};
 const faster={...clean,seconds:80,hints:1};
 const report=completionReport([earlier,faster],'current')!;
 assert.equal(report.categories[0].record,'improved');assert.equal(report.categories[0].previousBest,100);assert.equal(report.categories[0].difference,-20);
 assert.equal(report.categories.find(category=>category.category==='noHints')!.record,'ineligible');
 assert.equal(report.categories.find(category=>category.category==='noHints')!.bestSeconds,100);
 assert.equal(completionReport([earlier,{...clean,seconds:100}],'current')!.categories[0].record,'matched');
 assert.equal(completionReport([{...earlier,level:'Mittel'},clean],'current')!.categories[0].record,'first');
});

test('Legacy usage flags and invalid historical times do not fabricate records',()=>{
 const historical={...clean,id:'history',seconds:NaN};
 const legacy:Result={id:'legacy',level:'Einfach',seconds:0,mistakes:0,hints:0};
 const report=completionReport([historical,legacy],'legacy')!;
 assert.equal(report.categories[0].record,'first');assert.equal(report.categories[0].bestSeconds,0);
 for(const name of ['noSingles','noAutoNotes','unassisted']){
  const category=report.categories.find(category=>category.category===name)!;
  assert.equal(category.eligible,false);assert.equal(category.record,'ineligible');assert.deepEqual(category.newMilestones,[]);
 }
 assert.equal(completionReport([legacy],'missing'),null);
 assert.equal(resultTime(0),'00:00');assert.equal(resultTime(185),'03:05');assert.equal(resultTime(NaN),'–');
});
