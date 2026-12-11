import fs from 'node:fs';
import {Resvg} from '@resvg/resvg-js';
const base=fs.readFileSync('public/brand/stackd-lockup-on-dark.svg','utf8');
const sPath=base.match(/<path transform="translate\(120,84.0\)" d="([^"]+)"/)[1];
const glyph=(color)=>`<rect x="28" y="8" width="8" height="13" rx="4" fill="${color}"/><rect x="28" y="45" width="8" height="11" rx="4" fill="${color}"/><path transform="translate(16,49) scale(.6)" d="${sPath}" fill="${color}"/>`;
const mark=(bg,fg)=>`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="${bg}"/>${glyph(fg)}</svg>`;
const lime=mark('#C8F53C','#0A0A0A');
for(const file of ['public/icon.svg','public/favicon.svg','public/brand/stackd-mark-lime.svg'])fs.writeFileSync(file,lime);
fs.writeFileSync('public/brand/stackd-mark-dark.svg',mark('#0A0A0A','#C8F53C'));
for(const theme of ['dark','light','lime']){
 const p=`public/brand/stackd-lockup-on-${theme}.svg`;
 let svg=fs.readFileSync(p,'utf8').replace(/<rect x="142"[^>]*>/g,'');
 const fg=theme==='dark'?'#FFFFFF':'#0A0A0A';
 svg=svg.replace(/<g[^>]*>.*?<\/g>/,`<g transform="translate(0,12) scale(1.15)">${mark(theme==='lime'?'#0A0A0A':'#C8F53C',theme==='lime'?'#C8F53C':'#0A0A0A').replace(/<\/?svg[^>]*>/g,'')}</g>`);
 svg=svg.replace('<path transform="translate(120,84.0)"',`<rect x="142" y="13" width="10" height="24" rx="5" fill="${fg}"/><rect x="142" y="79" width="10" height="17" rx="5" fill="${fg}"/><path transform="translate(120,84.0)"`);
 fs.writeFileSync(p,svg);
}
const png=size=>new Resvg(lime,{fitTo:{mode:'width',value:size}}).render().asPng();
for(const size of [192,512])fs.writeFileSync(`public/icon-${size}.png`,png(size));
fs.writeFileSync('public/apple-touch-icon.png',png(180));
const icon=png(64),header=Buffer.alloc(22);header.writeUInt16LE(1,2);header.writeUInt16LE(1,4);header[6]=64;header[7]=64;header.writeUInt16LE(1,10);header.writeUInt16LE(32,12);header.writeUInt32LE(icon.length,14);header.writeUInt32LE(22,18);fs.writeFileSync('public/favicon.ico',Buffer.concat([header,icon]));
for(const [density,size]of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192}))for(const name of ['ic_launcher','ic_launcher_round','ic_launcher_foreground']){const p=`android/app/src/main/res/mipmap-${density}/${name}.png`;if(fs.existsSync(p))fs.writeFileSync(p,png(size));}
fs.writeFileSync('android/app/src/main/res/drawable/stackd_mark.xml',`<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><group android:translateX="38" android:translateY="72" android:scaleX="0.6" android:scaleY="0.6"><path android:fillColor="#0A0A0A" android:pathData="${sPath}"/></group><path android:fillColor="#0A0A0A" android:pathData="M50,30 Q50,26 54,26 Q58,26 58,30 L58,43 L50,43 Z M50,69 L58,69 L58,78 Q58,82 54,82 Q50,82 50,78 Z"/></vector>`);
