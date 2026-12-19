// 0.21.4: cartão separado em geometria / estilo; "incluir nas sombras"
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const ent=n=>p.locator('#ents .ent',{hasText:n}).first();
const names=await p.$$eval('#ents .ent .nm',x=>x.map(y=>y.textContent));console.log('ents',names.join(','));
await ent('S1').locator('.nm').click();await p.waitForTimeout(300);
console.log('h4',await p.$$eval('.ent.sel h4.ch',x=>x.map(y=>y.textContent).join('|')));
await p.locator('.ent.sel').screenshot({path:OUT+'/t59_solid.png'});
await p.click('[data-add=shadow]');await p.waitForTimeout(400);const sh=(await p.$$eval('#ents .ent .nm',x=>x.map(y=>y.textContent))).find(n=>/^Sb/.test(n));if(sh){if(!await p.$('.ent.sel'))await ent(sh).locator('.nm').click();await p.waitForTimeout(300);
 console.log('sombra estilo:',await p.$$eval('.ent.sel h4.ch:last-of-type ~ .grid label',x=>x.map(y=>y.textContent.trim().slice(0,20)).join('|')));await p.locator('.ent.sel').screenshot({path:OUT+'/t59_shadow.png'})}
await b.close()})();
