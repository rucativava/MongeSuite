// 0.21.0: traços só no 1.º diedro (tro), legendas fora dos sólidos, preenchimento branco (wf), yz / y′z′
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const run=async(tag,tro,wf,px)=>{if(!(await p.evaluate(()=>document.querySelector('#dnad').open)))await p.click('#dnad summary');
await p.fill('#dna',JSON.stringify({view:{ppp:px!=null},entities:[{type:'point',name:'O',x:0,y:4,z:0},{type:'polygon',method:'regular',name:'ABCDE',pl:'@h',ctr:'O',n:5,s:4,a:10,wf},{type:'solid',method:'pyramid',name:'S',pg:'ABCDE',h:7,wf},{type:'point',name:'Q',x:3,y:7,z:1},{type:'point',name:'R',x:-4,y:7,z:4},{type:'point',name:'T',x:0,y:0,z:5.5},{type:'plane',method:'threePoints',name:'α',pA:'Q',pB:'R',pC:'T',tro},{type:'section',method:'planeSection',name:'N',so:'S',pl:'α',keep:'0',wf}]}));
await p.click('[data-undna]');await p.waitForTimeout(700);console.log(tag,await p.textContent('#dnamsg'));
console.log(' fig',await p.evaluate(()=>{const g=MSDBG.geo(8);return g&&g.fig?g.fig.length:0}));console.log(' etiquetas',await p.evaluate(()=>MSDBG.G.ep.userData.lab.filter(l=>/^[hfp]α$|y/.test(l.t)).map(l=>l.t+'@'+l.p.x.toFixed(1)+','+l.p.y.toFixed(1)).join(' ')));
await p.screenshot({path:OUT+'/t55_'+tag+'.png'})};
await run('base','0','0',null);await run('fino','1','0',null);await run('branco','0','1',null);await run('ppp0','0','0',0);await p.evaluate(()=>{const r=document.querySelector('#pxr');if(r){r.value=3;r.dispatchEvent(new Event('input',{bubbles:true}))}});await p.waitForTimeout(400);console.log('ppp desl',await p.evaluate(()=>MSDBG.G.ep.userData.lab.filter(l=>/y/.test(l.t)).map(l=>l.t+'@'+l.p.x.toFixed(1)).join(' ')));await p.screenshot({path:OUT+'/t55_ppp3.png'});
await b.close()})();
