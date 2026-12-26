const { withAndroidManifest, withDangerousMod, AndroidConfig } = require('expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = function withLaunchWidget(config) {
 const packageName=config.android?.package;
 if(!packageName||!/^[a-zA-Z_]\w*(\.[a-zA-Z_]\w*)+$/.test(packageName))throw new Error('FreeSud widget: invalid Android package.');
 config=withAndroidManifest(config,mod=>{
  const application=AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
  const name=packageName+'.FreeSudWidgetProvider';
  application.receiver=application.receiver??[];
  if(!application.receiver.some(receiver=>receiver.$['android:name']===name))application.receiver.push({
   $:{'android:name':name,'android:exported':'false','android:label':'@string/freesud_widget_name'},
   'intent-filter':[{action:[{$:{'android:name':'android.appwidget.action.APPWIDGET_UPDATE'}}]}],
   'meta-data':[{$:{'android:name':'android.appwidget.provider','android:resource':'@xml/freesud_widget_info'}}],
  });
  return mod;
 });
 return withDangerousMod(config,['android',async mod=>{
  if(mod.modRequest.introspect)return mod;
  const main=path.join(mod.modRequest.platformProjectRoot,'app/src/main');
  const native=path.join(__dirname,'launch-widget');
  const java=path.join(main,'java',...packageName.split('.'));
  await fs.mkdir(java,{recursive:true});
  const source=(await fs.readFile(path.join(native,'FreeSudWidgetProvider.kt'),'utf8')).replaceAll('__PACKAGE__',packageName);
  await fs.writeFile(path.join(java,'FreeSudWidgetProvider.kt'),source);
  // Only owned resources are copied; repeated prebuilds produce the same files.
  await fs.cp(path.join(native,'res'),path.join(main,'res'),{recursive:true});
  return mod;
 }]);
};
