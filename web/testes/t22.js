// 0.9.8: invisíveis na perspetiva, planos só no 1.º diedro, hover com valores declarados, eixo x com origem.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.screenshot({path:OUT+'/h0.png'});
// hover over A1 in the épura: find its screen position
const pos=await p.evaluate(()=>{const v=MSDBG.VW.ep,H=MSDBG.G.ep.userData.hov.filter(h=>h.pt&&h.e===0);const r=v.el.getBoundingClientRect();return H.map(h=>{const q=h.P[0].clone().project(v.cam);return[r.left+(q.x+1)/2*r.width,r.top+(1-q.y)/2*r.height]})});
console.log('A targets',pos.length);await p.mouse.move(pos[0][0]+1,pos[0][1]+1);await p.waitForTimeout(200);
console.log('tip',await p.$eval('#hovtip',e=>e.style.display+' | '+e.innerText.replace(/\n/g,' / ')));
await p.screenshot({path:OUT+'/h1.png'});
await b.close()})();
