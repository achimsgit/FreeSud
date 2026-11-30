export type Result={level:string;seconds:number;mistakes:number;hints:number;daily?:string};
export type Progress={notesUsed?:boolean;advancedUsed?:boolean};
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
