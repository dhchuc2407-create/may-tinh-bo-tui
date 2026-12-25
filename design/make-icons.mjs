// Vẽ logo và xuất mọi cỡ biểu tượng: node design/make-icons.mjs (cần playwright)
import {createRequire} from 'module';import {execSync} from 'child_process';import fs from 'fs';
const {chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const root=new URL('..',import.meta.url).pathname;
const defs=`<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b8dff"/><stop offset=".5" stop-color="#5a3fe0"/><stop offset="1" stop-color="#1b1464"/></linearGradient>
<radialGradient id="b1" cx=".95" cy=".1" r=".7"><stop offset="0" stop-color="#ff6ad5" stop-opacity=".85"/><stop offset="1" stop-color="#ff6ad5" stop-opacity="0"/></radialGradient>
<radialGradient id="b2" cx=".05" cy="1" r=".75"><stop offset="0" stop-color="#19e3d2" stop-opacity=".9"/><stop offset="1" stop-color="#19e3d2" stop-opacity="0"/></radialGradient>
<linearGradient id="gl" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".45" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".32"/></linearGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient>
<linearGradient id="hot" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset=".5" stop-color="#ffb02e"/><stop offset="1" stop-color="#ff7a1a"/></linearGradient>
<linearGradient id="shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="9" stdDeviation="10" flood-color="#0b0640" flood-opacity=".45"/></filter></defs>`;
const bg=`<rect width="512" height="512" fill="url(#bg)"/><rect width="512" height="512" fill="url(#b1)"/><rect width="512" height="512" fill="url(#b2)"/>`;
const S=150,G=20,A=(512-2*S-G)/2,B=A+S+G,c=S/2,r=29;
const sign={plus:`M${c-r} ${c}H${c+r}M${c} ${c-r}V${c+r}`,minus:`M${c-r} ${c}H${c+r}`,times:`M${c-23} ${c-23}L${c+23} ${c+23}M${c+23} ${c-23}L${c-23} ${c+23}`,eq:`M${c-r} ${c-15}H${c+r}M${c-r} ${c+15}H${c+r}`};
const key=(x,y,k,hot)=>`<g transform="translate(${x} ${y})"><rect width="${S}" height="${S}" rx="46" fill="url(#${hot?'hot':'gl'})" filter="url(#sh)"/><rect x="2" y="2" width="${S-4}" height="${S-4}" rx="44" fill="none" stroke="url(#rim)" stroke-width="4"/><rect x="16" y="9" width="${S-32}" height="46" rx="23" fill="url(#shine)" opacity=".7"/><path d="${sign[k]}" stroke="${hot?'#4a1c00':'#fff'}" stroke-width="17" stroke-linecap="round" fill="none"/></g>`;
const keys=key(A,A,'plus')+key(B,A,'minus')+key(A,B,'times')+key(B,B,'eq',1);
const at=(k,s=keys)=>`<g transform="translate(256 256) scale(${k}) translate(-256 -256)">${s}</g>`;
const svg=(body,clip='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}${clip?`<clipPath id="cp"><rect width="512" height="512" rx="${clip}"/></clipPath><g clip-path="url(#cp)">${body}</g>`:body}</svg>`;
const full=svg(bg+at(1.2)),round=svg(bg+at(1.2),116),mask=svg(bg+at(.92)),fg=svg(at(.8)),bgo=svg(bg);
const W=root+'web/icons/',M=root+'android/app/src/main/res/';fs.mkdirSync(W,{recursive:true});
fs.writeFileSync(W+'logo.svg',round);
const out=[[full,180,W+'apple-touch-icon.png'],[round,32,W+'favicon-32.png'],[round,192,W+'icon-192.png'],[round,512,W+'icon-512.png'],[mask,192,W+'maskable-192.png'],[mask,512,W+'maskable-512.png'],[fg,432,M+'mipmap-xxxhdpi/ic_fg.png'],[bgo,432,M+'mipmap-xxxhdpi/ic_bg.png'],...Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192}).map(([d,s])=>[round,s,`${M}mipmap-${d}/ic_launcher.png`])];
const b=await chromium.launch(),p=await b.newPage();
for(const [s,n,f] of out){fs.mkdirSync(f.replace(/[^/]+$/,''),{recursive:true});await p.setViewportSize({width:n,height:n});await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${s}`);await p.screenshot({path:f,omitBackground:true})}
await b.close();
