// 0.12.0: passos de GD A — reta × plano pelo método geral; planos tangentes e separatriz.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const W=()=>p.waitForTimeout(200);
await p.click('[data-add="plane"]');await W();const pn=await p.$eval('.ent.sel input[data-f="name"]',e=>e.value);
await p.click('[data-add="line"]');await W();
for(const [k,v] of [['x',6],['y',1],['z',1],['x2',-3],['y2',6],['z2',7]]){await p.fill(`.ent.sel input[data-k="${k}"]`,String(v));}await W();
const rn=await p.$eval('.ent.sel input[data-f="name"]',e=>e.value);
await p.click('[data-add="point"]');await W();await p.selectOption('.ent.sel select[data-f="type"]','interRetaPlano');await W();
await p.selectOption('.ent.sel select[data-r="lA"]',{label:rn});await p.selectOption('.ent.sel select[data-r="pl"]',{label:pn});await W();
console.log('I',await p.$eval('.ent.sel',e=>e.innerText.split('\n').slice(0,2).join(' | ')));
await p.click('.ent.sel [data-pick] .nm');await W();
await p.screenshot({path:OUT+'/g1.png'});
const n=await p.$eval('#step',e=>+e.max);console.log('steps',n);
await p.$eval('#step',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},n-5);await W();await p.screenshot({path:OUT+'/g1b.png',clip:{x:360,y:0,width:627,height:900}});
// sombra com planos tangentes
await p.reload();await p.waitForTimeout(800);
await p.click('[data-add="shadow"]');await W();await p.selectOption('.ent.sel select[data-r="ob"]',{label:'S1'});await W();
await p.selectOption('.ent.sel select[data-r="tg"]','1');await W();await p.selectOption('.ent.sel select[data-r="sepr"]','1');await W();
await p.click('.ent.sel [data-pick] .nm');await W();await p.screenshot({path:OUT+'/g2.png'});
await b.close()})();
