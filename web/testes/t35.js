// 0.16.0: barra lateral clara/escura (sol e lua), papel sempre branco; guardado no navegador.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-theme=light]');await p.waitForTimeout(300);
await p.screenshot({path:OUT+'/dark.png'});
await p.$eval('#panel',e=>e.scrollTop=900);await p.waitForTimeout(200);await p.screenshot({path:OUT+'/dark2.png',clip:{x:0,y:0,width:360,height:900}});
await p.reload();await p.waitForTimeout(800);console.log('persist',await p.evaluate(()=>document.documentElement.className));
await b.close()})();
