import {useState} from 'react';
import {Pressable,Text,View} from 'react-native';
import type {Result} from '../game/awards';
import {completedDailyDates,dailyUnlocked,dailyYears,daysInMonth,monthProgress} from '../game/daily';
import type {MessageKey} from '../i18n';
import {MonthlyTrophy,MonthlyTrophyShelf} from './MonthlyTrophies';
import {ActionButton} from './ActionButton';

type Props={records:Result[];today:string;locale:string;colors:{text:string;accent:string;soft:string;card:string};t:(key:MessageKey,values?:Record<string,string|number>)=>string;onStart:(day:string)=>void;onMonthChange:()=>void};
export function DailyCalendar({records,today,locale,colors,t,onStart,onMonthChange}:Props){
 const initialYear=Number(today.slice(0,4));
 const [year,setYear]=useState<number>((dailyYears as readonly number[]).includes(initialYear)?initialYear:2026);
 const [month,setMonth]=useState(Number(today.slice(5,7)));
 const days=daysInMonth(year,month),completed=completedDailyDates(records,today),progress=monthProgress(records,year,month,today);
 const blanks=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7;
 const monthLabel=new Date(year,month-1,15).toLocaleDateString(locale,{month:'long',year:'numeric'});
 const move=(delta:number)=>{const index=(year-2026)*12+month-1+delta;if(index<0||index>=24)return;setYear(2026+Math.floor(index/12));setMonth(index%12+1);};
 return <View style={{gap:18}}>
  <Text accessibilityRole="header" style={{fontSize:24,fontWeight:'700',color:colors.text}}>{t('dailyTitle')}</Text>
  <Text style={{color:colors.text,lineHeight:23}}>{t('dailyCalendarRules')}</Text>
  <Text style={{color:colors.text,lineHeight:21}}>{t('dailyCalendarIntro')}</Text>
  <View style={{flexDirection:'row',gap:10}}>{dailyYears.map(value=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:year===value}} onPress={()=>{setYear(value);setMonth(value===initialYear?Number(today.slice(5,7)):1);}} style={{flex:1,minHeight:48,borderRadius:12,backgroundColor:year===value?colors.accent:colors.soft,justifyContent:'center',alignItems:'center'}}><Text style={{color:year===value?colors.card:colors.text,fontSize:19,fontWeight:'700'}}>{value}</Text></Pressable>)}</View>
  <ActionButton label="dailyStart" icon="calendar-outline" disabled={!dailyUnlocked(today,today)} onPress={()=>onStart(today)} colors={colors} t={t}/>
  <View style={{padding:14,borderRadius:20,backgroundColor:colors.card,gap:15}}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:4}}>
    <Pressable accessibilityRole="button" accessibilityLabel={t('previousMonth')} disabled={year===2026&&month===1} onPress={()=>move(-1)} style={{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'}}><Text style={{color:colors.accent,fontSize:26}}>‹</Text></Pressable>
    <Text accessibilityRole="header" style={{color:colors.text,fontSize:20,fontWeight:'700',textAlign:'center',flex:1}}>{monthLabel}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={t('nextMonth')} disabled={year===2027&&month===12} onPress={()=>move(1)} style={{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'}}><Text style={{color:colors.accent,fontSize:26}}>›</Text></Pressable>
   </View>
   <View style={{flexDirection:'row',flexWrap:'wrap'}}>
    {t('weekdaysShort').split(',').map((day,i)=><Text key={i} style={{width:'14.285714%',textAlign:'center',color:colors.text,fontSize:11,paddingVertical:8}}>{day}</Text>)}
    {Array.from({length:blanks},(_,i)=><View key={`blank-${i}`} style={{width:'14.285714%'}}/>)}
    {days.map(day=>{const solved=completed.has(day),unlocked=dailyUnlocked(day,today);return <View key={day} style={{width:'14.285714%',padding:2}}><Pressable accessibilityRole="button" accessibilityLabel={t('calendarDay',{date:day,status:t(solved?'dailyCompleted':unlocked?'dailyAvailable':'dailyLocked')})} accessibilityState={{disabled:!unlocked}} disabled={!unlocked} onPress={()=>onStart(day)} style={{minHeight:46,borderRadius:10,alignItems:'center',justifyContent:'center',backgroundColor:solved?colors.accent:colors.soft,opacity:unlocked?1:0.4,borderWidth:day===today?2:0,borderColor:colors.accent}}><Text style={{color:solved?colors.card:colors.text,fontSize:16,fontWeight:day===today?'800':'500'}}>{Number(day.slice(8))}</Text><Text style={{color:solved?colors.card:colors.text,fontSize:9}}>{solved?'✓':unlocked?'·':'—'}</Text></Pressable></View>;})}
   </View>
   <Text style={{color:colors.text,fontSize:12,lineHeight:19}}>{t('calendarLegend')}</Text>
   <MonthlyTrophy month={progress} colors={colors} t={t} locale={locale}/>
  </View>
  <MonthlyTrophyShelf records={records} today={today} year={year} colors={colors} t={t} locale={locale} onSelect={chosen=>{setMonth(chosen);onMonthChange();}}/>
 </View>;
}
