// 0.19.1: especificação em janela própria (índice, scroll), ligação junto ao código e no Sobre.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('#dnad summary');await p.screenshot({path:OUT+'/spec0.png',clip:{x:0,y:80,width:360,height:260}});
await p.click('#panel [data-spec]');await p.waitForTimeout(300);console.log('aberta',!!await p.$('#specm'),await p.$$eval('#specm .toc a',a=>a.length),'secções');
await p.screenshot({path:OUT+'/spec1.png'});
await p.click('#specm .toc a:nth-child(7)');await p.waitForTimeout(200);await p.screenshot({path:OUT+'/spec2.png'});
const last=await p.$$('#specm .toc a');await last[last.length-2].click();await p.waitForTimeout(200);await p.screenshot({path:OUT+'/spec3.png'});
await p.keyboard.press('Escape');console.log('fechada',!await p.$('#specm'));
await p.click('[data-about]');await p.click('#aboutm [data-spec]');await p.waitForTimeout(200);console.log('pelo Sobre',!!await p.$('#specm'),!await p.$('#aboutm'));
await p.setViewportSize({width:412,height:860});await p.waitForTimeout(300);await p.screenshot({path:OUT+'/spec4.png'});
await b.close()})();
