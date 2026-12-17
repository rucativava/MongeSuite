// Vistas: PPP na épura, axonometrias, separador. Requer playwright e three@0.128.0.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-epm="3"]');await p.waitForTimeout(200);
await p.$eval('#pxr',e=>{e.value=-6;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(200);
await p.screenshot({path:OUT+'/v1.png'});
for(const m of ['iso','cav','mil']){await p.click(`[data-pm="${m}"]`);await p.waitForTimeout(300);await p.screenshot({path:OUT+`/v_${m}.png`,clip:{x:900,y:0,width:600,height:900}})}
const sp=await p.$('#split');const bb=await sp.boundingBox();await p.mouse.move(bb.x+5,bb.y+300);await p.mouse.down();await p.mouse.move(bb.x-200,bb.y+300,{steps:6});await p.mouse.up();await p.waitForTimeout(200);
await p.click('#spbtn');await p.waitForTimeout(300);await p.screenshot({path:OUT+'/v2.png'});
await p.$eval('#op',e=>{e.value=90;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(200);await p.screenshot({path:OUT+'/v3.png'});
await b.close()})();
