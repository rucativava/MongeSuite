// 0.19.0: formato aberto (JSON com cabeçalho opcional, lista solta, texto curto), MS1., ficheiro, exportar JSON e voltar a abrir.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'pt-PT',acceptDownloads:true,permissions:['clipboard-read','clipboard-write']});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('#dnad summary');
const st=()=>p.evaluate(()=>{const S_=JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4'));return S_.ents.map(e=>e.name+':'+e.k+'/'+e.type+(e.v.lw&&e.v.lw!==1?'*'+e.v.lw:'')+(e.hide?'(h)':'')).join(' ')});
const geoOK=()=>p.evaluate(()=>{const S_=JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4'));return S_.ents.map(e=>MSDBG.geo(e.id)?1:0).join('')});
const open=async(txt,label)=>{await p.fill('#dna',txt);await p.click('[data-undna]');await p.waitForTimeout(400);console.log('['+label+']',await st(),'| geo',await geoOK(),'|',(await p.textContent('#dnamsg')).slice(0,240))};
let txt;for(const fn of ['FORMAT.md','FORMAT.pt.md']){const spec=fs.readFileSync(require('path').resolve(__dirname,'../'+fn),'utf8');const blocks=[...spec.matchAll(/~~~json\n([\s\S]*?)~~~/g)].map(m=>m[1]).filter(b=>/"entities"/.test(b));const tx=spec.match(/## 13\.[\s\S]*?~~~\n([\s\S]*?)~~~/)[1];
for(let i=0;i<blocks.length;i++)await open(blocks[i],fn+' spec '+(i+1));await open(tx,fn+' texto');txt=tx}
await open('[{"type":"point","name":"A","x":1,"y":2,"z":3},{"type":"Ponto","name":"B","X":"4,5","y":1,"z":2,},]','lista solta + vírgulas');
await open("```json\n{entities:[ // comentário\n {type:'point',name:'A',x:1,y:2,z:3},{type:'line',method:'TWOPOINTS',name:'r',pA:'A',pB:'Z'},{type:'cubo',name:'q'},{type:'plane',name:'π',method:'ramp',yh:3,zf:5,'x-cor':1,foo:2}]}\n```",'json solto + erros');
await open(txt,'texto');
await open('reta r = A B\nA(1;2;3)\nB(-2;3;4) espessura=grossa\nlinha s = A B\nplano θ = rampa 4 5\nI = s ∩ θ cor=#ff0000','texto pt + erros');
const code=await p.evaluate(()=>{document.querySelector('[data-dna]').click();return 0});await p.waitForTimeout(400);const ms=await p.inputValue('#dna');await open('[]','vazio');await open(ms,'MS1');
// export JSON and reopen
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-savejson]')]);const fp=OUT+'/ex.json';await dl.saveAs(fp);const js=fs.readFileSync(fp,'utf8');console.log('json',dl.suggestedFilename(),js.length,js.split('\n').slice(0,12).join('\n'));
const before=await st();await p.click('[data-clear]').catch(()=>{});await p.waitForTimeout(200);
await p.setInputFiles('#fmtfile',fp);await p.waitForTimeout(500);const after=await st();console.log('ida e volta',before===after?'igual':'DIFERENTE\n'+before+'\n'+after);
// preset round trip through JSON
for(const pr of ['ex','t4','t13','t16']){await p.selectOption('#preset',pr);await p.click('[data-preset]');await p.waitForTimeout(300);const b0=await st();const j=await p.evaluate(()=>fmtJSON?1:0).catch(()=>0);
 const [d2]=await Promise.all([p.waitForEvent('download'),p.click('[data-savejson]')]);await d2.saveAs(OUT+'/p.json');await p.setInputFiles('#fmtfile',OUT+'/p.json');await p.waitForTimeout(400);console.log('preset',pr,b0===await st()?'igual':'DIFERENTE')}
await p.click('[data-about]');await p.waitForTimeout(200);await p.click('[data-copyspec]');await p.waitForTimeout(300);const clip=await p.evaluate(()=>navigator.clipboard.readText());console.log('spec copiada',clip.length,clip.slice(0,40));
await p.screenshot({path:OUT+'/fmt_about.png'});
await b.close()})();
