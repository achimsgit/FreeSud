import { de } from './de';
import { en } from './en';
export const languages = { de: {name:'Deutsch', locale:'de-CH', messages:de}, en: {name:'English',locale:'en-GB',messages:en} };
export type Language = keyof typeof languages;
export type MessageKey = keyof typeof de;
export function isLanguage(value:unknown): value is Language { return typeof value==='string' && Object.hasOwn(languages,value); }
export function deviceLanguage():Language { try {const code=Intl.DateTimeFormat().resolvedOptions().locale.split('-')[0];return isLanguage(code)?code:'en';} catch {return 'en';} }
export function translate(language:Language,key:MessageKey,values:Record<string,string|number>={}) {return languages[language].messages[key].replace(/\{(\w+)\}/g,(_,name:string)=>String(values[name]??`{${name}}`));}
// Legacy difficulty identifiers remain stable so saved games survive language changes.
export const levelKeys = { Einfach:'easy', Mittel:'medium', Schwer:'hard', Experte:'expert' } as const;
