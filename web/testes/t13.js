// Requer playwright e three@0.128.0 (npm i three@0.128.0). Os CDN são servidos a partir do pacote local.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require("path").resolve(__dirname,"../index.html")+'');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.screenshot({path:OUT+'/a0.png'});
await p.click('[data-add="shadow"]');await p.waitForTimeout(300);
await p.screenshot({path:OUT+'/a1.png'});
// set rays and sep
await p.selectOption('.ent.sel select[data-r="rays"]','1');await p.waitForTimeout(200);
await p.selectOption('.ent.sel select[data-r="sepr"]','1');await p.waitForTimeout(200);
await p.click('[data-show="pcol"]');await p.click('[data-epm="3"]');await p.waitForTimeout(300);
await p.screenshot({path:OUT+'/a2.png'});
// deselect
await p.click('.ent.sel [data-pick] .nm');await p.waitForTimeout(300);
await p.click('#spbtn');await p.waitForTimeout(300);await p.screenshot({path:OUT+'/a3.png'});
await p.click('[data-vck="persp"]');await p.waitForTimeout(300);await p.screenshot({path:OUT+'/a4.png'});
const n=await p.$eval('#step',e=>+e.max);console.log('steps',n);
await p.$eval('#dnad',e=>e.open=true);await p.waitForTimeout(100);await p.click('[data-dna]');await p.waitForTimeout(300);const code=await p.$eval('#dna',e=>e.value);console.log(code.slice(0,20));
await p.click('[data-clear]');await p.$eval('#dnad',e=>e.open=true);await p.waitForTimeout(100);await p.fill('#dna',code);await p.click('[data-undna]');await p.waitForTimeout(300);console.log(await p.$eval('#dnamsg',e=>e.textContent), await p.$$eval('.ent',x=>x.length));
await p.$eval('#panel',e=>e.scrollTop=e.scrollHeight);await p.screenshot({path:OUT+'/a5.png',clip:{x:0,y:0,width:360,height:900}});
await b.close()})();
