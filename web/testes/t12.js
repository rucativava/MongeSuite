// Requer playwright e three@0.128.0 (npm i three@0.128.0). Os CDN são servidos a partir do pacote local.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require("path").resolve(__dirname,"../index.html")+'');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.fill('#dna',process.argv[2]);await p.click('[data-undna]');await p.waitForTimeout(400);
await p.click('[data-show="pcol"]');await p.waitForTimeout(200);
const n=await p.$eval('#step',e=>+e.max);console.log('steps',n);
await p.click('[data-vck="persp"]');
for(const k of [...Array(n+1).keys()].slice(1)){await p.$eval('#step',(e,k)=>{e.value=k;e.dispatchEvent(new Event('input',{bubbles:true}))},k);await p.waitForTimeout(150);console.log(k,await p.$eval('#stepv',e=>e.textContent));await p.screenshot({path:OUT+`/st${k}.png`,clip:{x:360,y:0,width:1140,height:900}})}
await p.click('[data-vck="persp"]');await p.click('.ent:nth-child(3) [data-pick] .nm');await p.waitForTimeout(200);await p.$eval('#panel',e=>e.scrollTop=230);await p.screenshot({path:OUT+'/pn.png',clip:{x:0,y:0,width:360,height:900}});
await b.close()})();
