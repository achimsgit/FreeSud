import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import notices from '../../assets/legal/notices.json';
import { MessageKey } from '../i18n';
type Colors={card:string;text:string;soft:string;accent:string};
export function LegalNotices({colors,t}:{colors:Colors;t:(key:MessageKey)=>string}){
 const [query,setQuery]=useState(''),[selected,setSelected]=useState(0);
 const entries=notices.sections.map((section,index)=>({...section,index})).filter(section=>section.name.toLowerCase().includes(query.toLowerCase()));
 return <View style={{gap:14}}><Text style={{color:colors.text,fontSize:24,fontWeight:'700'}}>{t('licenses')}</Text><TextInput accessibilityLabel={t('licenseSearch')} placeholder={t('licenseSearch')} placeholderTextColor={colors.text} value={query} onChangeText={setQuery} autoCapitalize="none" style={{padding:14,borderRadius:12,borderWidth:1,borderColor:colors.accent,color:colors.text,backgroundColor:colors.card}}/>{entries.slice(0,20).map(section=><View key={section.index} style={{gap:8}}><Pressable accessibilityRole="button" accessibilityState={{expanded:selected===section.index}} onPress={()=>setSelected(selected===section.index?-1:section.index)} style={{minHeight:44,padding:12,borderRadius:10,backgroundColor:colors.soft,flexDirection:'row',alignItems:'center',gap:8}}><Ionicons accessible={false} name="document-text-outline" size={20} color={colors.accent}/><Text style={{color:colors.text,flex:1}}>{section.name}</Text><Ionicons accessible={false} name={selected===section.index?'chevron-up':'chevron-down'} size={18} color={colors.accent}/></Pressable>{selected===section.index&&<Text selectable style={{color:colors.text,fontSize:12,lineHeight:18,padding:12,backgroundColor:colors.card}}>{section.text}</Text>}</View>)}{entries.length>20&&<Text style={{color:colors.text}}>{t('licenseRefine')}</Text>}</View>;
}
