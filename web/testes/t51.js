// 0.20.4: a régua agarra-se a todos os pontos com nome na épura (vértices, V, pontos rebatidos) e aos pés das linhas de chamada na LT.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
for(const pr of (process.argv[2]||'ex,e24a,e24b,t1,t4').split(',')){
await p.selectOption('#preset',pr);await p.click('[data-preset]');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const v=MSDBG.VW.ep,R=v.el.getBoundingClientRect(),cam=v.cam,out=[];let ok=0;
 for(const l of MSDBG.G.ep.userData.lab){if(l.layer!==0||l.edge)continue;const q=l.p.clone().project(cam),mx=(q.x+1)/2*R.width,my=(1-q.y)/2*R.height;if(mx<0||my<0||mx>R.width||my>R.height)continue;
  const s=MSDBG.snap(mx,my,R,cam);const d=Math.hypot(s.x-l.p.x,s.y-l.p.y);if(d<1e-3)ok++;else out.push(l.t+' '+(s.sn||'-')+' '+d.toFixed(2))}
 let lt=0,ltf=0;for(const h of MSDBG.G.ep.userData.snp)if(!h.pt)for(let i=0;i+1<h.P.length;i++){const a=h.P[i],c=h.P[i+1];if((a.y>1e-9&&c.y<-1e-9)||(a.y<-1e-9&&c.y>1e-9)){const t=a.y/(a.y-c.y),X=new THREE.Vector3(a.x+(c.x-a.x)*t,0,0),q=X.clone().project(cam),s=MSDBG.snap((q.x+1)/2*R.width+3,(1-q.y)/2*R.height+2,R,cam);if(Math.hypot(s.x-X.x,s.y)<1e-3)lt++;else ltf++}}
 return ok+' ok; falham: '+out.join(' | ')+' · LT '+lt+' ok, '+ltf+' falham'});console.log(pr,r)}
await b.close()})();
