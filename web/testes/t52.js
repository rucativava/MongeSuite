// 0.20.7: cone seccionado e rebatido: 8 pontos notáveis = extremos dos eixos maior e menor e pontos a 45°; 1ᵣ e 5ᵣ no eixo maior.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('#dnad summary');
await p.fill('#dna',JSON.stringify({entities:[{type:'point',name:'O',x:0,y:5,z:0},{type:'polygon',method:'circle',name:'c',pl:'@h',ctr:'O',r:3},{type:'solid',method:'pyramid',name:'S',pg:'c',h:7},{type:'plane',method:'perpPFP',name:'θ',x0:5,af:35,afo:'d'},{type:'section',method:'planeSection',name:'N',so:'S',pl:'θ',keep:'0'},{type:'auxiliary',method:'rabatment',name:'Rb',pl:'θ',charn:'h',fg:'N'},{type:'shadow',method:'conventional',name:'Sb',ob:'S',rays:'1',own:'1',sepr:'1',tg:'1'}]}));await p.click('[data-undna]');await p.waitForTimeout(700);
console.log(await p.textContent('#dnamsg'));
console.log('etiquetas ep',await p.evaluate(()=>MSDBG.G.ep.userData.lab.length),'persp',await p.evaluate(()=>MSDBG.G.persp.userData.lab.length),'objetos ep',await p.evaluate(()=>MSDBG.G.ep.children.length),'persp',await p.evaluate(()=>MSDBG.G.persp.children.length));
console.log(await p.evaluate(()=>{const c={};for(const l of MSDBG.G.persp.userData.lab){const k=l.t.replace(/\d+/g,'#');c[k]=(c[k]||0)+1}return JSON.stringify(Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,15))}));
console.log('ᵣ',await p.evaluate(()=>{const L=MSDBG.G.ep.userData.lab.filter(l=>/^\dᵣ$/.test(l.t)).sort((a,b)=>a.t.localeCompare(b.t));const c=L.reduce((s,l)=>s.add(l.p),new THREE.Vector3()).divideScalar(L.length);return L.map(l=>l.t+':'+l.p.distanceTo(c).toFixed(3)).join(' ')}));await p.screenshot({path:OUT+'/'+(process.argv[2]||'cone')+'.png'});await b.close()})();
