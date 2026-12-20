import type { Hint } from './hints';

const all=()=>Array.from({length:81},()=>[1,2,3,4,5,6,7,8,9]);
const row=(values:string[])=>{const options=all();values.forEach((value,i)=>{options[i]=[...value].map(Number);});return options;};
const hiddenPair=row(['245','247','1356789','1356789','1356789','1356789','1356789','1356789','1356789']);
const triple=row(['24','47','27','1247','1356','3568','5689','1689','135689']);
const hiddenTriple=row(['127','135689','135689','1347','135689','135689','135689','2478','135689']);
const xwing=all();
for(const r of [0,3])for(let c=0;c<9;c++)if(c!==1&&c!==6)xwing[r*9+c]=xwing[r*9+c].filter(n=>n!==5);
const xywing=all();xywing[0]=[2,7];xywing[4]=[2,9];xywing[36]=[7,9];

/** Original schematic examples; unshown cells are deliberately unspecified. */
export const advancedExamples:{kind:'hiddenPair'|'triple'|'hiddenTriple'|'xwing'|'xywing';options:number[][];focus:number[];remove:Hint['remove'];board:boolean;shown?:number[]}[]=[
 {kind:'hiddenPair',options:hiddenPair,focus:[0,1],remove:[{index:0,value:5},{index:1,value:7}],board:false},
 {kind:'triple',options:triple,focus:[0,1,2],remove:[2,4,7].map(value=>({index:3,value})),board:false},
 {kind:'hiddenTriple',options:hiddenTriple,focus:[0,3,7],remove:[{index:0,value:1},{index:3,value:1},{index:3,value:3},{index:7,value:8}],board:false},
 {kind:'xwing',options:xwing,focus:[1,6,28,33],remove:[{index:55,value:5},{index:69,value:5}],board:true,shown:[1,6,28,33,55,69]},
 {kind:'xywing',options:xywing,focus:[0,4,36],remove:[{index:40,value:9}],board:true,shown:[0,4,36,40]},
];
