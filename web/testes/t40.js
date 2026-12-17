// 0.17.0: PDF por impressão (folha A3 vertical, vetorial).
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-stepback]');await p.click('[data-export]');await p.click('[data-eo="p"]');await p.click('[data-ep="A3"]');console.log('title',await p.$eval('#extitle',e=>e.value));
await p.evaluate(()=>{window.print=()=>{};});await p.click('[data-fmt="pdf"]');await p.waitForTimeout(300);
await p.emulateMedia({media:'print'});await p.pdf({path:OUT+'/ex.pdf',preferCSSPageSize:true,printBackground:true});
await b.close()})();
