// Gera FORMAT.md e formato.html a partir de fmtSpec() (src/format.js), com o vocabulário de src/vocab.js e src/i18n.js.
const fs=require('fs'),vm=require('vm'),path=require('path');const R=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const voc=R('src/vocab.js'),a=voc.indexOf('const T={'),b=voc.indexOf('const P_=');
const ctx={navigator:{languages:['en']},console};vm.createContext(ctx);
vm.runInContext(voc.slice(a,b)+'\n'+R('src/i18n.js')+'\n'+R('src/format.js')+'\n;var __out=fmtSpec();var __v=VERSION;',ctx);
const md=ctx.__out;fs.writeFileSync(path.join(__dirname,'..','FORMAT.md'),md);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const inl=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
let h='',inCode=false,list=0;const L=md.split('\n');
const close=()=>{while(list>0){h+='</ul>';list--}};
for(const l of L){if(l.startsWith('```')){if(inCode){h+='</code></pre>';inCode=false}else{close();h+='<pre><code>';inCode=true}continue}
 if(inCode){h+=esc(l)+'\n';continue}
 let m=l.match(/^(#{1,3}) (.*)$/);if(m){close();const n=m[1].length,id=m[2].toLowerCase().replace(/[^a-z0-9]+/g,'-');h+=`<h${n} id="${id}">${inl(m[2])}</h${n}>`;continue}
 m=l.match(/^(\s*)(?:- |\d+\. )(.*)$/);if(m){const d=m[1].length?2:1;while(list<d){h+='<ul>';list++}while(list>d){h+='</ul>';list--}h+='<li>'+inl(m[2])+'</li>';continue}
 if(!l.trim()){close();continue}close();h+='<p>'+inl(l)+'</p>'}
close();
const page=`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MongeSuite · formato de exercício</title>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400&display=swap" rel="stylesheet">
<style>body{margin:0;background:#fff;color:#000;font:300 14px/1.55 'JetBrains Mono',ui-monospace,monospace}main{max-width:860px;margin:0 auto;padding:28px 20px 60px}
h1,h2,h3,b{font-weight:400}h1{font-size:22px}h2{font-size:15px;margin-top:34px;padding-top:10px;border-top:1px solid #000;text-transform:uppercase;letter-spacing:.06em}h3{font-size:14px;margin-top:22px}
pre{background:#f2f2f0;padding:12px;overflow:auto;font-size:12px;line-height:1.45}code{font-family:inherit;font-size:.95em}li{margin:2px 0}ul ul{margin:2px 0 6px}a{color:#000}
.top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 14px;border:1px solid #000;margin:18px 0}.top button{font:inherit;background:#000;color:#fff;border:0;padding:6px 12px;cursor:pointer}.top span{color:#555;font-size:12px}
.pt{color:#333}</style></head><body><main>
<p><a href="./">MongeSuite</a> · v${ctx.__v}</p>
<div class="pt"><p>Formato aberto para escrever exercícios de Geometria Descritiva fora da MongeSuite, à mão ou com uma IA. Para usar com uma IA: carrega no botão, cola o texto na conversa e junta o enunciado. A resposta (um bloco JSON) cola-se no código do exercício, ou guarda-se como .json e arrasta-se para a página.</p></div>
<div class="top"><button id="cp">copiar especificação para IA / copy spec for AI</button><span id="st"></span></div>
${h}
</main><script>const SPEC=${JSON.stringify(md).replace(/</g,'\\u003c')};document.getElementById('cp').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(SPEC);ok=true}catch(e){const t=document.createElement('textarea');t.value=SPEC;document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(_){}t.remove()}document.getElementById('st').textContent=ok?'copiada ✓ / copied ✓':'—'}</script></body></html>
`;
fs.writeFileSync(path.join(__dirname,'..','formato.html'),page);console.log('FORMAT.md',md.length,'formato.html',page.length);
