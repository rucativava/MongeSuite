// Sombra (planos tangentes, sombra própria), rebatimento dinâmico, reordenar. Requer playwright e three@0.128.0.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-show="pcol"]');
await p.click('[data-add="shadow"]');await p.waitForTimeout(300);
for(const [k,v] of [['rays','1'],['tg','2'],['sepr','1'],['own','1']]){await p.selectOption(`.ent.sel select[data-r="${k}"]`,v);await p.waitForTimeout(150)}
await p.click('.ent.sel [data-pick] .nm');await p.waitForTimeout(200);
await p.screenshot({path:OUT+'/s1.png'});
// rebat dynamic
await p.click('.ent:nth-child(7) [data-pick] .nm');await p.waitForTimeout(200);
await p.$eval('.ent.sel [data-din]',e=>{e.value=45;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(200);
await p.screenshot({path:OUT+'/s2.png',clip:{x:900,y:0,width:600,height:900}});
await p.click('.ent.sel [data-pick] .nm');await p.waitForTimeout(200);
const names=()=>p.$$eval('#ents .ent .nm',x=>x.map(n=>n.textContent).join(','));console.log(await names());
const h=await (await p.$('#ents .ent:nth-child(1) [data-hd]')).boundingBox(),t=await (await p.$('#ents .ent:nth-child(4)')).boundingBox();
await p.mouse.move(h.x+4,h.y+6);await p.mouse.down();await p.mouse.move(h.x+4,t.y+t.height-4,{steps:10});await p.screenshot({path:OUT+'/s3.png',clip:{x:0,y:250,width:360,height:500}});await p.mouse.up();await p.waitForTimeout(300);console.log(await names());
await b.close()})();
