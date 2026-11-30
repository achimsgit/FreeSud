import Ionicons from '@expo/vector-icons/Ionicons';
import { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { awards, Progress, Result } from '../game/awards';
import { MessageKey } from '../i18n';
type Colors={card:string;text:string;soft:string;accent:string};
type Translate=(key:MessageKey,values?:Record<string,string|number>)=>string;
export function AwardShelf({records,progress,colors,t}:{records:Result[];progress:Progress;colors:Colors;t:Translate}) {
 return <View style={styles.awards}>{awards.map(award=>{const count=award.count(records,progress);const earned=count>=award.target;const title=t(`award_${award.id}`);return <View key={award.id} accessibilityLabel={`${title}. ${t(`award_${award.id}_desc`)} ${t(earned?'earned':'notEarned')}. ${t('progress',{count:Math.min(count,award.target),target:award.target})}`} style={[styles.award,{backgroundColor:earned?colors.soft:colors.card,borderColor:earned?colors.accent:'#a0a7ac'}]}><Ionicons accessible={false} name={award.icon as ComponentProps<typeof Ionicons>['name']} size={36} color={earned?colors.accent:'#92999e'}/><Text style={{fontWeight:'700',color:earned?colors.accent:'#858e94',textAlign:'center'}}>{title}</Text><Text style={{color:earned?colors.text:'#858e94',fontSize:12,textAlign:'center'}}>{t(`award_${award.id}_desc`)}</Text><Text style={{color:earned?colors.accent:'#858e94',fontSize:12}}>{earned?t('earned'):t('progress',{count:Math.min(count,award.target),target:award.target})}</Text></View>;})}</View>;
}
const examples=[
 {kind:'single',level:'levelBasic',text:'singleExample',values:['1','2','3','4','?','6','7','8','9'],focus:[4]},
 {kind:'hidden',level:'levelMiddle',text:'hiddenExample',values:['12','23','34','456','46','67','78','89','19'],focus:[3]},
 {kind:'locked',level:'levelAdvanced',text:'lockedExample',values:['13','23','12','×3','×3','×3','×3','×3','×3'],focus:[0,1]},
 {kind:'pair',level:'levelAdvanced',text:'pairExample',values:['24','24','247','135','568','679','138','589','169'],focus:[0,1,2]},
] as const;
export function TipExamples({colors,t}:{colors:Colors;t:Translate}) {
 return <View style={{gap:20}}><Text style={{color:colors.text,lineHeight:23}}>{t('learnIntro')}</Text>{examples.map(example=><View key={example.kind} style={[styles.example,{backgroundColor:colors.card}]}><Text style={{color:colors.accent,fontSize:12}}>{t(example.level)}</Text><Text style={{color:colors.text,fontSize:20,fontWeight:'700'}}>{t(example.kind)}</Text><Text style={{color:colors.text}}>{t('example')}</Text><View style={styles.unit}>{example.values.map((value,i)=><View key={i} style={[styles.demoCell,{backgroundColor:(example.focus as readonly number[]).includes(i)?colors.soft:colors.card,borderColor:colors.text,borderRightWidth:i%3===2?2:0.5}]}><Text style={{color:colors.text,fontSize:example.kind==='single'?20:12,fontWeight:'600'}}>{value}</Text></View>)}</View><Text style={{color:colors.text,lineHeight:23}}>{t(example.text)}</Text></View>)}</View>;
}
const styles=StyleSheet.create({awards:{flexDirection:'row',flexWrap:'wrap',gap:10},award:{width:'48%',flexGrow:1,borderRadius:18,borderWidth:1,padding:14,gap:8,alignItems:'center',minHeight:168},example:{padding:16,borderRadius:18,gap:12},unit:{flexDirection:'row',borderWidth:1},demoCell:{flex:1,minHeight:40,alignItems:'center',justifyContent:'center'}});
