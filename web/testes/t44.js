// 0.18.0: espessura por entidade (fina, normal, média, grossa) no popover da cor; passa no código do exercício.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const mx=()=>p.evaluate(()=>{let m=0;MSDBG.G.ep.traverse(o=>{if(o.material&&o.material.linewidth&&o.visible)m=Math.max(m,o.material.linewidth)});return +m.toFixed(2)});
console.log('antes',await mx());
const sw=(await p.$$('.ent [data-sw]'));await sw[sw.length-1].click();await p.waitForTimeout(200);
await (await p.$('.pal')).scrollIntoViewIfNeeded();await (await p.$('.ent:has(.pal)')).screenshot({path:OUT+'/lw1.png'});
await p.click('[data-lwv="2.4"]');await p.waitForTimeout(300);console.log('grossa',await mx());
const n=await p.$$eval('[data-lwv]',a=>a.map(x=>x.className).join(','));console.log('botões',n);
await p.click('#dnad summary');await p.waitForTimeout(150);await p.click('[data-dna]');await p.waitForTimeout(300);
const code=await p.evaluate(()=>{const ta=document.querySelector('#dna');return ta&&ta.value});console.log('código',code?code.slice(0,20)+'…':'(sem)');
if(code){await p.click('[data-clear]').catch(()=>{});await p.waitForTimeout(200);console.log('limpo',await mx());await p.fill('#dna',code);await p.click('[data-undna]');await p.waitForTimeout(400);await p.evaluate(()=>{});const v=await p.evaluate(()=>0);console.log('reaberto',await mx())}
await p.screenshot({path:OUT+'/lw2.png'});
await b.close()})();
