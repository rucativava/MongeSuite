// 0.12.2: ordem de GD passo a passo no tutorial reta × sólido (t4).
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const k=process.argv[2]||'t4';await p.selectOption('#preset',k);await p.click('[data-preset]');await p.waitForTimeout(300);
const n=await p.$eval('#step',e=>+e.max);console.log('steps',n);
for(let i=0;i<=n;i++){await p.$eval('#step',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},i);await p.waitForTimeout(120);
 const t=await p.$eval('#stepl',e=>e.innerText).catch(()=>'');console.log(i,t);await p.screenshot({path:OUT+`/st_${k}_${String(i).padStart(2,'0')}.png`,clip:{x:360,y:0,width:1140,height:900}})}
await b.close()})();
