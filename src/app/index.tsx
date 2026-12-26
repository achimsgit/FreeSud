import { Feedback, useFeedbackReplies } from '../components/Feedback';
import { LegalNotices } from '../components/LegalNotices';
import { AwardShelf, TipExamples } from '../components/Learning';
import { findHint, Hint, applyEliminations } from '../game/hints';
import { Progress } from '../game/awards';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { deviceLanguage, isLanguage, languages, Language, levelKeys, MessageKey, translate } from '../i18n';
import { router, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { AppState, BackHandler, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { candidates, dailySeed, dateKey, generate, Level, levels, peers } from '../game/engine';
type Move = { board:number[]; notes:number[][] };
type Game = Move & { puzzle:number[]; solution:number[]; level:Level; seconds:number; mistakes:number; hints:number; history:Move[]; won:boolean; daily?:string };
type Settings = { dark:boolean; timer:boolean; errors:boolean; highlight:boolean; remaining:boolean; clean:boolean };
type GameRecord = { level:Level; seconds:number; mistakes:number; hints:number; daily?:string };
const defaults:Settings={dark:false,timer:true,errors:true,highlight:true,remaining:true,clean:true};
const key='freesud-v1';
export default function Home() {
 useFeedbackReplies();
 const [game,setGame]=useState<Game|null>(null),[settings,setSettings]=useState(defaults),[records,setRecords]=useState<GameRecord[]>([]),[ready,setReady]=useState(false);
 const [selected,select]=useState(0),[notesMode,setNotesMode]=useState(false),[locked,lock]=useState<number|null>(null),[paused,pause]=useState(false),[level,setLevel]=useState<Level>('Einfach'),[message,setMessage]=useState<{key:MessageKey;values?:Record<string,string|number>}|null>(null);
 const params=useLocalSearchParams<{page?:string}>(); const screen=params.page??'Start'; const setScreen=(page:string)=>router.setParams({page});
 const [progress,setProgress]=useState<Progress>({});
 const [activeHint,setActiveHint]=useState<(Hint&{stage:number;signature:string})|null>(null);
 const [logic,setLogic]=useState<{signature:string;remove:Hint['remove']}>({signature:'',remove:[]});
 const [confirmNotes,setConfirmNotes]=useState(false);
 const [language,setLanguage]=useState<Language>(deviceLanguage);
 const t=(key:MessageKey,values:Record<string,string|number>={})=>translate(language,key,values);
 const [storageError,setStorageError]=useState<MessageKey|null>(null);
 useEffect(()=>{AsyncStorage.getItem(key).then(raw=>{if(raw){const data=JSON.parse(raw);setGame(data.game);setSettings({...defaults,...data.settings});setRecords(data.records??[]);setProgress(data.progress??{});if(isLanguage(data.language))setLanguage(data.language);}}).catch(()=>setStorageError('loadError')).finally(()=>setReady(true));},[]);
 useEffect(()=>{if(ready) AsyncStorage.setItem(key,JSON.stringify({game,settings,records,language,progress})).catch(()=>setStorageError('saveError'));},[game,settings,records,language,progress,ready]);
 useEffect(()=>{const sub=AppState.addEventListener('change',state=>{if(state!=='active') pause(true);});return()=>sub.remove();},[]);
 useEffect(()=>{if(screen==='Start')return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{router.setParams({page:'Start'});setActiveHint(null);return true;});return()=>sub.remove();},[screen]);
 const running=!!game&&!game.won&&!paused&&screen==='Spiel';
 useEffect(()=>{if(!running)return;const id=setInterval(()=>setGame(g=>g?{...g,seconds:g.seconds+1}:g),1000);return()=>clearInterval(id);},[running]);
 const selectedNumber=locked??game?.board[selected]??0;
 const colors=settings.dark?{bg:'#151e26',card:'#21303c',text:'#eef4f5',soft:'#304957',accent:'#8de2c1'}:{bg:'#f4f6f2',card:'#ffffff',text:'#183b37',soft:'#e2eeea',accent:'#176b56'};
 const time=(s:number)=>`${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;
 function start(daily=false){const day=dateKey();if(daily&&game?.daily===day&&!game.won){setScreen('Spiel');pause(false);return;}const chosen=daily?'Mittel':level;const data=generate(chosen,daily?dailySeed(day):undefined);setGame({...data,board:[...data.puzzle],notes:Array.from({length:81},()=>[]),level:chosen,seconds:0,mistakes:0,hints:0,history:[],won:false,...(daily?{daily:day}:{})});select(0);lock(null);setNotesMode(false);setActiveHint(null);setLogic({signature:"",remove:[]});setConfirmNotes(false);pause(false);setMessage(null);setScreen('Spiel');}
 function commit(board:number[],notes:number[][],mistake=0,hint=0){if(!game)return;setActiveHint(null);if(board.join()!==game.board.join())setLogic({signature:"",remove:[]});const won=board.every((n,i)=>n===game.solution[i]);const next={...game,board,notes,mistakes:game.mistakes+mistake,hints:game.hints+hint,history:[...game.history.slice(-199),{board:game.board,notes:game.notes}],won};setGame(next);if(locked&&board.filter(n=>n===locked).length>=9)lock(null);if(won){setRecords(r=>[...r,{level:next.level,seconds:next.seconds,mistakes:next.mistakes,hints:next.hints,daily:next.daily}]);setMessage({key:'won'});}}
 function enter(n:number,i=selected){if(!game||game.won||paused||game.puzzle[i])return;const board=[...game.board],notes=game.notes.map(a=>[...a]);if(notesMode&&n){if(board[i])return;setProgress(p=>({...p,notesUsed:true}));notes[i]=notes[i].includes(n)?notes[i].filter(x=>x!==n):[...notes[i],n];commit(board,notes);return;}board[i]=n;notes[i]=[];if(settings.clean&&n)notes.forEach((a,j)=>{if(peers(i,j))notes[j]=a.filter(x=>x!==n);});commit(board,notes,n&&n!==game.solution[i]?1:0);}
 function hint(){
  if(!game||game.won||paused)return;
  const signature=game.board.join();
  if(activeHint&&activeHint.signature===signature){setActiveHint({...activeHint,stage:Math.min(2,activeHint.stage+1)});return;}
  const found=findHint(game.board,game.solution,logic.signature===signature?logic.remove:[]);
  if(!found){setMessage({key:'noHints'});return;}
  setGame({...game,hints:game.hints+1});select(found.target);setActiveHint({...found,stage:0,signature});setMessage(null);
 }
 function applyHint(){
  if(!game||!activeHint||paused||activeHint.signature!==game.board.join())return;
  if(activeHint.remove.length){
   const removed=[...(logic.signature===activeHint.signature?logic.remove:[]),...activeHint.remove];
   commit([...game.board],applyEliminations(game.board,{...activeHint,remove:removed}));
   setLogic({signature:game.board.join(),remove:removed});setProgress(p=>({...p,advancedUsed:true}));setMessage({key:'notesApplied'});
  }else{
   const board=[...game.board],notes=game.notes.map(a=>[...a]);board[activeHint.target]=activeHint.value;notes[activeHint.target]=[];
   if(settings.clean)notes.forEach((a,i)=>{if(peers(i,activeHint.target))notes[i]=a.filter(n=>n!==activeHint.value);});
   commit(board,notes);
  }
 }
 function advancedNotes(force=false){
  if(!game||paused||game.won)return;
  if(!force&&game.notes.some(a=>a.length)){setConfirmNotes(true);return;}
  const removed=logic.signature===game.board.join()?logic.remove:[];
  const notes=game.board.map((_,i)=>candidates(game.board,i).filter(n=>!removed.some(e=>e.index===i&&e.value===n)));
  commit([...game.board],notes);setProgress(p=>({...p,advancedUsed:true}));setConfirmNotes(false);setMessage({key:'advancedDone'});
 }
 type IconName=ComponentProps<typeof Ionicons>['name'];
 const button=(label:MessageKey,icon:IconName,action:()=>void,active=false)=><Pressable accessibilityRole="button" accessibilityLabel={t(label)} accessibilityState={{selected:active}} onPress={action} style={[s.button,{flexShrink:1,backgroundColor:active?colors.accent:colors.soft}]}><Ionicons accessible={false} name={icon} size={22} color={active?colors.card:colors.text}/><Text style={{color:active?colors.card:colors.text,fontWeight:'600',textAlign:'center',flexShrink:1}}>{t(label)}</Text></Pressable>;
 if(!ready)return <SafeAreaView><Text>{t('loading')}</Text></SafeAreaView>;
 return <SafeAreaView style={{flex:1,backgroundColor:colors.bg}}><ScrollView contentContainerStyle={s.page}>
 <View style={s.row}>{screen!=='Start'&&<Pressable accessibilityRole="button" accessibilityLabel={t('back')} onPress={()=>{setScreen('Start');setActiveHint(null);}} style={[s.back,{backgroundColor:colors.soft}]}><Ionicons name="arrow-back" size={26} color={colors.text}/></Pressable>}<View style={{flex:1}}><Text style={[s.title,{color:colors.text}]}>FreeSud</Text>{screen!=='Spiel'&&<Text style={{color:colors.accent}}>{t('tagline')}</Text>}</View>{screen==='Spiel'&&<Pressable accessibilityRole="button" accessibilityLabel={t('options')} onPress={()=>setScreen('Optionen')} style={[s.back,{backgroundColor:colors.soft}]}><Ionicons name="settings-outline" size={24} color={colors.text}/></Pressable>}</View>
 {screen==='Start'&&<>
 <View style={[s.hero,{backgroundColor:colors.accent}]}><Ionicons accessible={false} name="grid-outline" size={54} color={colors.card}/><Text style={{fontSize:27,fontWeight:'800',color:colors.card}}>{t('welcome')}</Text><Text style={{color:colors.card}}>{t('tagline')}</Text></View>
 {game&&!game.won&&button('continue','play-outline',()=>{setScreen('Spiel');pause(false);})}
 <View style={s.menuGrid}>{([{label:'newGame',icon:'add-circle-outline',page:'Neu'},{label:'challenge',icon:'calendar-outline',page:'Täglich'},{label:'tips',icon:'bulb-outline',page:'Tipps'},{label:'options',icon:'settings-outline',page:'Optionen'},{label:'stats',icon:'stats-chart-outline',page:'Statistik'},{label:'feedback',icon:'chatbubble-ellipses-outline',page:'Vorschläge'}] as const).map(item=><View key={item.page} style={{width:'48%',flexGrow:1}}>{button(item.label,item.icon,()=>setScreen(item.page))}</View>)}</View>
 <Text style={[s.heading,{color:colors.text}]}>{t('awards')}</Text><Text style={{color:colors.text,lineHeight:22}}>{t('awardsIntro')}</Text><AwardShelf records={records} progress={progress} colors={colors} t={t}/>
 </>}
 {screen==='Vorschläge'&&<Feedback colors={colors} language={language}/>}
 {screen==='Lizenzen'&&<LegalNotices colors={colors} t={t}/>}
 {screen==='Tipps'&&<><Text style={[s.heading,{color:colors.text}]}>{t('tips')}</Text><TipExamples colors={colors} t={t}/></>}
 {!!storageError&&<Text accessibilityRole="alert" style={{color:'#b03333'}}>{t(storageError!)}</Text>}
 {screen==='Spiel'&&game&&<>
 {button('feedback','chatbubble-ellipses-outline',()=>{pause(true);setScreen('Vorschläge');})}
 <View style={s.row}><Text style={{color:colors.text}}>{game.daily?t('dailyPrefix'):''}{t(levelKeys[game.level])}</Text><Text style={{color:colors.text}}>{t('mistakes',{count:game.mistakes})}{settings.timer?` · ${time(game.seconds)}`:''}</Text>{button(paused?'resume':'pause',paused?'play-outline':'pause-outline',()=>pause(!paused))}</View>
 {activeHint&&!paused&&<View accessibilityLiveRegion="polite" style={[s.hintPanel,{backgroundColor:colors.soft}]}><Text style={{color:colors.accent,fontWeight:'700'}}>{t(levelKeys[game.level])} · {t(activeHint.kind)} · {t('hintStep',{step:activeHint.stage+1})}</Text><Text style={{color:colors.text,lineHeight:22}}>{activeHint.kind==='fallback'?t('hintNoLogic'):activeHint.kind==='error'?t(activeHint.stage===0?'hintWrong':'hintWrongReason',{row:Math.floor(activeHint.target/9)+1,column:activeHint.target%9+1}):activeHint.stage===0?t('hintArea',{technique:t(activeHint.kind)}):activeHint.stage===1?t(({single:'singleReason',hidden:'hiddenReason',locked:'lockedReason',pair:'pairReason'} as const)[activeHint.kind],{number:activeHint.value,choices:activeHint.choices.join(' / ')}):activeHint.remove.length?t('hintEliminate',{digits:[...new Set(activeHint.remove.map(e=>e.value))].join(' / ')}):t('hintValue',{number:activeHint.value})}</Text>{activeHint.stage===1&&activeHint.choices.length>0&&<Text style={{color:colors.text}}>{t('hintTarget',{row:Math.floor(activeHint.target/9)+1,column:activeHint.target%9+1,choices:activeHint.choices.join(' / ')})}</Text>}{activeHint.stage<2?button('nextHint','arrow-forward-outline',hint):button(activeHint.remove.length?'applyNotes':activeHint.kind==='fallback'?'reveal':'applyHint',activeHint.remove.length?'list-outline':'checkmark-outline',applyHint)}<Text style={{color:colors.text,fontSize:11}}>{t('hintUsed')}</Text></View>}
 {paused?<View style={s.paused}><Text style={{color:colors.text}}>{t('paused')}</Text>{button('continue','play-outline',()=>pause(false))}</View>:<View style={[s.board,{borderColor:colors.text}]}>{game.board.map((n,i)=>{const same=n!==0&&n===selectedNumber;const region=settings.highlight&&peers(i,selected);const wrong=settings.errors&&n!==0&&n!==game.solution[i];return <Pressable key={i} accessibilityRole="button" accessibilityLabel={t('cell',{row:Math.floor(i/9)+1,column:i%9+1,value:n||t('empty'),given:game.puzzle[i]?t('given'):''})} onPress={()=>{select(i);if(locked)enter(locked,i);}} style={[s.cell,{backgroundColor:activeHint?.remove.some(e=>e.index===i)?'#ffd39b':activeHint?.focus.includes(i)?'#f9e7b0':i===selected?'#a8d8c8':same?'#c5e7db':region?colors.soft:colors.card,borderColor:colors.text,borderRightWidth:i%9===8?0:i%3===2?2:0.5,borderBottomWidth:i>=72?0:Math.floor(i/9)%3===2?2:0.5}]}>{n?<Text style={{fontSize:26,fontWeight:game.puzzle[i]?'700':'400',color:wrong?'#bb3030':game.puzzle[i]?colors.text:colors.accent}}>{n}</Text>:<View style={s.notes}>{[1,2,3,4,5,6,7,8,9].map(v=>{const present=game.notes[i].includes(v);const highlighted=present&&v===selectedNumber;return <View key={v} style={[s.noteSlot,{borderColor:highlighted?(settings.dark?'#f0bd5c':'#b56b09'):'transparent',backgroundColor:highlighted?(settings.dark?'#5b4520':'#ffe4a8'):'transparent'}]}><Text style={{fontSize:8,lineHeight:10,fontWeight:highlighted?'800':'400',color:highlighted?(settings.dark?'#ffedbf':'#704100'):colors.text}}>{present?v:' '}</Text></View>;})}</View>}</Pressable>;})}</View>}
 <View style={s.row}>{button('undo','arrow-undo-outline',()=>{const prev=game.history.at(-1);if(prev&&!game.won&&!paused){setGame({...game,...prev,history:game.history.slice(0,-1)});setActiveHint(null);setLogic({signature:'',remove:[]});setConfirmNotes(false);}})}{button('erase','backspace-outline',()=>enter(0))}{button('notes','pencil-outline',()=>setNotesMode(!notesMode),notesMode)}{button('advancedNotes','list-outline',()=>advancedNotes())}</View>
 <View style={s.row}>{Array.from({length:9},(_,j)=>j+1).map(n=>{const remaining=Math.max(0,9-game.board.filter(v=>v===n).length);const complete=remaining===0;return <Pressable key={n} accessibilityRole="button" accessibilityLabel={t(complete?'completedNumber':'number',{number:n})} accessibilityState={{selected:locked===n}} onPress={()=>{if(locked){lock(locked===n?null:n);}else enter(n);}} onLongPress={()=>lock(locked===n?null:n)} style={[s.number,{backgroundColor:complete?colors.soft:locked===n?colors.soft:colors.card,opacity:complete?0.4:1}]}><Text style={{fontSize:28,color:complete?colors.text:colors.accent}}>{n}</Text>{settings.remaining&&<Text style={{fontSize:10,color:colors.text}}>{remaining}</Text>}</Pressable>;})}</View>
 {button('hint','bulb-outline',hint)}{confirmNotes&&<View style={[s.hintPanel,{backgroundColor:colors.soft}]}><Text style={{color:colors.text}}>{t('replaceNotes')}</Text>{button('notesConfirm','list-outline',()=>advancedNotes(true))}{button('cancel','close-outline',()=>setConfirmNotes(false))}</View>}
 {locked&&<Text style={{color:colors.text}}>{t('numberLocked',{number:locked})}</Text>}
 {!!message&&<Text accessibilityLiveRegion="polite" style={{color:colors.accent}}>{t(message!.key,message!.values)}</Text>}
 </>}
 {(screen==='Neu'||screen==='Spiel'&&!game)&&<View style={s.panel}><Text style={[s.heading,{color:colors.text}]}>{t('welcome')}</Text><Text style={{color:colors.text}}>{t('choose')}</Text>{levels.map(l=><View key={l}>{button(levelKeys[l],'speedometer-outline',()=>setLevel(l),l===level)}</View>)}{button('start','play-circle-outline',()=>start())}</View>}
 {screen==='Täglich'&&<View style={s.panel}><Text style={[s.heading,{color:colors.text}]}>{t('dailyTitle')}</Text><Text style={{color:colors.text}}>{new Date().toLocaleDateString(languages[language].locale)} · {t('medium')}</Text><Text style={{color:colors.text}}>{t('dailyDescription')}</Text>{button(records.some(r=>r.daily===dateKey())?'dailyReplay':'dailyStart','calendar-outline',()=>start(true))}<Text style={{color:colors.text}}>{t('days',{count:new Set(records.filter(r=>r.daily).map(r=>r.daily)).size})}</Text></View>}
 {screen==='Statistik'&&<View style={s.panel}><Text style={[s.heading,{color:colors.text}]}>{t('achievements')}</Text>{levels.map(l=>{const list=records.filter(r=>r.level===l);return <View key={l} style={[s.stat,{backgroundColor:colors.card}]}><Text style={{color:colors.accent,fontSize:20,fontWeight:'700'}}>{t(levelKeys[l])}</Text><Text style={{color:colors.text}}>{t('solved',{count:list.length,perfect:list.filter(r=>!r.mistakes).length})}</Text><Text style={{color:colors.text}}>{t('best',{time:list.length?time(Math.min(...list.map(r=>r.seconds))):'–'})}</Text><Text style={{color:colors.text}}>{t('withoutHints',{count:list.filter(r=>!r.hints).length})}</Text></View>;})}</View>}
 {screen==='Optionen'&&<View style={s.panel}><Text style={[s.heading,{color:colors.text}]}>{t('preferences')}</Text>{button('feedback','chatbubble-ellipses-outline',()=>setScreen('Vorschläge'))}{button('licenses','document-text-outline',()=>setScreen('Lizenzen'))}<Text style={{color:colors.text}}>{t('language')}</Text><View style={s.row}>{(Object.keys(languages) as Language[]).map(code=><Pressable key={code} accessibilityRole="button" accessibilityLabel={languages[code].name} accessibilityState={{selected:language===code}} onPress={()=>setLanguage(code)} style={[s.button,{flex:1,backgroundColor:language===code?colors.accent:colors.soft}]}><Ionicons accessible={false} name="language-outline" size={22} color={language===code?colors.card:colors.text}/><Text style={{color:language===code?colors.card:colors.text}}>{languages[code].name}</Text></Pressable>)}</View>{(Object.entries({dark:'dark',timer:'timer',errors:'errors',highlight:'highlight',remaining:'remaining',clean:'clean'}) as [keyof Settings,MessageKey][]).map(([k,label])=><View key={k} style={s.row}><Text style={{color:colors.text,flex:1}}>{t(label)}</Text><Switch accessibilityLabel={t(label)} value={settings[k]} onValueChange={v=>setSettings({...settings,[k]:v})}/></View>)}<Text style={[s.heading,{color:colors.text}]}>{t('howTo')}</Text><Text style={{color:colors.text,lineHeight:24}}>{t('rules')}</Text><Text style={{color:colors.text,lineHeight:24}}>{t('generation')}</Text><Text style={{color:colors.accent}}>{t('privacy')}</Text></View>}
 </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({page:{padding:16,gap:18,maxWidth:560,width:'100%',alignSelf:'center'},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:5},title:{fontSize:36,fontWeight:'800',letterSpacing:-1},heading:{fontSize:24,fontWeight:'700'},back:{width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:14},hero:{padding:24,borderRadius:24,gap:12,alignItems:'center'},menuGrid:{flexDirection:'row',flexWrap:'wrap',gap:10},hintPanel:{padding:16,borderRadius:18,gap:12},button:{paddingVertical:10,paddingHorizontal:8,borderRadius:12,minHeight:52,alignItems:'center',justifyContent:'center',gap:4},panel:{gap:18,paddingVertical:16},board:{flexDirection:'row',flexWrap:'wrap',borderWidth:2,width:'100%',aspectRatio:1},cell:{width:'11.111111%',height:'11.111111%',alignItems:'center',justifyContent:'center'},notes:{flexDirection:'row',flexWrap:'wrap',width:'100%',padding:1},noteSlot:{width:'33.333333%',aspectRatio:1,borderWidth:1,borderRadius:2,alignItems:'center',justifyContent:'center'},number:{flex:1,minHeight:56,alignItems:'center',justifyContent:'center',borderRadius:9},paused:{height:300,alignItems:'center',justifyContent:'center',gap:20},stat:{padding:20,borderRadius:16,gap:8}});
