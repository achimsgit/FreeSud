import Ionicons from '@expo/vector-icons/Ionicons';
import { AdvancedTips } from './AdvancedTips';
import { ComponentProps, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { achievementCategories, achievementStats, awards, milestones, Progress, Result } from '../game/awards';
import { Level, levels } from '../game/engine';
import { levelKeys, MessageKey } from '../i18n';
type Colors={card:string;text:string;soft:string;accent:string};
type Translate=(key:MessageKey,values?:Record<string,string|number>)=>string;
export function MilestoneShelf({records,colors,t}:{records:Result[];colors:Colors;t:Translate}) {
 const [level,setLevel]=useState<Level>('Einfach');
 const formatTime=(seconds:number)=>`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`;
 return <View style={{gap:14}}>
  <Text style={{color:colors.text,fontSize:23,fontWeight:'700'}}>{t('milestoneTitle')}</Text>
  <Text style={{color:colors.text,lineHeight:22}}>{t('milestoneIntro')}</Text>
  <View style={styles.levels}>{levels.map(item=><Pressable key={item} accessibilityRole="button" accessibilityState={{selected:item===level}} onPress={()=>setLevel(item)} style={[styles.level,{backgroundColor:item===level?colors.accent:colors.soft}]}><Text style={{color:item===level?colors.card:colors.text,fontWeight:'600',textAlign:'center'}}>{t(levelKeys[item])}</Text></Pressable>)}</View>
  {achievementCategories.map(category=>{
   const {count,bestSeconds}=achievementStats(records,level,category);
   return <View key={category} style={[styles.category,{backgroundColor:colors.card,borderColor:colors.soft}]}>
    <Text style={{color:colors.accent,fontSize:18,fontWeight:'700'}}>{t(`category_${category}`)}</Text>
    <Text style={{color:colors.text,fontSize:13,lineHeight:20}}>{t(`category_${category}_desc`)}</Text>
    <View style={styles.milestones}>{milestones.map(target=>{
     const earned=count>=target;
     return <View key={target} accessible accessibilityLabel={t('milestoneBadge',{target,status:t(earned?'earned':'notEarned')})} style={[styles.milestone,{backgroundColor:earned?colors.soft:colors.card,borderColor:earned?colors.accent:'#92999e'}]}>
      <Ionicons accessible={false} name={earned?'trophy':'trophy-outline'} size={21} color={earned?colors.accent:'#92999e'}/><Text style={{color:earned?colors.accent:colors.text,fontWeight:earned?'800':'400'}}>{target}×</Text>
     </View>;
    })}</View>
    <Text style={{color:colors.text,fontSize:13}}>{t('progress',{count:Math.min(count,100),target:milestones.find(target=>target>count)??100})}</Text>
    <View style={styles.fastest} accessible accessibilityLabel={`${t('fastestAward')}. ${bestSeconds===null?t('noBestTime'):t('best',{time:formatTime(bestSeconds)})}`}>
     <Ionicons accessible={false} name={bestSeconds===null?'stopwatch-outline':'stopwatch'} size={26} color={bestSeconds===null?'#92999e':colors.accent}/>
     <View><Text style={{color:colors.text,fontWeight:'600'}}>{t('fastestAward')}</Text><Text style={{color:colors.accent}}>{bestSeconds===null?t('noBestTime'):t('best',{time:formatTime(bestSeconds)})}</Text></View>
    </View>
   </View>;
  })}
  <Text style={{color:colors.text,fontSize:12,lineHeight:19}}>{t('trackedAchievements')}</Text>
 </View>;
}
export function AwardShelf({records,progress,colors,t,newAwardIds=[]}:{records:Result[];progress:Progress;colors:Colors;t:Translate;newAwardIds?:readonly string[]}) {
 return <View style={styles.awards}>{awards.map(award=>{const count=award.count(records,progress);const earned=count>=award.target;const title=t(`award_${award.id}`),isNew=newAwardIds.includes(award.id);return <View key={award.id} accessibilityLabel={`${isNew?t('victoryNew')+'. ':''}${title}. ${t(`award_${award.id}_desc`)} ${t(earned?'earned':'notEarned')}. ${t('progress',{count:Math.min(count,award.target),target:award.target})}`} style={[styles.award,{backgroundColor:earned?colors.soft:colors.card,borderColor:earned?colors.accent:'#a0a7ac'}]}><Ionicons accessible={false} name={award.icon as ComponentProps<typeof Ionicons>['name']} size={36} color={earned?colors.accent:'#92999e'}/>{isNew&&<Text style={{backgroundColor:'#ffdf95',color:'#684700',borderRadius:8,paddingHorizontal:9,paddingVertical:3,fontSize:11,fontWeight:'800'}}>{t('victoryNew')}</Text>}<Text style={{fontWeight:'700',color:earned?colors.accent:'#858e94',textAlign:'center'}}>{title}</Text><Text style={{color:earned?colors.text:'#858e94',fontSize:12,textAlign:'center'}}>{t(`award_${award.id}_desc`)}</Text><Text style={{color:earned?colors.accent:'#858e94',fontSize:12}}>{earned?t('earned'):t('progress',{count:Math.min(count,award.target),target:award.target})}</Text></View>;})}</View>;
}
const examples=[
 {kind:'single',level:'levelBasic',text:'singleExample',values:['1','2','3','4','?','6','7','8','9'],focus:[4]},
 {kind:'hidden',level:'levelMiddle',text:'hiddenExample',values:['12','23','34','456','46','67','78','89','19'],focus:[3]},
 {kind:'locked',level:'levelAdvanced',text:'lockedExample',values:['13','23','12','×3','×3','×3','×3','×3','×3'],focus:[0,1]},
 {kind:'pair',level:'levelAdvanced',text:'pairExample',values:['24','24','247','135','568','679','138','589','169'],focus:[0,1,2]},
] as const;
export function TipExamples({colors,t}:{colors:Colors;t:Translate}) {
 return <View style={{gap:20}}><Text style={{color:colors.text,lineHeight:23}}>{t('learnIntro')}</Text>{examples.map(example=><View key={example.kind} style={[styles.example,{backgroundColor:colors.card}]}><Text style={{color:colors.accent,fontSize:12}}>{t(example.level)}</Text><Text style={{color:colors.text,fontSize:20,fontWeight:'700'}}>{t(example.kind)}</Text><Text style={{color:colors.text}}>{t('example')}</Text><View style={styles.unit}>{example.values.map((value,i)=><View key={i} style={[styles.demoCell,{backgroundColor:(example.focus as readonly number[]).includes(i)?colors.soft:colors.card,borderColor:colors.text,borderRightWidth:i%3===2?2:0.5}]}><Text style={{color:colors.text,fontSize:example.kind==='single'?20:12,fontWeight:'600'}}>{value}</Text></View>)}</View><Text style={{color:colors.text,lineHeight:23}}>{t(example.text)}</Text></View>)}<AdvancedTips colors={colors} t={t}/></View>;
}
const styles=StyleSheet.create({levels:{flexDirection:'row',flexWrap:'wrap',gap:6},level:{flex:1,minWidth:66,minHeight:44,paddingHorizontal:7,paddingVertical:12,borderRadius:11,justifyContent:'center'},category:{padding:16,borderRadius:18,borderWidth:1,gap:10},milestones:{flexDirection:'row',flexWrap:'wrap',gap:6},milestone:{flex:1,minWidth:45,minHeight:66,borderWidth:1,borderRadius:12,padding:7,alignItems:'center',justifyContent:'center',gap:5},fastest:{flexDirection:'row',alignItems:'center',gap:10,paddingTop:6},awards:{flexDirection:'row',flexWrap:'wrap',gap:10},award:{width:'48%',flexGrow:1,borderRadius:18,borderWidth:1,padding:14,gap:8,alignItems:'center',minHeight:168},example:{padding:16,borderRadius:18,gap:12},unit:{flexDirection:'row',borderWidth:1},demoCell:{flex:1,minHeight:40,alignItems:'center',justifyContent:'center'}});
