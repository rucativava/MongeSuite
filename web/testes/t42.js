// 0.17.2: enquadrar na perspetiva, em cada modo.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const st=()=>p.evaluate(()=>{const c=MSDBG.VW.persp.cam,t=MSDBG.VW.persp.ctl.target;return [c.position.toArray().map(v=>+v.toFixed(1)).join(','),+c.zoom.toFixed(2),t.toArray().map(v=>+v.toFixed(1)).join(',')].join(' | ')});
const bx=await p.$eval('.vp[data-v=persp]',e=>{const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
for(const m of ['con','iso','cav','mil']){await p.click(`[data-pm="${m}"]`);await p.waitForTimeout(200);
 const a=await st();
 await p.mouse.move(bx.x,bx.y);await p.mouse.wheel(0,600);await p.waitForTimeout(150);
 await p.mouse.move(bx.x,bx.y);await p.mouse.down({button:'right'});await p.mouse.move(bx.x+120,bx.y+60,{steps:6});await p.mouse.up({button:'right'});
 if(m==='con'||m==='iso'){await p.mouse.down();await p.mouse.move(bx.x+200,bx.y+20,{steps:6});await p.mouse.up()}
 await p.waitForTimeout(400);const b1=await st();
 await p.click('.vp[data-v=persp] [data-reset]');await p.waitForTimeout(600);const c=await st();
 console.log(m,'\n  ini',a,'\n  mov',b1,'\n  fit',c);
 await p.screenshot({path:OUT+`/fit_${m}.png`,clip:{x:360,y:0,width:1080,height:900}})}
await b.close()})();
