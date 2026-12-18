// 0.10.1: resultados da interseção usados noutras entidades (ponto médio de X e Y).
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const W=()=>p.waitForTimeout(200);
await p.click('[data-add="line"]');await W();
for(const [k,v] of [['x',4],['y',4],['z',-2],['x2',-2],['y2',4],['z2',9]]){await p.fill(`.ent.sel input[data-k="${k}"]`,String(v));}await W();
const rn=await p.$eval('.ent.sel input[data-f="name"]',e=>e.value);
await p.click('[data-add="section"]');await W();console.log('types',await p.$$eval('.ent.sel select[data-f="type"] option',o=>o.map(x=>x.value).join(',')));
await p.selectOption('.ent.sel select[data-r="oA"]',{label:rn});await W();await p.selectOption('.ent.sel select[data-r="oB"]',{label:'S1'});await W();
const cn=await p.$eval('.ent.sel input[data-f="name"]',e=>e.value);
await p.click('[data-add="point"]');await W();await p.selectOption('.ent.sel select[data-f="type"]','medio');await W();
const op=await p.$$eval('.ent.sel select[data-r="pA"] option',o=>o.map(x=>x.textContent));console.log('pA opts',op.join(','));
await p.selectOption('.ent.sel select[data-r="pA"]',{label:cn+' · X'});await W();await p.selectOption('.ent.sel select[data-r="pB"]',{label:cn+' · Y'});await W();
console.log('M',await p.$eval('.ent.sel',e=>e.innerText.split('\n').slice(0,3).join(' | ')));
await p.click('.ent.sel [data-pick] .nm');await W();
console.log('list',await p.$$eval('#ents .ent',l=>l.slice(-3).map(x=>x.innerText.replace(/\n/g,' ')).join(' || ')));
// DNA round trip
await p.click('[data-copy]').catch(()=>{});await W();
await p.screenshot({path:OUT+'/m1.png'});
await b.close()})();
