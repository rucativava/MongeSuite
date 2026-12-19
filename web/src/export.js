/* ---------- exportação vetorial (PDF por impressão, SVG, DXF) ---------- */
const PAPER={A4:[210,297],A3:[297,420],A2:[420,594],Letter:[215.9,279.4]};
const EXSITE='pedroazambujavarela.net/mongesuite';
let EXO={views:null,paper:'A4',or:'l',title:''};
const xe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n2=v=>+v.toFixed(2);
// câmara da vista k com a proporção da caixa (como em frame())
function exCam(k,asp){const v=VW[k],c=v.cam.clone();
 if(c.isOrthographicCamera){const H0=k==='ep'?12.5:12;c.left=-H0*asp;c.right=H0*asp;c.top=H0;c.bottom=-H0}else c.aspect=asp;
 c.updateMatrixWorld(true);c.updateProjectionMatrix();if(v.shear){c.projectionMatrix.multiply(v.shear)}c.layers.mask=v.cam.layers.mask;return c}
// desenho vetorial de uma vista numa caixa (mm): devolve primitivas em mm
function vecView(k,bx){const v=VW[k],cam=exCam(k,bx.w/bx.h),Hpx=Math.max(50,v.el.clientHeight||600),kk=bx.h/Hpx,tmp=new V(),out=[],masks={};
 const P=(p,mw)=>{tmp.copy(p);if(mw)tmp.applyMatrix4(mw);tmp.project(cam);return[bx.x+(tmp.x+1)/2*bx.w,bx.y+(1-tmp.y)/2*bx.h,tmp.z]};
 const sp=k==='persp',sun=new V(1,.6,1.2).normalize();let ord=0;
 const walk=o=>{if(!o.visible)return;
  if(o.geometry&&o.material&&o.layers.test(cam.layers)){const m=o.material,g=o.geometry,mw=o.matrixWorld,ro=o.renderOrder||0;ord++;
   if(m.colorWrite===false){if(m.stencilRef){const a=g.attributes.position,L=[];for(let i=0;i<a.count;i+=3){L.push([0,1,2].map(j=>P(tmp.set(a.getX(i+j),a.getY(i+j),a.getZ(i+j)).clone(),mw)))}(masks[m.stencilRef]=masks[m.stencilRef]||[]).push(...L)}}
   else if(o.isLine2||o.isLineSegments2){const s=g.attributes.instanceStart,e=g.attributes.instanceEnd;if(!s)return walkC(o);
    const st=m.stencilWrite&&m.stencilFuncMask?{bit:m.stencilRef,inv:m.stencilFunc===THREE.EqualStencilFunc}:null;
    let cur=null;const flush=()=>{if(cur&&cur.pts.length>1)out.push(cur);cur=null};
    for(let i=0;i<s.count;i++){const a=P(new V(s.getX(i),s.getY(i),s.getZ(i)),mw),b=P(new V(e.getX(i),e.getY(i),e.getZ(i)),mw);
     if(a[2]>1||b[2]>1||a[2]<-1&&b[2]<-1){flush();continue}
     const last=cur&&cur.pts[cur.pts.length-1];if(last&&Math.hypot(last[0]-a[0],last[1]-a[1])<1e-4)cur.pts.push(b);else{flush();cur={t:'l',pts:[a,b],c:'#'+m.color.getHexString(),o:m.opacity,w:m.linewidth*kk,d:!!m.dashed,ro,ord,st}}}
    flush()}
   else if(o.isPoints){const a=g.attributes.position;for(let i=0;i<a.count;i++){const q=P(new V(a.getX(i),a.getY(i),a.getZ(i)),mw);if(q[2]<=1)out.push({t:'p',x:q[0],y:q[1],z:q[2],r:m.size*kk/2,c:'#'+m.color.getHexString(),o:m.opacity,ro:ro+.5,ord})}}
   else if(o.isMesh){const a=g.attributes.position,ix=g.index,n=ix?ix.count:a.count,lam=m.isMeshLambertMaterial,op=lam?(S.opa??100)/100:m.opacity;if(op<.003)return walkC(o);
    const nm=new THREE.Matrix3().getNormalMatrix(mw),A=new V(),Bv=new V(),C=new V();
    for(let i=0;i<n;i+=3){const id=j=>ix?ix.getX(i+j):i+j;A.set(a.getX(id(0)),a.getY(id(0)),a.getZ(id(0)));Bv.set(a.getX(id(1)),a.getY(id(1)),a.getZ(id(1)));C.set(a.getX(id(2)),a.getY(id(2)),a.getZ(id(2)));
     let col='#'+m.color.getHexString();if(lam){const nn=Bv.clone().sub(A).cross(C.clone().sub(A)).applyMatrix3(nm).normalize();const sh=Math.min(1,.62+.5*Math.abs(nn.dot(sun)));col='#'+new THREE.Color(sh,sh,sh).getHexString()}
     const q=[A,Bv,C].map(p=>P(p,mw));if(q.some(z=>z[2]>1))continue;out.push({t:'f',pts:q,c:col,o:op,ro,ord,lam})}}}
  walkC(o)},walkC=o=>{for(const c of o.children)walk(c)};
 G[k].updateMatrixWorld(true);walkC(G[k]);
 // ordem: épura = ordem de desenho; perspetiva = do mais longe para o mais perto (pintor)
 const zz=it=>it.t==='l'?it.pts.reduce((s,p)=>s+p[2],0)/it.pts.length:it.t==='f'?(it.pts[0][2]+it.pts[1][2]+it.pts[2][2])/3:it.z;
 if(sp)out.sort((a,b)=>(a.ro<0)!==(b.ro<0)?a.ro-b.ro:(a.ro>=20)!==(b.ro>=20)?a.ro-b.ro:a.ro<0?a.ord-b.ord:zz(b)-zz(a));
 else out.sort((a,b)=>a.ro-b.ro||a.ord-b.ord);
 // legendas (como drawLabels)
 const items=[];for(const l of G[k].userData.lab){if(l.layer===1&&!sp)continue;if(!stepOK(l.st))continue;const q=l.p.clone().project(cam);
  if(l.edge){let X=bx.x+(q.x+1)/2*bx.w,Y=bx.y+(1-q.y)/2*bx.h;if(Y<bx.y||Y>bx.y+bx.h)continue;X=Math.max(bx.x+6*kk,Math.min(bx.x+bx.w-30*kk,X));items.push({x:X,y:Y,z:-2,t:l.t,c:l.c,a:1});continue}
  if(q.z>1||q.x<-1.05||q.x>1.05||q.y<-1.05||q.y>1.05)continue;let tk=null;if(l.tick){const q2=l.p.clone().add(new V(1,0,0)).project(cam),dx=(q2.x-q.x)*bx.w,dy=-(q2.y-q.y)*bx.h,nn=Math.hypot(dx,dy)||1;tk=[-dy/nn,dx/nn]}
  items.push({x:bx.x+(q.x+1)/2*bx.w,y:bx.y+(1-q.y)/2*bx.h,z:q.z,t:l.t,c:l.c,a:l.a||1,tk})}
 items.sort((a,b)=>a.z-b.z);const grp=[];for(const it of items){const gg=grp.find(gg=>Math.hypot(gg.x-it.x,gg.y-it.y)<3*kk);if(gg){if(!gg.t.includes(it.t))gg.t.push(it.t)}else grp.push({...it,t:[it.t]})}
 const LP=labPlace(k,grp,p=>{const q=p.clone().project(cam);return[bx.x+(q.x+1)/2*bx.w,bx.y+(1-q.y)/2*bx.h]},S.fs*kk,kk,bx);const labs=grp.map((gg,gi)=>({x:gg.z===-2||gg.tk?gg.x+5*kk:LP[gi].x,y:gg.z===-2||gg.tk?gg.y-3*kk:LP[gi].y,s:gg.t.join(' ≡ '),c:typeof gg.c==='number'?'#'+new THREE.Color(gg.c).getHexString():gg.c,a:gg.a,tk:gg.tk?{x:gg.x,y:gg.y,dx:gg.tk[0]*S.fs*.45*kk,dy:gg.tk[1]*S.fs*.45*kk}:null}));
 return{prims:out,labs,masks,fs:S.fs*kk,kk,bx}}
function exTitleOf(k){const t=tr();return k==='ep'?`${t.v_ep} · PHP · PFP${S.show.ppp?' · PPP':''}`:(S.pm==='con'?t.v_persp:`${t.v_axo} · ${t.pm[S.pm]}`)}
// composição da folha
function exSheet(){const[a,b]=PAPER[EXO.paper]||PAPER.A4,W=EXO.or==='l'?Math.max(a,b):Math.min(a,b),H=EXO.or==='l'?Math.min(a,b):Math.max(a,b),m=10,foot=11,top=5,
 vw=EXO.views||(S.lay==='ep'?'ep':S.lay==='persp'?'persp':'both'),ks=vw==='both'?['ep','persp']:[vw],gap=6,area={x:m,y:m+top,w:W-2*m,h:H-2*m-foot-top},bxs={};
 if(ks.length===1)bxs[ks[0]]=area;else if(EXO.or==='l'){const s=S.lay==='v'?.5:(S.split||.55),w1=(area.w-gap)*s;bxs.ep={x:area.x,y:area.y,w:w1,h:area.h};bxs.persp={x:area.x+w1+gap,y:area.y,w:area.w-gap-w1,h:area.h}}
 else{const h1=(area.h-gap)*.5;bxs.ep={x:area.x,y:area.y,w:area.w,h:h1};bxs.persp={x:area.x,y:area.y+h1+gap,w:area.w,h:area.h-gap-h1}}
 const views=ks.map(k=>({k,title:exTitleOf(k),...vecView(k,bxs[k])}));
 const t=tr(),d=new Date(),date=d.toLocaleDateString(S.lang==='pt'?'pt-PT':S.lang,{year:'numeric',month:'2-digit',day:'2-digit'}),n=STEPS.length,kst=S.step==null?n:S.step,
  rights=(ABOUT[S.lang]||ABOUT.en)[11],title=(EXO.title||'').trim(),stepl=kst<n?stepTxt(kst):'';
 return{W,H,m,views,foot:{y:H-m,title,stepl,date,rights,site:EXSITE}}}
function exSVG(sh){const{W,H}=sh,L=[];let cid=0;
 L.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${n2(W)}mm" height="${n2(H)}mm" viewBox="0 0 ${n2(W)} ${n2(H)}" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="300"><rect width="${n2(W)}" height="${n2(H)}" fill="#fff"/>`);
 for(const v of sh.views){const b=v.bx,id='c'+(cid++),defs=[];
  defs.push(`<clipPath id="${id}"><rect x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${n2(b.h)}"/></clipPath>`);
  for(const bit in v.masks){const poly=v.masks[bit].map(T=>`M${T.map(p=>n2(p[0])+' '+n2(p[1])).join('L')}Z`).join('');
   defs.push(`<clipPath id="${id}i${bit}"><path d="${poly}"/></clipPath><mask id="${id}o${bit}" maskUnits="userSpaceOnUse" x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${n2(b.h)}"><rect x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${n2(b.h)}" fill="#fff"/><path d="${poly}" fill="#000"/></mask>`)}
  L.push(`<defs>${defs.join('')}</defs><g clip-path="url(#${id})" stroke-linecap="round" stroke-linejoin="round">`);
  for(const p of v.prims){
   if(p.t==='f')L.push(`<path d="M${p.pts.map(q=>n2(q[0])+' '+n2(q[1])).join('L')}Z" fill="${p.c}"${p.o<1?` fill-opacity="${n2(p.o)}"`:''}${p.lam?` stroke="${p.c}" stroke-width="0.05"${p.o<1?` stroke-opacity="${n2(p.o)}"`:''}`:''}/>`);
   else if(p.t==='p')L.push(`<circle cx="${n2(p.x)}" cy="${n2(p.y)}" r="${n2(Math.max(.25,p.r))}" fill="${p.c}"${p.o<1?` fill-opacity="${n2(p.o)}"`:''}/>`);
   else{const st=p.st&&v.masks[p.st.bit]?(p.st.inv?` clip-path="url(#${id}i${p.st.bit})"`:` mask="url(#${id}o${p.st.bit})"`):'';
    L.push(`<path d="M${p.pts.map(q=>n2(q[0])+' '+n2(q[1])).join('L')}" fill="none" stroke="${p.c}" stroke-width="${n2(Math.max(.08,p.w))}"${p.o<1?` stroke-opacity="${n2(p.o)}"`:''}${p.d?` stroke-dasharray="${n2(1.1*v.kk/0.2)} ${n2(.8*v.kk/0.2)}"`:''}${st}/>`)}}
  for(const l of v.labs){if(l.tk)L.push(`<path d="M${n2(l.tk.x-l.tk.dx)} ${n2(l.tk.y-l.tk.dy)}L${n2(l.tk.x+l.tk.dx)} ${n2(l.tk.y+l.tk.dy)}" stroke="${l.c}" stroke-width="${n2(1.2*v.kk)}"/>`);
   {const tt=xe(l.s).replace(/ᵣ/g,`<tspan font-size="${n2(v.fs*.7)}" dy="${n2(v.fs*.18)}">r</tspan><tspan dy="${n2(-v.fs*.18)}"></tspan>`);
    L.push(`<text x="${n2(l.x)}" y="${n2(l.y)}" font-size="${n2(v.fs)}" fill="#fff" fill-opacity=".75" stroke="#fff" stroke-width="${n2(v.fs*.18)}" stroke-opacity=".75" stroke-linejoin="round">${tt}</text><text x="${n2(l.x)}" y="${n2(l.y)}" font-size="${n2(v.fs)}" fill="${l.c}"${l.a<1?` fill-opacity="${n2(l.a)}"`:''}>${tt}</text>`)}}
  L.push(`</g><rect x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${n2(b.h)}" fill="none" stroke="#000" stroke-width="0.2"/><text x="${n2(b.x+2)}" y="${n2(b.y+4)}" font-size="2.6" fill="#000">${xe(v.title)}</text>`)}
 const f=sh.foot,y=f.y,m=sh.m;
 L.push(`<path d="M${m} ${n2(y-8)}H${n2(W-m)}" stroke="#000" stroke-width="0.2"/>`);
 L.push(`<text x="${m}" y="${n2(y-4.2)}" font-size="3.2" fill="#000">MongeSuite${f.title?' · '+xe(f.title):''}</text><text x="${m}" y="${n2(y-.6)}" font-size="2.2" fill="#555">${xe(f.site)}${f.stepl?' · '+xe(f.stepl):''}</text>`);
 L.push(`<text x="${n2(W-m)}" y="${n2(y-4.2)}" font-size="2.6" fill="#000" text-anchor="end">${xe(f.date)}</text><text x="${n2(W-m)}" y="${n2(y-.6)}" font-size="2.2" fill="#555" text-anchor="end">${xe(f.rights)}</text></svg>`);
 return L.join('\n')}
// DXF R12 (mm, y para cima): linhas, pontos e textos; camadas por cor
function exDXF(sh){const{H}=sh,E=[],lay=new Map(),aci=hex=>{const c=new THREE.Color(hex),r=c.r,g=c.g,b=c.b,mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx-mn<.12)return mx>.8?7:mx>.55?9:mx>.3?8:7;const h=new THREE.Color(hex).getHSL({}).h*360;const T=[[0,1],[30,30],[60,2],[90,70],[120,3],[180,4],[210,150],[240,5],[270,190],[300,6],[330,230],[360,1]];let best=1,d=1e9;for(const[a,i]of T){const dd=Math.abs(a-h);if(dd<d){d=dd;best=i}}return best};
 const L=hex=>{const n='C'+hex.replace('#','').toUpperCase();if(!lay.has(n))lay.set(n,aci(hex));return n},Y=y=>n2(H-y);
 const tx=s=>[...s].map(ch=>ch.charCodeAt(0)>126?'\\U+'+ch.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'):ch).join('');
 const clip=(a,b,bx)=>{let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1],P=[-dx,dx,-dy,dy],Q=[a[0]-bx.x,bx.x+bx.w-a[0],a[1]-bx.y,bx.y+bx.h-a[1]];for(let i=0;i<4;i++){if(Math.abs(P[i])<1e-12){if(Q[i]<0)return null;continue}const r=Q[i]/P[i];if(P[i]<0){if(r>t1)return null;if(r>t0)t0=r}else{if(r<t0)return null;if(r<t1)t1=r}}return[[a[0]+t0*dx,a[1]+t0*dy],[a[0]+t1*dx,a[1]+t1*dy]]};
 for(const v of sh.views){const b=v.bx;
  for(const p of v.prims){if(p.t==='l'){if(p.st&&p.st.inv)continue;const ly=L(p.c);for(let i=0;i<p.pts.length-1;i++){const s=clip(p.pts[i],p.pts[i+1],b);if(!s)continue;E.push(`0\nLINE\n8\n${ly}\n${p.d?'6\nDASHED\n':''}10\n${n2(s[0][0])}\n20\n${Y(s[0][1])}\n30\n0\n11\n${n2(s[1][0])}\n21\n${Y(s[1][1])}\n31\n0`)}}
   else if(p.t==='p'&&p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)E.push(`0\nCIRCLE\n8\n${L(p.c)}\n10\n${n2(p.x)}\n20\n${Y(p.y)}\n30\n0\n40\n${n2(Math.max(.25,p.r))}`)}
  for(const l of v.labs)if(l.x>=b.x&&l.x<=b.x+b.w&&l.y>=b.y&&l.y<=b.y+b.h)E.push(`0\nTEXT\n8\n${L(l.c)}\n10\n${n2(l.x)}\n20\n${Y(l.y)}\n30\n0\n40\n${n2(v.fs*.72)}\n1\n${tx(l.s)}`);
  E.push(`0\nPOLYLINE\n8\nMOLDURA\n66\n1\n70\n1\n10\n0\n20\n0\n30\n0`+[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]].map(q=>`\n0\nVERTEX\n8\nMOLDURA\n10\n${n2(q[0])}\n20\n${Y(q[1])}\n30\n0`).join('')+`\n0\nSEQEND\n8\nMOLDURA`);
  E.push(`0\nTEXT\n8\nMOLDURA\n10\n${n2(b.x+2)}\n20\n${Y(b.y+4)}\n30\n0\n40\n1.9\n1\n${tx(v.title)}`)}
 const f=sh.foot,m=sh.m;lay.set('MOLDURA',7);
 E.push(`0\nTEXT\n8\nMOLDURA\n10\n${m}\n20\n${Y(f.y-4.2)}\n30\n0\n40\n2.3\n1\n${tx('MongeSuite'+(f.title?' · '+f.title:''))}`,`0\nTEXT\n8\nMOLDURA\n10\n${m}\n20\n${Y(f.y-.6)}\n30\n0\n40\n1.6\n1\n${tx(f.site+(f.stepl?' · '+f.stepl:''))}`,`0\nTEXT\n8\nMOLDURA\n10\n${m}\n20\n${Y(f.y+3)}\n30\n0\n40\n1.6\n1\n${tx(f.date+' · '+f.rights)}`);
 const lt=`0\nTABLE\n2\nLTYPE\n70\n2\n0\nLTYPE\n2\nCONTINUOUS\n70\n0\n3\nSolid line\n72\n65\n73\n0\n40\n0.0\n0\nLTYPE\n2\nDASHED\n70\n0\n3\n__ __ __\n72\n65\n73\n2\n40\n1.9\n49\n1.1\n49\n-0.8\n0\nENDTAB`;
 const ly=`0\nTABLE\n2\nLAYER\n70\n${lay.size+1}\n0\nLAYER\n2\n0\n70\n0\n62\n7\n6\nCONTINUOUS`+[...lay].map(([n,c])=>`\n0\nLAYER\n2\n${n}\n70\n0\n62\n${c}\n6\nCONTINUOUS`).join('')+`\n0\nENDTAB`;
 return`0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$EXTMIN\n10\n0\n20\n0\n9\n$EXTMAX\n10\n${n2(sh.W)}\n20\n${n2(H)}\n0\nENDSEC\n0\nSECTION\n2\nTABLES\n${lt}\n${ly}\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${E.join('\n')}\n0\nENDSEC\n0\nEOF\n`}
function exName(ext){const d=new Date(),p=n=>String(n).padStart(2,'0');return`MongeSuite_${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}.${ext}`}
const EXLIB={jspdf:'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',svg2pdf:'https://cdn.jsdelivr.net/npm/svg2pdf.js@2.2.3/dist/svg2pdf.umd.min.js',font:'https://cdn.jsdelivr.net/npm/@expo-google-fonts/jetbrains-mono@0.4.1/300Light/JetBrainsMono_300Light.ttf'};
const exScript=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
let exLibP=null;function exLibs(){return exLibP||(exLibP=(async()=>{if(!window.jspdf)await exScript(EXLIB.jspdf);if(!window.svg2pdf)await exScript(EXLIB.svg2pdf);return JBM64})().catch(e=>{exLibP=null;throw e}))}
async function exPDF(sh){const f64=await exLibs(),{jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:[sh.W,sh.H],orientation:sh.W>sh.H?'l':'p',compress:true});
 doc.addFileToVFS('JBM.ttf',f64);doc.addFont('JBM.ttf','JetBrains Mono','normal');doc.addFont('JBM.ttf','JetBrains Mono','bold');doc.setFont('JetBrains Mono','normal');
 const el=new DOMParser().parseFromString(exSVG(sh),'image/svg+xml').documentElement;el.setAttribute('font-family','JetBrains Mono');el.setAttribute('font-weight','normal');const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0';host.appendChild(document.importNode(el,true));document.body.appendChild(host);
 try{await (window.svg2pdf.svg2pdf||window.svg2pdf)(host.firstChild,doc,{x:0,y:0,width:sh.W,height:sh.H})}finally{host.remove()}
 doc.setProperties({title:'MongeSuite'+(sh.foot.title?' · '+sh.foot.title:''),creator:'MongeSuite · '+EXSITE});return doc.output('blob')}
let exDL;function exSaver(){return exDL!==undefined?Promise.resolve(exDL):(window.claude&&claude.use?Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),4000))]).catch(()=>null):Promise.resolve(null)).then(d=>exDL=d)}
// zip simples (sem compressão), para formatos que o visualizador não aceita (DXF)
function exZip(name,txt){const enc=new TextEncoder(),nm=enc.encode(name),data=enc.encode(txt);let c,crc=-1;const T=exZip.T||(exZip.T=[...Array(256)].map((_,n)=>{c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0}));for(const b of data)crc=T[(crc^b)&255]^(crc>>>8);crc=(crc^-1)>>>0;
 const h=(sig,extra)=>{const a=new DataView(new ArrayBuffer(extra));a.setUint32(0,sig,true);return a};
 const lf=h(0x04034b50,30);lf.setUint16(4,20,true);lf.setUint16(8,0,true);lf.setUint32(14,crc,true);lf.setUint32(18,data.length,true);lf.setUint32(22,data.length,true);lf.setUint16(26,nm.length,true);
 const cd=h(0x02014b50,46);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint32(16,crc,true);cd.setUint32(20,data.length,true);cd.setUint32(24,data.length,true);cd.setUint16(28,nm.length,true);
 const off=30+nm.length+data.length,ed=h(0x06054b50,22);ed.setUint16(8,1,true);ed.setUint16(10,1,true);ed.setUint32(12,46+nm.length,true);ed.setUint32(16,off,true);
 return new Blob([lf,nm,data,cd,nm,ed],{type:'application/zip'})}
async function exSave(name,data,type){const dl=await exSaver();
 if(dl){let n=name,d=data;if(/\.dxf$/.test(name)){d=exZip(name,data);n=name.replace(/\.dxf$/,'.zip')}try{await dl.save({filename:n,data:d});return true}catch(e){const c=e&&e.code;if(c==='declined')return true;exMsg(c==='host_unavailable'?tr().ex[8]:tr().ex[7]);return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return true}
function exMsg(t){const p=document.querySelector('#expm .exmsg');if(p)p.textContent=t||''}
function exPrint(sh){let r=document.getElementById('printroot');if(r)r.remove();r=document.createElement('div');r.id='printroot';r.innerHTML=exSVG(sh);document.body.appendChild(r);
 let st=document.getElementById('printstyle');if(!st){st=document.createElement('style');st.id='printstyle';document.head.appendChild(st)}
 st.textContent=`#printroot{display:none}@page{size:${n2(sh.W)}mm ${n2(sh.H)}mm;margin:0}@media print{html,body{height:auto!important;overflow:visible!important;background:#fff!important}body>*:not(#printroot){display:none!important}#printroot{display:block!important}#printroot svg{display:block;width:${n2(sh.W)}mm;height:${n2(sh.H)}mm}}`;
 const done=()=>{removeEventListener('afterprint',done);const q=document.getElementById('printroot');if(q)q.remove()};addEventListener('afterprint',done);setTimeout(()=>{try{print()}catch(e){}},60)}
async function exRun(fmt){const sh=exSheet();exMsg('');
 if(fmt==='json')return exSave(exName('json'),fmtJSON(EXO.title||''),'application/json');if(fmt==='svg')return exSave(exName('svg'),exSVG(sh),'image/svg+xml');if(fmt==='dxf')return exSave(exName('dxf'),exDXF(sh),'application/dxf');
 if(['ar','zh','ja'].includes(S.lang))return exPrint(sh);
 const b=document.querySelector('#expm [data-fmt="pdf"]');if(b){b.disabled=true;b.textContent='PDF…'}
 try{const blob=await exPDF(sh);await exSave(exName('pdf'),blob,'application/pdf')}catch(e){console.error(e);exMsg('PDF: '+(e&&e.type==='error'?tr().ex[9]:(e&&e.message||e)));try{exPrint(sh)}catch(_){}}finally{if(b&&b.isConnected){b.disabled=false;b.textContent='PDF'}}}
function showExport(on){let m=document.getElementById('expm');if(!on){if(m)m.remove();return}const t=tr(),X=t.ex;
 if(!m){EXO.views=S.lay==='ep'?'ep':S.lay==='persp'?'persp':'both';if(EXO.preset!==S.preset){EXO.preset=S.preset;EXO.title=(t.presets[S.preset]||'')}}
 if(!m){m=document.createElement('div');m.id='expm';document.body.appendChild(m);
  m.addEventListener('click',ev=>{if(ev.target===m||ev.target.closest('[data-x]'))return showExport(false);const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.ev){EXO.views=d.ev;return showExport(true)}if(d.ep){EXO.paper=d.ep;return showExport(true)}if(d.eo){EXO.or=d.eo;return showExport(true)}if(d.fmt){EXO.title=m.querySelector('#extitle').value;exRun(d.fmt)}});
  m.addEventListener('input',ev=>{if(ev.target.id==='extitle')EXO.title=ev.target.value})}
 const seg=(attr,cur,opts)=>`<span class="eseg">${opts.map(([v,n])=>`<button data-${attr}="${v}" class="${cur===v?'on':''}" aria-pressed="${cur===v}">${n}</button>`).join('')}</span>`;
 m.dir=S.lang==='ar'?'rtl':'ltr';
 m.innerHTML=`<div class="abx exb" role="dialog" aria-modal="true" aria-labelledby="ext"><button class="x" data-x aria-label="×">×</button><h2 id="ext">${X[0]}</h2>
 <h3>${t.views}</h3>${seg('ev',EXO.views,[['ep',t.v_ep],['both',t.both],['persp',t.v_persp]])}
 <h3>${X[1]}</h3>${seg('ep',EXO.paper,Object.keys(PAPER).map(k=>[k,k]))}
 <h3>${X[2]}</h3>${seg('eo',EXO.or,[['p',X[3]],['l',X[4]]])}
 <h3>${X[5]}</h3><input id="extitle" value="${xe(EXO.title)}" placeholder="${xe(t.presets[S.preset]||'')}">
 <p class="cp">${X[6]}</p><p class="cp exmsg" role="status" aria-live="polite"></p>
 <div class="exf"><button data-fmt="pdf">PDF</button><button data-fmt="svg">SVG</button><button data-fmt="dxf">DXF</button><button data-fmt="json">JSON</button></div></div>`;
 const f=m.querySelector('[data-fmt="pdf"]');if(f)f.focus()}
