// 0.14.2: Sobre numa janela a meio do ecrã (o que é, o que não é, o que faz, aviso, direitos) em todas as línguas.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-about]');await p.waitForTimeout(150);console.log('pt',await p.$$eval('#aboutm h3',l=>l.map(x=>x.textContent).join(' | ')));
await p.screenshot({path:OUT+'/about.png'});await p.keyboard.press('Escape');console.log('esc',await p.$$eval('#aboutm',l=>l.length));
for(const l of ['en','de','ar','zh','ja']){await p.selectOption('#langsel',l);await p.waitForTimeout(120);await p.click('[data-about]');console.log(l,await p.$eval('[data-about]',e=>e.textContent),'|',await p.$$eval('#aboutm h3',x=>x.length),'|',await p.$eval('.foot .sub',e=>e.textContent.slice(0,40)));await p.click('#aboutm .x')}
console.log('closed',await p.$$eval('#aboutm',l=>l.length));await b.close()})();
