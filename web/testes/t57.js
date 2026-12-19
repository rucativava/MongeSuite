// 0.21.3: Vistas em caixas (Épura, PPP, Perspetiva); nunca as duas vistas desligadas
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const st=()=>p.$$eval('.vws button',B=>B.map(x=>(x.classList.contains('on')?'■':'□')+x.textContent+(x.disabled?'(x)':'')).join(' | '));
const vis=()=>p.evaluate(()=>[...document.querySelectorAll('.vp')].map(v=>v.offsetWidth>0?1:0).join(''));
console.log('início',await st(),await vis());
await p.click('[data-vck=persp]');await p.waitForTimeout(300);console.log('sem persp',await st(),await vis());
await p.click('[data-vck=ep]',{force:true});await p.waitForTimeout(300);console.log('tentar desligar épura',await st());
await p.click('.vws [data-epm]');await p.waitForTimeout(300);console.log('PPP',await st(),await p.evaluate(()=>JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4')).show.ppp));
await p.click('[data-vck=persp]');await p.waitForTimeout(300);await p.click('[data-vck=ep]');await p.waitForTimeout(300);console.log('só persp',await st(),await vis());
await p.click('[data-vck=ep]');await p.waitForTimeout(300);console.log('ambas',await st(),await vis());
await p.locator('.vws').screenshot({path:OUT+'/t57.png'});await b.close()})();
