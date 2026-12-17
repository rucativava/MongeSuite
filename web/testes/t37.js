// 0.16.0: toque (Pixel) nos botões do cabeçalho das vistas.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Pixel 7'],locale:'pt-PT'});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.screenshot({path:OUT+'/px.png'});
for(const sel of ['.vtg','[data-pm="iso"]','.vb .fit']){const bb=await (await p.$(sel)).boundingBox();const top=await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e?e.tagName+'.'+e.className+(e.closest('button')?' in '+e.closest('button').outerHTML.slice(0,40):''):'none'},[bb.x+bb.width/2,bb.y+bb.height/2]);
 await p.tap(sel);await p.waitForTimeout(300);console.log(sel,JSON.stringify(bb),'top:',top,'| on?',await p.$$eval(sel,a=>a.length?a[0].className:"(trocado)"))}
await b.close()})();
