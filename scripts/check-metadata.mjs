import { readFileSync, existsSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import configure from '../app.config.js';
const json=p=>JSON.parse(readFileSync(p,'utf8'));
const pkg=json('package.json'),lock=json('package-lock.json'),app=json('app.json').expo;
assert.equal(pkg.version,app.version);assert.equal(lock.version,pkg.version);assert.equal(lock.packages[''].version,pkg.version);
assert.equal(app.android.package,'de.achimsweb.freesud');assert.ok(Number.isInteger(app.android.versionCode)&&app.android.versionCode>0);
assert.deepEqual(pkg.expo.autolinking.android.buildFromSource,['.*']);assert.equal(pkg.license,'MIT');assert.equal(pkg.repository.url,'https://github.com/achimsgit/FreeSud.git');
assert.equal(app.updates.enabled,false);assert.equal(app.android.allowBackup,false);
for(const permission of ['ACCESS_NETWORK_STATE','RECORD_AUDIO','SYSTEM_ALERT_WINDOW'])assert.ok(app.android.blockedPermissions.includes('android.permission.'+permission));
assert.ok(app.android.permissions.includes('android.permission.INTERNET'));
const previousMode=process.env.FREESUD_FDROID;
try {
 process.env.FREESUD_FDROID='0';const direct=configure({config:app});assert.equal(direct.extra.updateSource,'github');assert.equal(direct.extra.feedbackEnabled,true);assert.ok(!direct.android.blockedPermissions.includes('android.permission.INTERNET'));
 process.env.FREESUD_FDROID='1';const fdroid=configure({config:app});assert.equal(fdroid.extra.updateSource,'fdroid');assert.equal(fdroid.extra.feedbackEnabled,false);assert.ok(fdroid.android.blockedPermissions.includes('android.permission.INTERNET'));
}finally{if(previousMode===undefined)delete process.env.FREESUD_FDROID;else process.env.FREESUD_FDROID=previousMode;}
assert.ok(app.plugins.includes('./plugins/withFdroid.cjs'));
const recipe=readFileSync('fdroid/metadata/de.achimsweb.freesud.yml','utf8');
assert.ok(recipe.includes('versionName: '+app.version));assert.ok(recipe.includes('versionCode: '+app.android.versionCode));assert.match(recipe,/^    disable: Draft;/m);assert.ok(!/scanignore:|scandelete:/.test(recipe));
for(const locale of ['de-DE','en-US']){
 const base=`fastlane/metadata/android/${locale}/`;
 for(const [name,max] of [['title.txt',30],['short_description.txt',80],['full_description.txt',4000],[`changelogs/${app.android.versionCode}.txt`,500]]){const text=readFileSync(base+name,'utf8').trim();assert.ok(text.length>0&&text.length<=max,locale+'/'+name);}
 const meta=await sharp(base+'images/icon.png').metadata();assert.equal(meta.width,512);assert.equal(meta.height,512);
 const shots=base+'images/phoneScreenshots';if(!existsSync(shots)||!readdirSync(shots).some(f=>f.endsWith('.png')))console.log(`${locale}: native screenshots still required before submission.`);
}
for(const file of ['LICENSE','PRIVACY.md','THIRD_PARTY_NOTICES.md','docs/BUILDING.md','docs/FDROID.md','docs/RELEASING.md','CHANGELOG.md'])assert.ok(readFileSync(file,'utf8').trim().length);
const notices=json('assets/legal/notices.json');assert.ok(notices.sections.some(s=>s.name==='FreeSud'));assert.ok(notices.sections.some(s=>s.name.startsWith('Ionicons')));assert.equal(notices.sections[0].text.replaceAll('\r\n','\n').trim(),readFileSync('LICENSE','utf8').replaceAll('\r\n','\n').trim());
const inventory=json('docs/dependency-licenses.json');console.log(`Notice review remains for ${inventory.unresolved.length} npm installation entries; see docs/FDROID.md. This does not certify native license compliance.`);
console.log(`Metadata consistent: FreeSud ${app.version} / ${app.android.versionCode}; disabled F-Droid draft.`);
