import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, View } from 'react-native';

const bursts=[{left:'22%' as const,top:118,color:'#ffd16a',start:0},{left:'52%' as const,top:74,color:'#f7a5cb',start:0.16},{left:'79%' as const,top:148,color:'#9ec6ff',start:0.32}];
const rays=Array.from({length:10},(_,i)=>({x:Math.cos(i*Math.PI/5)*(62+i%3*12),y:Math.sin(i*Math.PI/5)*(62+i%3*12),angle:`${i*36-90}deg`}));

/** One silent burst sequence; never blocks touch or repeats while reviewing a result. */
export function Fireworks({active}:{active:boolean}){
 const [progress]=useState(()=>new Animated.Value(0));
 const [showing,setShowing]=useState(false);
 useEffect(()=>{
  if(!active)return;
  let disposed=false,reduced=false,animation:Animated.CompositeAnimation|undefined;
  const subscription=AccessibilityInfo.addEventListener('reduceMotionChanged',enabled=>{
   if(enabled){reduced=true;animation?.stop();setShowing(false);}
  });
  AccessibilityInfo.isReduceMotionEnabled().then(enabled=>{
   if(disposed||enabled||reduced)return;
   progress.setValue(0);setShowing(true);
   animation=Animated.timing(progress,{toValue:1,duration:1050,useNativeDriver:Platform.OS!=='web',isInteraction:false});
   animation.start(()=>{if(!disposed)setShowing(false);});
  }).catch(()=>{});
  return()=>{disposed=true;animation?.stop();subscription.remove();};
 },[active,progress]);
 if(!active||!showing)return null;
 return <View testID="victory-fireworks" pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill,{zIndex:5}]}>
  {bursts.map((burst,index)=>{
   const phase=progress.interpolate({inputRange:[burst.start,burst.start+0.65],outputRange:[0,1],extrapolate:'clamp'});
   const opacity=phase.interpolate({inputRange:[0,0.12,0.7,1],outputRange:[0,1,0.8,0]});
   return <View key={index} style={{position:'absolute',left:burst.left,top:burst.top}}>
    <Animated.View style={[s.ring,{borderColor:burst.color,opacity,transform:[{scale:phase.interpolate({inputRange:[0,1],outputRange:[0.2,6]})}]}]}/>
    {rays.map((ray,i)=><Animated.View key={i} style={[s.spark,{backgroundColor:burst.color,opacity,transform:[{translateX:phase.interpolate({inputRange:[0,1],outputRange:[0,ray.x]})},{translateY:phase.interpolate({inputRange:[0,0.7,1],outputRange:[0,ray.y,ray.y+20]})},{rotate:ray.angle},{scale:phase.interpolate({inputRange:[0,0.2,1],outputRange:[0.3,1,0.4]})}]}]}/>)}
   </View>;
  })}
 </View>;
}
const s=StyleSheet.create({spark:{position:'absolute',width:4,height:10,borderRadius:3,left:-2,top:-5},ring:{position:'absolute',width:14,height:14,left:-7,top:-7,borderRadius:7,borderWidth:1.5}});
