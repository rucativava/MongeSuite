// 0.17.0: dicas próprias em todos os controlos.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
for(const s of ['[data-stepall]','[data-add="section"]','[data-pm="cav"]','#preset']){await p.hover(s);await p.waitForTimeout(600);console.log(s,'→',await p.$eval('#uitip',e=>e.style.display+' | '+e.textContent))}
await p.hover('[data-stepfirst]');await p.waitForTimeout(600);await p.screenshot({path:OUT+'/tt.png',clip:{x:0,y:260,width:360,height:120}});
const n=await p.evaluate(()=>[...document.querySelectorAll('#panel button,#panel select,#panel input,.vh button,.vh input')].filter(e=>e.offsetParent&&!e.title&&!e.dataset.tip).map(e=>e.outerHTML.slice(0,60)));console.log('sem dica',n.length,n.slice(0,8));
await b.close()})();
