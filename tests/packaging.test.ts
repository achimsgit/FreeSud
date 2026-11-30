import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
const {configureSigning}=createRequire(import.meta.url)('../plugins/withFdroid.cjs');
const source='buildTypes { debug { signingConfig signingConfigs.debug } release { signingConfig signingConfigs.debug minifyEnabled true } }';
test('F-Droid build removes release signing and local builds restore development signing',()=>{const unsigned=configureSigning(source,true);assert.match(unsigned,/debug \{ signingConfig signingConfigs.debug/);assert.match(unsigned,/release \{ signingConfig null/);assert.equal(configureSigning(unsigned,true),unsigned);assert.equal(configureSigning(unsigned,false),source);});
test('Unexpected native signing templates fail closed',()=>assert.throws(()=>configureSigning('release { signingConfig customKey }',true),/template changed/));
