// 0.17.2: modo preto e branco
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const vis=await p.$eval('#visd',e=>e.open);if(!vis)await p.click('#visd summary');
await p.click('[data-show="pcol"]');await p.waitForTimeout(200);
await p.click('[data-show="bw"]');await p.waitForTimeout(500);console.log('pcol',await p.$eval('[data-show="pcol"]',e=>e.className));await p.screenshot({path:OUT+'/bwp.png',clip:{x:0,y:560,width:360,height:120}});await p.evaluate(()=>document.documentElement.classList.toggle('light'));await p.screenshot({path:OUT+'/bwp2.png',clip:{x:0,y:560,width:360,height:120}});await p.evaluate(()=>document.documentElement.classList.toggle('light'));
console.log('bw',await p.$eval('[data-show="bw"]',e=>e.className+' '+e.title));
const cols=await p.evaluate(()=>{const s=new Set();for(const k in MSDBG.G)MSDBG.G[k].traverse(o=>{if(o.material&&o.material.color&&o.visible)s.add(o.material.color.getHexString())});return [...s]});console.log('cores',cols.join(' '));
await p.screenshot({path:OUT+'/bw.png'});
await p.click('[data-show="bw"]');await p.waitForTimeout(300);await p.screenshot({path:OUT+'/bw0.png'});
await b.close()})();
