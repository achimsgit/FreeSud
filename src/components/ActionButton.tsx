import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { MessageKey } from '../i18n';

type Props={
 label:MessageKey;icon:ComponentProps<typeof Ionicons>['name'];onPress:()=>void;
 active?:boolean;disabled?:boolean;colors:{accent:string;card:string;soft:string;text:string};
 t:(key:MessageKey)=>string;
};
export function ActionButton({label,icon,onPress,active=false,disabled=false,colors,t}:Props){
 const foreground=active?colors.card:colors.text;
 return <Pressable accessibilityRole="button" accessibilityLabel={t(label)} accessibilityState={{selected:active,disabled}} disabled={disabled} onPress={onPress} style={[styles.button,{opacity:disabled?0.45:1,backgroundColor:active?colors.accent:colors.soft}]}>
  <Ionicons accessible={false} name={icon} size={22} color={foreground}/>
  <Text style={{color:foreground,fontWeight:'600',textAlign:'center',flexShrink:1}}>{t(label)}</Text>
 </Pressable>;
}
const styles=StyleSheet.create({button:{paddingVertical:10,paddingHorizontal:8,borderRadius:12,minHeight:52,alignItems:'center',justifyContent:'center',gap:4,flexShrink:1}});
