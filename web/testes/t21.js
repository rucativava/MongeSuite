// 0.9.6: sentido do arrasto (o ponto segue o rato), reset mantém o zoom, sem sombra automática.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const scr=(x,y,z)=>p.evaluate(([x,y,z])=>{const v=new THREE.Vector3(x,y,z).project(MSDBG.VW.persp.cam);return [v.x,v.y]},[x,y,z]);
for(const [m,pt] of [['cav',[0,-10,0]],['mil',[8,8,0]]]){await p.click(`[data-pm="${m}"]`);await p.waitForTimeout(200);
 const vp=await (await p.$('.vp[data-v=persp]')).boundingBox();await p.mouse.move(vp.x+300,vp.y+500);await p.mouse.wheel(0,-300);await p.waitForTimeout(200);
 const z0=await p.evaluate(()=>MSDBG.VW.persp.cam.zoom);
 const a=await scr(...pt);await p.mouse.move(vp.x+300,vp.y+500);await p.mouse.down();await p.mouse.move(vp.x+340,vp.y+500,{steps:5});await p.mouse.up();await p.waitForTimeout(200);const c=await scr(...pt);
 await p.click(`[data-pm="${m}"]`);await p.waitForTimeout(200);const z1=await p.evaluate(()=>MSDBG.VW.persp.cam.zoom);
 console.log(m,'drag right: point dx',(c[0]-a[0]).toFixed(3),'zoom',z0.toFixed(2),'→',z1.toFixed(2),await p.$eval('.vp[data-v=persp] .t',e=>e.textContent))}
await p.click('[data-add="shadow"]');await p.waitForTimeout(300);await p.screenshot({path:OUT+'/nosh.png',clip:{x:360,y:0,width:620,height:900}});
await b.close()})();
