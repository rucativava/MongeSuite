// 0.20.0: medidas dos segmentos (VG), eixos dos sólidos, régua na épura; ideias do Miguel (GEOMETER).
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('#dnad summary');
const doc='{"entities":[{"type":"point","name":"A","x":4,"y":2,"z":1},{"type":"point","name":"B","x":-3,"y":2,"z":5},{"type":"line","method":"segmentPoints","name":"AB","pA":"A","pB":"B","meas":"1"},{"type":"point","name":"O","x":0,"y":5,"z":0},{"type":"polygon","method":"regular","name":"P","pl":"@h","ctr":"O","n":5,"s":3},{"type":"solid","method":"pyramid","name":"S","pg":"P","h":6},{"type":"point","name":"C","x":-7,"y":4,"z":3},{"type":"solid","method":"sphere","name":"E","ctr":"C","r":2}],"view":{"axes":true}}';
await p.fill('#dna',doc);await p.click('[data-undna]');await p.waitForTimeout(500);console.log(await p.textContent('#dnamsg'));
const labs=()=>p.evaluate(()=>MSDBG.G.ep.userData.lab.map(l=>l.t).filter(t=>/^(\S+ )?\d/.test(t)));console.log('medidas épura',JSON.stringify(await labs()));
const nseg=()=>p.evaluate(()=>MSDBG.G.ep.children.length);const n1=await nseg();
await p.click('[data-show="axes"]');await p.waitForTimeout(300);const n0=await nseg();console.log('eixos: objetos com',n1,'sem',n0,n1>n0?'ok':'FALHA');await p.click('[data-show="axes"]');await p.waitForTimeout(300);
const j=await p.evaluate(()=>fmtJSON(''));console.log('json meas',/"meas": ?"1"/.test(j),'axes',/"axes": ?true/.test(j));
await p.click('[data-ruler]');const r=await p.evaluate(()=>{const v=MSDBG.VW.ep,cam=v.cam,R=v.el.getBoundingClientRect(),g=n=>{const q=new THREE.Vector3(...n).project(cam);return[R.left+(q.x+1)/2*R.width,R.top+(1-q.y)/2*R.height]};return[g([4,-1,0]),g([-3,-5,0])]});
// pontos A₂ e B₂ na épura: (x, -z)
const rul=()=>p.evaluate(()=>JSON.stringify((JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4')).rul||[]).map(([a,b])=>+Math.hypot(a[0]-b[0],a[1]-b[1]).toFixed(3))));
for(const [x,y] of r)await p.mouse.click(x+3,y+2);await p.waitForTimeout(300);console.log('régua',await rul(),'esperado [8.062]');
console.log('opções',await p.$$eval('[data-rsnap]',b=>b.map(x=>x.dataset.rsnap+(x.classList.contains('on')?'■':'□')).join(' ')),'limpar ativo',await p.$eval('[data-rclr]',b=>!b.disabled));
// sem atração a pontos, com grelha: clique perto de A₂ cai na grelha
await p.click('[data-rsnap="p"]');await p.click('[data-rsnap="i"]');await p.click('[data-rsnap="g"]');await p.waitForTimeout(200);
await p.mouse.click(r[0][0]+3,r[0][1]+2);await p.mouse.click(r[0][0]+60,r[0][1]+2);await p.waitForTimeout(300);console.log('grelha',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('mongesuite-web-sketch-v4')).rul[1])));
await p.screenshot({path:OUT+'/t48.png'});
await p.keyboard.press(process.platform==='darwin'?'Meta+z':'Control+z');await p.waitForTimeout(300);console.log('desfazer',await rul());
await p.keyboard.press(process.platform==='darwin'?'Meta+Shift+z':'Control+y');await p.waitForTimeout(300);console.log('refazer',await rul());
await p.click('[data-rclr]');await p.waitForTimeout(300);console.log('limpar',await rul());await p.keyboard.press(process.platform==='darwin'?'Meta+z':'Control+z');await p.waitForTimeout(300);console.log('desfazer limpar',await rul());
await p.keyboard.press('Escape');await p.waitForTimeout(200);console.log('Esc desliga',await p.evaluate(()=>!MSDBG.RUL.on),'linha de opções',!(await p.$('[data-rsnap]')));
await p.evaluate(()=>{const k='mongesuite-web-sketch-v4',o=JSON.parse(localStorage.getItem(k));o.lang='en';localStorage.setItem(k,JSON.stringify(o))});await p.reload();await p.waitForTimeout(800);console.log('en',JSON.stringify(await labs()));
await b.close()})();
