import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(join(root,p),'utf8').replaceAll('\r\n','\n');
const lock=JSON.parse(read('package-lock.json'));
const sections=[{name:'FreeSud',text:read('LICENSE')},{name:'Ionicons artwork and font (MIT)',text:read('LICENSES/Ionicons-MIT.txt')},{name:'React Native Vector Icons (MIT)',text:read('LICENSES/React-Native-Vector-Icons-MIT.txt')}];
const inventory=[],seen=new Set();
function fallback(pkg){
 const repo=typeof pkg.repository==='string'?pkg.repository:pkg.repository?.url??'';
 if(pkg.license==='MIT'&&/github.com[/:](react|facebook)\/react-native/.test(repo))return 'LICENSES/React-Native-MIT.txt';
 if(pkg.license==='MIT'&&/github.com[/:]expo\/expo/.test(repo))return 'LICENSES/Expo-MIT.txt';
 if(pkg.license==='MIT'&&/github.com[/:](react|facebook)\/metro/.test(repo))return 'LICENSES/Metro-MIT.txt';
 if(pkg.license==='MIT'&&/github.com[/:]facebook\/flow/.test(repo)&&['0.327.0','0.331.0'].includes(pkg.version))return `LICENSES/Flow-${pkg.version}-MIT.txt`;
 if(pkg.name==='standard-navigation'&&pkg.version==='0.0.5')return 'LICENSES/Standard-Navigation-MIT.txt';
 return null;
}
for(const [path,info] of Object.entries(lock.packages).sort(([a],[b])=>a.localeCompare(b,'en'))){
 if(!path)continue;
 const directory=resolve(root,path);if(!directory.startsWith(resolve(root)+sep))throw Error('Unexpected dependency path');
 const installed=existsSync(join(directory,'package.json'));const pkg=installed?JSON.parse(read(path+'/package.json')):{};
 if(installed&&pkg.version!==info.version)throw Error(`Installed version differs from lock: ${path}`);
 const files=installed?readdirSync(directory).filter(f=>/^(licen[cs]e|copying|notice)([.-]|$)/i.test(f)&&statSync(join(directory,f)).isFile()).sort():[];
 const extra=files.length?null:fallback(pkg);const name=pkg.name??path.split('node_modules/').at(-1);
 const sources=files.length?files.map(f=>path+'/'+f):extra?[extra]:[];
 inventory.push({name,version:info.version,path,license:pkg.license??info.license??'NOT DECLARED',developmentOnly:!!info.dev,optional:!!info.optional,installed,noticeSources:sources});
 const id=name+'@'+info.version;if(info.dev||!installed||!sources.length||seen.has(id))continue;seen.add(id);
 sections.push({name:id,text:sources.map(read).join('\n\n')});
}
for(const p of ['assets/legal','docs'])mkdirSync(join(root,p),{recursive:true});
writeFileSync(join(root,'assets/legal/notices.json'),JSON.stringify({sections})+'\n');
const unresolved=inventory.filter(i=>i.installed&&!i.developmentOnly&&!i.noticeSources.length).map(({name,version,path,license})=>({name,version,path,license}));
writeFileSync(join(root,'docs/dependency-licenses.json'),JSON.stringify({scope:'Locked npm installation closure, including build tooling. Not an Android/AAR or complete bundled-code license audit.',packages:inventory,unresolved},null,2)+'\n');
const sourceMap='android/app/build/generated/sourcemaps/react/release/index.android.bundle.map';
if(existsSync(join(root,sourceMap))){
 const packages=new Set();
 function visit(map){for(const source of map.sources??[]){const s=source.replaceAll('\\','/'),start=s.indexOf('node_modules/'),end=s.lastIndexOf('node_modules/')+13;if(start<0)continue;const parts=s.slice(end).split('/');packages.add(s.slice(start,end)+(parts[0].startsWith('@')?parts.slice(0,2).join('/'):parts[0]));}for(const section of map.sections??[])visit(section.map);}
 visit(JSON.parse(read(sourceMap)));
 const bundled=[...packages].sort().map(path=>{const entry=inventory.find(i=>i.path===path);if(!entry?.noticeSources.length)throw Error('Bundled package has no notice: '+path);return {name:entry.name,version:entry.version,noticeSources:entry.noticeSources};});
 writeFileSync(join(root,'docs/bundled-js-licenses.json'),JSON.stringify({scope:'Snapshot from the latest local release source map; excludes native libraries. Regenerate after each release build.',packages:bundled},null,2)+'\n');
}
const hashes=Object.fromEntries(readdirSync(join(root,'LICENSES')).filter(f=>f.endsWith('.txt')).sort().map(f=>[f,createHash('sha256').update(read('LICENSES/'+f)).digest('hex')]));
writeFileSync(join(root,'LICENSES/checksums.json'),JSON.stringify(hashes,null,2)+'\n');
console.log(`Bundled offline notices: ${sections.length} sections. Inventory: ${inventory.length} locked packages; ${unresolved.length} installed non-dev entries still need notice review (includes build-only tools).`);
