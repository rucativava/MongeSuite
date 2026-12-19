// 0.21.5: reta × esfera — secção por π como círculo (centro Q e compasso), sem 32 pontos
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
const CODE='MS1.VY5BasMwFETv8taTItlSFtqlpd22e-OFcB1qCFaQTWgTfKhepGcqUrMpfJjNmzf_xoVgxYnQ7azq9WIkdJ2VEa-IIaX8vqAbnwQjvgheXAl-k5Xp1TVy4hkxLscxx4JmghPDmglYNrUVbIvzDTHHlziM9i7d2QdfvfuSSyLQsMnUjpMVGXEZ8zoN8VRK5wOBFnF-rAMirv-WvBrx8434SHm6pnn9K8YjwZk73rLJyfbq9vLiqXimeR1zIdOhviFSmXBs8jJ9v_0C';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const op=await p.$('details:has(#dna)');if(op)await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>{if(d.querySelector('#dna'))d.open=true}));
await p.evaluate(c=>{const t=document.querySelector('#dna');t.value=c;t.dispatchEvent(new Event('input',{bubbles:true}))},CODE);await p.click('[data-undna]',{force:true});await p.waitForTimeout(800);
console.log('ents',await p.$$eval('#ents .ent .nm',x=>x.map(y=>y.textContent).join(',')));
await p.screenshot({path:OUT+'/t60.png'});await b.close()})();
