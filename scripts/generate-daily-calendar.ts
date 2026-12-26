import assert from 'node:assert/strict';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dailySeed,generate} from '../src/game/engine';

mkdirSync('assets/daily',{recursive:true});
for(const year of [2026,2027]){
 const days=[];
 for(let date=new Date(Date.UTC(year,0,1));date.getUTCFullYear()===year;date.setUTCDate(date.getUTCDate()+1)){
  const day=date.toISOString().slice(0,10),seed=dailySeed(`FreeSud:hard-v1:${day}`);
  const {puzzle,solution}=generate('Schwer',seed);
  days.push({date:day,seed,puzzle:puzzle.join(''),solution:solution.join('')});
 }
 const text=JSON.stringify({rules:'hard-v1',level:'Schwer',year,days},null,2)+'\n',path=`assets/daily/${year}.json`;
 // Published day assignments must never silently change during regeneration.
 if(existsSync(path))assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),text,`${year}: published calendar changed`);
 else writeFileSync(path,text);
 console.log(`${year}: ${days.length} fixed Hard puzzles, seeds and solutions`);
}
