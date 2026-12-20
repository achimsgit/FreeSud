import Ionicons from '@expo/vector-icons/Ionicons';
import type {ComponentProps} from 'react';
import {Pressable,Text,View} from 'react-native';
import type {Result} from '../game/awards';
import {monthlyAwards,type monthProgress} from '../game/daily';
import type {MessageKey} from '../i18n';

type Month=ReturnType<typeof monthProgress>;
type Props={colors:{text:string;accent:string;soft:string;card:string};t:(key:MessageKey,values?:Record<string,string|number>)=>string;locale:string};
const themes=[
 {color:'#81d5f3',icon:'snow',round:12},{color:'#f5a1ba',icon:'heart',round:32},{color:'#89d9a1',icon:'leaf',round:8},
 {color:'#bea4f1',icon:'umbrella',round:24},{color:'#ed9bd6',icon:'flower',round:40},{color:'#ffe088',icon:'sunny',round:18},
 {color:'#ffad72',icon:'flame',round:12},{color:'#9ab9ff',icon:'planet',round:30},{color:'#e6bd77',icon:'sparkles',round:8},
 {color:'#bf9be2',icon:'moon',round:24},{color:'#a9c7d5',icon:'thunderstorm',round:14},{color:'#a3e6dc',icon:'diamond',round:32},
] as const;
export function MonthlyTrophy({month,colors,t,locale}:Props&{month:Month}){
 const theme=themes[month.month-1],metal=month.earned?'#dca33b':'#9da6ab',cup=month.earned?theme.color:'#d6dde0';
 const monthName=new Date(month.year,month.month-1,15).toLocaleDateString(locale,{month:'long'});
 return <View accessible accessibilityLabel={t('monthlyTrophyLabel',{name:t(`monthTrophy${month.month}` as MessageKey),month:monthName,year:month.year,count:month.count,total:month.total,status:t(month.earned?'earned':'notEarned')})} style={{alignItems:'center',gap:6}}>
  <View style={{width:126,height:125,alignItems:'center',paddingTop:9}}>
   <View style={{position:'absolute',top:19,left:11,width:30,height:38,borderWidth:6,borderColor:metal,borderRadius:18}}/>
   <View style={{position:'absolute',top:19,right:11,width:30,height:38,borderWidth:6,borderColor:metal,borderRadius:18}}/>
   <View style={{width:78,height:64,backgroundColor:cup,borderWidth:3,borderColor:metal,borderTopLeftRadius:8,borderTopRightRadius:8,borderBottomLeftRadius:theme.round,borderBottomRightRadius:theme.round,alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
    <View style={{position:'absolute',left:9,top:0,width:9,height:66,backgroundColor:'#ffffff',opacity:0.32,transform:[{rotate:'15deg'}]}}/>
    <Ionicons accessible={false} name={theme.icon as ComponentProps<typeof Ionicons>['name']} size={30} color={month.earned?'#63430e':'#727f87'}/>
   </View>
   <View style={{width:14,height:17,backgroundColor:metal}}/>
   <View style={{width:94,height:30,borderRadius:6,backgroundColor:month.earned?'#25463f':'#637078',alignItems:'center',justifyContent:'center',borderBottomWidth:4,borderColor:metal}}>
    <Text style={{color:'#ffffff',fontSize:12,fontWeight:'800'}}>FreeSud</Text><Text style={{color:month.earned?'#ffe2a0':'#e3eaed',fontSize:8}}>{month.year} · {String(month.month).padStart(2,'0')}</Text>
   </View>
   {month.earned&&<View style={{position:'absolute',top:0,right:11,backgroundColor:'#fff1bd',borderRadius:12,padding:3}}><Ionicons accessible={false} name="star" size={17} color="#a3650b"/></View>}
  </View>
  <Text style={{color:month.earned?colors.accent:colors.text,fontWeight:'800',textAlign:'center',fontSize:15}}>{t(`monthTrophy${month.month}` as MessageKey)}</Text>
  <Text style={{color:colors.text,fontSize:12,textAlign:'center'}}>{monthName} {month.year}</Text>
  <Text style={{color:colors.text,fontSize:12}}>{month.count} / {month.total} · {t(month.earned?'earned':'notEarned')}</Text>
 </View>;
}
export function MonthlyTrophyShelf({records,today,year,earnedOnly=false,onSelect,...props}:Props&{records:Result[];today:string;year?:number;earnedOnly?:boolean;onSelect?:(month:number)=>void}){
 const months=monthlyAwards(records,today).filter(month=>(!year||month.year===year)&&(!earnedOnly||month.earned));
 if(!months.length)return null;
 return <View style={{gap:12}}><Text accessibilityRole="header" style={{color:props.colors.text,fontSize:23,fontWeight:'700'}}>{props.t('monthlyTrophies')}</Text>
  <Text style={{color:props.colors.text,lineHeight:21}}>{props.t('monthlyTrophiesIntro')}</Text>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{months.map(month=><Pressable key={month.id} disabled={!onSelect} accessibilityRole={onSelect?'button':undefined} accessibilityLabel={onSelect?props.t('selectMonth',{month:new Date(month.year,month.month-1,15).toLocaleDateString(props.locale,{month:'long',year:'numeric'})}):undefined} onPress={()=>onSelect?.(month.month)} style={{width:'48%',flexGrow:1,padding:12,borderRadius:18,backgroundColor:month.earned?props.colors.soft:props.colors.card,borderWidth:1,borderColor:month.earned?props.colors.accent:props.colors.soft}}><MonthlyTrophy {...props} month={month}/></Pressable>)}</View>
 </View>;
}
