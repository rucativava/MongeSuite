// 0.17.0: exportação (janela, SVG, DXF).
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir(),fs=require('fs');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT'});
p.on('pageerror',e=>console.log('ERR',e.message,e.stack.split('\n').slice(0,3).join(' | ')));
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-export]');await p.waitForTimeout(200);await p.screenshot({path:OUT+'/exm.png'});
const [svg,dxf]=await p.evaluate(()=>{const sh=exSheet();return[exSVG(sh),exDXF(sh)]});fs.writeFileSync(OUT+'/ex.svg',svg);fs.writeFileSync(OUT+'/ex.dxf',dxf);console.log('svg',svg.length,'dxf',dxf.length);
const dl=p.waitForEvent('download');await p.click('[data-fmt="svg"]');const d=await dl;console.log('download',d.suggestedFilename());
await p.screenshot({path:OUT+'/view.png'});
const q=await b.newPage({viewport:{width:1188,height:840}});await q.setContent('<body style="margin:0">'+svg.replace('width="297mm" height="210mm"','width="1188" height="840"')+'</body>');await q.waitForTimeout(300);await q.screenshot({path:OUT+'/exsvg.png'});
await b.close()})();
