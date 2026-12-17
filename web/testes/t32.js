// 0.14.3: painel reorganizado (Exercício, Construção, Criar, Entidades…), sem linha de comando; exemplo base sem o ponto A; pontos da secção numerados.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
console.log('h2',await p.$$eval('#panel h2',l=>l.map(x=>x.textContent).filter(Boolean).join(' | ')));
console.log('cmd',await p.$$eval('#cmd',l=>l.length),'ents',await p.$$eval('.ent .nm',l=>l.map(x=>x.textContent).join(',')));
await p.screenshot({path:OUT+'/panel.png',clip:{x:0,y:0,width:370,height:900}});
const n=await p.$eval('#step',e=>+e.max);for(const i of [n-6,n-5,n-4,n-3]){await p.$eval('#step',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},i);await p.waitForTimeout(150);await p.screenshot({path:OUT+`/sec_${i}.png`,clip:{x:360,y:0,width:600,height:900}})}
console.log('steps',n);await b.close()})();
