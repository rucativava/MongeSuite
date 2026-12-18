// Requer playwright e three@0.128.0 (npm i three@0.128.0). Os CDN são servidos a partir do pacote local.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require("path").resolve(__dirname,"../index.html")+'');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const names=()=>p.$$eval('.ent .nm',x=>x.map(n=>n.textContent).join(','));
console.log('0',await names());
await p.click('[data-add="point"]');await p.waitForTimeout(200);console.log('add',await names());
await p.click('[data-undo]');await p.waitForTimeout(200);console.log('undo',await names());
await p.click('[data-redo]');await p.waitForTimeout(200);console.log('redo',await names());
// drag last to top
const src=await p.$('.ent:last-child [data-hd]'),dst=await p.$('.ent:first-child');const sb=await src.boundingBox(),db=await dst.boundingBox();
await p.mouse.move(sb.x+5,sb.y+5);await p.mouse.down();await p.mouse.move(db.x+50,db.y+5,{steps:8});await p.mouse.up();await p.waitForTimeout(300);console.log('drag',await names());
await p.focus('.ent:nth-child(1) [data-hd]');await p.keyboard.press('ArrowDown');await p.waitForTimeout(200);console.log('key',await names());
await p.click('[data-undo]');await p.waitForTimeout(200);console.log('undo',await names());
await p.click('.ent:nth-child(3) [data-hide]');await p.waitForTimeout(200);
await p.screenshot({path:OUT+'/b1.png',clip:{x:0,y:0,width:360,height:700}});
await b.close()})();
