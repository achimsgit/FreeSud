import { useEffect, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { Language, MessageKey, translate } from '../i18n';
import { Category, Reply } from '../feedback/protocol';
import { subscribeFeedback, feedbackAvailable, disconnectFeedback, feedbackStatus, pairDevice, refreshReplies, retryFeedback, sendFeedback } from '../feedback/mobile';
import { version } from '../../package.json';
type Colors={text:string;accent:string;soft:string;card:string};
export function Feedback({colors,language}:{colors:Colors;language:Language}){
  const t=(key:MessageKey)=>translate(language,key);
  const [paired,setPaired]=useState(false),[pending,setPending]=useState(false),[replies,setReplies]=useState<Reply[]>([]);
  const [text,setText]=useState(''),[category,setCategory]=useState<Category>('idea'),[answer,setAnswer]=useState<Reply|null>(null);
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState<MessageKey|null>(null),[confirm,setConfirm]=useState(false);
  async function load(){const s=await feedbackStatus();setPaired(s.paired);setPending(s.pending);setReplies(s.replies);}
  useEffect(()=>{if(Platform.OS==='web'||!feedbackAvailable())return;let mounted=true;const apply=(value:Awaited<ReturnType<typeof feedbackStatus>>)=>{if(mounted){setPaired(value.paired);setPending(value.pending);setReplies(value.replies);}};const failure=()=>{if(mounted)setNotice('feedbackError');};feedbackStatus().then(apply).catch(failure);const unsubscribe=subscribeFeedback(()=>{void feedbackStatus().then(apply).catch(failure);});return()=>{mounted=false;unsubscribe();};},[]);
  async function act(task:()=>Promise<void>){if(busy)return;setBusy(true);setNotice(null);try{await task();}catch{setNotice('feedbackError');}finally{await load().catch(()=>{});setBusy(false);}}
  const button=(key:MessageKey,icon:React.ComponentProps<typeof Ionicons>['name'],action:()=>void,disabled=false)=><Pressable accessibilityRole="button" accessibilityLabel={t(key)} disabled={busy||disabled} onPress={action} style={[s.button,{backgroundColor:colors.soft,opacity:busy||disabled?0.45:1}]}><Ionicons accessible={false} name={icon} size={22} color={colors.accent}/><Text style={{color:colors.text,fontWeight:'600',flexShrink:1}}>{t(key)}</Text></Pressable>;
  if(!feedbackAvailable())return <Text style={{color:colors.text}}>{t('feedbackFdroid')}</Text>;
  if(Platform.OS==='web')return <Text style={{color:colors.text}}>{t('feedbackNative')}</Text>;
  const questions=replies.filter(r=>r.kind==='question'&&!replies.some(d=>d.kind==='done'&&d.requestId===r.requestId));
  return <View style={s.panel}>
    <Text style={{color:colors.text,fontSize:26,fontWeight:'700'}}>{t('feedback')}</Text>
    <Text style={{color:colors.text,lineHeight:23}}>{t('feedbackPrivacy')}</Text>
    {!paired?<>
      <Text style={{color:colors.text}}>{t('feedbackPairHelp')}</Text>
      {button('feedbackPair','clipboard-outline',()=>act(async()=>{await pairDevice(await Clipboard.getStringAsync());setNotice('feedbackPaired');}))}
    </>:<>
      <Text style={{color:colors.accent,fontWeight:'700'}}>{t('feedbackPaired')}</Text>
      {button('feedbackRefresh','refresh-outline',()=>act(async()=>{await refreshReplies();setNotice('feedbackChecked');}))}
      {questions.map(q=><View key={q.id} style={[s.question,{borderColor:colors.accent}]}><Text style={{color:colors.accent,fontWeight:'700'}}>{t('feedbackQuestion')}</Text><Text selectable style={{color:colors.text}}>{q.text}</Text>{button('feedbackAnswer','chatbubble-outline',()=>{setAnswer(q);setText('');},pending)}</View>)}
      {replies.filter(r=>r.kind==='done').map(r=><Text key={r.id} style={{color:colors.accent}}>{t('feedbackDone')} {r.text}</Text>)}
      {pending?<><Text style={{color:colors.text}}>{t('feedbackPending')}</Text>{button('feedbackRetry','cloud-upload-outline',()=>act(async()=>{await retryFeedback();setText('');setAnswer(null);setNotice('feedbackSent');}))}</>:<>
        <Text style={{color:colors.text}}>{t(answer?'feedbackAnswer':'feedbackDraft')}</Text>
        {!answer&&<View style={s.row}>{(['idea','bug','other'] as const).map(c=><Pressable accessibilityRole="button" accessibilityState={{selected:category===c}} key={c} onPress={()=>setCategory(c)} style={[s.category,{backgroundColor:category===c?colors.accent:colors.soft}]}><Ionicons accessible={false} name={({idea:"bulb-outline",bug:"bug-outline",other:"ellipsis-horizontal-circle-outline"} as const)[c]} size={18} color={category===c?colors.card:colors.text}/><Text style={{color:category===c?colors.card:colors.text}}>{t(({idea:'feedbackIdea',bug:'feedbackBug',other:'feedbackOther'} as const)[c])}</Text></Pressable>)}</View>}
        <TextInput accessibilityLabel={t('feedbackDraft')} placeholder={t('feedbackPlaceholder')} placeholderTextColor={colors.accent} multiline maxLength={600} editable={!busy} value={text} onChangeText={setText} style={[s.input,{color:colors.text,borderColor:colors.accent,backgroundColor:colors.card}]} textAlignVertical="top"/>
        <Text style={{color:colors.text}}>{text.length}/600 · {t('feedbackDraftPrivacy')}</Text>
        {button('feedbackSend','send-outline',()=>act(async()=>{await sendFeedback(category,text,`FreeSud ${version} / ${language}`,answer??undefined);setText('');setAnswer(null);setNotice('feedbackSent');}),!text.trim())}
        {!!answer&&button('cancel','close-outline',()=>{setAnswer(null);setText('');})}
      </>}
      {confirm?<><Text style={{color:colors.text}}>{t('feedbackDisconnectWarning')}</Text>{button('feedbackDisconnectConfirm','unlink-outline',()=>act(async()=>{await disconnectFeedback();setText('');setAnswer(null);setConfirm(false);}))}{button('cancel','close-outline',()=>setConfirm(false))}</>:button('feedbackDisconnect','unlink-outline',()=>setConfirm(true))}
    </>}
    {!!notice&&<Text accessibilityRole="alert" style={{color:colors.accent}}>{t(notice)}</Text>}
  </View>;
}
// Used once by the root screen. There is no network activity until explicit pairing.
export function useFeedbackReplies(){
  useEffect(()=>{
    if(Platform.OS==='web'||!feedbackAvailable())return;
    let active=AppState.currentState==='active';
    const refresh=()=>{if(active)void refreshReplies().catch(()=>{});};
    refresh();const timer=setInterval(refresh,60000);
    const sub=AppState.addEventListener('change',value=>{active=value==='active';if(active)refresh();});
    return()=>{clearInterval(timer);sub.remove();};
  },[]);
}
const s=StyleSheet.create({panel:{gap:18},button:{padding:16,borderRadius:18,flexDirection:'row',alignItems:'center',gap:12,minHeight:52},row:{flexDirection:'row',gap:8,flexWrap:'wrap'},category:{padding:12,borderRadius:14,flexDirection:'row',alignItems:'center',gap:6},input:{borderWidth:1,borderRadius:16,padding:16,minHeight:150,fontSize:17},question:{borderWidth:1,padding:16,borderRadius:16,gap:12}});
