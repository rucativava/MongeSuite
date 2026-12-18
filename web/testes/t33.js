// 0.14.4: o rebatimento dinâmico roda também o outro traço do plano.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('.ent:last-child [data-pick]');await p.waitForTimeout(200);
for(const v of [100,60,20]){await p.$eval('[data-din]',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);await p.waitForTimeout(200);await p.screenshot({path:OUT+`/dyn_${v}.png`,clip:{x:960,y:0,width:540,height:900}})}
console.log('ok');await b.close()})();
