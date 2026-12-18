// Gera src/specdoc.js (texto de src/spec.md), FORMAT.md e formato.html. Corre antes de juntar o index.html.
const fs=require('fs'),vm=require('vm'),path=require('path');const W=f=>path.join(__dirname,'..',f),R=f=>fs.readFileSync(W(f),'utf8');
fs.writeFileSync(W('src/specdoc.js'),'/* gerado por tools/spec.js a partir de src/spec.md: não editar */\nvar FMT_DOC='+JSON.stringify(R('src/spec.md'))+';\n');
const voc=R('src/vocab.js'),a=voc.indexOf('const T={'),b=voc.indexOf('const P_=');
const ctx={navigator:{languages:['pt']},console};vm.createContext(ctx);
vm.runInContext(voc.slice(a,b)+'\n'+R('src/i18n.js')+'\n'+R('src/specdoc.js')+'\n'+R('src/format.js')+'\n;var __md=fmtSpec();var __h=fmtHTML(__md,"");var __css=FMT_CSS;var __v=VERSION;',ctx);
fs.writeFileSync(W('FORMAT.md'),ctx.__md);
const page=`<!DOCTYPE html>
<html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MongeSuite · formato de exercício</title>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400&display=swap" rel="stylesheet">
<style>html,body{margin:0;background:#fff;color:#111;font:300 13px/1.6 'JetBrains Mono',ui-monospace,monospace}
.wrap{display:grid;grid-template-columns:240px minmax(0,1fr);max-width:1180px;margin:0 auto}
aside{position:sticky;top:0;height:100vh;overflow:auto;padding:24px 16px;border-inline-end:1px solid #ddd;box-sizing:border-box}
aside .brand{font-size:16px;margin:0 0 2px}aside .v{color:#777;font-size:11px;margin:0 0 14px}
aside button{font:inherit;font-size:12px;background:#111;color:#fff;border:0;padding:6px 10px;cursor:pointer;width:100%;text-align:start;margin:0 0 4px}aside .st{font-size:11px;color:#777;min-height:16px;margin:0 0 14px}
main{padding:28px 40px 80px;min-width:0}a{color:#111}
@media(max-width:780px){.wrap{grid-template-columns:1fr}aside{position:static;height:auto;border:0;border-bottom:1px solid #ddd}aside .toc{display:none}main{padding:20px}}
${ctx.__css}</style></head><body><div class="wrap">
<aside><p class="brand"><a href="./" style="text-decoration:none">MongeSuite</a></p><p class="v">formato ${ctx.FMT_VERSION} · app v${ctx.__v}</p>
<button id="cp">copiar especificação para IA</button><button id="dl">descarregar FORMAT.md</button><p class="st" id="st"></p>${ctx.__h.toc}</aside>
<main class="sd">${ctx.__h.html}</main></div>
<script>const SPEC=${JSON.stringify(ctx.__md).replace(/</g,'\\u003c')};const st=document.getElementById('st');
document.getElementById('cp').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(SPEC);ok=true}catch(e){const t=document.createElement('textarea');t.value=SPEC;document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(_){}t.remove()}st.textContent=ok?'copiada ✓':'não foi possível copiar'};
document.querySelectorAll('.toc a').forEach(a=>a.addEventListener('click',()=>{const el=document.querySelector(a.getAttribute('href'));const d=el&&el.nextElementSibling;if(d&&d.tagName==='DETAILS')d.open=true}));document.getElementById('dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([SPEC],{type:'text/markdown'}));a.download='FORMAT.md';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};</script></body></html>
`;
fs.writeFileSync(W('formato.html'),page);console.log('FORMAT.md',ctx.__md.length,'formato.html',page.length);
