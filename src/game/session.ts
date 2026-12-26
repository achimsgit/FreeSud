import type { Level, Puzzle } from './engine';
import type { Result } from './awards';

export type Move={board:number[];notes:number[][]};
export type Game=Move & {
 id:string;puzzle:number[];solution:number[];level:Level;seconds:number;mistakes:number;
 hints:number;singlesUsed?:number;autoNotesUsed?:boolean;history:Move[];won:boolean;daily?:string;dailyRules?:'hard-v1';dailySeed?:number;
};
export type Assistance={singlesUsed?:number;autoNotesUsed?:boolean};
export function isDailyChallenge(game:Game|null):boolean{return game?.dailyRules==='hard-v1';}
export function resetDailyGame(game:Game):Game {
 return {...createGame({puzzle:[...game.puzzle],solution:[...game.solution]},'Schwer',game.daily),dailyRules:'hard-v1',dailySeed:game.dailySeed};
}

export function createGame(data:Puzzle,level:Level,daily?:string):Game {
 return {...data,id:`${Date.now()}-${Math.random().toString(36).slice(2)}`,board:[...data.puzzle],notes:Array.from({length:81},()=>[]),level,seconds:0,mistakes:0,hints:0,singlesUsed:0,autoNotesUsed:false,history:[],won:false,...(daily?{daily}:{})};
}
export function commitMove(game:Game,board:number[],notes:number[][],mistake=0,hint=0,assistance:Assistance={}):Game {
 if(game.won)return game;
 if(isDailyChallenge(game)){
  if(hint>0||assistance.singlesUsed)return game;
  if(mistake>0||board.some((value,i)=>value!==0&&value!==game.solution[i]))return resetDailyGame(game);
 }
 return {...game,board,notes,mistakes:game.mistakes+mistake,hints:game.hints+hint,
  singlesUsed:assistance.singlesUsed?(game.singlesUsed??0)+assistance.singlesUsed:game.singlesUsed,
  autoNotesUsed:assistance.autoNotesUsed===true?true:game.autoNotesUsed,
  history:[...game.history.slice(-199),{board:game.board,notes:game.notes}],
  won:board.every((n,i)=>n===game.solution[i])};
}
export function undoMove(game:Game):Game {
 const previous=game.history.at(-1);
 return !previous||game.won?game:{...game,...previous,history:game.history.slice(0,-1)};
}
export function completedRecords(records:Result[],previous:Game,next:Game):Result[] {
 if(previous.won||!next.won||records.some(r=>r.id===next.id))return records;
 return [...records,{id:next.id,level:next.level,seconds:next.seconds,mistakes:next.mistakes,hints:next.hints,singlesUsed:next.singlesUsed,autoNotesUsed:next.autoNotesUsed,daily:next.daily,...(next.dailyRules?{dailyRules:next.dailyRules,dailySeed:next.dailySeed}:{})}];
}
export function selectedNotes(game:Move|null,selected:number,paused=false):number[] {
 return !game||paused||game.board[selected]!==0?[]:(game.notes[selected]??[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=9);
}
