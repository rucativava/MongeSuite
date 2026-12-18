// 0.16.0: cabeçalho das vistas: modo junto ao título (dupla/tripla; cónica…), parâmetros e enquadrar à direita.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.screenshot({path:OUT+'/vh1.png',clip:{x:360,y:0,width:1080,height:90}});
await p.click('[data-epm="3"]');await p.waitForTimeout(200);await p.click('[data-pm="cav"]');await p.waitForTimeout(300);
await p.screenshot({path:OUT+'/vh2.png',clip:{x:360,y:0,width:1080,height:90}});
await p.setViewportSize({width:1100,height:800});await p.waitForTimeout(300);
await p.screenshot({path:OUT+'/vh3.png',clip:{x:360,y:0,width:740,height:110}});
await p.click('[data-epm="2"]');await p.waitForTimeout(200);
console.log('ppp',await p.$eval('.vtg',e=>e.getAttribute('aria-checked')));
await p.dblclick('.vp[data-v=ep] .t .tt');await p.waitForTimeout(200);console.log('max',await p.$eval('#views',e=>e.className));
await b.close()})();
