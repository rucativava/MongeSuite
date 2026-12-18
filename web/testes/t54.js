// 0.20.9: copiar JSON põe o exercício em JSON legível na caixa e reabre igual
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json'));const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900},locale:process.argv[2]||'pt-PT',permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('#dnad summary');console.log('botões',await p.$$eval('#dnad button',B=>B.map(x=>x.textContent).join(' | ')));
await p.click('[data-copyjson]');await p.waitForTimeout(300);const j=await p.inputValue('#dna');console.log(await p.textContent('#dnamsg'));console.log(j.slice(0,160));
const n0=JSON.parse(j).entities.length;await p.click('[data-undna]');await p.waitForTimeout(500);await p.click('[data-copyjson]');await p.waitForTimeout(300);const j2=await p.inputValue('#dna');await p.click('[data-dna]');await p.waitForTimeout(300);console.log('curto',(await p.inputValue('#dna')).slice(0,8));await p.click('[data-undna]');await p.waitForTimeout(400);console.log(await p.textContent('#dnamsg'));console.log('entidades',n0,'igual',j===j2,'clip',(await p.evaluate(()=>navigator.clipboard.readText()))===j2);await p.mouse.move(900,500);await p.waitForTimeout(400);await p.locator('#dnad').screenshot({path:'/tmp/claude-0/dnad.png'});await b.close()})();
