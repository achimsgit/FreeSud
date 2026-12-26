import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { AppUpdate, checkForUpdate } from '../game/updates';
import { MessageKey } from '../i18n';
import { ActionButton } from './ActionButton';

type Props={colors:{accent:string;card:string;soft:string;text:string};t:(key:MessageKey,values?:Record<string,string|number>)=>string};
export function UpdatePanel({colors,t}:Props) {
 const [busy,setBusy]=useState(false),[update,setUpdate]=useState<AppUpdate|null>(null),[status,setStatus]=useState<MessageKey|null>(null);
 const request=useRef<AbortController|null>(null);
 useEffect(()=>()=>{request.current?.abort();request.current=null;},[]);
 const version=Constants.expoConfig?.version??'0.0.0';
 // F-Droid owns its update channel; its APK has no network permission.
 if(Constants.expoConfig?.extra?.updateSource!=='github'||(Platform.OS!=='android'&&Platform.OS!=='web'))return null;
 async function check(){
  if(request.current)return;
  const controller=new AbortController();request.current=controller;setBusy(true);setStatus(null);setUpdate(null);
  const timeout=setTimeout(()=>controller.abort(),12000);
  try{
   const result=await checkForUpdate(version,{signal:controller.signal});
   if(request.current!==controller||controller.signal.aborted)return;
   if(result.kind==='available'){setUpdate(result.update);setStatus('updateAvailable');}else setStatus('updateCurrent');
  }catch{if(request.current===controller)setStatus('updateFailed');}
  finally{clearTimeout(timeout);if(request.current===controller){request.current=null;setBusy(false);}}
 }
 async function download(){
  if(!update)return;
  try{await Linking.openURL(update.url);}catch{setStatus('updateOpenFailed');}
 }
 return <View style={{gap:10}}>
  <Text style={{color:colors.text,fontSize:12}}>{t('appVersion',{version})}</Text>
  <ActionButton label={busy?'updateChecking':'updateCheck'} icon="cloud-download-outline" onPress={check} disabled={busy} colors={colors} t={t}/>
  <Text style={{color:colors.text,fontSize:12,lineHeight:18}}>{t('updatePrivacy')}</Text>
  {status&&<Text accessibilityLiveRegion="polite" style={{color:colors.accent}}>{t(status,{version:update?.version??version})}</Text>}
  {update&&<><ActionButton label="updateDownload" icon="download-outline" onPress={download} colors={colors} t={t}/><Text style={{color:colors.text,fontSize:12,lineHeight:18}}>{t('updateInstall')}</Text></>}
 </View>;
}
