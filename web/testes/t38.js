// 0.16.0: transporte da construção (início, anterior, reproduzir, seguinte, fim).
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT',colorScheme:'dark'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const sv=()=>p.$eval('#stepv',e=>e.textContent);
await p.click('[data-stepfirst]');await p.waitForTimeout(150);console.log('first',await sv());
await p.click('[data-stepfwd]');await p.click('[data-stepfwd]');await p.waitForTimeout(150);console.log('fwd2',await sv());
await p.click('[data-stepback]');await p.waitForTimeout(150);console.log('back',await sv());
await p.click('[data-play]');await p.waitForTimeout(1500);console.log('playing',await sv(),await p.$eval('[data-play]',e=>e.className));
await p.screenshot({path:OUT+'/tp.png',clip:{x:0,y:220,width:360,height:150}});
await p.click('[data-play]');await p.click('[data-stepall]');await p.waitForTimeout(150);console.log('end',await sv());
await b.close()})();
