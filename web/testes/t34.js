// 0.15.0: nome MongeSuite, subtítulo curto, língua no cabeçalho (código; lista com os nomes).
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
console.log(await p.title(),'|',await p.$eval('h1',e=>e.innerText.replace(/\n/g,' ')),'|',await p.$eval('#panel > p.sub',e=>e.textContent));
await p.screenshot({path:OUT+'/head.png',clip:{x:0,y:0,width:370,height:200}});
await p.selectOption('#langsel','el');await p.waitForTimeout(150);console.log(await p.$eval('h1 .lng span',e=>e.textContent),'|',await p.$eval('#panel > p.sub',e=>e.textContent),'|',await p.$$eval('#panel h2',l=>l.map(x=>x.textContent).filter(Boolean).length));
await b.close()})();
