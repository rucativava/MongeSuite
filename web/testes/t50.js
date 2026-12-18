// 0.20.3: régua dinâmica: depois do 1.º clique, segue o cursor com marcações e a distância; marcador de atração.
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
const a=await pr([0,-6,0]),c=await pr([3.11,3.62,0]);await p.mouse.move(a[0]+3,a[1]+2);await p.mouse.click(a[0]+3,a[1]+2);await p.mouse.move(c[0]+40,c[1]+20,{steps:5});await p.mouse.move(c[0]+3,c[1]+3,{steps:5});await p.waitForTimeout(300);
console.log('hov',await p.evaluate(()=>{const h=MSDBG.RUL.hov;return h&&[h.x.toFixed(2),h.y.toFixed(2),h.sn].join(' ')}));
await p.screenshot({path:OUT+'/t50.png',clip:{x:360,y:0,width:600,height:900}});await b.close()})();
