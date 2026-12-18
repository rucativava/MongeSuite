// 0.13.0: paleta com neutros, outra cor (seletor nativo) e recentes; código do exercício guarda hex.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('.ent .sw');await p.waitForTimeout(150);
console.log('swatches',await p.$$eval('.pal [data-col]',l=>l.length),'other',await p.$$eval('.pal [data-colx]',l=>l.length));
await p.screenshot({path:OUT+'/pal1.png',clip:{x:0,y:0,width:360,height:500}});
await p.click('.pal [data-col="12"]');await p.waitForTimeout(150);console.log('black',await p.$eval('.ent .sw',e=>e.style.background));
await p.click('.ent .sw');await p.$eval('.pal [data-colx]',e=>{e.value='#ff8800';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
console.log('custom',await p.$eval('.ent .sw',e=>e.style.background));
await p.click('.ent .sw');await p.waitForTimeout(150);console.log('recent',await p.$$eval('.pal [data-colr]',l=>l.map(x=>x.dataset.colr)),'label',await p.$eval('.pal .cx',e=>e.title));
await p.screenshot({path:OUT+'/pal2.png',clip:{x:0,y:0,width:360,height:500}});
const st=await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('mongesuite'));const s=JSON.parse(localStorage.getItem(k));return JSON.stringify([s.ents[0].c,s.crec])});console.log('state',st);
await b.close()})();
