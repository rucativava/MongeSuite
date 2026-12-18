// 0.9.3: opacidade também na épura; cursor da abcissa do PPP com largura fixa.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-epm="3"]');await p.waitForTimeout(200);
const w=[];for(const v of[3,2.5,2,0,-1,-1.5]){await p.$eval('#pxr',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);w.push(await p.$eval('#pxv',e=>e.textContent+'@'+e.getBoundingClientRect().width.toFixed(1)+'/'+document.querySelector('#pxr').getBoundingClientRect().x.toFixed(1)))}console.log(w.join(' '));
for(const o of[100,30]){await p.$eval('#op',(e,o)=>{e.value=o;e.dispatchEvent(new Event('input',{bubbles:true}))},o);await p.waitForTimeout(250);await p.screenshot({path:OUT+`/ep${o}.png`,clip:{x:360,y:0,width:570,height:900}})}
await b.close()})();
