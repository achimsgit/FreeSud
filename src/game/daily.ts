import calendar2026 from '../../assets/daily/2026.json';
import calendar2027 from '../../assets/daily/2027.json';
import {dateKey} from './engine';
import {createGame,type Game} from './session';
import type {Result} from './awards';

export const dailyYears=[2026,2027] as const;
export type DailyEntry={date:string;seed:number;puzzle:string;solution:string};
export const dailyEntries:readonly DailyEntry[]=[...calendar2026.days,...calendar2027.days];
const byDate=new Map(dailyEntries.map(entry=>[entry.date,entry]));
export function dailyEntry(day:string){return byDate.get(day);}
export function dailyUnlocked(day:string,today=dateKey()){return byDate.has(day)&&day<=today;}
export function daysInMonth(year:number,month:number){
 const prefix=`${year}-${String(month).padStart(2,'0')}-`;
 return dailyEntries.filter(entry=>entry.date.startsWith(prefix)).map(entry=>entry.date);
}
export function createDailyGame(entry:DailyEntry):Game {
 return {...createGame({puzzle:[...entry.puzzle].map(Number),solution:[...entry.solution].map(Number)},'Schwer',entry.date),dailyRules:'hard-v1',dailySeed:entry.seed};
}
export function canResumeDaily(game:Game|null,entry:DailyEntry){
 return !!game&&!game.won&&game.daily===entry.date&&game.dailyRules==='hard-v1'&&game.dailySeed===entry.seed&&game.level==='Schwer'&&game.puzzle.join('')===entry.puzzle&&game.solution.join('')===entry.solution;
}
export function completedDailyDates(records:readonly Result[],today=dateKey()):Set<string>{
 return new Set(records.filter(result=>{
  const entry=result.daily?byDate.get(result.daily):undefined;
  return entry&&entry.date<=today&&result.dailyRules==='hard-v1'&&result.dailySeed===entry.seed&&result.level==='Schwer'&&result.mistakes===0&&result.hints===0&&result.singlesUsed===0&&Number.isFinite(result.seconds)&&result.seconds>=0;
 }).map(result=>result.daily!));
}
export function monthProgress(records:readonly Result[],year:number,month:number,today=dateKey()){
 const days=daysInMonth(year,month),completed=completedDailyDates(records,today);
 const count=days.filter(day=>completed.has(day)).length;
 return {id:`${year}-${String(month).padStart(2,'0')}`,year,month,count,total:days.length,earned:days.length>0&&count===days.length};
}
export function monthlyAwards(records:readonly Result[],today=dateKey()){
 return dailyYears.flatMap(year=>Array.from({length:12},(_,i)=>monthProgress(records,year,i+1,today)));
}
export function newlyEarnedMonths(records:readonly Result[],gameId:string,today=dateKey()){
 const before=new Set(monthlyAwards(records.filter(record=>record.id!==gameId),today).filter(month=>month.earned).map(month=>month.id));
 return monthlyAwards(records,today).filter(month=>month.earned&&!before.has(month.id));
}
