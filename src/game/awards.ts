import type { Level } from './engine';
export type Result={id?:string;level:string;seconds:number;mistakes:number;hints:number;daily?:string;singlesUsed?:number;autoNotesUsed?:boolean;dailyRules?:'hard-v1';dailySeed?:number};
export type Progress={notesUsed?:boolean;advancedUsed?:boolean};
export const milestones=[1,10,20,50,100] as const;
export const achievementCategories=['solved','noHints','noSingles','noAutoNotes','unassisted'] as const;
export type AchievementCategory=typeof achievementCategories[number];
export function qualifies(result:Result,category:AchievementCategory):boolean {
 switch(category){
  case 'solved':return true;
  case 'noHints':return result.hints===0;
  // Absent flags in historical saves mean unknown, not proof of no assistance.
  case 'noSingles':return result.singlesUsed===0;
  case 'noAutoNotes':return result.autoNotesUsed===false;
  case 'unassisted':return result.hints===0&&result.singlesUsed===0&&result.autoNotesUsed===false;
 }
}
export function achievementStats(records:Result[],level:Level,category:AchievementCategory) {
 const matching=records.filter(r=>r.level===level&&qualifies(r,category));
 const times=matching.map(r=>r.seconds).filter(s=>Number.isFinite(s)&&s>=0);
 return {count:matching.length,bestSeconds:times.length?Math.min(...times):null};
}
export const awards=[
 {id:'first',icon:'ribbon-outline',target:1,count:(r:Result[])=>r.length},
 {id:'five',icon:'medal-outline',target:5,count:(r:Result[])=>r.length},
 {id:'ten',icon:'trophy-outline',target:10,count:(r:Result[])=>r.length},
 {id:'perfect',icon:'shield-checkmark-outline',target:1,count:(r:Result[])=>r.filter(x=>x.mistakes===0).length},
 {id:'independent',icon:'sparkles-outline',target:1,count:(r:Result[])=>r.filter(x=>x.hints===0).length},
 {id:'daily',icon:'calendar-outline',target:1,count:(r:Result[])=>new Set(r.filter(x=>x.daily).map(x=>x.daily)).size},
 {id:'week',icon:'calendar-number-outline',target:7,count:(r:Result[])=>new Set(r.filter(x=>x.daily).map(x=>x.daily)).size},
 {id:'expert',icon:'diamond-outline',target:1,count:(r:Result[])=>r.filter(x=>x.level==='Experte').length},
 {id:'quick',icon:'stopwatch-outline',target:1,count:(r:Result[])=>r.filter(x=>x.seconds<600).length},
 {id:'notes',icon:'pencil-outline',target:1,count:(_r:Result[],p:Progress)=>p.notesUsed?1:0},
 {id:'advanced',icon:'list-outline',target:1,count:(_r:Result[],p:Progress)=>p.advancedUsed?1:0},
] as const;
