import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Fireworks } from './Fireworks';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { milestones, type Progress, type Result } from '../game/awards';
import { completionReport, resultTime } from '../game/completion';
import { levelKeys, type MessageKey } from '../i18n';
import { ActionButton } from './ActionButton';
import { AwardShelf } from './Learning';
import { newlyEarnedMonths } from '../game/daily';
import { MonthlyTrophy } from './MonthlyTrophies';

type Props={celebrate:boolean;gameId:string;records:Result[];progress:Progress;today:string;locale:string;colors:{bg:string;card:string;text:string;soft:string;accent:string};t:(key:MessageKey,values?:Record<string,string|number>)=>string;onClose:()=>void;onNewGame:()=>void;onAchievements:()=>void};
export function VictoryScreen({celebrate,gameId,records,progress,today,locale,colors,t,onClose,onNewGame,onAchievements}:Props) {
 const [shown,setShown]=useState(false);
 const report=completionReport(records,gameId,progress);
 if(!report)return null;
 const {result}=report;
 const months=newlyEarnedMonths(records,gameId,today),newCount=report.newAchievementCount+months.length;
 return <Modal visible onShow={()=>setShown(true)} animationType="fade" onRequestClose={onClose} presentationStyle="fullScreen">
  <SafeAreaView style={{flex:1,backgroundColor:colors.bg}}>
   <ScrollView contentContainerStyle={s.page}>
    <View style={[s.hero,{backgroundColor:colors.accent}]}>
     <Pressable accessibilityRole="button" accessibilityLabel={t('victoryClose')} onPress={onClose} style={s.close}><Ionicons accessible={false} name="close" size={27} color={colors.card}/></Pressable>
     <View style={s.trophy}><Ionicons accessible={false} name="trophy" size={52} color="#684700"/></View>
     <Text accessibilityRole="header" style={[s.title,{color:colors.card}]}>{t('victoryTitle')}</Text>
     <Text style={{color:colors.card,fontSize:19,fontWeight:'600',textAlign:'center'}}>{t('victorySolved')}</Text>
     <Text style={{color:colors.card,textAlign:'center'}}>{result.daily?t('dailyPrefix'):''}{t(levelKeys[result.level])}</Text>
     <View style={s.metrics}>{([{label:'victoryTime',value:resultTime(result.seconds)},{label:'victoryErrors',value:result.mistakes},{label:'victoryHints',value:result.hints}] as const).map(metric=><View key={metric.label} style={s.metric}><Text style={{color:colors.card,fontSize:24,fontWeight:'800'}}>{metric.value}</Text><Text style={{color:colors.card,fontSize:12,textAlign:'center'}}>{t(metric.label)}</Text></View>)}</View>
    </View>
    <Text accessibilityLiveRegion="polite" style={{color:colors.text,fontSize:17,fontWeight:'600',textAlign:'center',lineHeight:24}}>{newCount===1?t('victoryNewSingle'):newCount?t('victoryNewCount',{count:newCount}):t('victoryAnother')}</Text>
    {result.daily&&<Text style={{color:colors.accent,textAlign:'center',fontWeight:'600'}}>{result.daily}</Text>}
    {months.map(month=><View key={month.id} style={{backgroundColor:colors.soft,padding:18,borderRadius:20,gap:12}}><Text accessibilityRole="header" style={{color:colors.accent,fontSize:20,fontWeight:'800',textAlign:'center'}}>{t('monthlyUnlocked')}</Text><MonthlyTrophy month={month} locale={locale} colors={colors} t={t}/></View>)}
    <Text accessibilityRole="header" style={[s.heading,{color:colors.text}]}>{t('victoryCategories')}</Text>
    {report.categories.map(category=>{
     const newRecord=category.record==='first'||category.record==='improved';
     return <View key={category.category} style={[s.category,{backgroundColor:colors.card,borderColor:colors.soft}]}>
      <View style={s.row}><Ionicons accessible={false} name={category.eligible?'checkmark-circle':'ellipse-outline'} size={24} color={category.eligible?colors.accent:colors.text}/><Text style={{color:colors.text,fontSize:18,fontWeight:'700',flex:1}}>{t(`category_${category.category}`)}</Text></View>
      <Text style={{color:colors.text,fontSize:13,lineHeight:20}}>{category.eligible?t('victoryQualified'):t(`category_${category.category}_desc`)}</Text>
      {!category.eligible&&<Text style={{color:colors.text,fontSize:12}}>{t('victoryNotQualified')}</Text>}
      <View style={s.badges}>{milestones.map(target=>{
       const isNew=category.newMilestones.includes(target),earned=category.count>=target;
       return <View key={target} accessible accessibilityLabel={t('milestoneBadge',{target,status:t(isNew?'victoryNew':earned?'earned':'notEarned')})} style={[s.badge,{borderColor:earned?colors.accent:colors.soft,backgroundColor:isNew?'#ffebba':earned?colors.soft:colors.card}]}><Ionicons accessible={false} name={earned?'trophy':'trophy-outline'} size={19} color={isNew?'#684700':earned?colors.accent:'#89928d'}/><Text style={{color:isNew?'#684700':colors.text,fontWeight:earned?'800':'400'}}>{target}×</Text>{isNew&&<Text style={s.newText}>{t('victoryNew')}</Text>}</View>;
      })}</View>
      <Text style={{color:colors.text,fontSize:12}}>{t('victoryCount',{count:category.count})}</Text>
      {(category.eligible||category.bestSeconds!==null)&&<View style={[s.record,{backgroundColor:newRecord?'#ffebba':colors.soft}]}>
       <View style={s.row}><Ionicons accessible={false} name={newRecord?'medal':'stopwatch-outline'} size={23} color={newRecord?'#684700':colors.accent}/><Text style={{color:newRecord?'#684700':colors.text,fontWeight:'700',flex:1}}>{t(category.record==='first'?'victoryFirstBest':category.record==='improved'?'victoryNewBest':category.record==='matched'?'victoryMatchedBest':'fastestAward')}</Text><Text style={{color:newRecord?'#684700':colors.accent,fontSize:21,fontWeight:'800'}}>{category.bestSeconds===null?'–':resultTime(category.bestSeconds)}</Text></View>
       {category.record==='improved'&&<Text style={{color:'#684700',fontSize:12}}>{t('victoryImproved',{previous:resultTime(category.previousBest!),difference:resultTime(-category.difference!)})}</Text>}
       {category.record==='unchanged'&&<Text style={{color:colors.text,fontSize:12}}>{t('victoryGap',{difference:resultTime(category.difference!)})}</Text>}
      </View>}
     </View>;
    })}
    <Text accessibilityRole="header" style={[s.heading,{color:colors.text}]}>{t('victoryAllAwards')}</Text>
    <AwardShelf records={records} progress={progress} colors={colors} t={t} newAwardIds={report.newAwards.map(award=>award.id)}/>
   </ScrollView>
   <View style={[s.footer,{backgroundColor:colors.bg,borderColor:colors.soft}]}><View style={s.actions}><View style={{flex:1}}><ActionButton label="newGame" icon="add-circle-outline" onPress={onNewGame} active colors={colors} t={t}/></View><View style={{flex:1}}><ActionButton label="victoryAchievements" icon="ribbon-outline" onPress={onAchievements} colors={colors} t={t}/></View></View><Pressable accessibilityRole="button" onPress={onClose} style={s.boardButton}><Text style={{color:colors.accent,fontWeight:'600'}}>{t('victoryBoard')}</Text></Pressable></View>
   <Fireworks active={celebrate&&shown}/>
  </SafeAreaView>
 </Modal>;
}
const s=StyleSheet.create({page:{width:'100%',maxWidth:560,alignSelf:'center',padding:18,gap:16,paddingBottom:24},hero:{borderRadius:28,padding:24,paddingTop:30,gap:10,alignItems:'center'},close:{position:'absolute',right:8,top:8,width:44,height:44,alignItems:'center',justifyContent:'center',zIndex:1},trophy:{width:92,height:92,borderRadius:46,backgroundColor:'#ffdf95',alignItems:'center',justifyContent:'center',marginBottom:3},title:{fontSize:33,fontWeight:'800',textAlign:'center',letterSpacing:-1},metrics:{flexDirection:'row',width:'100%',marginTop:10,gap:8},metric:{flex:1,alignItems:'center',gap:4},heading:{fontSize:21,fontWeight:'700'},category:{borderWidth:1,borderRadius:20,padding:15,gap:10},row:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap'},badges:{flexDirection:'row',gap:5,flexWrap:'wrap'},badge:{flex:1,minWidth:42,minHeight:62,borderRadius:12,borderWidth:1,alignItems:'center',justifyContent:'center',padding:5,gap:3},newText:{color:'#684700',fontSize:10,fontWeight:'800'},record:{padding:11,borderRadius:13,gap:6},footer:{width:'100%',maxWidth:560,alignSelf:'center',borderTopWidth:1,paddingHorizontal:18,paddingTop:10},actions:{flexDirection:'row',alignItems:'stretch',gap:10},boardButton:{minHeight:44,alignItems:'center',justifyContent:'center'}});
