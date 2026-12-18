// 0.20.2: a régua agarra-se a pontos não declarados (vértice da base no PHP, pé da linha de chamada na LT); botões da régua em coluna.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();const {chromium}=require('playwright');const W=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+W+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('#dnad summary');
await p.fill('#dna','{"entities":[{"type":"point","name":"O","x":0,"y":5,"z":0},{"type":"polygon","method":"regular","name":"P","pl":"@h","ctr":"O","n":5,"s":4},{"type":"solid","method":"pyramid","name":"S","pg":"P","h":6}]}');await p.click('[data-undna]');await p.waitForTimeout(500);
await p.click('[data-ruler]');await p.waitForTimeout(200);
const pr=(v)=>p.evaluate(v=>{const c=MSDBG.VW.ep,R=c.el.getBoundingClientRect(),q=new THREE.Vector3(...v).project(c.cam);return[R.left+(q.x+1)/2*R.width,R.top+(1-q.y)/2*R.height]},v);
// vértice da base no PHP (x,-y): ponto não declarado; pé da chamada na LT
const g=await p.evaluate(()=>MSDBG.geo(JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4')).ents[1].id).pts.map(q=>[q.x,q.y,q.z]));const A=g[0];
const a=await pr([A[0],A[1],0]),l=await pr([A[0],0,0]);await p.mouse.click(a[0]+4,a[1]+3);await p.mouse.click(l[0]+4,l[1]-3);await p.waitForTimeout(300);
console.log('vértice → pé na LT',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4')).rul)),'esperado',A[0].toFixed(3),A[1].toFixed(3),'→',A[0].toFixed(3),0,'dist',A[1].toFixed(3));
;
console.log('coluna',await p.$$eval('.rcol button',b=>b.length));await p.screenshot({path:OUT+'/t49.png',clip:{x:360,y:0,width:600,height:900}});await b.close()})();
