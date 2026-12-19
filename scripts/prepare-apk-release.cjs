const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {readFileSync,mkdirSync,writeFileSync,appendFileSync}=require('node:fs');

function validateRelease(manifest,tag,version,versionCode){
 assert.match(version,/^\d+\.\d+\.\d+$/);
 assert.equal(tag,`v${version}`);
 assert.equal(manifest.version,version);
 assert.equal(manifest.versionCode,versionCode);
 assert.equal(manifest.url,`https://trainmind.de/downloads/freesud/FreeSud-${version}.apk`);
 assert.match(manifest.sha256,/^[a-f0-9]{64}$/);
 assert.ok(Number.isSafeInteger(manifest.bytes)&&manifest.bytes>0&&manifest.bytes<200_000_000);
 return manifest;
}
function verifyApk(bytes,manifest){
 assert.equal(bytes.length,manifest.bytes,'APK size mismatch');
 assert.equal(bytes[0],0x50);assert.equal(bytes[1],0x4b);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.sha256,'APK hash mismatch');
}
async function main(){
 const app=JSON.parse(readFileSync('app.json','utf8')).expo;
 const manifest=validateRelease(JSON.parse(readFileSync('releases/android.json','utf8')),process.argv[2],app.version,app.android.versionCode);
 const response=await fetch(manifest.url,{redirect:'error',signal:AbortSignal.timeout(120000)});
 assert.equal(response.status,200,'APK download failed');
 const bytes=Buffer.from(await response.arrayBuffer());verifyApk(bytes,manifest);
 mkdirSync('artifacts/release',{recursive:true});
 const filename=`FreeSud-${app.version}.apk`;
 writeFileSync(`artifacts/release/${filename}`,bytes);
 writeFileSync('artifacts/release/SHA256SUMS.txt',`${manifest.sha256}  ${filename}\n`);
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,`version=${app.version}\n`);
 console.log(`Verified ${filename} (${bytes.length} bytes)`);
}
module.exports={validateRelease,verifyApk};
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
