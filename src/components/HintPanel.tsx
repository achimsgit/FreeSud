import { Text, View } from 'react-native';
import type { Hint } from '../game/hints';
import type { Level } from '../game/engine';
import { levelKeys, type MessageKey } from '../i18n';
import { ActionButton } from './ActionButton';

type Props={hint:Hint&{stage:number};level:Level;colors:{soft:string;text:string;accent:string;card:string};t:(key:MessageKey,values?:Record<string,string|number>)=>string;onNext:()=>void;onApply:()=>void};
const reasons={single:'singleReason',hidden:'hiddenReason',locked:'lockedReason',pair:'pairReason',hiddenPair:'hiddenPairReason',triple:'tripleReason',hiddenTriple:'hiddenTripleReason',xwing:'xwingReason',xywing:'xywingReason'} as const;
export function HintPanel({hint,level,colors,t,onNext,onApply}:Props){
 const cell=(i:number)=>t('cellPosition',{row:Math.floor(i/9)+1,column:i%9+1});
 const targets=[...new Set(hint.remove.map(item=>item.index))];
 const text=hint.kind==='fallback'?t('hintNoLogic'):hint.kind==='error'?t(hint.stage===0?'hintWrong':'hintWrongReason',{row:Math.floor(hint.target/9)+1,column:hint.target%9+1}):hint.stage===0?t('hintArea',{technique:t(hint.kind)}):hint.stage===1?t(reasons[hint.kind],{number:hint.value,choices:hint.choices.join(' / '),pivot:cell(hint.focus[0]),x:hint.choices[0],y:hint.choices[1]}):hint.remove.length?t('hintEliminate',{digits:[...new Set(hint.remove.map(e=>e.value))].join(' / ')}):t('hintValue',{number:hint.value});
 return <View accessibilityLiveRegion="polite" style={{padding:16,borderRadius:18,gap:12,backgroundColor:colors.soft}}>
  <Text style={{color:colors.accent,fontWeight:'700'}}>{t(levelKeys[level])} · {t(hint.kind)} · {t('hintStep',{step:hint.stage+1})}</Text>
  <Text style={{color:colors.text,lineHeight:22}}>{text}</Text>
  {hint.stage===1&&hint.remove.length>0&&<Text style={{color:colors.text,lineHeight:22}}>{t('hintPatternCells',{cells:hint.focus.map(cell).join(' · ')})}</Text>}
  {hint.stage===1&&!hint.remove.length&&hint.choices.length>0&&<Text style={{color:colors.text}}>{t('hintTarget',{row:Math.floor(hint.target/9)+1,column:hint.target%9+1,choices:hint.choices.join(' / ')})}</Text>}
  {hint.stage===2&&targets.map(index=><Text key={index} style={{color:colors.text,fontWeight:'600'}}>{cell(index)}: {hint.remove.filter(item=>item.index===index).map(item=>item.value).join(' / ')}</Text>)}
  {hint.remove.length>0&&<Text style={{color:colors.text,fontSize:12,lineHeight:19}}>{t('hintCandidatePreview')}</Text>}
  {hint.stage<2?<ActionButton label="nextHint" icon="arrow-forward-outline" onPress={onNext} colors={colors} t={t}/>:<ActionButton label={hint.remove.length?'applyNotes':hint.kind==='fallback'?'reveal':'applyHint'} icon={hint.remove.length?'list-outline':'checkmark-outline'} onPress={onApply} colors={colors} t={t}/>}
  <Text style={{color:colors.text,fontSize:11}}>{t('hintUsed')}</Text>
 </View>;
}
