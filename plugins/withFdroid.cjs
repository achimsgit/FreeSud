const { withAppBuildGradle } = require('expo/config-plugins');
function configureSigning(source, unsigned) {
  const pattern=/(release\s*\{[\s\S]*?)signingConfig\s+(?:signingConfigs\.debug|null)/;
  if(!pattern.test(source))throw new Error('FreeSud: release signing template changed; review the config plugin.');
  return source.replace(pattern,(_,prefix)=>prefix+'signingConfig '+(unsigned?'null':'signingConfigs.debug'));
}
module.exports=function withFdroid(config) {
 return withAppBuildGradle(config,mod=>{
  if(mod.modResults.language!=='groovy')throw new Error('FreeSud: review non-Groovy Android build template.');
  mod.modResults.contents=configureSigning(mod.modResults.contents,process.env.FREESUD_FDROID==='1');
  return mod;
 });
};
module.exports.configureSigning=configureSigning;
