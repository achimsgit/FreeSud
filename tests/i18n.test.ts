import assert from 'node:assert/strict';
import { test } from 'node:test';
import { languages, translate, isLanguage, levelKeys, MessageKey } from '../src/i18n/index.ts';
const placeholders=(text:string)=>[...text.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
test('Every locale has every message and the same interpolation variables',()=>{for(const language of Object.values(languages)){assert.deepEqual(Object.keys(language.messages).sort(),Object.keys(languages.de.messages).sort());for(const key of Object.keys(languages.de.messages) as MessageKey[]){assert.ok(language.messages[key].trim());assert.deepEqual(placeholders(language.messages[key]),placeholders(languages.de.messages[key]),key);}}});
test('Messages interpolate and saved difficulty names translate',()=>{assert.equal(translate('en','hintMessage',{row:1,column:2,number:3}),'Row 1, column 2: placed 3.');assert.equal(translate('en',levelKeys.Einfach),'Easy');assert.equal(translate('de',levelKeys.Einfach),'Einfach');assert.equal(isLanguage('fr'),false);assert.equal(isLanguage('en'),true);});
