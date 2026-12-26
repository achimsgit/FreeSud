import { Feedback, useFeedbackReplies } from '../components/Feedback';
import { VictoryScreen } from '../components/VictoryScreen';
import { HintPanel } from '../components/HintPanel';
import { DailyCalendar } from '../components/DailyCalendar';
import { MonthlyTrophyShelf } from '../components/MonthlyTrophies';
import { canResumeDaily, createDailyGame, dailyEntry, dailyUnlocked } from '../game/daily';
import { UpdatePanel } from '../components/UpdatePanel';
import { ActionButton } from '../components/ActionButton';
import { LegalNotices } from '../components/LegalNotices';
import { AwardShelf, MilestoneShelf, TipExamples } from '../components/Learning';
import { findHint, Hint, applyEliminations, solveAllSingles } from '../game/hints';
import { Progress, Result } from '../game/awards';
import { Assistance, Game, commitMove, completedRecords, createGame, isDailyChallenge, selectedNotes, undoMove } from '../game/session';
import Ionicons from '@expo/vector-icons/Ionicons';
import { deviceLanguage, isLanguage, languages, Language, levelKeys, MessageKey, translate } from '../i18n';
import { router, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, BackHandler, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ScrollViewInstance } from 'react-native';
import { candidates, dateKey, generateAsync, GenerationCancelled, Level, levels, peers } from '../game/engine';
type Settings = { dark:boolean; timer:boolean; errors:boolean; highlight:boolean; remaining:boolean; clean:boolean };
type GameRecord = Result;
const defaults:Settings={dark:false,timer:true,errors:true,highlight:true,remaining:true,clean:true};
const key='freesud-v1';
export default function Home() {
 useFeedbackReplies();
 const [game,setGame]=useState<Game|null>(null),[settings,setSettings]=useState(defaults),[records,setRecords]=useState<GameRecord[]>([]),[ready,setReady]=useState(false);
 const [selected,select]=useState(0),[notesMode,setNotesMode]=useState(false),[locked,lock]=useState<number|null>(null),[paused,pause]=useState(false),[level,setLevel]=useState<Level>('Einfach'),[message,setMessage]=useState<{key:MessageKey;values?:Record<string,string|number>}|null>(null);
 const params=useLocalSearchParams<{page?:string;quickStart?:string;widgetId?:string}>(); const screen=params.page??'Start'; const setScreen=useCallback((page:string)=>router.setParams({page}),[]);
 const [progress,setProgress]=useState<Progress>({});
 const [activeHint,setActiveHint]=useState<(Hint&{stage:number;signature:string})|null>(null);
 const [logic,setLogic]=useState<{signature:string;remove:Hint['remove']}>({signature:'',remove:[]});
 const [confirmNotes,setConfirmNotes]=useState(false);
 const [showFinish,setShowFinish]=useState(false);
 const [celebrateWin,setCelebrateWin]=useState(false);
 const [language,setLanguage]=useState<Language>(deviceLanguage);
 const [today,setToday]=useState(dateKey);
 const t=(key:MessageKey,values:Record<string,string|number>={})=>translate(language,key,values);
 const [storageError,setStorageError]=useState<MessageKey|null>(null);
 const gameRef=useRef<Game|null>(null);
 const scrollRef=useRef<ScrollViewInstance>(null);
 const updateGame=useCallback((value:Game|null|((current:Game|null)=>Game|null))=>{
  const next=typeof value==='function'?value(gameRef.current):value;
  gameRef.current=next;setGame(next);
 },[]);
 const generationRef=useRef<AbortController|null>(null);
 const [generating,setGenerating]=useState(false);
 const [generationNotice,setGenerationNotice]=useState<MessageKey|null>(null);
 const cancelGeneration=useCallback(()=>{
  const controller=generationRef.current;if(!controller)return;
  generationRef.current=null;controller.abort();setGenerating(false);setGenerationNotice('generationCancelled');
 },[]);
 useEffect(()=>()=>{generationRef.current?.abort();generationRef.current=null;},[]);
 useEffect(()=>{AsyncStorage.getItem(key).then(raw=>{if(raw){const data=JSON.parse(raw);updateGame(data.game?{...data.game,daily:data.game.dailyRules==='hard-v1'?data.game.daily:undefined,id:data.game.id??`legacy-${Date.now()}`}:null);setSettings({...defaults,...data.settings});setRecords(data.records??[]);setProgress(data.progress??{});if(isLanguage(data.language))setLanguage(data.language);if(levels.includes(data.level))setLevel(data.level);}}).catch(()=>setStorageError('loadError')).finally(()=>setReady(true));},[updateGame]);
 useEffect(()=>{if(ready) AsyncStorage.setItem(key,JSON.stringify({game,settings,records,language,progress,level})).catch(()=>setStorageError('saveError'));},[game,settings,records,language,progress,level,ready]);
 useEffect(()=>{const sub=AppState.addEventListener('change',state=>{if(state!=='active'){pause(true);cancelGeneration();}else setToday(dateKey());});return()=>sub.remove();},[cancelGeneration]);
 useEffect(()=>{const now=new Date(),midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);const timer=setTimeout(()=>setToday(dateKey()),midnight.getTime()-now.getTime()+50);return()=>clearTimeout(timer);},[today]);
 useEffect(()=>{if(screen==='Start')return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{router.setParams({page:'Start'});setActiveHint(null);return true;});return()=>sub.remove();},[screen]);
 const running=!!game&&!game.won&&!paused&&!generating&&screen==='Spiel';
 useEffect(()=>{if(!running)return;const id=setInterval(()=>updateGame(g=>g?{...g,seconds:g.seconds+1}:g),1000);return()=>clearInterval(id);},[running,updateGame,game?.id]);
 const selectedNumber=locked??game?.board[selected]??0;
 const highlightedNotes=selectedNotes(game,selected,paused);
 const logicalExclusions=logic.signature===game?.board.join()?logic.remove:[];
 const hintOptions=activeHint?.remove.length&&game?game.board.map((_,i)=>candidates(game.board,i).filter(n=>!logicalExclusions.some(item=>item.index===i&&item.value===n))):null;
 const colors=settings.dark?{bg:'#151e26',card:'#21303c',text:'#eef4f5',soft:'#304957',accent:'#8de2c1'}:{bg:'#f4f6f2',card:'#ffffff',text:'#183b37',soft:'#e2eeea',accent:'#176b56'};
 const time=(s:number)=>`${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;
 const start=useCallback(async(daily=false,requestedDay?:string)=>{
  if(generationRef.current)return;
  const day=requestedDay??dateKey(),current=gameRef.current,entry=daily?dailyEntry(day):undefined;
  if(daily&&(!entry||!dailyUnlocked(day))){setMessage({key:'dailyUnavailable'});setScreen('Täglich');return;}
  if(daily&&entry&&canResumeDaily(current,entry)){setShowFinish(false);setScreen('Spiel');pause(false);return;}
  const chosen=daily?'Schwer':level,controller=new AbortController();
  generationRef.current=controller;setGenerating(true);setGenerationNotice(null);
  try{
   const next=daily?createDailyGame(entry!):createGame(await generateAsync(chosen,Date.now(),{signal:controller.signal}),chosen);
   if(controller.signal.aborted||generationRef.current!==controller)return;
   updateGame(next);setShowFinish(false);setCelebrateWin(false);select(0);lock(null);setNotesMode(false);
   setActiveHint(null);setLogic({signature:'',remove:[]});setConfirmNotes(false);pause(false);setMessage(null);setScreen('Spiel');
  }catch(error){
   if(!(error instanceof GenerationCancelled)&&generationRef.current===controller)setGenerationNotice('generationFailed');
  }finally{
   if(generationRef.current===controller){generationRef.current=null;setGenerating(false);}
  }
 },[level,setScreen,updateGame]);
 useEffect(()=>{
  if(!ready||!params.quickStart)return;
  const action=params.quickStart;
  // Consume the launch command before starting: navigation must not restart a game,
  // and a later tap of the same widget action must be handled again.
  router.setParams({quickStart:undefined,widgetId:undefined});
  // An incoming Android deep link is an external command, handled once after hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  if(action==='new'||action==='daily')void start(action==='daily');
 },[ready,params.quickStart,start]);
 function commit(board:number[],notes:number[][],mistake=0,hint=0,assistance:Assistance={}){
  const current=gameRef.current;if(!current||current.won)return;
  setActiveHint(null);if(board.join()!==current.board.join())setLogic({signature:'',remove:[]});
  const next=commitMove(current,board,notes,mistake,hint,assistance);updateGame(next);
  if(isDailyChallenge(current)&&next.id!==current.id){select(0);lock(null);setNotesMode(false);setLogic({signature:'',remove:[]});setConfirmNotes(false);setMessage({key:'dailyReset'});return;}
  if(isDailyChallenge(current))setMessage(null);
  if(locked&&board.filter(n=>n===locked).length>=9)lock(null);
  if(next.won){setRecords(records=>completedRecords(records,current,next));setCelebrateWin(true);setShowFinish(true);setMessage({key:'won'});}
 }
 function allSingles(){
  const current=gameRef.current;if(!current||current.won||paused||isDailyChallenge(current))return;
  const result=solveAllSingles(current.board,current.solution,logic.signature===current.board.join()?logic.remove:[]);
  if(result.errorIndex>=0){setMessage({key:'singlesFixErrors'});return;}
  if(!result.placements.length){setMessage({key:'singlesNone'});return;}
  const notes=current.notes.map((values,index)=>result.board[index]?[]:settings.clean?values.filter(value=>!result.placements.some(placed=>peers(index,placed.index)&&placed.value===value)):[...values]);
  commit(result.board,notes,0,0,{singlesUsed:result.placements.length});
  if(!result.board.every((value,index)=>value===current.solution[index]))setMessage({key:'singlesDone',values:{count:result.placements.length}});
 }

 function enter(n:number,i=selected){const game=gameRef.current;if(!game||game.won||paused||game.puzzle[i])return;const board=[...game.board],notes=game.notes.map(a=>[...a]);if(notesMode&&n){if(board[i])return;setProgress(p=>({...p,notesUsed:true}));notes[i]=notes[i].includes(n)?notes[i].filter(x=>x!==n):[...notes[i],n];commit(board,notes);return;}board[i]=n;notes[i]=[];if(settings.clean&&n)notes.forEach((a,j)=>{if(peers(i,j))notes[j]=a.filter(x=>x!==n);});commit(board,notes,n&&n!==game.solution[i]?1:0);}
 function hint(){
  const game=gameRef.current;
  if(!game||game.won||paused||isDailyChallenge(game))return;
  const signature=game.board.join();
  if(activeHint&&activeHint.signature===signature){setActiveHint({...activeHint,stage:Math.min(2,activeHint.stage+1)});return;}
  const found=findHint(game.board,game.solution,logic.signature===signature?logic.remove:[]);
  if(!found){setMessage({key:'noHints'});return;}
  updateGame({...game,hints:game.hints+1});select(found.target);setActiveHint({...found,stage:0,signature});setMessage(null);
 }
 function applyHint(){
  const game=gameRef.current;
  if(!game||!activeHint||paused||isDailyChallenge(game)||activeHint.signature!==game.board.join())return;
  if(activeHint.remove.length){
   const removed=[...(logic.signature===activeHint.signature?logic.remove:[]),...activeHint.remove];
   commit([...game.board],applyEliminations(game.board,{...activeHint,remove:removed}),0,0,{autoNotesUsed:true});
   setLogic({signature:game.board.join(),remove:removed});setProgress(p=>({...p,advancedUsed:true}));setMessage({key:'notesApplied'});
  }else{
   const board=[...game.board],notes=game.notes.map(a=>[...a]);board[activeHint.target]=activeHint.value;notes[activeHint.target]=[];
   if(settings.clean)notes.forEach((a,i)=>{if(peers(i,activeHint.target))notes[i]=a.filter(n=>n!==activeHint.value);});
   commit(board,notes);
  }
 }
 function advancedNotes(force=false){
  const game=gameRef.current;
  if(!game||paused||game.won)return;
  if(!force&&game.notes.some(a=>a.length)){setConfirmNotes(true);return;}
  const removed=logic.signature===game.board.join()?logic.remove:[];
  const notes=game.board.map((_,i)=>candidates(game.board,i).filter(n=>!removed.some(e=>e.index===i&&e.value===n)));
  commit([...game.board],notes,0,0,{autoNotesUsed:true});setProgress(p=>({...p,advancedUsed:true}));setConfirmNotes(false);setMessage({key:'advancedDone'});
 }
 if(!ready)return <SafeAreaView><Text>{t('loading')}</Text></SafeAreaView>;
 return <SafeAreaView style={{flex:1,backgroundColor:colors.bg}}><ScrollView ref={scrollRef} contentContainerStyle={s.page}>
 <View style={s.row}>{screen!=='Start'&&<Pressable accessibilityRole="button" accessibilityLabel={t('back')} onPress={()=>{setScreen('Start');setActiveHint(null);}} style={[s.back,{backgroundColor:colors.soft}]}><Ionicons name="arrow-back" size={26} color={colors.text}/></Pressable>}<View style={{flex:1}}><Text style={[s.title,{color:colors.text}]}>FreeSud</Text>{screen!=='Spiel'&&<Text style={{color:colors.accent}}>{t('tagline')}</Text>}</View>{screen==='Spiel'&&<Pressable accessibilityRole="button" accessibilityLabel={t('options')} onPress={()=>setScreen('Optionen')} style={[s.back,{backgroundColor:colors.soft}]}><Ionicons name="settings-outline" size={24} color={colors.text}/></Pressable>}</View>
 {screen==='Start'&&<>
 <View style={[s.hero,{backgroundColor:colors.accent}]}><Ionicons accessible={false} name="grid-outline" size={54} color={colors.card}/><Text style={{fontSize:27,fontWeight:'800',color:colors.card}}>{t('welcome')}</Text><Text style={{color:colors.card}}>{t('tagline')}</Text></View>
 {game&&!game.won&&<ActionButton label={'continue'} icon={'play-outline'} onPress={()=>{setScreen('Spiel');pause(false);}} colors={colors} t={t}/>}
 {game?.won&&records.some(record=>record.id===game.id)&&<ActionButton label="victoryResult" icon="trophy-outline" onPress={()=>{setCelebrateWin(false);setShowFinish(true);}} colors={colors} t={t}/>}
 <View style={s.menuGrid}>{([{label:'newGame',icon:'add-circle-outline',page:'Neu'},{label:'challenge',icon:'calendar-outline',page:'Täglich'},{label:'tips',icon:'bulb-outline',page:'Tipps'},{label:'options',icon:'settings-outline',page:'Optionen'},{label:'stats',icon:'stats-chart-outline',page:'Statistik'},{label:'feedback',icon:'chatbubble-ellipses-outline',page:'Vorschläge'}] as const).map(item=><View key={item.page} style={{width:'48%',flexGrow:1}}>{<ActionButton label={item.label} icon={item.icon} onPress={()=>setScreen(item.page)} colors={colors} t={t}/>}</View>)}</View>
 <Text style={[s.heading,{color:colors.text}]}>{t('awards')}</Text><Text style={{color:colors.text,lineHeight:22}}>{t('awardsIntro')}</Text><MilestoneShelf records={records} colors={colors} t={t}/><AwardShelf records={records} progress={progress} colors={colors} t={t}/>
 <MonthlyTrophyShelf records={records} today={today} earnedOnly colors={colors} t={t} locale={languages[language].locale}/>
 </>}
 {screen==='Vorschläge'&&<Feedback colors={colors} language={language}/>}
 {screen==='Lizenzen'&&<LegalNotices colors={colors} t={t}/>}
 {screen==='Tipps'&&<><Text style={[s.heading,{color:colors.text}]}>{t('tips')}</Text><TipExamples colors={colors} t={t}/></>}
 {!!generationNotice&&<Text accessibilityLiveRegion="polite" style={{color:colors.accent}}>{t(generationNotice)}</Text>}
 {!!storageError&&<Text accessibilityRole="alert" style={{color:'#b03333'}}>{t(storageError!)}</Text>}
 {screen==='Spiel'&&game&&<>
 <View style={s.row}><Text style={{color:colors.text}}>{game.daily?game.daily+' · ':''}{t(levelKeys[game.level])}</Text><Text style={{color:colors.text}}>{t('mistakes',{count:game.mistakes})}{settings.timer?` · ${time(game.seconds)}`:''}</Text>{<ActionButton label={paused?'resume':'pause'} icon={paused?'play-outline':'pause-outline'} onPress={()=>pause(!paused)} colors={colors} t={t}/>}</View>
 {isDailyChallenge(game)&&<View style={[s.hintPanel,{backgroundColor:colors.soft}]}><Text style={{color:colors.text,lineHeight:21,fontSize:12}}>{t('dailyStrictRules')}</Text>{message?.key==='dailyReset'&&<Text accessibilityLiveRegion="assertive" style={{color:colors.accent,fontWeight:'800'}}>{t('dailyReset')}</Text>}</View>}
 {activeHint&&!paused&&!isDailyChallenge(game)&&<HintPanel hint={activeHint} level={game.level} colors={colors} t={t} onNext={hint} onApply={applyHint}/>}
 {paused?<View style={s.paused}><Text style={{color:colors.text}}>{t('paused')}</Text>{<ActionButton label={'continue'} icon={'play-outline'} onPress={()=>pause(false)} colors={colors} t={t}/>}</View>:<View style={[s.board,{borderColor:colors.text}]}>{game.board.map((n,i)=>{const same=n!==0&&n===selectedNumber;const region=settings.highlight&&peers(i,selected);const wrong=settings.errors&&n!==0&&n!==game.solution[i];return <Pressable key={i} accessibilityRole="button" accessibilityLabel={t('cell',{row:Math.floor(i/9)+1,column:i%9+1,value:n||t('empty'),given:game.puzzle[i]?t('given'):''})} onPress={()=>{select(i);if(locked)enter(locked,i);}} style={[s.cell,{backgroundColor:activeHint?.remove.some(e=>e.index===i)?'#ffd39b':activeHint?.focus.includes(i)?'#f9e7b0':i===selected?'#a8d8c8':same?'#c5e7db':region?colors.soft:colors.card,borderColor:colors.text,borderRightWidth:i%9===8?0:i%3===2?2:0.5,borderBottomWidth:i>=72?0:Math.floor(i/9)%3===2?2:0.5}]}>{n?<Text style={{fontSize:26,fontWeight:game.puzzle[i]?'700':'400',color:wrong?'#bb3030':game.puzzle[i]?colors.text:colors.accent}}>{n}</Text>:<View style={s.notes}>{[1,2,3,4,5,6,7,8,9].map(v=>{const preview=!!hintOptions&&(!!activeHint?.focus.includes(i)||!!activeHint?.remove.some(item=>item.index===i));const present=(preview?hintOptions![i]:game.notes[i]).includes(v);const removed=preview&&activeHint?.stage===2&&activeHint.remove.some(item=>item.index===i&&item.value===v);const highlighted=present&&v===selectedNumber;return <View key={v} style={[s.noteSlot,{borderColor:highlighted?(settings.dark?'#f0bd5c':'#b56b09'):'transparent',backgroundColor:highlighted?(settings.dark?'#5b4520':'#ffe4a8'):'transparent'}]}><Text style={{fontSize:8,lineHeight:10,fontWeight:highlighted?'800':'400',color:removed?'#a12716':preview?'#493500':highlighted?(settings.dark?'#ffedbf':'#704100'):colors.text,textDecorationLine:removed?'line-through':'none'}}>{present?v:' '}</Text></View>;})}</View>}</Pressable>;})}</View>}
 <View style={s.row}>{<ActionButton label={'undo'} icon={'arrow-undo-outline'} onPress={()=>{const current=gameRef.current;if(current?.history.length&&!current.won&&!paused){updateGame(undoMove(current));setActiveHint(null);setLogic({signature:'',remove:[]});setConfirmNotes(false);}}} colors={colors} t={t}/>}{<ActionButton label={'erase'} icon={'backspace-outline'} onPress={()=>enter(0)} colors={colors} t={t}/>}{<ActionButton label={'notes'} icon={'pencil-outline'} onPress={()=>setNotesMode(!notesMode)} active={notesMode} colors={colors} t={t}/>}{<ActionButton label={'advancedNotes'} icon={'list-outline'} onPress={()=>advancedNotes()} colors={colors} t={t}/>}</View>
 <View style={s.row}>{Array.from({length:9},(_,j)=>j+1).map(n=>{const remaining=Math.max(0,9-game.board.filter(v=>v===n).length);const complete=remaining===0;const noted=highlightedNotes.includes(n);return <Pressable key={n} accessibilityRole="button" accessibilityLabel={t(noted?'notedNumber':complete?'completedNumber':'number',{number:n})} accessibilityState={{selected:locked===n||noted}} onPress={()=>{if(locked){lock(locked===n?null:n);}else enter(n);}} onLongPress={()=>lock(locked===n?null:n)} style={[s.number,{backgroundColor:noted?(settings.dark?'#5b4520':'#ffe4a8'):complete||locked===n?colors.soft:colors.card,borderWidth:2,borderColor:noted?(settings.dark?'#f0bd5c':'#b56b09'):locked===n?colors.accent:'transparent',opacity:complete&&!noted?0.4:1}]}><Text style={{fontSize:28,fontWeight:noted?'800':'400',color:noted?(settings.dark?'#ffedbf':'#704100'):complete?colors.text:colors.accent}}>{n}</Text>{settings.remaining&&<Text style={{fontSize:10,color:colors.text}}>{remaining}</Text>}</Pressable>;})}</View>
 {!isDailyChallenge(game)&&(<View style={[s.row,{alignItems:'stretch',gap:10}]}><View style={{flex:1}}>{<ActionButton label={'hint'} icon={'bulb-outline'} onPress={hint} active={false} disabled={paused||game.won} colors={colors} t={t}/>}</View><View style={{flex:1}}>{<ActionButton label={'solveSingles'} icon={'flash-outline'} onPress={allSingles} active={false} disabled={paused||game.won} colors={colors} t={t}/>}</View></View>)}{confirmNotes&&<View style={[s.hintPanel,{backgroundColor:colors.soft}]}><Text style={{color:colors.text}}>{t('replaceNotes')}</Text>{<ActionButton label={'notesConfirm'} icon={'list-outline'} onPress={()=>advancedNotes(true)} colors={colors} t={t}/>}{<ActionButton label={'cancel'} icon={'close-outline'} onPress={()=>setConfirmNotes(false)} colors={colors} t={t}/>}</View>}
 {game.won&&records.some(record=>record.id===game.id)&&<ActionButton label="victoryResult" icon="trophy-outline" onPress={()=>{setCelebrateWin(false);setShowFinish(true);}} colors={colors} t={t}/>}
 <UpdatePanel colors={colors} t={t}/>
 {locked&&<Text style={{color:colors.text}}>{t('numberLocked',{number:locked})}</Text>}
 {!!message&&<Text accessibilityLiveRegion="polite" style={{color:colors.accent}}>{t(message!.key,message!.values)}</Text>}
 </>}
 {(screen==='Neu'||screen==='Spiel'&&!game)&&<View style={s.panel}><Text style={[s.heading,{color:colors.text}]}>{t('welcome')}</Text><Text style={{color:colors.text}}>{t('choose')}</Text>{levels.map(l=><View key={l}>{<ActionButton label={levelKeys[l]} icon={'speedometer-outline'} onPress={()=>setLevel(l)} active={l===level} colors={colors} t={t}/>}</View>)}{<ActionButton label={'start'} icon={'play-circle-outline'} onPress={()=>start()} colors={colors} t={t}/>}</View>}
 {screen==='Täglich'&&<><DailyCalendar onMonthChange={()=>scrollRef.current?.scrollTo({x:0,y:0,animated:false})} records={records} today={today} locale={languages[language].locale} colors={colors} t={t} onStart={day=>{void start(true,day);}}/>{message?.key==='dailyUnavailable'&&<Text accessibilityRole="alert" style={{color:colors.text}}>{t('dailyUnavailable')}</Text>}</>}
 {screen==='Statistik'&&<View style={s.panel}><MonthlyTrophyShelf records={records} today={today} earnedOnly colors={colors} t={t} locale={languages[language].locale}/><MilestoneShelf records={records} colors={colors} t={t}/><Text style={[s.heading,{color:colors.text}]}>{t('achievements')}</Text>{levels.map(l=>{const list=records.filter(r=>r.level===l);return <View key={l} style={[s.stat,{backgroundColor:colors.card}]}><Text style={{color:colors.accent,fontSize:20,fontWeight:'700'}}>{t(levelKeys[l])}</Text><Text style={{color:colors.text}}>{t('solved',{count:list.length,perfect:list.filter(r=>!r.mistakes).length})}</Text><Text style={{color:colors.text}}>{t('best',{time:list.length?time(Math.min(...list.map(r=>r.seconds))):'–'})}</Text><Text style={{color:colors.text}}>{t('withoutHints',{count:list.filter(r=>!r.hints).length})}</Text></View>;})}</View>}
 {screen==='Optionen'&&<View style={s.panel}><Text style={[s.heading,{color:colors.text}]}>{t('preferences')}</Text><ActionButton label={'feedback'} icon={'chatbubble-ellipses-outline'} onPress={()=>setScreen('Vorschläge')} colors={colors} t={t}/><UpdatePanel colors={colors} t={t}/>{<ActionButton label={'licenses'} icon={'document-text-outline'} onPress={()=>setScreen('Lizenzen')} colors={colors} t={t}/>}<Text style={{color:colors.text}}>{t('language')}</Text><View style={s.row}>{(Object.keys(languages) as Language[]).map(code=><Pressable key={code} accessibilityRole="button" accessibilityLabel={languages[code].name} accessibilityState={{selected:language===code}} onPress={()=>setLanguage(code)} style={[s.button,{flex:1,backgroundColor:language===code?colors.accent:colors.soft}]}><Ionicons accessible={false} name="language-outline" size={22} color={language===code?colors.card:colors.text}/><Text style={{color:language===code?colors.card:colors.text}}>{languages[code].name}</Text></Pressable>)}</View>{(Object.entries({dark:'dark',timer:'timer',errors:'errors',highlight:'highlight',remaining:'remaining',clean:'clean'}) as [keyof Settings,MessageKey][]).map(([k,label])=><View key={k} style={s.row}><Text style={{color:colors.text,flex:1}}>{t(label)}</Text><Switch accessibilityLabel={t(label)} value={settings[k]} onValueChange={v=>setSettings({...settings,[k]:v})}/></View>)}<Text style={[s.heading,{color:colors.text}]}>{t('howTo')}</Text><Text style={{color:colors.text,lineHeight:24}}>{t('rules')}</Text><Text style={{color:colors.text,lineHeight:24}}>{t('generation')}</Text><Text style={{color:colors.accent}}>{t('privacy')}</Text></View>}
 </ScrollView>
 {showFinish&&game?.won&&<VictoryScreen today={today} locale={languages[language].locale} celebrate={celebrateWin} gameId={game.id} records={records} progress={progress} colors={colors} t={t} onClose={()=>setShowFinish(false)} onNewGame={()=>{setShowFinish(false);setScreen('Neu');}} onAchievements={()=>{setShowFinish(false);setScreen('Statistik');}}/>}
 <Modal visible={generating} transparent animationType="fade" onRequestClose={cancelGeneration}>
  <View style={s.generationBackdrop}><View accessibilityViewIsModal style={[s.generationCard,{backgroundColor:colors.card}]}>
   <View style={s.row}><Text accessibilityRole="header" style={{color:colors.text,fontSize:21,fontWeight:'700',flex:1}}>{t('generating')}</Text><Pressable accessibilityRole="button" accessibilityLabel={t('cancelGeneration')} onPress={cancelGeneration} style={s.back}><Ionicons accessible={false} name="close" size={26} color={colors.text}/></Pressable></View>
   <ActivityIndicator size="large" color={colors.accent}/><Text accessibilityLiveRegion="polite" style={{color:colors.text,textAlign:'center',lineHeight:22}}>{t('generationDetail')}</Text>
  </View></View>
 </Modal>
 </SafeAreaView>;
}
const s=StyleSheet.create({generationBackdrop:{flex:1,backgroundColor:'#00000088',alignItems:'center',justifyContent:'center',padding:24},generationCard:{width:'100%',maxWidth:360,borderRadius:22,padding:20,gap:20},page:{padding:16,gap:18,maxWidth:560,width:'100%',alignSelf:'center'},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:5},title:{fontSize:36,fontWeight:'800',letterSpacing:-1},heading:{fontSize:24,fontWeight:'700'},back:{width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:14},hero:{padding:24,borderRadius:24,gap:12,alignItems:'center'},menuGrid:{flexDirection:'row',flexWrap:'wrap',gap:10},hintPanel:{padding:16,borderRadius:18,gap:12},button:{paddingVertical:10,paddingHorizontal:8,borderRadius:12,minHeight:52,alignItems:'center',justifyContent:'center',gap:4},panel:{gap:18,paddingVertical:16},board:{flexDirection:'row',flexWrap:'wrap',borderWidth:2,width:'100%',aspectRatio:1},cell:{width:'11.111111%',height:'11.111111%',alignItems:'center',justifyContent:'center'},notes:{flexDirection:'row',flexWrap:'wrap',width:'100%',padding:1},noteSlot:{width:'33.333333%',aspectRatio:1,borderWidth:1,borderRadius:2,alignItems:'center',justifyContent:'center'},number:{flex:1,minHeight:56,alignItems:'center',justifyContent:'center',borderRadius:9},paused:{height:300,alignItems:'center',justifyContent:'center',gap:20},stat:{padding:20,borderRadius:16,gap:8}});
