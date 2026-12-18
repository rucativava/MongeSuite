// Línguas: percorre as 16 e verifica erros. Requer playwright e three@0.128.0.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'de-DE'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
console.log('default',await p.$eval('#langsel',e=>e.value));
const L=await p.$$eval('#langsel option',o=>o.map(x=>x.value));
for(const l of L){await p.selectOption('#langsel',l);await p.waitForTimeout(120);await p.click('#ents .ent:nth-child(4) [data-pick] .nm');await p.waitForTimeout(80);const h=await p.$eval('#panel h2',e=>e.textContent);const k=await p.$eval('[data-add="point"]',e=>e.textContent);console.log(l,h,'|',k);if(l==='ar'||l==='el'||l==='hu')await p.screenshot({path:OUT+`/l_${l}.png`,clip:{x:0,y:0,width:360,height:900}});await p.click('#ents .ent:nth-child(4) [data-pick] .nm')}
await b.close()})();
