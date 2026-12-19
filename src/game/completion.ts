import { achievementCategories, achievementStats, awards, milestones, qualifies, type Progress, type Result } from './awards';
import { levels } from './engine';

export type RecordStatus='first'|'improved'|'matched'|'unchanged'|'unavailable'|'ineligible';

/** Compare against history before this completion, including when reopening its result. */
export function completionReport(records:Result[],gameId:string,progress:Progress={}) {
 const result=records.find(record=>record.id===gameId);
 const level=levels.find(level=>level===result?.level);
 if(!result||!level)return null;
 const before=records.filter(record=>record.id!==gameId),after=[...before,result];
 const categories=achievementCategories.map(category=>{
  const previous=achievementStats(before,level,category),current=achievementStats(after,level,category);
  const eligible=qualifies(result,category);
  let record:RecordStatus=eligible?'unavailable':'ineligible';
  if(eligible&&Number.isFinite(result.seconds)&&result.seconds>=0){
   record=previous.bestSeconds===null?'first':result.seconds<previous.bestSeconds?'improved':result.seconds===previous.bestSeconds?'matched':'unchanged';
  }
  return {category,eligible,count:current.count,bestSeconds:current.bestSeconds,previousBest:previous.bestSeconds,record,
   difference:eligible&&previous.bestSeconds!==null?result.seconds-previous.bestSeconds:null,
   newMilestones:milestones.filter(target=>previous.count<target&&current.count>=target)};
 });
 const newAwards=awards.filter(award=>award.count(before,progress)<award.target&&award.count(after,progress)>=award.target);
 return {result:{...result,level},categories,newAwards,newAchievementCount:newAwards.length+categories.reduce((count,category)=>count+category.newMilestones.length,0)};
}
export function resultTime(seconds:number) {
 return Number.isFinite(seconds)&&seconds>=0?`${Math.floor(seconds/60).toString().padStart(2,'0')}:${Math.floor(seconds%60).toString().padStart(2,'0')}`:'–';
}
