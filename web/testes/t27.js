// 0.12.1: exemplos-tutorial no menu de exercícios.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
for(const k of (process.argv[2]||'t1,t2,t3,t4,t5,t6,t7,t8').split(',')){await p.selectOption('#preset',k);await p.click('[data-preset]');await p.waitForTimeout(300);
 const L=await p.$$eval('#ents .ent',l=>l.map(x=>x.innerText.replace(/\n/g,' ').replace(/⋮⋮ /,'')).slice(-1)[0]);const n=await p.$eval('#step',e=>+e.max);
 console.log(k,'steps',n,'|',L);await p.screenshot({path:OUT+`/tu_${k}.png`,clip:{x:360,y:0,width:1140,height:900}})}
await b.close()})();
