// Requer playwright e three@0.128.0 (npm i three@0.128.0). Os CDN são servidos a partir do pacote local.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require("path").resolve(__dirname,"../index.html")+'');await p.waitForTimeout(800);
await p.selectOption('#preset','e24b');await p.click('[data-preset]');await p.waitForTimeout(300);
const before=await p.$$eval('.ent .sm',e=>e.map(x=>x.textContent).join('|'));
await p.$eval('#dnad',e=>e.open=true);await p.waitForTimeout(100);await p.click('[data-dna]');await p.waitForTimeout(300);const code=await p.$eval('#dna',e=>e.value);console.log(code.length,code,await p.$eval('#dnamsg',e=>e.textContent));
await p.click('[data-clear]');await p.$eval('#dnad',e=>e.open=true);await p.waitForTimeout(100);await p.fill('#dna',code);await p.click('[data-undna]');await p.waitForTimeout(400);
const after=await p.$$eval('.ent .sm',e=>e.map(x=>x.textContent).join('|'));console.log(before===after,after,await p.$eval('#dnamsg',e=>e.textContent));
await p.fill('#dna','MS1.abc');await p.click('[data-undna]');await p.waitForTimeout(300);console.log(await p.$eval('#dnamsg',e=>e.textContent));
await p.$eval('#dna',e=>e.scrollIntoView());await p.screenshot({path:OUT+'/dna.png',clip:{x:0,y:0,width:400,height:900}});
await b.close()})();
