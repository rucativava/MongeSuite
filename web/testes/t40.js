// 0.17.0: PDF vetorial gerado (jsPDF + svg2pdf, fonte JetBrains Mono) e DXF; requer npm i jspdf@2.5.1 svg2pdf.js@2.2.3 @expo-google-fonts/jetbrains-mono em NP.
const PKG=process.env.THREE_PKG||require('path').dirname(require.resolve('three/package.json')),OUT=process.env.OUT||require('os').tmpdir(),NP=process.env.NP||'/home/claude/npmpdf/node_modules/';const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900},locale:'pt-PT',acceptDownloads:true});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.route(/cdnjs.*three.min.js/,r=>r.fulfill({path:PKG+'/build/three.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*three@0\.128\.0\/(examples\/js\/.*\.js)/,r=>{const m=r.request().url().match(/three@0\.128\.0\/(examples\/js\/.*\.js)/);r.fulfill({path:PKG+'/'+m[1],contentType:'text/javascript'})});await p.route(/fonts\./,r=>r.abort());
await p.route(/jsdelivr.*jspdf@/,r=>r.fulfill({path:NP+'jspdf/dist/jspdf.umd.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*svg2pdf/,r=>r.fulfill({path:NP+'svg2pdf.js/dist/svg2pdf.umd.min.js',contentType:'text/javascript'}));
await p.route(/jsdelivr.*expo-google-fonts/,r=>r.fulfill({path:NP+'@expo-google-fonts/jetbrains-mono/300Light/JetBrainsMono_300Light.ttf',contentType:'font/ttf',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.click('[data-export]');
for(const f of ['pdf','dxf']){const dl=p.waitForEvent('download',{timeout:20000});await p.click(`[data-fmt="${f}"]`);const d=await dl;await d.saveAs(OUT+'/out.'+f);console.log(f,d.suggestedFilename())}
await b.close()})();
