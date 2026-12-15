// 0.9.1: sombra com truncagem e cor própria, opacidade, PPP, órbita isométrica.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-add="shadow"]');await p.waitForTimeout(200);
await p.selectOption('.ent.sel select[data-r="ob"]',{label:'S1'});await p.waitForTimeout(200);
await p.click('.ent.sel [data-pick] .nm');
await p.click('#ents .ent:nth-child(6) [data-pick] .nm');await p.selectOption('.ent.sel select[data-r="keep"]','2');await p.waitForTimeout(200);await p.click('.ent.sel [data-pick] .nm');
await p.$eval('#op',e=>{e.value=40;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(200);
await p.screenshot({path:OUT+'/w1.png'});
await p.click('[data-pm="iso"]');await p.waitForTimeout(200);const vp=await (await p.$('.vp[data-v=persp]')).boundingBox();
await p.mouse.move(vp.x+300,vp.y+400);await p.mouse.down();await p.mouse.move(vp.x+380,vp.y+420,{steps:6});await p.mouse.up();await p.waitForTimeout(400);
console.log(await p.$eval('.vp[data-v=persp] .t',e=>e.textContent));
await p.screenshot({path:OUT+'/w2.png',clip:{x:900,y:0,width:600,height:900}});
await b.close()})();
