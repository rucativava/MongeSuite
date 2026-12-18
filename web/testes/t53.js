// 0.20.8: secção de cone por plano de topo: geratrizes auxiliares em passos (geratriz em k0, chamada de B, geratriz na outra projeção, chamada de X, X, elipse)
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('#dnad summary');
const sol=process.argv[3]==='cil'?{type:'solid',method:'prism',name:'S',pg:'c',h:7}:{type:'solid',method:'pyramid',name:'S',pg:'c',h:7};
await p.fill('#dna',JSON.stringify({entities:[{type:'point',name:'O',x:0,y:5,z:0},{type:'polygon',method:'circle',name:'c',pl:'@h',ctr:'O',r:3},sol,{type:'plane',method:'perpPFP',name:'θ',x0:+(process.argv[4]||5),af:+(process.argv[5]||35),afo:process.argv[6]||'d'},{type:'section',method:'planeSection',name:'N',so:'S',pl:'θ',keep:'0'}]}));await p.click('[data-undna]');await p.waitForTimeout(700);
console.log(await p.textContent('#dnamsg'));console.log(await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4')).ents?.[3]||Object.keys(JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4'))))));
const st=await p.evaluate(()=>MSDBG.steps().filter(s=>Math.floor(s/100)===4));console.log('passos da secção',st.join(' '));
const all=await p.evaluate(()=>MSDBG.steps().slice());
for(const s of st){const i=all.indexOf(s);await p.evaluate(i=>{const r=document.querySelector('#step');r.value=i+1;r.dispatchEvent(new Event('input',{bubbles:true}))},i);await p.waitForTimeout(250);await p.screenshot({path:OUT+'/'+(process.argv[2]||'sec')+'_'+s+'.png'})}
await b.close()})();
