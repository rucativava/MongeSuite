// 0.21.2: botão duplicar entre o olho e o caixote
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:process.argv[2]||'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const names=()=>p.$$eval('#ents .ent .nm',N=>N.map(n=>n.textContent).join(' '));console.log('antes',await names());
await p.click('#ents .ent >> nth=0 >> [data-dup]');await p.waitForTimeout(300);console.log('depois',await names());
await p.click('#ents .ent >> nth=0 >> [data-dup]');await p.waitForTimeout(300);console.log('outra vez',await names());
await p.click('[data-undo]');await p.waitForTimeout(300);console.log('desfazer',await names());
const r=await p.$$eval('#ents .ent >> nth=0',()=>0).catch(()=>0);
const bx=await p.evaluate(()=>{const e=document.querySelector('#ents .ent');const q=s=>e.querySelector(s).getBoundingClientRect();return[q('[data-hide]').x,q('[data-dup]').x,q('[data-del]').x,e.getBoundingClientRect().right,q('[data-del]').right].map(Math.round)});console.log('olho,dup,lixo,cartão',bx.join(' '));
await p.locator('#ents .ent >> nth=1').screenshot({path:OUT+'/t56_card.png'});await b.close()})();
