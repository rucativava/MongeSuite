// Gera src/specdoc.js (src/spec.md + src/spec.en.md), FORMAT.md (en), FORMAT.pt.md, format.html (en) e formato.html (pt). Corre antes de juntar o index.html.
const fs=require('fs'),vm=require('vm'),path=require('path');const W=f=>path.join(__dirname,'..',f),R=f=>fs.readFileSync(W(f),'utf8');
fs.writeFileSync(W('src/specdoc.js'),'/* gerado por tools/spec.js a partir de src/spec.md e src/spec.en.md: não editar */\nvar FMT_DOCS={pt:'+JSON.stringify(R('src/spec.md'))+',en:'+JSON.stringify(R('src/spec.en.md'))+'};\n');
const voc=R('src/vocab.js'),a=voc.indexOf('const T={'),b=voc.indexOf('const P_=');
const ctx={navigator:{languages:['pt']},console};vm.createContext(ctx);
vm.runInContext(voc.slice(a,b)+'\n'+R('src/i18n.js')+'\n'+R('src/specdoc.js')+'\n'+R('src/format.js')+'\n;var __css=FMT_CSS;var __v=VERSION;',ctx);
const L={en:{md:'FORMAT.md',html:'format.html',sw:'**English** · [Português](FORMAT.pt.md)',hsw:'English · <a href="formato.html">Português</a>',title:'exercise format',fmt:'format',cp:'copy specification for AI',dl:'download FORMAT.md',ok:'copied ✓',ko:'could not copy'},
 pt:{md:'FORMAT.pt.md',html:'formato.html',sw:'[English](FORMAT.md) · **Português**',hsw:'<a href="format.html">English</a> · Português',title:'formato de exercício',fmt:'formato',cp:'copiar especificação para IA',dl:'descarregar FORMAT.pt.md',ok:'copiada ✓',ko:'não foi possível copiar'}};
for(const lang of ['en','pt']){const l=L[lang];const md0=vm.runInContext('fmtSpec('+JSON.stringify(lang)+')',ctx);const i=md0.indexOf('\n');const md=md0.slice(0,i)+'\n\n'+l.sw+'\n'+md0.slice(i);
 fs.writeFileSync(W(l.md),md);ctx.__md=md0;const h=vm.runInContext('fmtHTML(__md,"")',ctx);
const page=`<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MongeSuite · ${l.title}</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23fff'/%3E%3Cpath d='M17.57 15.09 L3.26 23.35 L3.26 10.46 L17.57 2.20Z' fill='%23bdbdbd' stroke='%23000' stroke-width='1.1' stroke-linejoin='round'/%3E%3Cpath d='M17.57 15.09 L3.26 23.35 L14.43 29.80 L28.74 21.54Z' fill='%23e6e6e6' stroke='%23000' stroke-width='1.1' stroke-linejoin='round'/%3E%3Cpath d='M17.57 15.09L3.26 23.35' stroke='%23000' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400&display=swap" rel="stylesheet">
<style>html,body{margin:0;background:#fff;color:#111;font:300 13px/1.6 'JetBrains Mono',ui-monospace,monospace}
.wrap{display:grid;grid-template-columns:240px minmax(0,1fr);max-width:1180px;margin:0 auto}
aside{position:sticky;top:0;height:100vh;overflow:auto;padding:24px 16px;border-inline-end:1px solid #ddd;box-sizing:border-box}
aside .lg{font-size:12px;margin:0 0 14px}aside .brand{font-size:16px;margin:0 0 2px}aside .v{color:#777;font-size:11px;margin:0 0 14px}
aside button{font:inherit;font-size:12px;background:#111;color:#fff;border:0;padding:6px 10px;cursor:pointer;width:100%;text-align:start;margin:0 0 4px}aside .st{font-size:11px;color:#777;min-height:16px;margin:0 0 14px}
main{padding:28px 40px 80px;min-width:0}a{color:#111}
@media(max-width:780px){.wrap{grid-template-columns:1fr}aside{position:static;height:auto;border:0;border-bottom:1px solid #ddd}aside .toc{display:none}main{padding:20px}}
${ctx.__css}</style></head><body><div class="wrap">
<aside><p class="brand"><a href="./" style="text-decoration:none">MongeSuite</a></p><p class="v">${l.fmt} ${ctx.FMT_VERSION} · app v${ctx.__v}</p><p class="lg">${l.hsw}</p>
<button id="cp">${l.cp}</button><button id="dl">${l.dl}</button><p class="st" id="st"></p>${h.toc}</aside>
<main class="sd">${h.html}</main></div>
<script>const SPEC=${JSON.stringify(md).replace(/</g,'\\u003c')};const st=document.getElementById('st');
document.getElementById('cp').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(SPEC);ok=true}catch(e){const t=document.createElement('textarea');t.value=SPEC;document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(_){}t.remove()}st.textContent=ok?${JSON.stringify(l.ok)}:${JSON.stringify(l.ko)}};
document.querySelectorAll('.toc a').forEach(a=>a.addEventListener('click',()=>{const el=document.querySelector(a.getAttribute('href'));const d=el&&el.nextElementSibling;if(d&&d.tagName==='DETAILS')d.open=true}));document.getElementById('dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([SPEC],{type:'text/markdown'}));a.download=${JSON.stringify(l.md)};document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};</script></body></html>
`;
fs.writeFileSync(W(l.html),page);console.log(l.md,md.length,l.html,page.length)}
