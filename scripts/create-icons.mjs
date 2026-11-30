import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
mkdirSync('assets',{recursive:true});
// Original vector artwork: an abstract 3x3 Sudoku grid with three given cells.
const mark='<g fill="none" stroke="white" stroke-width="16"><rect x="262" y="262" width="500" height="500" rx="32"/><path d="M429 262v500M595 262v500M262 429h500M262 595h500"/></g><g fill="#f5cd72"><rect x="293" y="293" width="105" height="105" rx="18"/><rect x="460" y="460" width="104" height="104" rx="18"/><rect x="627" y="627" width="104" height="104" rx="18"/></g>';
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" rx="200" fill="#176b56"/>${mark}</svg>`;
writeFileSync('assets/brand.svg',svg);
await sharp(Buffer.from(svg)).png().toFile('assets/icon.png');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${mark}</svg>`)).png().toFile('assets/android-icon-foreground.png');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${mark.replaceAll('#f5cd72','white')}</svg>`)).png().toFile('assets/android-icon-monochrome.png');
for(const locale of ['en-US','de-DE'])await sharp(Buffer.from(svg)).resize(512).png().toFile(`fastlane/metadata/android/${locale}/images/icon.png`);
console.log('Generated FreeSud icons from original assets/brand.svg (MIT).');
