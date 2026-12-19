/* ---------- three ---------- */
const gl=$('#gl'),ov=$('#ov'),ctx=ov.getContext('2d'),views=$('#views');
const R=new THREE.WebGLRenderer({canvas:gl,antialias:true,stencil:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xffffff,1);
const scene=new THREE.Scene();
const G={ep:new THREE.Group(),persp:new THREE.Group()};for(const k in G){scene.add(G[k]);G[k].userData.lab=[]}
scene.add(new THREE.AmbientLight(0xffffff,.62));const sun=new THREE.DirectionalLight(0xffffff,.5);scene.add(sun);scene.add(sun.target);
const SOLIDMAT=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
const MC={},PMC={};
const LMS=[];const lmat=(c,o,d,w=1,nd=false)=>{const k=c+'|'+o+'|'+d+'|'+w+'|'+nd;if(MC[k])return MC[k];const x=new THREE.LineMaterial({color:new THREE.Color(c).getHex(),linewidth:S.lw*w,dashed:!!d,dashSize:.22,gapSize:.16,dashScale:1});x.transparent=o<1||nd;x.opacity=o;if(nd){x.depthTest=false;x.depthWrite=false}x.userData.w=w;if(d)x.defines.USE_DASH='';LMS.push(x);return MC[k]=x};
const mat=(c,o,d,w,nd)=>lmat(c,o,d,w,nd);
function setLW(){for(const x of LMS)x.linewidth=S.lw*(x.userData.w||1)}
const pmat=(c,s,o=1)=>{const k=c+'|'+s+'|'+o;return PMC[k]||(PMC[k]=new THREE.PointsMaterial({color:c,size:s,sizeAttenuation:false,transparent:o<1,opacity:o}))};
let B;// current builder {g,lab,ep}
const SMC={};const smat=(c,o,bit,inv=false)=>{const k=c+'|'+o+'|'+bit+'|'+inv;if(SMC[k])return SMC[k];const x=new THREE.LineMaterial({color:new THREE.Color(c).getHex(),linewidth:S.lw});x.transparent=o<1;x.opacity=o;x.userData.w=1;x.stencilWrite=true;x.stencilWriteMask=0;x.stencilFunc=inv?THREE.EqualStencilFunc:THREE.NotEqualStencilFunc;x.stencilRef=bit;x.stencilFuncMask=bit;LMS.push(x);return SMC[k]=x};
const MASKM={};const maskm=bit=>{if(MASKM[bit])return MASKM[bit];const m=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,side:THREE.DoubleSide});m.stencilWrite=true;m.stencilRef=bit;m.stencilWriteMask=bit;m.stencilFunc=THREE.AlwaysStencilFunc;m.stencilZPass=THREE.ReplaceStencilOp;return MASKM[bit]=m};
function mask(P,bit){const H=hull2(P.map(p=>[p.x,p.y]));if(H.length<3)return;const pos=[];for(let i=1;i<H.length-1;i++)pos.push(H[0][0],H[0][1],0,H[i][0],H[i][1],0,H[i+1][0],H[i+1][1],0);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const o=new THREE.Mesh(g,maskm(bit));o.renderOrder=-10;B.g.add(o)}
function seg(pts,c,{o=1,dash=false,layer=0,st=0,w=1,nd=false}={}){if(pts.length<2)return;if(B.snp&&!B.nosnap&&layer===0&&!(st<0))B.snp.push({P:pts.map(q=>q.clone()),st:B.tag?stKey(B.tag.e,B.tag.p):-1});if(B.w&&B.w!==1&&o>=.5)w*=B.w;if(S.show.bw){const b=BWC(c);if(b!==c){c=b;w*=o>=.85?1.35:o>=.45?.75:.5;if(!(st<0))o=1}}if(B.hov&&B.tag&&B.tag.e<999&&!dash&&o>=.5&&!st)B.hov.push({P:pts.map(q=>q.clone()),e:B.tag.own??B.tag.e,layer,st:stKey(B.tag.e,B.tag.p)});o*=B.dim||1;const g=new THREE.LineGeometry();g.setPositions(pts.flatMap(p=>[p.x,p.y,p.z]));const l=new THREE.Line2(g,st?smat(c,o,Math.abs(st),st<0):mat(c,o,dash,w,nd));if(dash)l.computeLineDistances();if(nd)l.renderOrder=20;l.layers.set(layer);B.g.add(l);return l}
function dot(p,c,layer=0,s=6){c=BWC(c);if(B.snp&&layer===0)B.snp.push({P:[p.clone()],st:B.tag?stKey(B.tag.e,B.tag.p):-1,pt:1});if(B.hov&&B.tag&&B.tag.e<999)B.hov.push({P:[p.clone()],e:B.tag.own??B.tag.e,layer,st:stKey(B.tag.e,B.tag.p),pt:1});const o=new THREE.Points(new THREE.BufferGeometry().setFromPoints([p]),pmat(c,Math.round(s*(.55+.45*S.lw)),B.dim||1));o.layers.set(layer);B.g.add(o)}
const BWC=c=>{if(!S.show.bw||c==null)return c;const k=new THREE.Color(c);return Math.max(k.r,k.g,k.b)-Math.min(k.r,k.g,k.b)>.06?'#000000':c};
const PCOL={1:'#1f5fd6',2:'#d4302a',3:'#13965a'};const pc=(k,c)=>S.show.pcol?PCOL[k]:c;
function call12(p,c,op,ext=0){const o=new V(p.x,0,0),p2=P2(p),d=p2.clone().sub(o);if(ext&&d.lengthSq()>1e-9)p2.addScaledVector(d.normalize(),ext);if(S.show.pcol){seg([P1(p),o],pc(1,c),{o:op});seg([o,p2],pc(2,c),{o:op})}else seg([P1(p),o,p2],c,{o:op})}
function call23(p,c,op){const X0=S.px||0,ax=P2(new V(X0,0,p.z));seg([P2(p),ax],pc(2,c),{o:op});seg([ax,P3(p)],pc(3,c),{o:op});
 if(B.ep){const y0=new V(X0,p.y,0),lt=new V(X0-p.y,0,0);seg([P1(p),y0],pc(1,c),{o:op});const A=arc3(new V(X0,0,0),y0,lt,new V(0,0,1));if(A)seg(A,pc(1,c),{o:op});seg([lt,P3(p)],pc(3,c),{o:op})}}
function callV(P,c){if(!S.show.calls||!S.show.proj)return;for(const p of P){call12(p,c,.3);if(S.show.ppp)call23(p,c,.3)}}
function tick(cen,pt,c){const r=pt.distanceTo(cen);if(r<1e-6)return;const a=Math.atan2(pt.y-cen.y,pt.x-cen.x),A=[],da=Math.min(.6,.5/r)/5;if(Math.abs(pt.z-cen.z)>1e-6)return;for(let k=-5;k<=5;k++){const t=a+k*da;A.push(new V(cen.x+r*Math.cos(t),cen.y+r*Math.sin(t),pt.z))}seg(A,c,{o:.6})}
function lab(p,t,c,layer=0,edge=0){c=BWC(c);if(S.show.labels||edge||t==='')B.lab.push({p:p.clone(),t,c,layer,edge,a:B.dim||1,st:B.tag?stKey(B.tag.e,B.tag.p):-1})}
function fill(poly,c,o,layer=2){const W_=B.wf&&!B.shd;if(W_){c=0xffffff;o=1}if(S.show.bw){const b=BWC(c);if(b!==c){c=b;o*=.5}}o*=B.dim||1;if(B.tag&&B.tag.e<999&&!B.shd)o=o*(S.opa??100)/100;const pos=[];for(let i=1;i<poly.length-1;i++)pos.push(...poly[0].toArray(),...poly[i].toArray(),...poly[i+1].toArray());
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:!W_,opacity:W_?1:o,side:THREE.DoubleSide,depthWrite:false}));m.userData.own=1;m.layers.set(layer);m.renderOrder=-1;B.g.add(m)}
const loop=pts=>[...pts,pts[0]];
function hatch(P3s,c,step=.32,st=0,ho=.55,hz=0){if(P3s.length<3)return;if(B.wf&&!B.shd&&!st){fill(P3s,c,1,0);return}const ns=B.nosnap;B.nosnap=1;try{hatchIn(P3s,c,step,st,ho,hz)}finally{B.nosnap=ns}}
function hatchIn(P3s,c,step,st,ho,hz){const H=hull2(P3s.map(p=>[p.x,p.y]));if(H.length<3)return;const f=hz?q=>q[1]:q=>q[0]+q[1];// hz: secções → linhas paralelas à LT (eixo X)
 const s=H.map(f),lo=Math.min(...s),hi=Math.max(...s);
 for(let k=Math.ceil(lo/step)*step;k<hi;k+=step){const X=[];
  for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length],da=f(a)-k,db=f(b)-k;if(da*db<0||da===0){const t=da/(da-db||1);X.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
  if(X.length>=2){X.sort((a,b)=>a[0]-b[0]);seg([new V(X[0][0],X[0][1],.001),new V(X[X.length-1][0],X[X.length-1][1],.001)],c,{o:ho,st})}}}

const VW={ep:{},persp:{}};
function makeOrtho(pos,up){const c=new THREE.OrthographicCamera(-1,1,1,-1,-200,200);c.up.copy(up);c.position.copy(pos);c.lookAt(0,0,0);return c}
function perspCam(){const m=S.pm||'con',v=VW.persp,D=60;let c;v.shear=null;
 if(m==='iso')c=makeOrtho(new V(1,1,1).normalize().multiplyScalar(D),new V(0,0,1));
 else if(m==='cav'){c=makeOrtho(new V(0,D,0),new V(0,0,1));v.cam=c;axoSet()}
 else if(m==='mil'){c=makeOrtho(new V(0,0,D),new V(0,-1,0));v.cam=c;axoSet()}
 else{c=new THREE.PerspectiveCamera(35,1,.1,500);c.up.set(0,0,1);c.position.set(28,42,24);c.lookAt(0,0,0)}
 v.cam=c;return m==='con'}
function axoSet(){const v=VW.persp,c=v.cam,D=60;
 if(S.pm==='cav'){const a=S.cav.a*D2R,k=S.cav.k;v.shear=new THREE.Matrix4().set(1,0,-k*Math.cos(a),-k*Math.cos(a)*D,0,1,-k*Math.sin(a),-k*Math.sin(a)*D,0,0,1,0,0,0,0,1)}
 else if(S.pm==='mil'){const t=S.mil*D2R,tg=v.ctl?v.ctl.target:new V();c.up.set(Math.sin(t),-Math.cos(t),0);c.lookAt(tg);v.shear=new THREE.Matrix4().set(1,0,0,0,0,1,1,D,0,0,1,0,0,0,0,1)}
 const sp=v.el&&v.el.querySelector('.t .ax');if(sp&&(S.pm==='cav'||S.pm==='mil'))sp.textContent=axoT()}
const axoT=()=>{const t=tr().pm[S.pm];return S.pm==='cav'?`${t} ${Math.round(S.cav.a)}° · ${fmt(Math.round(S.cav.k*100)/100)}`:S.pm==='mil'?`${t} ${Math.round(S.mil)}°`:t};
const AXS={cav:1,mil:-1};
function axoDrag(el){let p0=null;el.addEventListener('pointerdown',ev=>{if(ev.button!==0||!['cav','mil'].includes(S.pm)||ev.target.closest('.vb'))return;p0={x:ev.clientX,y:ev.clientY};el.setPointerCapture(ev.pointerId)});
 el.addEventListener('pointermove',ev=>{if(!p0)return;const dx=ev.clientX-p0.x,dy=ev.clientY-p0.y;p0={x:ev.clientX,y:ev.clientY};
  if(S.pm==='cav'){S.cav.a=((S.cav.a+AXS.cav*dx*.4)%360+360)%360;S.cav.k=Math.min(1,Math.max(.1,S.cav.k+dy*.004))}else S.mil=((S.mil+AXS.mil*dx*.4)%360+360)%360;axoSet()});
 const up=()=>{if(p0){p0=null;save()}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
function ctlFor(k){const v=VW[k];if(v.ctl)v.ctl.dispose();const c=new THREE.OrbitControls(v.cam,v.el);c.target.set(0,0,0);
 if(k==='persp'&&S.pm==='iso')c.addEventListener('change',()=>{const d=v.cam.position.clone().normalize(),rot=d.dot(new V(1,1,1).normalize())<.9998;if(rot!==v.rot){v.rot=rot;const sp=v.el.querySelector('.t .ax');if(sp)sp.textContent=rot?tr().orto:tr().pm.iso}});
 if(!(k==='persp'&&['con','iso'].includes(S.pm||'con'))){c.enableRotate=false;c.screenSpacePanning=true;const ax=k==='persp'&&['cav','mil'].includes(S.pm);c.mouseButtons={LEFT:ax?null:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN};c.touches={ONE:ax?null:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_PAN};if(ax&&!v.axoL){v.axoL=1;axoDrag(v.el)}}
 else{c.enableDamping=true;c.dampingFactor=.12}c.update();v.ctl=c}
function setPM(m){const oc=VW.persp.cam,z=oc&&oc.isOrthographicCamera?oc.zoom:null;S.pm=m;perspCam();const nc=VW.persp.cam;if(z&&nc.isOrthographicCamera)nc.zoom=z;ctlFor('persp');setLayers();save()}
function fitEp(){const v=VW.ep,cam=v.cam,r=v.el.getBoundingClientRect(),asp=Math.max(.2,r.width/Math.max(1,r.height)),H0=12.5;
 let x0=-H0*asp,x1=H0*asp;
 if(S.show.ppp){const bb=new THREE.Box3(),b=new THREE.Box3();G.ep.updateMatrixWorld(true);
  const walk=o=>{if(!o.visible)return;if(o.geometry&&o.userData.st>=0){b.setFromObject(o);if(!b.isEmpty())bb.union(b)}for(const c of o.children)walk(c)};for(const c of G.ep.children)walk(c);
  if(!bb.isEmpty()){x0=Math.min(x0,bb.min.x-1);x1=Math.max(x1,bb.max.x+1)}}
 const cx=(x0+x1)/2;cam.zoom=Math.min(1,H0*asp/((x1-x0)/2));cam.position.set(cx,0,50);cam.updateProjectionMatrix();if(v.ctl){v.ctl.target.set(cx,0,0);v.ctl.update()}}
function camSize(k){const v=VW[k],cam=v.cam,e=v.el.getBoundingClientRect(),asp=Math.max(.2,e.width/Math.max(1,e.height));
 if(cam.isOrthographicCamera){const H0=k==='ep'?12.5:12;cam.left=-H0*asp;cam.right=H0*asp;cam.top=H0;cam.bottom=-H0}else cam.aspect=asp;
 cam.updateProjectionMatrix();if(v.shear){cam.projectionMatrix.multiply(v.shear);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}cam.updateMatrixWorld(true);return asp}
function fitPersp(){const v=VW.persp;perspCam();ctlFor('persp');setLayers();
 const bb=new THREE.Box3(),b=new THREE.Box3();G.persp.updateMatrixWorld(true);
 const walk=o=>{if(!o.visible)return;if(o.geometry&&o.userData.st>=0&&!o.userData.nf){b.setFromObject(o);if(!b.isEmpty())bb.union(b)}for(const c of o.children)walk(c)};for(const c of G.persp.children)walk(c);
 if(bb.isEmpty()){for(const c of G.persp.children)if(c.userData.nf)c.userData.nf=0,walk(c)}if(bb.isEmpty())return;const L0=new V(-L,-L,-L),L1=new V(L,L,L);bb.min.max(L0);bb.max.min(L1);
 const cs=[];for(let i=0;i<8;i++)cs.push(new V(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z));
 const cam=v.cam,M=.86;
 const ext=()=>{camSize('persp');let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const c of cs){const q=c.clone().project(cam);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}return{cx:(x0+x1)/2,cy:(y0+y1)/2,hx:(x1-x0)/2,hy:(y1-y0)/2}};
 if(cam.isOrthographicCamera){const asp=camSize('persp');const r=ext(),R=new V().setFromMatrixColumn(cam.matrixWorld,0),U=new V().setFromMatrixColumn(cam.matrixWorld,1);
  const d=R.multiplyScalar(r.cx*12*asp).add(U.multiplyScalar(r.cy*12));cam.position.add(d);v.ctl.target.add(d);
  cam.zoom=Math.min(4,Math.max(.1,M/Math.max(r.hx,r.hy,1e-3)));if(S.pm==='mil')axoSet()}
 else{const c=bb.getCenter(new V()),dir=cam.position.clone().sub(v.ctl.target).normalize();let dist=cam.position.distanceTo(v.ctl.target);v.ctl.target.copy(c);
  for(let i=0;i<4;i++){cam.position.copy(c).addScaledVector(dir,dist);cam.lookAt(c);const r=ext();dist*=Math.max(r.hx+Math.abs(r.cx),r.hy+Math.abs(r.cy))/M}
  cam.position.copy(c).addScaledVector(dir,dist);cam.lookAt(c)}
 camSize('persp');v.ctl.update();if(S.pm==='iso'){v.rot=false;const sp=v.el.querySelector('.t .ax');if(sp)sp.textContent=tr().pm.iso}}
function camsReset(){
 VW.ep.cam=makeOrtho(new V(0,0,50),new V(0,-1,0));perspCam();
 for(const k in VW){const v=VW[k];v.el=views.querySelector(`.vp[data-v="${k}"]`);
  ctlFor(k)}
 setLayers()}
function setLayers(){VW.ep.cam.layers.set(0);
 const p=VW.persp.cam.layers;p.set(0);p.enable(1);p.enable(2)}

/* ---------- build ---------- */
var SHOUT={};
function lightDir(){for(const e of S.ents)if(e.k==='shadow'&&!e.hide){const g=geo(String(e.id));if(g)return g.L.clone()}return new V(-1,-1,-1).normalize()}
let STEPS=[];const stKey=(e,p)=>e*100+p;
function ph(p){if(B&&B.tag)B.tag.p=(B.tag.b||0)+p}
function tagged(g){g.add=function(...o){for(const x of o){x.userData.st=B.tag?stKey(B.tag.e,B.tag.p):-1;if(B.nf)x.userData.nf=1}return THREE.Object3D.prototype.add.apply(this,o)};return g}
function stepOK(st){if(S.step==null||st==null||st<0)return true;return S.step>0&&st<=STEPS[S.step-1]}
function applyStep(){for(const k in G)for(const o of G[k].children)o.visible=stepOK(o.userData.st)}
function build(){MEMO=new Map();
 const Ld=lightDir();sun.position.copy(Ld).multiplyScalar(-30);
 for(const k in G){const g=G[k];g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.userData.own)o.material.dispose()});g.clear();
  tagged(g);B={g,lab:g.userData.lab=[],hov:g.userData.hov=[],sv:g.userData.sv=[],snp:k==='ep'?(g.userData.snp=[]):null,ep:k==='ep',tag:null};FA=(k==='ep'?90:k==='persp'?S.fold:0)*D2R;buildOne(k);if(k==='ep'){try{const O=epObst();g.userData.obst=[...O[1],...O[2],...(S.show.ppp?O[3]:[])]}catch(_){g.userData.obst=[]}}}
 const ks=new Set();for(const k in G){for(const o of G[k].children)if(o.userData.st>=0)ks.add(o.userData.st);for(const l of G[k].userData.lab)if(l.st>=0)ks.add(l.st)}
 STEPS=[...ks].sort((a,b)=>a-b);try{refreshSums()}catch(_){}if(S.step!=null&&S.step>STEPS.length)S.step=null;applyStep()}
function buildOne(view){const sh=S.show,t=tr(),ep=B.ep;
 // reference
 if(!ep&&sh.planes){
  const m1=sh.pl234?-L:0;const php=[new V(L,L,0),new V(-L,L,0),new V(-L,m1,0),new V(L,m1,0)];seg(loop(php),REF);fill(php,0x000000,.03);
  const pfp=[new V(L,0,L),new V(-L,0,L),new V(-L,0,m1),new V(L,0,m1)].map(P2);seg(loop(pfp),REF);fill(pfp,0x000000,.03);
  lab(new V(L-.6,L-.6,0),'PHP','#888888');lab(P2(new V(L-.6,0,L-.6)),'PFP','#888888')}
 seg([new V(-L,0,0),new V(L,0,0)],0x000000);lab(new V(L+.3,0,0),'+x','#000000',0,1);lab(new V(-L-.3,0,0),'−x','#000000',0,-1);lab(new V(0,0,0),'','#000000',0,0);B.lab[B.lab.length-1].tick=1;
 if(sh.ppp){const X0=S.px||0;if(ep){seg([new V(X0,-L,0),new V(X0,L,0)],0x000000);lab(new V(X0,L+.4,0),Math.abs(X0)<1e-6?'yz':'y′z′','#000000')}
  else{const q=[new V(0,L,L),new V(0,-L,L),new V(0,-L,-L),new V(0,L,-L)].map(P3);seg(loop(q),REF,{dash:true});fill(q,0x000000,.02);lab(P3(new V(0,L-.6,L-.6)),'PPP','#888888')}}
 if(sh.grid)for(let i=-L;i<=L;i++){if(!i)continue;seg([new V(i,-L,0),new V(i,L,0)],0xececec);seg([new V(-L,i,0),new V(L,i,0)],0xececec)}
 if(!ep&&sh.bis){for(const s of[1,-1]){const q=[new V(L,-L,-L*s),new V(-L,-L,-L*s),new V(-L,L,L*s),new V(L,L,L*s)];seg(loop(q),REF,{dash:true});fill(q,0x000000,.025)}
  lab(new V(-L,L*.85,L*.85),'β1/3','#888888');lab(new V(-L,-L*.85,L*.85),'β2/4','#888888')}
 if(!ep&&sh.diedros){const h=L*.5;[[h,h],[-h,h],[-h,-h],[h,-h]].forEach(([y,z],i)=>lab(new V(-L,y,z),t.dD[i],'#999999'))}
 // entities
 const vis=S.ents.filter(e=>!e.hide),used=new Set(),IDX=new Map(S.ents.map((e,i)=>[String(e.id),i]));
 const usedS=new Set(),PVL={};for(const e of vis){if(e.k==='solid'){used.add(String(e.v.pg));usedS.add(String(e.v.pg))}if(e.k==='rebat'&&e.v.modo==='c'&&e.v.fg)used.add(String(e.v.fg));if(e.k==='section'&&e.type==='seccao'&&+e.v.keep)used.add(String(e.v.so))}
 const multiL=vis.filter(e=>e.k==='line').length>1,lines=[],planes=[],casters=[],shadows=[];
 for(const k of KORDER)for(const e of vis){if(e.k!==k)continue;const g=geo(String(e.id));if(!g)continue;const c=colOf(e.c);B.dim=S.sel!=null&&S.sel!==e.id?.5:1;
  let ei=IDX.get(String(e.id));if(k==='rebat'&&e.v.fg&&IDX.has(String(e.v.fg)))ei=Math.max(ei,IDX.get(String(e.v.fg)));B.tag={e:ei,p:0,own:IDX.get(String(e.id))};B.nf=k==='plane'||(k==='line'&&!g.seg);B.w=+e.v.lw||1;B.wf=e.v.wf==='1';
  if(k==='point'){if(g.rbc){rebCon(g.rbc.C,g.rbc.P,g.rbc.Pr,c);if(g.rbc.only){const q=(g.rbc.C.charn==='f'?P2:P1)(g.rbc.Pr),cr=pc(g.rbc.C.charn==='f'?2:1,c);ph(10);dot(q,cr,0,6);lab(q,e.name,cr);continue}}if(g.meth){drawRP(g.meth,c,e.name);B.tag.b=6;ph(0)}else if(g.face){B.tag.b=drawFace(g.face,g.p,c,e.name);ph(0)}drawPoint(g.p,e.name,c);B.tag.b=0;casters.push({id:String(e.id),sh:e.sh,dim:B.dim,ei,pts:[g.p],c,name:e.name,point:true})}
  else if(k==='line'){lines.push(g);if(g.seg)drawSeg(g,e,c);else drawLine(g,e.name,c,multiL);const sg=segOf(g);if(sg)casters.push({id:String(e.id),sh:e.sh,dim:B.dim,ei,pts:sg,seg:sg,en:segNames(e)||(g.seg?null:(()=>{const T_=traces(g);return sg.map((p,i)=>T_.H&&p.distanceTo(T_.H)<1e-6?'H':T_.F&&p.distanceTo(T_.F)<1e-6?'F':'AB'[i])})()),c,name:e.name})}
  else if(k==='plane'){planes.push(g);drawPlane(g,e.name,c,e);const q=plane1D(g);if(q)casters.push({id:String(e.id),sh:e.sh,dim:B.dim,ei,pts:q,c,name:e.name,plane:true})}
  else if(k==='polygon'){if(usedS.has(String(e.id))){const vl=vlNames(e,g);if(vl)PVL[String(e.id)]={vl,pts:g.pts};continue}if(used.has(String(e.id))){const vl=vlNames(e,g);if(vl){if(S.show.space&&!B.ep)vlLab(g.pts,vl,c,0);if(S.show.proj)for(const k3 of(S.show.ppp?[1,2,3]:[1,2]))vlLab(g.pts.map(PM[k3]),vl,pc(k3,c),k3)}continue}drawPolygon(g,e.name,c,vlNames(e,g));casters.push({id:String(e.id),sh:e.sh,dim:B.dim,ei,pts:g.pts,c})}
  else if(k==='solid'){if(used.has(String(e.id)))continue;B.bvl=PVL[String(e.v.pg)]||null;drawSolid(g,e.name,c,vlNames(e,g));B.bvl=null;casters.push({id:String(e.id),sh:e.sh,dim:B.dim,ei,pts:g.V,c,so:g})}
  else if(k==='section'){if(g.solid){drawSolid(g.solid,e.name,c);casters.push({id:String(e.id),alias:String(e.v.so),sh:e.sh||!!byId(e.v.so)?.sh,dim:B.dim,ei,pts:g.solid.V,c,so:g.solid})}if(g.fig)drawFigure(g.fig,c,g.src);if(g.meth&&g.meth.so&&g.pts&&g.pts.length){B.tag.b=drawRS(g.meth,c,g.pts);ph(0)}else if(g.meth&&g.pts&&g.pts.length===1){drawRP(g.meth,c,e.name);B.tag.b=6;ph(0)}if(g.pts)g.pts.forEach((p,i)=>drawPoint(p,g.pts.length===1?e.name:'XY'[i],c));B.tag.b=0;if(g.line){lines.push(g.line);if(S.show.proj){const T_=traces(g.line);let q=1;for(const[nm,P]of[['H',T_.H],['F',T_.F]]){if(!P)continue;ph(q++);dot(P1(P),pc(1,c),0,5);dot(P2(P),pc(2,c),0,5);lab(P1(P),nm+'₁',pc(1,c));lab(P2(P),nm+'₂',pc(2,c));ph(q++);if(S.show.calls)call12(P,c,.45)}ph(q)}drawLine(g.line,e.name,c,multiL)}if(g.curve)drawCurve(g.curve,c)}
  else if(k==='rebat'&&g.kind==='mudanca')drawMud(g,c,e.name);
  else if(k==='rebat'&&g.kind==='rotacao')drawRot(g,c,e.name);
  else if(k==='rebat'){drawRebat(g,byId(e.v.pl)?.name||'',c);if(g.src&&!g.one&&g.modo==='c'&&!used.has(String(e.id))){B.tag.b=10;B.tag.p=10;drawPolygon({pts:g.src},e.name,c);B.tag.b=0;B.tag.p=10;if(S.show.proj)g.src.forEach((q,i)=>{const L=String.fromCharCode(65+i);dot(P1(q),pc(1,c),0,5);dot(P2(q),pc(2,c),0,5);lab(P1(q),L+'₁',pc(1,c));lab(P2(q),L+'₂',pc(2,c));if(S.show.space&&!B.ep)lab(q,L,c,1)});casters.push({id:String(e.id),sh:e.sh,dim:B.dim,ei,pts:g.src,c})}}
  else if(k==='shadow')shadows.push({g,ei,dim:B.dim,c,id:String(e.id)})}
 B.dim=1;
 B.tag={e:999,p:0};B.nf=0;B.w=1;
 if(sh.inter){let pi=0,li=0;const PN='IJKMNQ',LN='ijkmnq';
  for(const ln of lines)for(const pl of planes){const q=lp(ln,pl);if(q&&inBox(q))drawPoint(q,PN[pi++%PN.length],DER)}
  for(let a=0;a<planes.length;a++)for(let b=a+1;b<planes.length;b++){const q=pp(planes[a].n,planes[a].h,planes[b].n,planes[b].h);if(q)drawLine(q,LN[li++%LN.length],DER,false,true)}}
 B.shd=1;if(sh.shv)for(const S_ of shadows){const L_=S_.g.L;let cs=(S_.g.ob?casters.filter(x=>x.id===S_.g.ob||x.alias===S_.g.ob):casters.filter(x=>x.sh)).map(x=>({...x,c:S_.c}));
  // GD A: sombras só de objetos no 1.º diedro (fora dele não se desenham; o cartão avisa)
  const out1=x=>!x.plane&&x.pts&&x.pts.some(p=>p.y<-1e-6||p.z<-1e-6),nOut=cs.filter(out1).length;cs=cs.filter(x=>!out1(x));if(B.ep)SHOUT[S_.id]=nOut;
  let ti=0;cs.forEach((s,i)=>{B.dim=S_.dim;const b0=i*20;B.tag={e:S_.ei,p:b0};if(S_.g.rays)drawLightAids([s],L_,{rays:1});if(S_.g.tg&&s.so){B.tag.b=b0+1;ti=drawTangent(s,L_,S_.g.tg,ti);B.tag.b=0}ph(b0+10);if(S_.g.sep&&s.so)drawLightAids([s],L_,{sep:1});ph(b0+11);if(S_.g.own&&s.so)drawOwn(s,L_);ph(b0+12);if(ep&&!s.point&&!s.plane&&s.pts.length>=3){mask(s.pts.map(P1),1);mask(s.pts.map(P2),2)}drawShadow(s,L_)})}
 B.shd=0;B.dim=1;
 B.tag=null}

function drawPoint(p,n,c){const sh=S.show;
 if(sh.space&&!B.ep){dot(p,c,1);lab(p,n,c,1)}
 if(!sh.proj)return;
 const a=P1(p),b=P2(p);
 if(sh.calls)call12(p,c,.45);// GD: primeiro a linha de chamada, depois as projeções
 ph(1);dot(a,pc(1,c),0,5);dot(b,pc(2,c),0,5);lab(a,n+'₁',pc(1,c));lab(b,n+'₂',pc(2,c));
 if(sh.calls&&sh.space&&!B.ep){seg([p,a],pc(1,c),{dash:true,layer:1,o:.8});seg([p,new V(p.x,0,p.z)],pc(2,c),{dash:true,layer:1,o:.8})}
 if(sh.ppp){ph(2);if(sh.calls){call23(p,c,.45);if(sh.space&&!B.ep)seg([p,new V(0,p.y,p.z)],c,{dash:true,layer:1,o:.8})}ph(3);const q=P3(p);dot(q,pc(3,c),0,5);lab(q,n+'₃',pc(3,c))}}
function projSeg(a,b,n,c){if(a.distanceTo(b)<1e-6){dot(a,c,0,5);lab(a,n,c)}else{seg([a,b],c);lab(a.clone().lerp(b,.9),n,c)}}
function drawLine(ln,n,c,multi,derived){const sh=S.show,s=clipLine(ln.p,ln.d);if(!s)return;const[a,b]=s;
 if(sh.space&&!B.ep){seg([a,b],c,{layer:1});lab(a.clone().lerp(b,.9),n,c,1)}
 if(sh.proj){projSeg(P1(a),P1(b),n+'₁',pc(1,c));projSeg(P2(a),P2(b),n+'₂',pc(2,c));if(sh.ppp)projSeg(P3(a),P3(b),n+'₃',pc(3,c))}
 if(sh.traces&&!derived){ph(1);const r=traces(ln),sfx=multi?n:'';
  if(r.H&&inBox(r.H)){const h2=P2(new V(r.H.x,0,0));ph(1);dot(h2,pc(2,c),0,5);lab(h2,'H'+sfx+'₂',pc(2,c));ph(2);if(sh.calls)call12(r.H,c,.45);ph(3);dot(r.H,pc(1,c),0,7);lab(r.H,'H'+sfx+'₁',pc(1,c))}
  if(r.F&&inBox(r.F)){const f2=P2(r.F),f1=new V(r.F.x,0,0);ph(4);dot(f1,pc(1,c),0,5);lab(f1,'F'+sfx+'₁',pc(1,c));ph(5);if(sh.calls)call12(r.F,c,.45);ph(6);dot(f2,pc(2,c),0,7);lab(f2,'F'+sfx+'₂',pc(2,c))}}}
/* obstáculos às legendas na épura: contornos (invólucros) das projeções de figuras, secções e sólidos visíveis */
function epObst(){if(B.obst)return B.obst;const O={1:[],2:[],3:[]};
 for(const e of S.ents){if(e.hide||!['polygon','solid','section'].includes(e.k))continue;const g=geo(String(e.id));if(!g)continue;const P=g.kind==='solid'?g.V:g.pts&&g.pts.length>2?g.pts:g.fig?g.fig:g.solid?g.solid.V:null;if(!P||P.length<3)continue;
  for(const k of[1,2,3]){const H=hull2(P.map(PM[k]).map(p=>[p.x,p.y]));if(H.length>=3)O[k].push(H)}}
 return B.obst=O}
const inHull=(H,x,y)=>{let s=0;for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length],cr=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(Math.abs(cr)<1e-12)continue;if(!s)s=Math.sign(cr);else if(Math.sign(cr)!==s)return false}return true};
/* lugar da legenda de um traço: o mais longe possível da LT, fora de figuras e sólidos (com folga) */
function trLabAt(a,b,k){// legenda do traço na ponta mais afastada da LT, fora da linha (além da ponta ou ao lado), fora de figuras e sólidos
 const O=B.ep?epObst()[k]:[],inb=p=>!B.ep||Math.abs(p.x)<7.4&&Math.abs(p.y)<8.4,free=p=>inb(p)&&!O.some(H=>[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([dx,dy])=>inHull(H,p.x+dx,p.y+dy)));
 const ky=B.ep?'y':'z',F=Math.abs(b[ky])>=Math.abs(a[ky])?b:a,N=F===b?a:b,L=F.distanceTo(N);if(L<1e-6)return F.clone();
 const u=F.clone().sub(N).divideScalar(L);let nr=B.ep?new V(-u.y,u.x,0):new V().crossVectors(u,new V(0,0,1));if(nr.lengthSq()<1e-9)nr=new V(1,0,0);nr.normalize();if(B.ep&&Math.abs(F.y+nr.y)<Math.abs(F.y))nr.negate();
 const tip=F.clone().addScaledVector(u,.5);if(free(tip))return tip;
 for(let s_=0;s_<.9;s_+=.03){const p=F.clone().addScaledVector(u,-s_*L);if(!inb(p))continue;for(const sg of[1,-1]){const q=p.clone().addScaledVector(nr,.42*sg);if(free(q))return q}}
 return F.clone().lerp(N,.2).addScaledVector(nr,.42)}
function drawPlane(pl,n,c,e){const sh=S.show,thin=e&&e.v.tro==='1';
 if(sh.space&&!B.ep){const poly=clipPlane(pl.n,pl.h);if(poly){seg(loop(poly),c,{layer:1,o:.55});if(sh.fill)fill(poly,c,.08)}}
 if(!sh.traces)return;
 // parte do traço que limita o 1.º diedro (y ≥ 0 no PHP, z ≥ 0 no PFP, y,z ≥ 0 no PPP) a cheio; o resto fino (opção) ou escondido
 const tr_=(n2,map,name,k,h0=0)=>{const q=pp(pl.n,pl.h,n2,h0);if(!q)return;const s=clipLine(q.p,q.d);if(!s)return;const cc=pc(k,c);
  const cond=k===1?[p=>p.y]:k===2?[p=>p.z]:[p=>p.y,p=>p.z];let t0=0,t1=1;const A=s[0],D=s[1].clone().sub(s[0]);
  for(const f of cond){const fa=f(A),fd=f(s[1])-fa;if(Math.abs(fd)<1e-12){if(fa<-1e-9){t0=1;t1=0}continue}const tt=-fa/fd;if(fd>0)t0=Math.max(t0,tt);else t1=Math.min(t1,tt)}
  const P=t=>map(A.clone().addScaledVector(D,t)),a=map(s[0]),b=map(s[1]);
  if(t1-t0<1e-3){seg([a,b],cc);lab(trLabAt(a,b,k),name,cc);return}// nenhuma parte no 1.º diedro: traço inteiro
  const a1=P(t0),b1=P(t1);seg([a1,b1],cc);
  if(thin){if(t0>1e-6)seg([a,a1],cc,{o:.4,w:.5});if(t1<1-1e-6)seg([b1,b],cc,{o:.4,w:.5})}
  lab(trLabAt(a1,b1,k),name,cc)};
 tr_(new V(0,0,1),P1,'h'+n,1);tr_(new V(0,1,0),P2,'f'+n,2);if(sh.ppp)tr_(new V(1,0,0),P3,'p'+n,3,S.px||0)}
const vlTok=s=>String(s||'').match(/[A-Za-zΑ-Ωα-ω][′'″₀-₉0-9]*/g)||[];
function vlNames(e,g){if(!e||e.v.vlon!=='1'||!g)return null;const T_=vlTok(e.v.vl),L=i=>String.fromCharCode(65+i%26);
 if(e.k==='polygon'){if(g.circle)return null;return g.pts.map((_,i)=>T_[i]||L(i))}
 if(e.k==='solid'){const pyr=e.type.startsWith('piramide'),n=pyr?g.V.length-1:g.V.length/2;if(n>=40||n!==Math.round(n))return null;
  const pg=byId(e.v.pg),bt=pg&&pg.k==='polygon'&&pg.v.vlon==='1'?vlTok(pg.v.vl):[],base=[...Array(n)].map((_,i)=>T_[i]||bt[i]||L(i));
  return pyr?[...base,T_[n]||'V']:[...base,...base.map((b,i)=>T_[n+i]||b+'′')]}return null}
function vlLab(P,names,c,k){const g=[];P.forEach((p,i)=>{if(!names[i])return;const q=g.find(x=>x.p.distanceTo(p)<1e-4);const t=names[i]+(k?'₁₂₃'[k-1]:'');if(q)q.t.push(t);else g.push({p,t:[t]})});g.forEach(x=>lab(x.p,x.t.join(' ≡ '),c,k?0:1))}
const vgK=n=>n&&Math.abs(n.y)>Math.abs(n.z)+1e-9?2:1;
function drawPolygon(g,n,c,vl){const sh=S.show,P=g.pts,kb=vgK(g.n||newell(P));
 if(sh.space&&!B.ep){seg(loop(P),c,{layer:1});if(sh.fill)fill(P,c,.12);if(vl)vlLab(P,vl,c,0);else lab(P[0],n,c,1)}
 if(!sh.proj)return;const pr=k=>{const M=P.map(PM[k]);seg(loop(M),pc(k,c));if(sh.fill)fill(M,pc(k,c),.1,0);if(vl)vlLab(M,vl,pc(k,c),k);else lab(M[0],n+'₁₂₃'[k-1],pc(k,c))};
 pr(kb);// GD: a figura na projeção em que está em VG (ou mais aberta), chamadas, depois a outra projeção
 ph(1);if(!g.circle)callV(P,c);ph(2);for(const k of(sh.ppp?[1,2,3]:[1,2]))if(k!==kb)pr(k)}
function epFill(M,c,a){if(M.length<3)return;if(B.wf&&!B.shd){c=0xffffff;a=1}const o=M[0];let n=new V();for(let i=1;i<M.length-1;i++){const t=M[i].clone().sub(o).cross(M[i+1].clone().sub(o));if(t.dot(n)<0)t.negate();n.add(t)}if(n.length()<1e-9)return;n.normalize();const u=(Math.abs(n.x)<.9?new V(1,0,0):new V(0,1,0)).cross(n).normalize(),w=n.clone().cross(u);
 const P=M.map(p=>({p,x:p.clone().sub(o).dot(u),y:p.clone().sub(o).dot(w)})).sort((a,b)=>a.x-b.x||a.y-b.y),cr=(a,b,q)=>(b.x-a.x)*(q.y-a.y)-(b.y-a.y)*(q.x-a.x),lo=[],hi=[];
 for(const q of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=1e-9)lo.pop();lo.push(q)}for(const q of P.slice().reverse()){while(hi.length>1&&cr(hi[hi.length-2],hi[hi.length-1],q)<=1e-9)hi.pop();hi.push(q)}
 const H=lo.slice(0,-1).concat(hi.slice(0,-1)).map(q=>q.p);if(H.length>2)fill(H,c,a,0)}
function drawSolid(so,n,c,vl){const sh=S.show,gd=so.gd&&so.gd.base.length<40?so.gd:null,pF=gd?6:0;
 if(gd){const kb=vgK(gd.n),ko=kb===1?2:1,bp=gd.base,tp=gd.apex?[gd.apex]:gd.top,thin=(P,k)=>{const M=P.map(PM[k]);if(M.length>1)seg(P.length>2?loop(M):M,pc(k,c),{o:.55});else dot(M[0],pc(k,c),0,5)};
  const bl=B.bvl&&B.bvl.pts.length===bp.length?B.bvl:null;// letras da base (figura usada pelo sólido): só quando os seus pontos são desenhados
  if(sh.space&&!B.ep){seg(loop(bp),c,{layer:1,o:.6});if(bl)vlLab(bl.pts,bl.vl,c,0)}
  if(sh.proj){thin(bp,kb);if(bl)vlLab(bl.pts.map(PM[kb]),bl.vl,pc(kb,c),kb);ph(1);callV(bp,c);ph(2);thin(bp,ko);if(bl)vlLab(bl.pts.map(PM[ko]),bl.vl,pc(ko,c),ko);ph(3);thin(tp,kb);if(gd.apex)lab(PM[kb](gd.apex),(vl?vl[vl.length-1]:'V')+'₁₂'[kb-1],pc(kb,c));ph(4);callV(tp,c);ph(5);thin(tp,ko);if(gd.apex)lab(PM[ko](gd.apex),(vl?vl[vl.length-1]:'V')+'₁₂'[ko-1],pc(ko,c))}
  ph(6)}
 if(sh.space&&!B.ep){const pos=[];so.F.forEach(f=>{for(let i=1;i<f.length-1;i++)pos.push(...so.V[f[0]].toArray(),...so.V[f[i]].toArray(),...so.V[f[i+1]].toArray())});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();if(so.sphere){const P=g.attributes.position,Nn=g.attributes.normal,O=so.sphere.c;for(let i=0;i<P.count;i++){const d=new V(P.getX(i),P.getY(i),P.getZ(i)).sub(O).normalize();Nn.setXYZ(i,d.x,d.y,d.z)}Nn.needsUpdate=true}
  const m=new THREE.Mesh(g,SOLIDMAT);m.renderOrder=10;m.layers.set(1);B.g.add(m);
  const rec={so,C:so.F.map(f=>cen(f.map(j=>so.V[j]))),ed:[]};for(const e of so.E){const P=[so.V[e.a],so.V[e.b]],smo=so.sm[e.f[0]]&&so.sm[e.f[1]];rec.ed.push({e,smo,a:seg(P,c,{layer:1}),b:sh.hidden&&!smo?seg(P,c,{layer:1,dash:true,nd:true,o:.8}):null})}B.sv.push(rec);
  if(vl)vlLab(so.V,vl,c,0);else{const top=so.V.reduce((a,b)=>b.z>a.z?b:a);lab(top,n,c,1)}}
 ph(gd?2:0);drawAxes(so,c);
 if(!sh.proj)return;
 if(so.sphere){const{c:O,r}=so.sphere;ph(1);for(const k of(sh.ppp?[1,2,3]:[1,2])){const M=PM[k],ci=[];for(let i=0;i<=72;i++){const a=i*Math.PI/36,ca=r*Math.cos(a),sa=r*Math.sin(a);ci.push(M(O.clone().add(k===1?new V(ca,sa,0):k===2?new V(ca,0,sa):new V(0,ca,sa))))}epFill(ci.slice(0,72),pc(k,c),.16);seg(ci,pc(k,c));lab(ci[9],n+'₁₂₃'[k-1],pc(k,c))}return}
 for(const k of(sh.ppp?[1,2,3]:[1,2])){const M=PM[k],ax=k===1?'z':k===2?'y':'x',seen=f=>f!==undefined&&so.N[f][ax]>1e-6,vis=[],hid=[];
  for(const e of so.E){const[f1,f2]=e.f,v1=seen(f1),v2=f2===undefined?v1:seen(f2);
   if(so.sm[f1]&&so.sm[f2]&&v1===v2)continue;(v1||v2?vis:hid).push(e)}
  ph(pF);epFill(so.V.map(M),pc(k,c),.16);ph(gd?pF:1);if(sh.hidden)for(const e of hid)seg([M(so.V[e.a]),M(so.V[e.b])],pc(k,c),{dash:true,o:.8});ph(pF);
  for(const e of vis)seg([M(so.V[e.a]),M(so.V[e.b])],pc(k,c));if(vl)vlLab(so.V.map(M),vl,pc(k,c),k)}
 if(!gd&&so.V.length<40){ph(2);callV(so.V,c)}}
/* ---------- 0.14: segmento, sombras de retas/segmentos/planos, ponto numa face, mudança de diedro, rotação ---------- */
function segNames(e){const n=e.name||'';if(e.type==='segPontos'){const a=byId(e.v.pA),b=byId(e.v.pB);if(a&&b)return[a.name,b.name]}if([...n].length===2)return[...n];return null}
/* 0.20: eixos dos sólidos (traço-ponto) e medidas dos segmentos; ideias do Miguel (GEOMETER) */
function dashDot(a,b,c,layer){const d=b.clone().sub(a),L=d.length();if(L<1e-6)return;if(B.snp&&layer===0)B.snp.push({P:[a.clone(),b.clone()],st:B.tag?stKey(B.tag.e,B.tag.p):-1,ax:1});const ns=B.nosnap;B.nosnap=1;d.normalize();const e=.6,P0=a.clone().addScaledVector(d,-e),T=L+2*e,pat=[.9,.16,.05,.16];let t=0,i=0;
 while(t<T-1e-9){const l=Math.min(pat[i%4],T-t);if(i%2===0)seg([P0.clone().addScaledVector(d,t),P0.clone().addScaledVector(d,t+l)],c,{layer,o:.45});t+=l;i++}B.nosnap=ns}
function drawAxes(so,c){const sh=S.show;if(!sh.axes)return;let A=[];
 if(so.sphere){const{c:O,r}=so.sphere;A=[[1,0,0],[0,1,0],[0,0,1]].map(d=>{const v=new V(...d);return[O.clone().addScaledVector(v,-r),O.clone().addScaledVector(v,r)]})}
 else if(so.gd)A=[[cen(so.gd.base),so.gd.apex?so.gd.apex.clone():cen(so.gd.top)]];
 for(const[a,b]of A){if(sh.space&&!B.ep)dashDot(a,b,c,1);if(sh.proj)for(const k of(sh.ppp?[1,2,3]:[1,2])){const p=PM[k](a),q=PM[k](b);if(p.distanceTo(q)>1e-4)dashDot(p,q,pc(k,c),0)}}}
function labF(p,t,c,layer=0){B.lab.push({p:p.clone(),t,c:BWC(c),layer,edge:0,a:B.dim||1,st:B.tag?stKey(B.tag.e,B.tag.p):-1})}
function drawMeas(A,Bp,c){const sh=S.show,L=A.distanceTo(Bp),vg=tr().vgA||'VG';if(L<1e-6)return;
 if(sh.space&&!B.ep)labF(A.clone().lerp(Bp,.62),vg+' '+fmt(L),c,1);
 if(sh.proj)for(const k of(sh.ppp?[1,2,3]:[1,2])){const M=PM[k],p=M(A),q=M(Bp),Lk=p.distanceTo(q);if(Lk<1e-6)continue;labF(p.clone().lerp(q,.62),(Math.abs(Lk-L)<1e-3?vg+' ':'')+fmt(Lk),pc(k,c))}}
function drawSeg(g,e,c){const sh=S.show,[A,Bp]=g.seg,nm=segNames(e)||['A','B'],own=e.type!=='segPontos',b0=B.tag.b||0;
 if(own){if(g.on&&sh.proj){/* A levado à reta */}drawPoint(A,nm[0],c);B.tag.b=b0+4;ph(0);drawPoint(Bp,nm[1],c);B.tag.b=b0+8;ph(0)}
 if(sh.space&&!B.ep){seg([A,Bp],c,{layer:1,w:1.6});if(!segNames(e))lab(A.clone().lerp(Bp,.5),e.name,c,1)}
 if(sh.proj)for(const k of(sh.ppp?[1,2,3]:[1,2])){const M=PM[k];seg([M(A),M(Bp)],pc(k,c),{w:1.6});if(!segNames(e))lab(M(A).lerp(M(Bp),.5),e.name+'₁₂₃'[k-1],pc(k,c))}
 if(e.v.meas==='1')drawMeas(A,Bp,c);
 B.tag.b=b0}
function segOf(g){if(g.seg)return g.seg.map(p=>p.clone());const s=clipLine(g.p,g.d);if(!s)return null;const[a,b]=s,d=b.clone().sub(a);let t0=0,t1=1;
 for(const ax of['y','z']){if(Math.abs(d[ax])<1e-12){if(a[ax]<-1e-9)return null;continue}const tt=-a[ax]/d[ax];if(d[ax]>0)t0=Math.max(t0,tt);else t1=Math.min(t1,tt)}
 if(t1-t0<1e-6)return null;return[a.clone().addScaledVector(d,t0),a.clone().addScaledVector(d,t1)]}
function plane1D(pl){let P=clipPlane(pl.n,pl.h);if(!P)return null;for(const ax of['y','z']){const R=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(a[ax]>=-1e-9)R.push(a);if((a[ax]>1e-9&&b[ax]<-1e-9)||(a[ax]<-1e-9&&b[ax]>1e-9))R.push(a.clone().lerp(b,a[ax]/(a[ax]-b[ax])))}P=R;if(P.length<3)return null}return P}
function shPt(p,L_){const tz=L_.z<-1e-9&&p.z>-1e-9?Math.max(0,-p.z/L_.z):Infinity,ty=L_.y<-1e-9&&p.y>-1e-9?Math.max(0,-p.y/L_.y):Infinity;if(!isFinite(Math.min(tz,ty)))return null;
 const onH=tz<=ty,q=p.clone().addScaledVector(L_,Math.min(tz,ty));if(onH)q.z=0;else q.y=0;
 return{q,onH,vh:L_.z<-1e-9?p.clone().addScaledVector(L_,-p.z/L_.z):null,vf:L_.y<-1e-9?p.clone().addScaledVector(L_,-p.y/L_.y):null}}
function drawSegShadow(s,L_){const sh=S.show,[A,Bq]=s.seg,a=shPt(A,L_),b=shPt(Bq,L_);if(!a||!b)return;const nm=s.en||['A','B'],b0=B.tag.p;B.tag.b=b0;
 ph(0);drawShadow({...s,seg:null,point:true,pts:[A],name:nm[0]},L_);ph(1);drawShadow({...s,seg:null,point:true,pts:[Bq],name:nm[1]},L_);
 const M=on=>on?P1:P2,cc=on=>pc(on?1:2,s.c),put=(p,q,on)=>{if(sh.proj)seg([M(on)(p),M(on)(q)],cc(on),{w:1.8,o:.95});if(sh.space&&!B.ep)seg([p,q],s.c,{layer:1,w:1.8,o:.95})};
 if(a.onH===b.onH){ph(3);put(a.q,b.q,a.onH);B.tag.b=0;return}
 // quebra na LT: sombra virtual de B no plano de A; a reta As(Bs) corta a LT em Q
 const vq=(a.onH?b.vh:b.vf);if(!vq){B.tag.b=0;return}vq[a.onH?'z':'y']=0;const ax=a.onH?'y':'z',t=a.q[ax]/(a.q[ax]-vq[ax]),Q=a.q.clone().lerp(vq,t);Q.y=0;Q.z=0;
 ph(2);if(sh.proj){const Mk=M(a.onH),k=a.onH?1:2,ck=cc(a.onH);seg([P1(Bq),P1(vq)],pc(1,s.c),{dash:true,o:.35});seg([P2(Bq),P2(vq)],pc(2,s.c),{dash:true,o:.35});
  dot(Mk(vq),ck,0,4);lab(Mk(vq),'('+nm[1]+'s)'+'₁₂'[k-1],ck);seg([Mk(a.q),Mk(vq)],ck,{dash:true,o:.6});dot(Q,0x000000,0,5);lab(Q,'Q',0x000000)}
 if(sh.space&&!B.ep){seg([Bq,vq],s.c,{dash:true,layer:1,o:.35});dot(vq,s.c,1,4)}
 ph(3);put(a.q,Q,a.onH);put(Q,b.q,b.onH);B.tag.b=0}
/* ponto numa face: dada uma projeção, a outra por uma reta da face (na esfera, por um paralelo) */
function drawFace(f,P,c,nm){const sh=S.show,k=f.k,ko=k===1?2:1,Mk=PM[k],Mo=PM[ko],ck=pc(k,c),co_=pc(ko,c);if(!sh.proj)return 0;
 ph(0);dot(Mk(P),ck,0,5);lab(Mk(P),nm+'₁₂'[k-1],ck);
 if(f.sph){const{c:O,r}=f.so.sphere,ax=k===1?'z':'y',dv=P.clone().sub(O);dv[ax]=0;const rho=dv.length(),h=P[ax],e1=k===1?new V(1,0,0):new V(1,0,0);
  ph(1);const ci=[];for(let i=0;i<=72;i++){const a=i*Math.PI/36;ci.push(Mk(O.clone().add(k===1?new V(rho*Math.cos(a),rho*Math.sin(a),0):new V(rho*Math.cos(a),0,rho*Math.sin(a)))))}seg(ci,ck,{dash:true,o:.7});lab(ci[18],'p'+'₁₂'[k-1],ck);
  const N=O.clone().addScaledVector(e1,rho);N[ax]=h;ph(2);dot(Mk(N),ck,0,4);lab(Mk(N),'N'+'₁₂'[k-1],ck);if(sh.calls)call12(N,c,.45);dot(Mo(N),co_,0,4);lab(Mo(N),'N'+'₁₂'[ko-1],co_);
  ph(3);const a=O.clone().addScaledVector(e1,-rho),b=O.clone().addScaledVector(e1,rho);a[ax]=h;b[ax]=h;seg([Mo(a),Mo(b)],co_,{o:.8});lab(Mo(a),'p'+'₁₂'[ko-1],co_);return 4}
 const so=f.so,F=so.F[f.fi].map(i=>so.V[i]),n=so.N[f.fi].clone().normalize(),gd=so.gd;
 // face projetante na outra projeção: lê-se diretamente
 if(Math.abs(n[k===1?'y':'z'])>.9999)return 1;
 let D=null,A=null;const ap=gd&&gd.apex&&F.find(q=>q.distanceTo(gd.apex)<1e-6);
 if(ap){A=ap;D=P.clone().sub(ap)}else if(gd&&gd.top){const d=gd.top[0].clone().sub(gd.base[0]);if(Math.abs(d.dot(n))<1e-6&&F.some(q=>gd.base.some(b=>b.distanceTo(q)<1e-6))&&F.some(q=>gd.top.some(b=>b.distanceTo(q)<1e-6)))D=d}
 const flat=q=>{const r=q.clone();r[k===1?'z':'y']=0;return r};
 if(!D){let best=-1;for(const q of F){const dd=flat(q).distanceTo(flat(P));if(dd>best){best=dd;A=q}}D=P.clone().sub(A)}
 if(flat(D).length()<1e-6)return 1;D.normalize();
 const hits=[];for(let i=0;i<F.length;i++){const a=F[i],b=F[(i+1)%F.length],e=b.clone().sub(a),w=a.clone().sub(P),dd=D.dot(e),den=e.dot(e)-dd*dd;if(Math.abs(den)<1e-12)continue;
  const s_=(D.dot(w)*e.dot(e)-dd*e.dot(w))/den,u=(dd*D.dot(w)-e.dot(w))/den;if(u<-1e-6||u>1+1e-6)continue;hits.push({s:s_,q:a.clone().addScaledVector(e,Math.max(0,Math.min(1,u)))})}
 if(hits.length<2)return 1;hits.sort((x,y)=>x.s-y.s);const Ma=hits[0].q,Mb=hits[hits.length-1].q;
 ph(1);seg([Mk(Ma),Mk(Mb)],ck,{o:.8});dot(Mk(Mb),ck,0,4);lab(Mk(Mb),'M'+'₁₂'[k-1],ck);if(Ma.distanceTo(A||Ma)>1e-6||!ap){dot(Mk(Ma),ck,0,4);lab(Mk(Ma),'N'+'₁₂'[k-1],ck)}
 ph(2);if(sh.calls){call12(Mb,c,.45);if(!ap)call12(Ma,c,.45)}dot(Mo(Mb),co_,0,4);lab(Mo(Mb),'M'+'₁₂'[ko-1],co_);if(!ap){dot(Mo(Ma),co_,0,4);lab(Mo(Ma),'N'+'₁₂'[ko-1],co_)}
 ph(3);seg([Mo(Ma),Mo(Mb)],co_,{o:.8});if(sh.space&&!B.ep)seg([Ma,Mb],c,{layer:1,dash:true,o:.6});return 4}
/* nomes dos pontos do objeto de origem */
function srcNames(g){const e=byId(g.srcId),L=i=>String.fromCharCode(65+i%26)+(i>=26?'′':'');if(!e)return g.P.map((_,i)=>L(i));
 if(e.k==='point')return[e.name];if(e.k==='line')return segNames(e)||['A','B'];const vn=vlNames(e,geo(String(e.id)));return vn&&vn.length===g.P.length?vn:g.P.map((_,i)=>L(i))}
const rotX=p=>new V(p.x,p.y*Math.cos(FA)-p.z*Math.sin(FA),p.y*Math.sin(FA)+p.z*Math.cos(FA));
function drawMud(g,c,nm){const sh=S.show,k=g.k,ko=k===1?2:1,Mk=PM[k],Mo=PM[ko],ck=pc(k,c),c4=pc(ko,c),D=k===1?(p=>p):rotX,names=srcNames(g),few=g.P.length<=24;
 const P4=i=>D(g.foot[i].clone().addScaledVector(g.mS,-g.dist[i]*Math.sin(FA)).addScaledVector(g.N,g.dist[i]*Math.cos(FA)));
 ph(0);const s=clipLine(g.Q,g.u);if(s){const a=D(s[0]),b=D(s[1]);seg([a,b],0x000000,{o:.9});const tm=Math.max(...g.foot.map(f=>f.clone().sub(g.Q).dot(g.u))),e1=g.Q.clone().addScaledVector(g.u,tm+1.5);
  lab(D(e1.clone().addScaledVector(g.mS,.5)),String(k),0x000000);lab(D(e1.clone().addScaledVector(g.mS,-.5)),'4',0x000000);lab(D(g.Q.clone().addScaledVector(g.u,tm+2.6)),'x′',0x000000)}
 if(sh.space&&!B.ep){const pl=clipPlane(g.mS.clone(),g.mS.dot(g.Q));if(pl)seg(loop(pl),c,{layer:1,dash:true,o:.35})}
 g.P.forEach((p,i)=>{const b=few?3*i:0,n=names[i]||'';
  ph(1+b);if(sh.proj&&sh.calls)seg([Mk(p),D(g.foot[i]),P4(i)],ck,{o:.45});if(sh.space&&!B.ep&&sh.calls)seg([p,g.foot[i].clone().addScaledVector(g.N,g.dist[i])],c,{layer:1,dash:true,o:.6});
  ph(2+b);if(sh.proj){const o=new V(p.x,0,0);seg([Mo(o),Mo(p)],c4,{w:2.2,o:.9})}
  ph(3+b);if(sh.proj){seg([D(g.foot[i]),P4(i)],c4,{w:2.2,o:.9});dot(P4(i),c4,0,5);if(few)lab(P4(i),n+'₄',c4)}});
 ph(few?3*g.P.length+1:4);if(sh.proj)g.E.forEach(([a,b],j)=>{if(g.sm&&g.sm[j])return;seg([P4(a),P4(b)],c4)});
 if(sh.space&&!B.ep)g.E.forEach(([a,b],j)=>{if(g.sm&&g.sm[j])return;seg([g.foot[a].clone().addScaledVector(g.N,g.dist[a]),g.foot[b].clone().addScaledVector(g.N,g.dist[b])],c,{layer:1,o:.7})})}
function drawRot(g,c,nm){const sh=S.show,k=g.k,ko=k===1?2:1,Mk=PM[k],Mo=PM[ko],ck=pc(k,c),co_=pc(ko,c),names=srcNames(g),few=g.P.length<=24;
 ph(0);if(sh.proj){dot(Mk(g.C),ck,0,6);lab(Mk(g.C),'e'+'₁₂'[k-1],ck);const s=clipLine(g.C,g.N);if(s){seg([Mo(s[0]),Mo(s[1])],co_,{o:.8});lab(Mo(s[0]).lerp(Mo(s[1]),.92),'e'+'₁₂'[ko-1],co_)}}
 if(sh.space&&!B.ep){const s=clipLine(g.C,g.N);if(s)seg(s,c,{layer:1,dash:true,o:.8})}
 const arc=(p,M)=>{const o=[];for(let i=0;i<=24;i++)o.push(M(g.rot(p,g.th*i/24)));return o};
 g.P.forEach((p,i)=>{const b=few?3*i:0,n=(names[i]||'')+'′',pr=g.Pr[i];
  ph(1+b);if(sh.proj){seg(arc(p,Mk),ck,{dash:true,o:.7});dot(Mk(pr),ck,0,5);if(few)lab(Mk(pr),n+'₁₂'[k-1],ck)}if(sh.space&&!B.ep)seg(arc(p,q=>q),c,{layer:1,dash:true,o:.6});
  ph(2+b);if(sh.proj&&sh.calls)call12(pr,c,.45);
  ph(3+b);if(sh.proj){seg([Mo(p),Mo(pr)],co_,{dash:true,o:.5});dot(Mo(pr),co_,0,5);if(few)lab(Mo(pr),n+'₁₂'[ko-1],co_)}});
 ph(few?3*g.P.length+1:4);g.E.forEach(([a,b],j)=>{if(g.sm&&g.sm[j])return;if(sh.proj)for(const kk of[1,2])seg([PM[kk](g.Pr[a]),PM[kk](g.Pr[b])],pc(kk,c));if(sh.space&&!B.ep)seg([g.Pr[a],g.Pr[b]],c,{layer:1})});
 if(sh.space&&!B.ep&&g.P.length===1)dot(g.Pr[0],c,1)}
function drawRebat(g,n,c0){const c=pc(g.charn==='f'?2:1,c0),sh=S.show,M=g.charn==='f'?P2:P1,sub=g.charn==='f'?'₂':'₁',hn=(g.charn==='f'?'f':'h')+n,ee=B.tag.e;B.tag.e=B.tag.own;ph(0);
 const s=clipLine(g.hinge.p,g.hinge.d);if(s){const a=M(s[0]),b=M(s[1]),hc=c;seg([a,b],hc,{o:.9});lab(a.clone().lerp(b,.06),'e'+sub+' ≡ '+hn+sub,hc)}
 if(g.ot){const s2=clipLine(g.ot.p,g.ot.d);if(s2){const a=M(s2[0]),b=M(s2[1]);seg([a,b],c,{dash:true,o:.8});lab(a.clone().lerp(b,.9),(g.charn==='f'?'h':'f')+n+'ᵣ',c)}}
 if(!B.ep&&g.din<1)drawDyn(g,c0,n);
 B.tag.e=ee;if(!g.rb)return;const R_=g.rb.map(M),pr0=g.modo==='c'?1:8;
 if(g.one){ph(pr0);dot(R_[0],c,0,6);lab(R_[0],g.fgName+'ᵣ',c);if(g.modo==='c'){B.tag.b=10;ph(0);drawPoint(g.src[0],g.fgName,c0);B.tag.b=0}rebCon(g,g.src[0],g.rb[0],c0);return}
 ph(pr0);seg(loop(R_),c);if(sh.fill&&!B.ep)fill(R_,c,.14);
 const KK=keyPts(g.src),nmR=(k,j)=>R_.length>24?String(j+1):String.fromCharCode(65+k.i);KK.forEach((k,j)=>{const q=kAt(R_,k);dot(q,c,0,5);lab(q,nmR(k,j)+'ᵣ',c)});
 KK.forEach(k=>rebCon(g,kAt(g.src,k),kAt(g.rb,k),c0));ph(6)}
function dynMap(g,t){const{w,u}=g,cw=Math.max(-1,Math.min(1,w.dot(u))),phi=Math.acos(cw);let k=u.clone().addScaledVector(w,-cw);if(k.lengthSq()<1e-10)return null;k.normalize();
 const dir=w.clone().multiplyScalar(Math.cos(t*phi)).addScaledVector(k,Math.sin(t*phi));return P=>{const Q=g.foot(P);return Q.addScaledVector(dir,P.clone().sub(Q).dot(w))}}
function drawDyn(g,c0,n=''){const sh=S.show,f=dynMap(g,g.din);if(!f||!sh.space)return;
 const poly=clipPlane(g.pl.n,g.pl.h);if(poly){const q=poly.map(f);seg(loop(q),c0,{layer:1,o:.5,dash:true});fill(q,c0,.06,1)}
 {const F=g.charn==='f',o2=pp(g.pl.n,g.pl.h,F?new V(0,0,1):new V(0,1,0),0),s=o2&&clipLine(o2.p,o2.d);if(s){const q=s.map(f),cc=pc(F?1:2,c0);seg(q,cc,{layer:1,w:1.6});lab(q[0].clone().lerp(q[1],.9),(F?'h':'f')+n,cc,1)}}
 if(g.src){const P=g.src.map(f);if(P.length>1){seg(loop(P),c0,{layer:1,w:1.6});fill(P,c0,.25,1)}const KJ=keyPts(g.src);KJ.forEach((k,j)=>{const p=kAt(P,k);dot(p,c0,1,5);lab(p,(g.one?g.fgName:P.length>24?String(j+1):String.fromCharCode(65+k.i))+'′',c0,1)});
  const N=24;g.src.forEach(p=>{const A=[];for(let i=0;i<=N;i++)A.push(dynMap(g,g.din*i/N)(p));seg(A,c0,{layer:1,o:.55,dash:true})})}}
function arc3(Qc,A,Bp,ref){const a=A.clone().sub(Qc),r=a.length();if(r<1e-6)return null;a.divideScalar(r);const cc=Bp.clone().sub(Qc).normalize();
 let b=cc.clone().addScaledVector(a,-a.dot(cc));if(b.lengthSq()<1e-9)b=new V().crossVectors(ref,a);b.normalize();const ph=Math.acos(Math.max(-1,Math.min(1,a.dot(cc)))),o=[];
 for(let k=0;k<=32;k++){const t=ph*k/32;o.push(Qc.clone().addScaledVector(a,r*Math.cos(t)).addScaledVector(b,r*Math.sin(t)))}return o}
function rebCon(C,P,Pr,c0){const sh=S.show,F=C.charn==='f',M=F?P2:P1,mode=C.constr||'arco',cg=sh.pcol?'#777777':c0,c=pc(F?2:1,c0),co=pc(F?1:2,c0),ct=C.modo==='c';if(mode==='nada')return;
 const Q=C.foot(P),pr=C.flat(P),h=Math.abs(C.m.dot(P)),Mq=M(Q),Mpr=M(pr),Mr=M(Pr),nrm=F?new V(0,Math.cos(FA),Math.sin(FA)):new V(0,0,1),
  proj=F?Math.abs(C.pl.n.z)<1e-6:Math.abs(C.pl.n.y)<1e-6,perp=F?Math.abs(C.pl.n.y)<1e-6:Math.abs(C.pl.n.z)<1e-6,Mo=F?P1:P2;
 const pp0=B.tag?B.tag.p-(B.tag.b||0):0;
 ph(2);seg([Mpr,Mr],c,{o:.45});
 if((mode==='arco'||mode==='ambos')&&proj){const no=F?new V(0,0,1):new V(0,Math.cos(FA),Math.sin(FA)),K=new V(Q.x,0,0),L=new V(Pr.x,0,0);
  const arc=()=>{const A=arc3(Mo(K),Mo(P),Mo(L),no);if(A)seg(A,co,{o:.6})};
  if(ct){ph(3);seg([Mr,Mo(L)],c,{o:.45});ph(4);arc();ph(5);call12(P,c0,.35)}
  else{ph(3);arc();ph(4);seg([Mo(L),Mr],c,{o:.45})}}
 else if(mode==='arco'||mode==='ambos'){const tm=()=>tick(Mq,Mr,c),to=()=>{if(perp&&B.ep)tick(Mo(new V(P.x,0,0)),Mo(P),co)};
  if(ct){ph(3);tm();if(perp&&B.ep){ph(4);call12(P,c0,.35,1.2);ph(5);to()}}else{ph(4);to();ph(perp?5:3);tm()}}
 if(mode==='tri'||mode==='ambos'){const P0=pr.clone().addScaledVector(C.hinge.d,h),M0=M(P0),A=arc3(Mq,M0,Mr,nrm),
  arc=()=>{if(A)seg(A,c,{o:.5,dash:true})},tri=()=>{seg([Mpr,M0],c,{o:.6});seg([Mq,M0],c,{o:.6})};
  
  if(ct){ph(3);arc();ph(4);tri();if(B.ep){ph(5);tick(Mpr,M0,c);ph(6);call12(P,c0,.35,1.2);ph(7);tick(Mo(new V(P.x,0,0)),Mo(P),co)}}else{ph(4);if(B.ep)tick(Mo(new V(P.x,0,0)),Mo(P),co);ph(5);if(B.ep)tick(Mpr,M0,c);tri();ph(6);arc()}}
 if(sh.space&&!B.ep&&(C.charn==='h'||FA<1e-6)){ph(3);const A=arc3(Q,P,Pr,C.hinge.d);if(A)seg(A,cg,{dash:true,layer:1,o:.7});
  if(mode==='tri'||mode==='ambos'){seg([P,pr],cg,{dash:true,layer:1,o:.6});seg([pr,Q],cg,{dash:true,layer:1,o:.6});seg([Q,P],cg,{layer:1,o:.6})}}
 ph(pp0)}
function drawCurve(S2,c){const sh=S.show;if(sh.space&&!B.ep)for(const[a,b]of S2)seg([a,b],c,{layer:1,w:1.8});
 if(sh.proj)for(const k of(sh.ppp?[1,2,3]:[1,2]))for(const[a,b]of S2)seg([PM[k](a),PM[k](b)],pc(k,c),{w:1.6})}
/* curvas (muitos pontos): só 8 pontos notáveis levam ponto, nome, chamada e construção */
function keyIdx(n){return[...Array(n).keys()]}
/* pontos notáveis de uma curva fechada (secção cónica, círculo): extremos dos eixos maior e menor e os pontos a 45° (ângulo paramétrico), achados sobre a própria poligonal; devolve {i,t} (ponto entre P[i] e P[i+1]) */
function keyPts(P){const n=P.length;if(n<=24)return P.map((_,i)=>({i,t:0}));
 const o=P[0];let N=new V();for(let i=1;i+1<n;i++)N.add(P[i].clone().sub(o).cross(P[i+1].clone().sub(o)));if(N.lengthSq()<1e-12)return keyIdx(8).map(i=>({i:Math.round(i*n/8)%n,t:0}));N.normalize();
 let e1=new V(1,0,0).addScaledVector(N,-N.x);if(e1.lengthSq()<1e-6)e1=new V(0,1,0).addScaledVector(N,-N.y);e1.normalize();const e2=N.clone().cross(e1),Q=P.map(p=>{const d=p.clone().sub(o);return[d.dot(e1),d.dot(e2)]});
 let A=0,gx=0,gy=0,xx=0,yy=0,xy=0;for(let i=1;i+1<n;i++){const a=[0,0],b=Q[i],c=Q[i+1],ar=((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2,sx=a[0]+b[0]+c[0],sy=a[1]+b[1]+c[1];A+=ar;gx+=ar*sx/3;gy+=ar*sy/3;
  xx+=ar/12*(a[0]*a[0]+b[0]*b[0]+c[0]*c[0]+sx*sx);yy+=ar/12*(a[1]*a[1]+b[1]*b[1]+c[1]*c[1]+sy*sy);xy+=ar/12*(a[0]*a[1]+b[0]*b[1]+c[0]*c[1]+sx*sy)}
 gx/=A;gy/=A;const cxx=xx/A-gx*gx,cyy=yy/A-gy*gy,cxy=xy/A-gx*gy,tr_=cxx+cyy,dt=Math.sqrt(Math.max(0,(cxx-cyy)*(cxx-cyy)/4+cxy*cxy)),l1=tr_/2+dt,l2=Math.max(0,tr_/2-dt);
 let u=Math.abs(cxy)>1e-12?[l1-cyy,cxy]:cxx>=cyy?[1,0]:[0,1];const ul=Math.hypot(u[0],u[1]);u=[u[0]/ul,u[1]/ul];if(dt<1e-6*tr_)u=[1,0];const v=[-u[1],u[0]],ra=2*Math.sqrt(l1),rb=2*Math.sqrt(l2);
 const near=T=>{let best=Infinity,r=null;for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?Math.max(0,Math.min(1,((T[0]-a[0])*dx+(T[1]-a[1])*dy)/L2)):0,d=Math.hypot(a[0]+t*dx-T[0],a[1]+t*dy-T[1]);if(d<best){best=d;r={i,t}}}return r};
 const K=[];for(let k=0;k<8;k++){const th=k*Math.PI/4,T=[gx+ra*Math.cos(th)*u[0]+rb*Math.sin(th)*v[0],gy+ra*Math.cos(th)*u[1]+rb*Math.sin(th)*v[1]];K.push(near(T))}
 return K}
const kAt=(arr,k)=>k.t>1e-9?arr[k.i].clone().lerp(arr[(k.i+1)%arr.length],k.t):arr[k.i]
/* geratriz de um cone/cilindro (so.gd) que passa por cada ponto X: a,b = extremos a desenhar, B = pé na base; se a geratriz sair quase paralela às chamadas na outra projeção, usa o paralelo (secção do sólido pelo plano paralelo à base que passa por X) */
function genAux(so,X,k0){const g=so.gd,n=g.n,h=g.h,bs=g.base;if(!g.apex&&!g.top)return null;const dir=g.top?g.top[0].clone().sub(bs[0]):null;
 return X.map(x=>{let B_,a,b,s;
  if(g.apex){const A=g.apex,dd=n.dot(x.clone().sub(A));if(Math.abs(dd)<1e-9)return null;s=(h-n.dot(A))/dd;B_=A.clone().addScaledVector(x.clone().sub(A),s);a=A;b=B_}
  else{const dn=n.dot(dir);if(Math.abs(dn)<1e-9)return null;B_=x.clone().addScaledVector(dir,-(n.dot(x)-h)/dn);a=B_;b=B_.clone().add(dir)}
  const bad=[1,2].filter(k=>k!==k0).some(k=>{const p=PM[k](a),q=PM[k](b),dx=Math.abs(p.x-q.x),L=p.distanceTo(q);return L>1e-6&&dx<.34*L});
  if(!bad)return{a,b,B:B_};
  const par=g.apex?bs.map(p=>g.apex.clone().addScaledVector(p.clone().sub(g.apex),(n.dot(x)-n.dot(g.apex))/(h-n.dot(g.apex)))):bs.map(p=>p.clone().addScaledVector(dir,(n.dot(x)-h)/n.dot(dir)));
  return{par}}).filter(Boolean)}
function drawFigure(P,c,so){const sh=S.show,KP=keyPts(P).map(k=>kAt(P,k));
 if(sh.space&&!B.ep){seg(loop(P),c,{layer:1});fill(P,c,.35,2)}
 if(!sh.proj)return;const area=k=>{const M=P.map(PM[k]);let a=0;for(let i=0;i<M.length;i++){const p=M[i],q=M[(i+1)%M.length];a+=p.x*q.y-q.x*p.y}return Math.abs(a)};
 const ks=sh.ppp?[1,2,3]:[1,2],k0=area(1)<1e-6?1:area(2)<1e-6?2:0;// primeiro a projeção em que a figura se reduz ao traço do plano
 if(k0){const M=P.map(PM[k0]),nm=KP.map((_,i)=>String(i+1)),pt=k=>KP.forEach(q=>dot(PM[k](q),pc(k,c),0,5));seg(loop(M),pc(k0,c));pt(k0);if(sh.labels)vlLab(KP.map(PM[k0]),nm,pc(k0,c),k0);
  const G=so&&so.gd&&P.length>24?genAux(so,KP,k0):null;// secção de cone/cilindro: cada ponto pela sua geratriz (ou pelo paralelo, se a geratriz sair paralela às chamadas)
  if(G){const ko=ks.filter(k=>k!==k0),o={o:.5};
   ph(1);for(const g of G)if(g.par)seg(loop(g.par.map(PM[k0])),pc(k0,c),o);else{seg([PM[k0](g.a),PM[k0](g.b)],pc(k0,c),o);dot(PM[k0](g.B),pc(k0,c),0,4)}
   ph(2);if(sh.calls)for(const g of G)if(!g.par){call12(g.B,c,.3);if(sh.ppp)call23(g.B,c,.3)}
   ph(3);for(const k of ko)for(const g of G)if(g.par)seg(loop(g.par.map(PM[k])),pc(k,c),o);else{seg([PM[k](g.a),PM[k](g.b)],pc(k,c),o);dot(PM[k](g.B),pc(k,c),0,4)}
   ph(4);callV(KP,c);ph(5);for(const k of ko){pt(k);vlLab(KP.map(PM[k]),nm,pc(k,c),k)}ph(6);for(const k of ko)seg(loop(P.map(PM[k])),pc(k,c));if(sh.space&&!B.ep)vlLab(KP,nm,c,0);ph(7);if(B.ep)for(const k of ko)hatch(P.map(PM[k]),pc(k,c),.22,0,.55,1);return}
  ph(1);callV(KP,c);ph(2);for(const k of ks)if(k!==k0){pt(k);vlLab(KP.map(PM[k]),nm,pc(k,c),k)}ph(3);for(const k of ks)if(k!==k0)seg(loop(P.map(PM[k])),pc(k,c));if(sh.space&&!B.ep)vlLab(KP,nm,c,0);ph(4);if(B.ep)for(const k of ks)if(k!==k0)hatch(P.map(PM[k]),pc(k,c),.22,0,.55,1)}
 else{for(const k of ks)seg(loop(P.map(PM[k])),pc(k,c));ph(1);callV(KP,c);ph(2);if(B.ep)for(const k of ks)hatch(P.map(PM[k]),pc(k,c),.22,0,.55,1)}}
function shadowPt(p,L_){const tz=L_.z<-1e-9&&p.z>-1e-9?Math.max(0,-p.z/L_.z):Infinity,ty=L_.y<-1e-9&&p.y>-1e-9?Math.max(0,-p.y/L_.y):Infinity,t=Math.min(tz,ty);return isFinite(t)?p.clone().addScaledVector(L_,t):null}
function drawLightAids(casters,L_,fl){const sh=S.show;
 if(fl.rays)for(const s of casters){const P=dedupe(s.pts.map(p=>p.clone()));if(P.length>40)continue;for(const p of P){const q=shadowPt(p,L_);if(!q)continue;
  if(sh.space&&!B.ep)seg([p,q],s.c,{dash:true,layer:1,o:.55});if(sh.proj){seg([P1(p),P1(q)],pc(1,s.c),{dash:true,o:.45});seg([P2(p),P2(q)],pc(2,s.c),{dash:true,o:.45})}}}
 if(!fl.sep)return;const Ln=L_.clone().negate();
 for(const s of casters){if(!s.so)continue;const so=s.so,lit=f=>f!==undefined&&so.N[f].dot(Ln)>1e-6,E=[];
  for(const e of so.E){const[f1,f2]=e.f;if(f2===undefined||lit(f1)!==lit(f2))E.push(e)}
  for(const e of E){const a=so.V[e.a],b=so.V[e.b];
   if(sh.space&&!B.ep)seg([a,b],s.c,{layer:1,w:2.6});
   if(sh.proj){seg([P1(a),P1(b)],pc(1,s.c),{w:2.6,o:.9});seg([P2(a),P2(b)],pc(2,s.c),{w:2.6,o:.9})}}}}
function sepEdges(so,L_){const Ln=L_.clone().negate(),lit=f=>f!==undefined&&so.N[f].dot(Ln)>1e-6;return so.E.filter(e=>{const[f1,f2]=e.f;return f2===undefined||lit(f1)!==lit(f2)})}
function drawTangent(s,L_,mode,ti){const sh=S.show,so=s.so,c=s.c,z0=p=>Math.abs(p.z)<1e-6,y0=p=>Math.abs(p.y)<1e-6;
 const pt=(p,nm)=>{if(sh.space&&!B.ep){dot(p,c,1,5);lab(p,nm,c,1)}if(sh.proj){dot(P1(p),pc(1,c),0,5);dot(P2(p),pc(2,c),0,5);lab(P1(p),nm+'₁',pc(1,c));lab(P2(p),nm+'₂',pc(2,c))}};
 const ln=(a,b,nm,o=.7,dash=false)=>{if(sh.space&&!B.ep)seg([a,b],c,{layer:1,o,dash});if(sh.proj)for(const[k,M]of[[1,P1],[2,P2]]){const A=M(a),Bq=M(b);if(A.distanceTo(Bq)<1e-6)continue;seg([A,Bq],pc(k,c),{o,dash});if(nm)lab(A.clone().lerp(Bq,.9),nm+'₁₂'[k-1],pc(k,c))}};
 const g=so.gd;
 if(g){const n=g.n,h=g.h,bp=g.base,cn=cen(bp),inB=p=>p.clone().sub(n.clone().multiplyScalar(n.dot(p)-h));
  // tangentes à base a partir de um ponto T do plano da base (pirâmide/cone) ou numa direção d (prisma/cilindro)
  const side=(o,d)=>{const w=new V().crossVectors(n,d);return bp.map(p=>w.dot(p.clone().sub(o)))};
  let tans=[];
  if(g.apex){const V0=g.apex,ray={p:V0,d:L_.clone()},T=lp(ray,{n,h});if(!T)return ti;
   ph(1);ln(V0,T,'l');ph(2);pt(T,'Vs');
   for(let i=0;i<bp.length;i++){const d=bp[i].clone().sub(T);if(d.lengthSq()<1e-9)continue;const sd=side(T,d);if(sd.every(x=>x>=-1e-7)||sd.every(x=>x<=1e-7))tans.push([T,bp[i]])}
   ph(3);tans.forEach(([a,b],j)=>{const e=b.clone().add(b.clone().sub(a).multiplyScalar(.25));ln(a,e,j?'t′':'t',.75)})}
  else if(g.top){const A=bp[0],A1=g.top[0],ray={p:A1,d:L_.clone()},T=lp(ray,{n,h});if(!T)return ti;const d=T.clone().sub(A);if(d.lengthSq()<1e-9)return ti;
   ph(1);ln(A1,T,'l');ph(2);pt(T,'A′s');ln(A,T,'',.6,true);
   const w=new V().crossVectors(n,d).normalize(),vals=bp.map(p=>w.dot(p)),iMin=vals.indexOf(Math.min(...vals)),iMax=vals.indexOf(Math.max(...vals));
   ph(3);for(const[j,ix]of[iMin,iMax].entries()){const p0=bp[ix],dn=d.clone().normalize(),L2=Math.max(3,d.length()*1.2);tans.push([p0,p0.clone().add(dn.clone().multiplyScalar(L2))]);ln(p0.clone().addScaledVector(dn,-1),p0.clone().addScaledVector(dn,L2),j?'t′':'t',.75)}}
 }
 ph(4);
 for(const e of sepEdges(so,L_)){const a=so.V[e.a],b=so.V[e.b];if(z0(a)&&z0(b)||y0(a)&&y0(b))continue;const nn=new V().subVectors(b,a).cross(L_);if(nn.lengthSq()<1e-10)continue;nn.normalize();
  if(g&&Math.abs(g.n.dot(a)-g.h)<1e-6&&Math.abs(g.n.dot(b)-g.h)<1e-6)continue;const hh=nn.dot(a);ti++;const nm='τ'+ti;
  const qa=shadowPt(a,L_),qb=shadowPt(b,L_);
  if(mode>1&&sh.space&&!B.ep&&qa&&qb){const quad=[a,b,qb,qa];seg(loop(quad),c,{layer:1,o:.35,dash:true});fill(quad,c,.08,2)}
  for(const[k,n2,M]of[[1,new V(0,0,1),P1],[2,new V(0,1,0),P2]]){const q=pp(nn,hh,n2,0);if(!q)continue;const c2=clipLine(q.p,q.d);if(!c2)continue;const cc=pc(k,c),A=M(c2[0]),Bq=M(c2[1]);
   if(B.ep||sh.space){seg([A,Bq],cc,{dash:true,o:.6});lab(A.clone().lerp(Bq,.08),(k===1?'h':'f')+nm,cc)}}}
 return ti}
function drawOwn(s,L_){const sh=S.show,so=s.so,Ln=L_.clone().negate();
 so.F.forEach((f,i)=>{if(so.N[i].dot(Ln)>1e-6)return;const P=f.map(j=>so.V[j]);
  if(sh.space&&!B.ep)fill(P,0x000000,.22,1);
  if(sh.proj&&B.ep)for(const[k,ax,M]of[[1,'z',P1],[2,'y',P2]])if(so.N[i][ax]>1e-6)hatch(P.map(M),pc(k,s.c),.2,0,.55,1)})}
function drawShadow(s,L_){const sh=S.show;if(L_.z>-1e-6&&L_.y>-1e-6)return;
 if(s.point){const p=s.pts[0],tz=L_.z<-1e-9&&p.z>-1e-9?Math.max(0,-p.z/L_.z):Infinity,ty=L_.y<-1e-9&&p.y>-1e-9?Math.max(0,-p.y/L_.y):Infinity;if(!isFinite(Math.min(tz,ty)))return;
  const t=Math.min(tz,ty),q=p.clone().addScaledVector(L_,t),onH=tz<=ty;
  const q1=onH?q:new V(q.x,q.y,0),q2=onH?new V(q.x,0,0):q;
  if(sh.space&&!B.ep)seg([p,q],s.c,{dash:true,layer:1,o:.7});
  if(sh.proj){const a=P1(q1),b=P2(q2),c1=pc(1,s.c),c2=pc(2,s.c);dot(a,c1,0,5);dot(b,c2,0,5);lab(a,s.name+'s₁',c1);lab(b,s.name+'s₂',c2);seg([P1(p),a],c1,{o:.4});seg([P2(p),b],c2,{o:.4})}
  return}
 if(s.seg){drawSegShadow(s,L_);return}
 const out=[];
 if(L_.z<-1e-9){let H=hull2(s.pts.map(p=>{const t=-p.z/L_.z;return[p.x+t*L_.x,p.y+t*L_.y]}));H=clipHalf(H,q=>q[1]);if(H.length>=3)out.push(H.map(q=>new V(q[0],q[1],0)))}
 if(L_.y<-1e-9){let H=hull2(s.pts.map(p=>{const t=-p.y/L_.y;return[p.x+t*L_.x,p.z+t*L_.z]}));H=clipHalf(H,q=>q[1]);if(H.length>=3)out.push(H.map(q=>new V(q[0],0,q[1])))}
 for(const poly of out){const onF=Math.abs(poly[0].y)<1e-9&&poly.some(q=>Math.abs(q.z)>1e-9),M=poly.map(onF?P2:P1);
  const st=B.ep?(onF?2:1):0,cc=pc(onF?2:1,s.c);seg(loop(M),cc,{o:.9,st});if(B.ep){hatch(M,cc,.18,st);const oa=(S.opa??100)/100;if(oa<.99){seg(loop(M),cc,{o:.9*(1-oa),st:-st});hatch(M,cc,.18,-st,.55*(1-oa))}}else fill(M,S.show.pcol?cc:0x000000,.18,2)}}

/* ---------- render ---------- */
let W=0,H=0;
function frame(){requestAnimationFrame(frame);
 const r=views.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,2);
 if(r.width!==W||r.height!==H){W=r.width;H=r.height;R.setSize(W,H,false);ov.width=W*dpr;ov.height=H*dpr}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);R.setScissorTest(true);R.setScissor(0,0,W,H);R.clear();
 ctx.font=`300 ${S.fs}px "JetBrains Mono", monospace`;ctx.textBaseline='bottom';
 for(const k in VW){const v=VW[k];if(v.el.offsetParent===null)continue;
  const e=v.el.getBoundingClientRect(),x=e.left-r.left,y=e.top-r.top,w=e.width,h=e.height;if(w<2||h<2)continue;
  const asp=w/h,cam=v.cam;
  if(cam.isOrthographicCamera){const H0=k==='ep'?12.5:12;cam.left=-H0*asp;cam.right=H0*asp;cam.top=H0;cam.bottom=-H0}else cam.aspect=asp;
  cam.updateProjectionMatrix();if(v.shear){cam.projectionMatrix.multiply(v.shear);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}if(v.ctl.enableDamping)v.ctl.update();
  if(k==='persp')updSV(cam);
  SOLIDMAT.opacity=(S.opa??100)/100;SOLIDMAT.transparent=SOLIDMAT.opacity<1;SOLIDMAT.depthWrite=true;
  for(const g in G)G[g].visible=g===k;
  for(const q of LMS)q.resolution.set(w,h);R.setViewport(x,H-y-h,w,h);R.setScissor(x,H-y-h,w,h);R.render(scene,cam);
  drawLabels(k,cam,x,y,w,h);if(k==='ep')drawRuler(cam,x,y,w,h)}}
/* lugar das legendas (Miguel Magalhães, Pedro): sempre à mesma distância do ponto (folga constante entre o ponto e a caixa do texto), em 16 direções;
   escolhe a que cruza menos linhas, não cai dentro de figuras/sólidos nem tapa outras legendas; pontos na mesma horizontal (ex.: na LT) ficam alinhados, na mesma direção */
const LDIR=[...Array(16)].map((_,i)=>{const a=-Math.PI/4+i*Math.PI/8;return[Math.cos(a),Math.sin(a)]});// começa em cima-direita (y do ecrã para baixo: sin<0 = acima)
function labPlace(k,grp,scr,fs,kk,vw){const U=G[k].userData,ep=k==='ep',S_=[],H=[],gap=6*kk;
 if(ep){for(const h of U.snp||[]){if(h.pt||!stepOK(h.st))continue;const P=h.P.map(scr);for(let i=0;i+1<P.length;i++)S_.push([P[i][0],P[i][1],P[i+1][0],P[i+1][1]])}for(const hh of U.obst||[])H.push(hh.map(q=>scr(new V(q[0],q[1],0))))}
 const cut=(r,a)=>{let t0=0,t1=1;const dx=a[2]-a[0],dy=a[3]-a[1];for(const[p,q]of[[-dx,a[0]-r[0]],[dx,r[2]-a[0]],[-dy,a[1]-r[1]],[dy,r[3]-a[1]]]){if(Math.abs(p)<1e-9){if(q<0)return false;continue}const t=q/p;if(p<0){if(t>t1)return false;if(t>t0)t0=t}else{if(t<t0)return false;if(t<t1)t1=t}}return true};
 const inH=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const box=(g,d)=>{const w=g.t.join(' ≡ ').length*fs*.6,h=fs*.9,t=Math.min(Math.abs(d[0])>1e-9?w/2/Math.abs(d[0]):1e9,Math.abs(d[1])>1e-9?h/2/Math.abs(d[1]):1e9),cx=g.x+d[0]*(gap+t),cy=g.y+d[1]*(gap+t);return[cx-w/2,cy-h/2,cx+w/2,cy+h/2]};
 const placed=[],cost=(r,i)=>{let sc=Math.min(i,16-i)*.35;
  if(r[0]<vw.x||r[2]>vw.x+vw.w||r[1]<vw.y||r[3]>vw.y+vw.h)sc+=60;
  const rr=[r[0]-2.5*kk,r[1]-2.5*kk,r[2]+2.5*kk,r[3]+2.5*kk];for(const a of S_)if(cut(rr,a))sc+=10;
  for(const P of H){const pts=[[r[0],r[1]],[r[2],r[1]],[r[0],r[3]],[r[2],r[3]],[(r[0]+r[2])/2,(r[1]+r[3])/2]];if(pts.some(q=>inH(P,q[0],q[1])))sc+=25}
  for(const o of placed)if(r[0]<o[2]+2&&r[2]>o[0]-2&&r[1]<o[3]+2&&r[3]>o[1]-2)sc+=40;return sc};
 const out=new Array(grp.length),done=new Set();
 // filas: pontos (ainda não colocados) na mesma horizontal do ecrã → uma só direção para todos
 const rows=[];if(ep)grp.forEach((g,i)=>{const r=rows.find(r=>Math.abs(r.y-g.y)<1.5*kk);if(r)r.m.push(i);else rows.push({y:g.y,m:[i]})});
 for(const r of rows){if(r.m.length<2)continue;let best=null;LDIR.forEach((d,i)=>{const rs=r.m.map(m=>box(grp[m],d)),sc=rs.reduce((s,b)=>s+cost(b,i),0);if(!best||sc<best.sc)best={sc,rs}});
  r.m.forEach((m,j)=>{out[m]=best.rs[j];placed.push(best.rs[j]);done.add(m)})}
 grp.forEach((g,gi)=>{if(done.has(gi))return;let best=null;LDIR.forEach((d,i)=>{const b=box(g,d),sc=cost(b,i);if(!best||sc<best.sc)best={sc,b}});out[gi]=best.b;placed.push(best.b)});
 return out.map(b=>({x:b[0],y:b[3]+fs*.05}))}
function drawLabels(k,cam,x,y,w,h){const sp=k==='persp',items=[];
 for(const l of G[k].userData.lab){if(l.layer===1&&!sp)continue;if(!stepOK(l.st))continue;const q=l.p.clone().project(cam);
  if(l.edge){let X=x+(q.x+1)/2*w,Y=y+(1-q.y)/2*h;if(Y<y||Y>y+h)continue;X=Math.max(x+6,Math.min(x+w-30,X));items.push({x:X,y:Y,z:-2,t:l.t,c:l.c,a:1});continue}
  if(q.z>1||q.x<-1.05||q.x>1.05||q.y<-1.05||q.y>1.05)continue;let tk=null;if(l.tick){const q2=l.p.clone().add(new V(1,0,0)).project(cam),dx=(q2.x-q.x)*w,dy=-(q2.y-q.y)*h,n=Math.hypot(dx,dy)||1;tk=[-dy/n,dx/n]}items.push({x:x+(q.x+1)/2*w,y:y+(1-q.y)/2*h,z:q.z,t:l.t,c:l.c,a:l.a||1,tk})}
 items.sort((a,b)=>a.z-b.z);const grp=[];
 for(const it of items){const g=grp.find(g=>Math.hypot(g.x-it.x,g.y-it.y)<3);if(g){if(!g.t.includes(it.t))g.t.push(it.t)}else grp.push({...it,t:[it.t]})}
 const U=G[k].userData,key=[...cam.projectionMatrix.elements,...cam.matrixWorld.elements].map(v=>v.toFixed(4)).join()+[x,y,w,h,S.fs,S.step,grp.length,U.lab.length].join();
 if(!U.lpc||U.lpc.key!==key)U.lpc={key,pos:labPlace(k,grp,p=>{const q=p.clone().project(cam);return[x+(q.x+1)/2*w,y+(1-q.y)/2*h]},S.fs,1,{x,y,w,h})};const LP=U.lpc.pos;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 grp.forEach((g,gi)=>{if(g.tk){const r_=S.fs*.45;ctx.save();ctx.strokeStyle=g.c;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(g.x-g.tk[0]*r_,g.y-g.tk[1]*r_);ctx.lineTo(g.x+g.tk[0]*r_,g.y+g.tk[1]*r_);ctx.stroke();ctx.restore()}const s=g.t.join(' ≡ '),L_=g.z===-2||g.tk||!LP[gi]?{x:g.x+5,y:g.y-3}:LP[gi];ctx.globalAlpha=g.a;ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillText(s,L_.x+.6,L_.y+.4);ctx.fillStyle=g.c;ctx.fillText(s,L_.x,L_.y)});ctx.globalAlpha=1;ctx.restore()}

/* ---------- 0.20: régua na épura (ideia do Miguel, GEOMETER) ---------- */
const RUL={on:false,pend:null,hov:null};
function rulerSet(on){RUL.on=on;RUL.pend=null;RUL.hov=null;if(VW.ep.el)VW.ep.el.classList.toggle('rul',on)}
function rulerSnap(mx,my,r,cam){const rs=S.rsnap||{p:1,i:1},scr=p=>{const q=p.clone().project(cam);return[(q.x+1)/2*r.width,(1-q.y)/2*r.height]},raw=new V(mx/r.width*2-1,1-my/r.height*2,0).unproject(cam);raw.z=0;
 const H=(G.ep.userData.snp||[]).filter(h=>stepOK(h.st)),PV=h=>h.pt||h.P.length<=25?h.P:[h.P[0],h.P[h.P.length-1]];let best=12,p=null;
 if(rs.p){const Q=[],K=new Map(),key=q=>Math.round(q.x*1e3)+','+Math.round(q.y*1e3),occ=(q,d,dot)=>{const k=key(q);let o=K.get(k);if(!o)K.set(k,o={q,D:[],dot:0});if(dot)o.dot=1;else if(d&&d.lengthSq()>1e-12)o.D.push(d.clone().normalize())};
  for(const h of H){if(h.pt){occ(h.P[0],null,1);continue}const n=h.P.length,cl=n>2&&h.P[0].distanceTo(h.P[n-1])<1e-6;if(cl&&n<=26||n<=3)for(let i=0;i<n;i++){const q=h.P[i];if(i>0)occ(q,h.P[i-1].clone().sub(q));else if(cl)occ(q,h.P[n-2].clone().sub(q));if(i<n-1)occ(q,h.P[i+1].clone().sub(q));else if(cl)occ(q,h.P[1].clone().sub(q))}else{occ(h.P[0],h.P[1].clone().sub(h.P[0]));occ(h.P[n-1],h.P[n-2].clone().sub(h.P[n-1]))}}
  // ponto falso: sem ponto desenhado, fora da LT, e todas as linhas que lá chegam têm a mesma direção (uma linha a continuar noutra, ou uma ponta solta)
  for(const o of K.values()){if(!o.dot&&Math.abs(o.q.y)>1e-6&&o.D.every(d=>Math.abs(d.x*o.D[0].y-d.y*o.D[0].x)<.02))continue;Q.push(o.q)}
  for(const h of H){if(!h.pt)for(let i=0;i+1<h.P.length;i++){const a=h.P[i],b2=h.P[i+1];if((a.y>1e-9&&b2.y<-1e-9)||(a.y<-1e-9&&b2.y>1e-9)){const t=a.y/(a.y-b2.y);Q.push(new V(a.x+(b2.x-a.x)*t,0,0))}}}
  for(const q of Q){const c=scr(q),d=Math.hypot(c[0]-mx,c[1]-my);if(d<best){best=d;p=new V(q.x,q.y,0)}}}
 if(p){p.sn='p';return p}
 const S2=[];for(const h of H)if(!h.pt)for(let i=0;i+1<h.P.length;i++){const a=h.P[i],b2=h.P[i+1],A=scr(a),B2=scr(b2),dx=B2[0]-A[0],dy=B2[1]-A[1],L2=dx*dx+dy*dy;if(L2<1)continue;const t=Math.max(0,Math.min(1,((mx-A[0])*dx+(my-A[1])*dy)/L2)),d=Math.hypot(A[0]+t*dx-mx,A[1]+t*dy-my);if(d<16)S2.push({a,b:b2,d,t})}
 if(rs.i){best=12;for(let i=0;i<S2.length;i++)for(let j=i+1;j<S2.length;j++){const s1=S2[i],s2=S2[j],d1x=s1.b.x-s1.a.x,d1y=s1.b.y-s1.a.y,d2x=s2.b.x-s2.a.x,d2y=s2.b.y-s2.a.y,den=d1x*d2y-d1y*d2x;if(Math.abs(den)<.05*Math.hypot(d1x,d1y)*Math.hypot(d2x,d2y))continue;
   const u=((s2.a.x-s1.a.x)*d2y-(s2.a.y-s1.a.y)*d2x)/den,w=((s2.a.x-s1.a.x)*d1y-(s2.a.y-s1.a.y)*d1x)/den;if(u<-1e-6||u>1+1e-6||w<-1e-6||w>1+1e-6)continue;const q=new V(s1.a.x+u*d1x,s1.a.y+u*d1y,0),c=scr(q),d=Math.hypot(c[0]-mx,c[1]-my);if(d<best){best=d;p=q}}
  if(p){p.sn='i';return p}}
 return raw}
function rulerClick(ev){const v=VW.ep,r=v.el.getBoundingClientRect(),p=rulerSnap(ev.clientX-r.left,ev.clientY-r.top,r,v.cam);
 if(RUL.pend){if(RUL.pend.distanceTo(p)>1e-6){S.rul=(S.rul||[]).concat([[[+RUL.pend.x.toFixed(4),+RUL.pend.y.toFixed(4)],[+p.x.toFixed(4),+p.y.toFixed(4)]]]);RUL.pend=null;commit(true);return}RUL.pend=null}else RUL.pend=p}
function rulerMove(ev){const v=VW.ep,r=v.el.getBoundingClientRect();RUL.hov=rulerSnap(ev.clientX-r.left,ev.clientY-r.top,r,v.cam)}
function drawRuler(cam,x,y,w,h){const L=S.rul||[],hv=RUL.on?RUL.hov:null;if(!L.length&&!RUL.pend&&!hv)return;const S_=p=>{const q=p.clone().project(cam);return[x+(q.x+1)/2*w,y+(1-q.y)/2*h]},cross=c=>{ctx.beginPath();ctx.moveTo(c[0]-5,c[1]);ctx.lineTo(c[0]+5,c[1]);ctx.moveTo(c[0],c[1]-5);ctx.lineTo(c[0],c[1]+5);ctx.stroke()};
 const box=(t,tx,ty)=>{const tw=ctx.measureText(t).width;ctx.fillStyle='#fff';ctx.fillRect(tx-3,ty-S.fs-1,tw+6,S.fs+3);ctx.strokeRect(tx-3,ty-S.fs-1,tw+6,S.fs+3);ctx.fillStyle='#111';ctx.fillText(t,tx,ty)};
 // régua com marcações: de 0,5 em 0,5 cm (ou 1 / 5 cm quando ficam apertadas), maiores a cada cm e a cada 5 cm
 const ruler=(a,b)=>{const A=S_(a),Bq=S_(b),Lw=a.distanceTo(b),Ls=Math.hypot(Bq[0]-A[0],Bq[1]-A[1]);ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...Bq);ctx.stroke();if(Lw<1e-6||Ls<1)return{A,Bq,Lw};
  const ux=(Bq[0]-A[0])/Ls,uy=(Bq[1]-A[1])/Ls,nx=uy,ny=-ux,pxcm=Ls/Lw,step=pxcm*.5>=5?.5:pxcm>=5?1:5;ctx.beginPath();
  for(let k=1;k*step<=Lw+1e-9;k++){const d=k*step,big=Math.abs(d/5-Math.round(d/5))<1e-9,cm=Math.abs(d-Math.round(d))<1e-9,tl=big?8:cm?5:3,px=A[0]+ux*d*pxcm,py=A[1]+uy*d*pxcm;ctx.moveTo(px,py);ctx.lineTo(px+nx*tl,py+ny*tl)}ctx.stroke();return{A,Bq,Lw}};
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.strokeStyle='#111';ctx.lineWidth=1;
 for(const[a0,b0]of L){const{A,Bq,Lw}=ruler(new V(a0[0],a0[1],0),new V(b0[0],b0[1],0));cross(A);cross(Bq);box(fmt(Lw)+' cm',(A[0]+Bq[0])/2+6,(A[1]+Bq[1])/2-4)}
 if(RUL.pend){const P0=S_(RUL.pend);cross(P0);if(hv){const{Bq,Lw}=ruler(RUL.pend,hv);box(fmt(Lw)+' cm',Bq[0]+12,Bq[1]-8)}}
 if(hv&&hv.sn){const c=S_(hv);ctx.save();ctx.strokeStyle='#111';ctx.beginPath();
  if(hv.sn==='p')ctx.rect(c[0]-5,c[1]-5,10,10);else if(hv.sn==='i'){ctx.moveTo(c[0]-5,c[1]-5);ctx.lineTo(c[0]+5,c[1]+5);ctx.moveTo(c[0]+5,c[1]-5);ctx.lineTo(c[0]-5,c[1]+5)}else if(hv.sn==='l'){ctx.moveTo(c[0],c[1]-6);ctx.lineTo(c[0]+6,c[1]);ctx.lineTo(c[0],c[1]+6);ctx.lineTo(c[0]-6,c[1]);ctx.closePath()}else{ctx.arc(c[0],c[1],4,0,Math.PI*2)}
  ctx.stroke();ctx.restore()}
 ctx.restore()}
window.MSDBG={VW,G,scene,RUL,steps:()=>STEPS,snap:(...a)=>rulerSnap(...a),geo:id=>{MEMO=new Map();return geo(String(id))}};

/* ---------- hover: valores declarados ---------- */
function hovText(e){const t=tr(),F=(TYPES[e.k]||{})[e.type]||[],v={...DEF,...e.v},out=[];
 for(const k of F){if(k.length===1&&'xyz'.includes(k)&&(e.v.at||e.type==='noPlano'&&v.unk===k))continue;const lb=(t.f&&t.f[k])||k;let x=v[k];
  if(REFK[k]){if(x===''||x==null)continue;x=String(x).startsWith('@')?x.slice(1):(()=>{const[id,ix]=String(x).split('#');const n=byId(id)?.name;return n?(ix!=null?n+' · '+'XY'[+ix]:n):x})()}
  else if(SELK.has(k))x=(t.sel[k]&&t.sel[k][x])||x;
  else if(typeof x==='number'||!isNaN(+x)){x=fmt(+x)+(ANG.has(k)||ANG90.has(k)?'°':'')}
  out.push(lb+': '+x)}
 return{h:e.name+' · '+(e.k==='point'?t.K.point:t.ty[e.k][e.type]),b:out}}
{const tip=document.createElement('div');tip.id='hovtip';views.appendChild(tip);let raf=0,last=null;
 const segD=(px,py,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/l)):0;return Math.hypot(px-a.x-u*dx,py-a.y-u*dy)};
 const run=()=>{raf=0;const ev=last;if(!ev)return;const vp=ev.target.closest&&ev.target.closest('.vp');if(!vp||ev.buttons||RUL.on&&vp.dataset.v==='ep'){tip.style.display='none';return}
  const k=vp.dataset.v,cam=VW[k]&&VW[k].cam,H=G[k]&&G[k].userData.hov;if(!cam||!H){tip.style.display='none';return}
  const r=vp.getBoundingClientRect(),px=ev.clientX-r.left,py=ev.clientY-r.top,sc=q=>{const v=q.clone().project(cam);return{x:(v.x+1)/2*r.width,y:(1-v.y)/2*r.height,z:v.z}};
  let best=null,bd=7;for(const h of H){if(h.layer!==0&&k!=='persp')continue;if(!stepOK(h.st))continue;const e=S.ents[h.e];if(!e||e.hide)continue;
   const Q=h.P.map(sc);let d;if(Q.length===1)d=Math.hypot(px-Q[0].x,py-Q[0].y)-3;else{d=1e9;for(let i=0;i<Q.length-1;i++)d=Math.min(d,segD(px,py,Q[i],Q[i+1]))}
   if(d<bd||(h.pt&&d<bd+3)){bd=d;best=e}}
  let T_=null;if(!best){const o=sc(new V());if(Math.hypot(px-o.x,py-o.y)<8)T_={h:'(0; 0; 0)',b:[]}}else T_=hovText(best);
  if(!T_){tip.style.display='none';return}const _u=0,vr=views.getBoundingClientRect();
  tip.innerHTML=`<div>${esc(T_.h)}</div>${T_.b.map(x=>`<div class="sub">${esc(x)}</div>`).join('')}`;tip.style.display='block';
  let x=ev.clientX-vr.left+14,y=ev.clientY-vr.top+14;if(x+tip.offsetWidth>vr.width-4)x=ev.clientX-vr.left-14-tip.offsetWidth;if(y+tip.offsetHeight>vr.height-4)y=ev.clientY-vr.top-14-tip.offsetHeight;tip.style.left=x+'px';tip.style.top=y+'px'};
 views.addEventListener('pointermove',ev=>{last=ev;if(!raf)raf=requestAnimationFrame(run)});views.addEventListener('pointerleave',()=>{last=null;tip.style.display='none'})}

function updSV(cam){const L_=G.persp.userData.sv;if(!L_||!L_.length)return;let dir=null;
 if(cam.isOrthographicCamera){const a=new V(0,0,-1).unproject(cam),b=new V(0,0,1).unproject(cam);dir=b.sub(a).normalize()}
 for(const r of L_){const fr=r.so.N.map((n,i)=>n.dot(dir||r.C[i].clone().sub(cam.position))<0);
  for(const x of r.ed){const f1=x.e.f[0],f2=x.e.f[1],v1=fr[f1],v2=f2===undefined?v1:fr[f2],vis=x.smo?v1!==v2:(v1||v2);
   x.a.visible=vis&&stepOK(x.a.userData.st);if(x.b)x.b.visible=!vis&&stepOK(x.b.userData.st)}}}

/* reta × plano pelo método geral: plano auxiliar α que contém a reta, reta i = α ∩ θ, ponto I = i ∩ r */
function auxTraces(n,h,nm,c,o=.75){for(const[k,n2,M,t]of[[1,new V(0,0,1),P1,'h'],[2,new V(0,1,0),P2,'f']]){const q=pp(n,h,n2,0);if(!q)continue;const s2=clipLine(q.p,q.d);if(!s2)continue;const A=M(s2[0]),Bq=M(s2[1]),cc=pc(k,c);seg([A,Bq],cc,{o});lab(A.clone().lerp(Bq,.92),t+nm,cc)}}
/* reta × sólido (GD): plano auxiliar π projetante horizontal que contém r; secção 1,2,… lida em r₁; chamadas; secção₂; X₂,Y₂ = r₂ ∩ secção₂ */
function drawRS(m,c,pts){const sh=S.show,{l,so}=m;if(!l||!so||!sh.proj)return 0;
 let an=new V().crossVectors(l.d,new V(0,0,1));if(an.lengthSq()<1e-9)an=new V(0,1,0);an.normalize();const ah=an.dot(l.p);
 ph(1);auxTraces(an,ah,'π',c);if(sh.space&&!B.ep){const poly=clipPlane(an,ah);if(poly)seg(loop(poly),c,{layer:1,o:.35,dash:true})}
 const c1=pc(1,c),c2=pc(2,c);
 if(so.sphere){// esfera: a secção por π é um círculo; π vertical → em PHP um diâmetro [1₁2₁] sobre hπ com o centro Q₁; se π for frontal, em PFP aparece em VG (compasso com centro Q₂)
  const C=so.sphere.c,R=so.sphere.r,dd=an.dot(C)-ah;if(Math.abs(dd)>=R)return 1;const Q=C.clone().addScaledVector(an,-dd),rho=Math.sqrt(R*R-dd*dd),t=new V().crossVectors(an,new V(0,0,1)).normalize(),u=new V().crossVectors(an,t).normalize();
  const A=Q.clone().addScaledVector(t,rho),B=Q.clone().addScaledVector(t,-rho),circ=[...Array(96)].map((_,i)=>{const a=2*Math.PI*i/96;return Q.clone().addScaledVector(t,rho*Math.cos(a)).addScaledVector(u,rho*Math.sin(a))});
  ph(2);dot(P1(Q),c1,0,5);lab(P1(Q),'Q₁',c1);[A,B].forEach((p,i)=>{dot(P1(p),c1,0,5);lab(P1(p),String(i+1)+'₁',c1)});
  ph(3);if(sh.calls)call12(Q,c,.45);
  ph(4);dot(P2(Q),c2,0,5);lab(P2(Q),'Q₂',c2);const fr=Math.abs(Math.abs(an.y)-1)<1e-6;
  if(fr){ph(5);seg(loop(circ.map(P2)),c2,{o:.8})}
  else{ph(5);if(sh.calls){call12(A,c,.45);call12(B,c,.45)}[A,B].forEach((p,i)=>{dot(P2(p),c2,0,5);lab(P2(p),String(i+1)+'₂',c2)});const top=Q.clone().addScaledVector(u,rho),bot=Q.clone().addScaledVector(u,-rho);[top,bot].forEach((p,i)=>{dot(P2(p),c2,0,5);lab(P2(p),String(i+3)+'₂',c2)});seg(loop(circ.map(P2)),c2,{o:.8})}
  if(sh.space&&!B.ep)seg(loop(circ),c,{layer:1,o:.7});
  ph(6);(pts||[]).forEach((p,i)=>{dot(P2(p),c2,0,6);lab(P2(p),'XY'[i]+'₂',c2)});return 7}
 const fig=clipSolid(so,{n:an,h:ah},1).fig;if(!fig)return 1;const KP=keyPts(fig).map(k=>kAt(fig,k));// curvas: só os pontos notáveis
 ph(2);KP.forEach((p,i)=>{dot(P1(p),c1,0,5);lab(P1(p),String(i+1)+'₁',c1)});
 ph(3);if(sh.calls)KP.forEach(p=>call12(p,c,.45));
 ph(4);KP.forEach((p,i)=>{dot(P2(p),c2,0,5);lab(P2(p),String(i+1)+'₂',c2)});
 ph(5);seg(loop(fig.map(P2)),c2,{o:.8});if(sh.space&&!B.ep)seg(loop(fig),c,{layer:1,o:.7});
 ph(6);(pts||[]).forEach((p,i)=>{dot(P2(p),c2,0,6);lab(P2(p),'XY'[i]+'₂',c2)});return 7}
function drawRP(m,c,nm='I'){const sh=S.show,{l,pl}=m;if(!l||!pl||!sh.proj)return;const I=lp(l,pl);if(!I)return;
 const vert=Math.abs(pl.n.z)<1e-6,topo=Math.abs(pl.n.y)<1e-6;
 if(vert||topo){// plano projetante: I lê-se diretamente no traço
  const k=vert?1:2,M=vert?P1:P2,cc=pc(k,c);ph(1);dot(M(I),cc,0,6);lab(M(I),nm+'₁₂'[k-1],cc);ph(2);call12(I,c,.6);return}
 let an=new V().crossVectors(l.d,new V(0,0,1));if(an.lengthSq()<1e-9)an=new V(0,1,0);an.normalize();const ah=an.dot(l.p);
 ph(1);auxTraces(an,ah,'π',c);if(sh.space&&!B.ep){const poly=clipPlane(an,ah);if(poly)seg(loop(poly),c,{layer:1,o:.35,dash:true})}
 const q=pp(an,ah,pl.n,pl.h);if(!q)return;const i=lnOf(q.p.clone(),q.d.clone());if(!i)return;const T_=traces(i);
 ph(2);for(const[nm,P]of[['H',T_.H],['F',T_.F]]){if(!P)continue;dot(P1(P),pc(1,c),0,5);dot(P2(P),pc(2,c),0,5);lab(P1(P),nm+'₁',pc(1,c));lab(P2(P),nm+'₂',pc(2,c));if(sh.calls)call12(P,c,.45)}
 ph(3);const s2=clipLine(i.p,i.d);if(s2){const[a,b]=s2;for(const[k,M]of[[1,P1],[2,P2]]){const A=M(a),Bq=M(b),cc=pc(k,c);seg([A,Bq],cc,{o:.8});lab(A.clone().lerp(Bq,.08),'i'+'₁₂'[k-1],cc)}if(sh.space&&!B.ep)seg([a,b],c,{layer:1,o:.7})}
 const kI=2;// α é projetante horizontal (ou frontal): i₁ ≡ r₁, I₂ = i₂ ∩ r₂
 ph(4);const M=kI===1?P1:P2,cc=pc(kI,c);dot(M(I),cc,0,6);lab(M(I),nm+'₁₂'[kI-1],cc);
 ph(5);if(sh.calls)call12(I,c,.6)}
