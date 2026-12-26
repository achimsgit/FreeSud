export const releaseApi='https://api.github.com/repos/achimsgit/FreeSud/releases/latest';
const downloadBase='https://github.com/achimsgit/FreeSud/releases/download/';
export type AppUpdate={version:string;url:string};
export type UpdateResult={kind:'current'}|{kind:'available';update:AppUpdate};

function versionParts(version:string):number[]|null {
 if(!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version))return null;
 const parts=version.split('.').map(Number);
 return parts.every(Number.isSafeInteger)?parts:null;
}
export function newerVersion(candidate:string,current:string):boolean {
 const next=versionParts(candidate),installed=versionParts(current);
 if(!next||!installed)throw new Error('Invalid version');
 for(let index=0;index<3;index++)if(next[index]!==installed[index])return next[index]>installed[index];
 return false;
}
/** Only accept a completed APK attached to a stable release in our repository. */
export function parseRelease(value:unknown,current:string):UpdateResult {
 if(!value||typeof value!=='object')throw new Error('Invalid release');
 const release=value as Record<string,unknown>;
 if(release.draft!==false||release.prerelease!==false||typeof release.tag_name!=='string')throw new Error('Not a stable release');
 const version=release.tag_name.replace(/^v/,'');
 if(!newerVersion(version,current))return {kind:'current'};
 const name=`FreeSud-${version}.apk`;
 const expected=`${downloadBase}${release.tag_name}/${name}`;
 if(!Array.isArray(release.assets))throw new Error('Missing assets');
 const asset=release.assets.find(item=>item&&item.name===name&&item.state==='uploaded'&&item.browser_download_url===expected&&Number.isSafeInteger(item.size)&&item.size>0);
 if(!asset)throw new Error('Missing installable APK');
 return {kind:'available',update:{version,url:expected}};
}
export async function checkForUpdate(current:string,options:{signal?:AbortSignal;fetcher?:typeof fetch}={}):Promise<UpdateResult> {
 const response=await (options.fetcher??fetch)(releaseApi,{signal:options.signal,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10'},cache:'no-store'});
 if(response.status===404)return {kind:'current'};
 if(!response.ok)throw new Error(`Update check failed (${response.status})`);
 return parseRelease(await response.json(),current);
}
