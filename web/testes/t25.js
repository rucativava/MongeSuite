// 0.11.0: painel reorganizado (Mostrar / Aparência / Vistas), controlos da vista dentro dela.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const st=async()=>(await p.$$eval('.vws button',l=>l.map(x=>(x.dataset.vck||'ppp')+(x.classList.contains('on')?'+':'-')).join(' ')));
await p.click('[data-vck="persp"]');await p.waitForTimeout(200);console.log(await st());
await p.click('[data-vck="persp"]');await p.click('[data-vck="ep"]');await p.waitForTimeout(200);console.log(await st());
await p.click('[data-vck="ep"]');await p.waitForTimeout(200);console.log(await st());
await p.$eval('#fold',e=>{e.value=40;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(200);
await p.click('.vp[data-v=persp] [data-reset]');await p.waitForTimeout(200);
await p.$eval('#panel',e=>e.scrollTop=1400);await p.waitForTimeout(200);
await p.screenshot({path:OUT+'/p1.png'});
await b.close()})();
