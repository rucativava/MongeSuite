// 0.9.4: letras nos vértices, arrastar na cavaleira/militar, sombra atrás do sólido transparente.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-add="shadow"]');await p.waitForTimeout(200);
await p.selectOption('.ent.sel select[data-r="ob"]',{label:'S1'});await p.waitForTimeout(200);await p.click('.ent.sel [data-pick] .nm');
await p.click('#ents .ent:nth-child(2) [data-pick] .nm');await p.click('.ent.sel [data-vlon]');await p.waitForTimeout(150);await p.fill('.ent.sel [data-vl]','A B C D E');await p.waitForTimeout(150);await p.click('.ent.sel [data-pick] .nm');
await p.click('#ents .ent:nth-child(3) [data-pick] .nm');await p.click('.ent.sel [data-vlon]');await p.waitForTimeout(150);console.log('ph',await p.$eval('.ent.sel [data-vl]',e=>e.placeholder));await p.click('.ent.sel [data-pick] .nm');
await p.$eval('#op',e=>{e.value=30;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(250);
await p.screenshot({path:OUT+'/v1.png'});
for(const m of['cav','mil']){await p.click(`[data-pm="${m}"]`);await p.waitForTimeout(200);const vp=await (await p.$('.vp[data-v=persp]')).boundingBox();
 await p.mouse.move(vp.x+300,vp.y+500);await p.mouse.down();await p.mouse.move(vp.x+360,vp.y+460,{steps:6});await p.mouse.up();await p.waitForTimeout(300);
 console.log(m,await p.$eval('.vp[data-v=persp] .t',e=>e.textContent));await p.screenshot({path:OUT+`/v_${m}.png`,clip:{x:930,y:0,width:570,height:900}})}
const code=await p.evaluate(()=>{return localStorage.getItem('mongesuite-web-sketch-v4').length});console.log('saved',code);
await b.close()})();
