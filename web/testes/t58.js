// 0.21.3: espessura e preenchimento no cartão (botões com amostras)
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const ent=n=>p.locator('#ents .ent',{hasText:n}).first();
await ent('S1').locator('.nm').click();await p.waitForTimeout(300);
await p.click('.ent.sel [data-lwv="2.4"]');await p.waitForTimeout(200);await p.click('.ent.sel [data-wfv="1"]');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4'));const e=s.ents.find(x=>x.name==='S1');return 'lw '+e.v.lw+' wf '+e.v.wf}));
console.log('selects wf',await p.$$eval('.ent.sel select[data-f=wf]',x=>x.length),'quadro da cor sem espessura',await p.$$eval('.pal .lws',x=>x.length));
await p.locator('.ent.sel').screenshot({path:OUT+'/t58_solid.png'});await p.click('[data-theme=dark]');await p.waitForTimeout(200);await p.locator('.ent.sel').screenshot({path:OUT+'/t58_dark.png'});await p.click('[data-theme=light]');
await ent('O').locator('.nm').click();await p.waitForTimeout(300);console.log('ponto: preenchimento?',await p.$$eval('.ent.sel .wfs',x=>x.length),'espessura',await p.$$eval('.ent.sel .lws',x=>x.length));
await b.close()})();
