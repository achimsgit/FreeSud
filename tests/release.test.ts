import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const {validateRelease,verifyApk}=createRequire(import.meta.url)('../scripts/prepare-apk-release.cjs');
const bytes=Buffer.from('PK-test-apk');
const valid={version:'0.3.1',versionCode:4,url:'https://trainmind.de/downloads/freesud/FreeSud-0.3.1.apk',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};

test('Release publishing rejects a different version, host, size or changed APK',()=>{
 assert.equal(validateRelease(valid,'v0.3.1','0.3.1',4),valid);
 for(const changes of [{version:'0.3.0'},{versionCode:3},{url:'http://trainmind.de/downloads/freesud/FreeSud-0.3.1.apk'},{url:'https://example.com/FreeSud-0.3.1.apk'},{sha256:'invalid'},{bytes:0}])assert.throws(()=>validateRelease({...valid,...changes},'v0.3.1','0.3.1',4));
 assert.throws(()=>validateRelease(valid,'v0.3.0','0.3.1',4));
 verifyApk(bytes,valid);
 assert.throws(()=>verifyApk(Buffer.from('PK-Test-apk'),valid));
 assert.throws(()=>verifyApk(Buffer.concat([bytes,Buffer.from('extra')]),valid));
});
