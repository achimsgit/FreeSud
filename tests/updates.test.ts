import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkForUpdate, newerVersion, parseRelease, releaseApi } from '../src/game/updates';

const release=(version='0.4.0')=>({tag_name:`v${version}`,draft:false,prerelease:false,assets:[{name:`FreeSud-${version}.apk`,state:'uploaded',size:1234,browser_download_url:`https://github.com/achimsgit/FreeSud/releases/download/v${version}/FreeSud-${version}.apk`}]});
test('Version comparison handles numeric segments, equality, older builds and invalid tags',()=>{
 assert.equal(newerVersion('0.10.0','0.9.9'),true);
 assert.equal(newerVersion('1.0.0','0.99.99'),true);
 assert.equal(newerVersion('0.3.0','0.3.0'),false);
 assert.equal(newerVersion('0.2.9','0.3.0'),false);
 for(const version of ['0.4.0-beta','04.0.0','1.2','1.2.3/evil','999999999999999999.0.0'])assert.throws(()=>newerVersion(version,'0.3.0'));
});
test('Only a stable release with the expected uploaded repository APK is offered',()=>{
 const next=release();
 assert.deepEqual(parseRelease(next,'0.3.0'),{kind:'available',update:{version:'0.4.0',url:next.assets[0].browser_download_url}});
 assert.deepEqual(parseRelease(release('0.3.0'),'0.3.0'),{kind:'current'});
 assert.throws(()=>parseRelease({...next,draft:true},'0.3.0'));
 assert.throws(()=>parseRelease({...next,prerelease:true},'0.3.0'));
 assert.throws(()=>parseRelease({...next,assets:[]},'0.3.0'));
 for(const changes of [{state:'new'},{size:0},{browser_download_url:'https://example.com/evil.apk'},{browser_download_url:next.assets[0].browser_download_url+'?redirect=evil'},{name:'other.apk'}]){
  assert.throws(()=>parseRelease({...next,assets:[{...next.assets[0],...changes}]},'0.3.0'));
 }
});
test('Manual check handles no release, network/server failures, valid data and cancellation',async()=>{
 const fake=(status:number,body:unknown)=>async(input:unknown,init?:RequestInit)=>{
  assert.equal(input,releaseApi);assert.equal(init?.cache,'no-store');
  return new Response(JSON.stringify(body),{status});
 };
 assert.deepEqual(await checkForUpdate('0.3.0',{fetcher:fake(404,{}) as typeof fetch}),{kind:'current'});
 assert.equal((await checkForUpdate('0.3.0',{fetcher:fake(200,release()) as typeof fetch})).kind,'available');
 await assert.rejects(checkForUpdate('0.3.0',{fetcher:fake(403,{}) as typeof fetch}));
 await assert.rejects(checkForUpdate('0.3.0',{fetcher:fake(200,{}) as typeof fetch}));
 const controller=new AbortController();controller.abort();
 await assert.rejects(checkForUpdate('0.3.0',{signal:controller.signal,fetcher:(async(_input,init)=>{init?.signal?.throwIfAborted();throw Error('Network failed');}) as typeof fetch}));
});
