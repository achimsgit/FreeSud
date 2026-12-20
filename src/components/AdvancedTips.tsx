import { Text, View } from 'react-native';
import { advancedExamples } from '../game/techniqueExamples';
import type { MessageKey } from '../i18n';

type Props={colors:{text:string;card:string;accent:string};t:(key:MessageKey,values?:Record<string,string|number>)=>string};
export function AdvancedTips({colors,t}:Props){
 return <>{advancedExamples.map(example=>{
  const rows=example.board?9:1;
  return <View key={example.kind} style={{padding:16,borderRadius:18,gap:12,backgroundColor:colors.card}}>
   <Text style={{color:colors.accent,fontSize:12}}>{t('levelAdvanced')}</Text>
   <Text accessibilityRole="header" style={{color:colors.text,fontSize:20,fontWeight:'700'}}>{t(example.kind)}</Text>
   <Text style={{color:colors.text,fontSize:12,lineHeight:19}}>{t('exampleSchematic')}</Text>
   <View accessible={false}>
    <View style={{flexDirection:'row',marginLeft:18}}>{Array.from({length:9},(_,i)=><Text key={i} style={{width:'11.111111%',textAlign:'center',color:colors.text,fontSize:10}}>{i+1}</Text>)}</View>
    {Array.from({length:rows},(_,r)=><View key={r} style={{flexDirection:'row',alignItems:'center'}}>
     <Text style={{width:18,color:colors.text,fontSize:10,textAlign:'center'}}>{r+1}</Text>
     <View style={{flex:1,flexDirection:'row',borderLeftWidth:1,borderTopWidth:r===0?1:0,borderColor:colors.text}}>{Array.from({length:9},(_,c)=>{
      const index=r*9+c,shown=!example.shown||example.shown.includes(index),remove=example.remove.filter(e=>e.index===index).map(e=>e.value);
      const choices=shown?(example.kind==='xwing'?[5]:example.options[index]):[];
      const focus=example.focus.includes(index);
      return <View key={c} accessible={shown} accessibilityLabel={shown?t('exampleCell',{row:r+1,column:c+1,choices:choices.join(' / '),removed:remove.length?remove.join(' / '):t('none')}):undefined} style={{width:'11.111111%',aspectRatio:example.board?1:0.65,backgroundColor:focus?'#f9e7b0':remove.length?'#ffd39b':colors.card,borderColor:colors.text,borderRightWidth:c%3===2?1.5:0.5,borderBottomWidth:r%3===2||r===rows-1?1.5:0.5,justifyContent:'center'}}>
       {shown?<View style={{flexDirection:'row',flexWrap:'wrap'}}>{Array.from({length:9},(_,i)=>i+1).map(n=><Text key={n} style={{width:'33.333333%',textAlign:'center',fontSize:example.board?8:10,lineHeight:example.board?10:14,fontWeight:'600',color:remove.includes(n)?'#a12716':focus?'#493500':colors.text,textDecorationLine:remove.includes(n)?'line-through':'none'}}>{choices.includes(n)?n:' '}</Text>)}</View>:<Text style={{textAlign:'center',color:colors.text,fontSize:8}}>·</Text>}
      </View>;
     })}</View>
    </View>)}
   </View>
   <Text style={{color:colors.text,fontSize:12,lineHeight:19}}>{t('exampleLegend')}</Text>
   <Text style={{color:colors.text,lineHeight:23}}>{t(`${example.kind}Example`)}</Text>
  </View>;
 })}</>;
}
