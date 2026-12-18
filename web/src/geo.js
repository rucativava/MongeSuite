/* ---------- geometry ---------- */
function clipLine(p,d,lim=L){let t0=-1e9,t1=1e9;
 for(const k of['x','y','z']){if(Math.abs(d[k])<1e-12){if(p[k]<-lim-1e-9||p[k]>lim+1e-9)return null;continue}
  let a=(-lim-p[k])/d[k],b=(lim-p[k])/d[k];if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}
 if(t1-t0<1e-9)return null;return[p.clone().addScaledVector(d,t0),p.clone().addScaledVector(d,t1)]}
const CORN=[];for(const x of[-L,L])for(const y of[-L,L])for(const z of[-L,L])CORN.push(new V(x,y,z));
const EDG=[];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=CORN[i],b=CORN[j];if((a.x!==b.x)+(a.y!==b.y)+(a.z!==b.z)===1)EDG.push([a,b])}
function basis(n){let u=Math.abs(n.z)>.999?new V(1,0,0):new V().crossVectors(n,new V(0,0,1)).normalize();
 if(u.x<-EPS||(Math.abs(u.x)<EPS&&u.y<0))u.negate();return[u,new V().crossVectors(n,u)]}
function orderPlanar(P,n){if(P.length<3)return P;const c=P.reduce((s,q)=>s.add(q),new V()).divideScalar(P.length),[u,w]=basis(n);
 const ang=A=>{const d=A.clone().sub(c);return Math.atan2(w.dot(d),u.dot(d))};return P.slice().sort((A,B)=>ang(A)-ang(B))}
const dedupe=P=>{const R=[];for(const q of P)if(!R.some(o=>o.distanceTo(q)<1e-6))R.push(q);return R};
function clipPlane(n,h){const P=[];
 for(const[a,b]of EDG){const da=n.dot(a)-h,db=n.dot(b)-h;if(da*db>0||da===db)continue;P.push(a.clone().lerp(b,da/(da-db)))}
 const Q=dedupe(P);return Q.length<3?null:orderPlanar(Q,n)}
function pp(n1,h1,n2,h2){const d=new V().crossVectors(n1,n2);if(d.lengthSq()<1e-10)return null;
 const a=n1.dot(n1),b=n1.dot(n2),c=n2.dot(n2),det=a*c-b*b;
 return{p:n1.clone().multiplyScalar((h1*c-h2*b)/det).addScaledVector(n2,(h2*a-h1*b)/det),d:d.normalize()}}
function lp(ln,pl){const k=pl.n.dot(ln.d);if(Math.abs(k)<1e-10)return null;return ln.p.clone().addScaledVector(ln.d,(pl.h-pl.n.dot(ln.p))/k)}
const inBox=p=>Math.abs(p.x)<=L+1e-6&&Math.abs(p.y)<=L+1e-6&&Math.abs(p.z)<=L+1e-6;
function orientN(n,h){if(n.z<-EPS||(Math.abs(n.z)<EPS&&(n.y<-EPS||(Math.abs(n.y)<EPS&&n.x<0)))){n.negate();h=-h}return{n,h}}
function newell(P){const n=new V();for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];n.x+=(a.y-b.y)*(a.z+b.z);n.y+=(a.z-b.z)*(a.x+b.x);n.z+=(a.x-b.x)*(a.y+b.y)}return n.normalize()}
const cen=P=>P.reduce((s,q)=>s.add(q),new V()).divideScalar(P.length);
function hull2(P){const p=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(p.length<3)return p;const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const lo=[],up=[];for(const q of p){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=1e-12)lo.pop();lo.push(q)}
 for(const q of p.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=1e-12)up.pop();up.push(q)}
 return lo.slice(0,-1).concat(up.slice(0,-1))}
function clipHalf(P,f){const R=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=f(a),db=f(b);
 if(da>=0)R.push(a);if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db);R.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return R}

/* angles: the exam's "abertura para a esquerda/direita"; positive abscissas are to the left */
const ANGV=(v,k)=>{const a=+v[k];return(v[k+'o']||'e')==='d'?180-a:a};
const cs=a=>[Math.cos(a*D2R),Math.sin(a*D2R)];
const X_=new V(1,0,0),Y_=new V(0,1,0),Z_=new V(0,0,1);
const rampDir=(v)=>{const[c,s]=cs(+v.aP);return new V(0,v.sobe==='t'?-c:c,s)};
const plOf=(n,p)=>{if(n.lengthSq()<1e-12)return null;n.normalize();return{kind:'plane',...orientN(n,n.dot(p))}};
const lnOf=(p,d)=>d.lengthSq()<1e-12?null:{kind:'line',p,d:d.normalize()};

function rebatCore(v,pl){if(!pl)return null;const m=v.charn==='f'?new V(0,1,0):new V(0,0,1),hg=pp(pl.n,pl.h,m,0);if(!hg)return null;
 const d=hg.d.clone().normalize(),w=new V().crossVectors(pl.n,d).normalize();let u=new V().crossVectors(m,d).normalize();if(u.dot(w)<0)u.negate();if(v.sent==='2')u.negate();
 const foot=P=>hg.p.clone().addScaledVector(d,P.clone().sub(hg.p).dot(d));
 const reb=P=>{const Q=foot(P);return Q.addScaledVector(u,P.clone().sub(Q).dot(w))},con=P=>{const Q=foot(P);return Q.addScaledVector(w,P.clone().sub(Q).dot(u))};
 return{hinge:{p:hg.p,d},w,u,m,charn:v.charn,foot,reb,con,pl,constr:v.constr||'arco',onPl:P=>P.clone().addScaledVector(pl.n,pl.h-pl.n.dot(P)),flat:P=>P.clone().addScaledVector(m,-m.dot(P))}}
const coreOf=id=>{const e=byId(id);if(!e||e.k!=='rebat')return null;const v={...DEF,...e.v};const pl=geo(String(v.pl));return pl&&pl.kind==='plane'?rebatCore(v,pl):null};
function rebatCalc(v,R){const pl=R('pl','plane'),C=rebatCore(v,pl);if(!C)return null;const{hinge:hg,m,reb,con}=C;
 // other trace, rebatted
 let ot=null;const o2=pp(pl.n,pl.h,v.charn==='f'?new V(0,0,1):new V(0,1,0),0);if(o2){const a=o2.p.clone(),b=o2.p.clone().addScaledVector(o2.d,1);ot={p:reb(a),d:reb(b).sub(reb(a)).normalize()}}
 let src=null,rb=null,fgId=null;if(v.fg){const f=geo(String(v.fg));const P=f&&(f.kind==='polygon'?f.pts:f.kind==='section'?f.fig:f.kind==='point'?[f.p]:null),one=f&&f.kind==='point';
  if(P&&(one||P.length>=3)){fgId=String(v.fg);if(v.modo==='c'){rb=P.map(p=>p.clone().addScaledVector(m,-m.dot(p)));src=rb.map(con)}else{src=P.map(p=>p.clone().addScaledVector(pl.n,pl.h-pl.n.dot(p)));rb=src.map(reb)}}}
 return{...C,kind:'rebat',din:Math.max(0,Math.min(100,+(v.din??100)))/100,ot,src,rb,pts:src,n:pl.n.clone(),circle:false,modo:v.modo,fgId,one:src&&src.length===1,fgName:(byId(v.fg)||{}).name}}
function planeDir(n,ang){let h=Math.abs(n.z)>.999?new V(1,0,0):new V().crossVectors(n,new V(0,0,1)).normalize();if(h.x<-EPS||(Math.abs(h.x)<EPS&&h.y<0))h.negate();
 let up=new V().crossVectors(n,h).normalize();if(Math.abs(n.z)>.999?up.y<0:up.z<-EPS||(Math.abs(up.z)<EPS&&up.y<0))up.negate();const[c_,s_]=cs(ang);return h.multiplyScalar(c_).addScaledVector(up,s_)}
/* mudança de diedro e rotação: pontos e arestas do objeto de origem */
function srcPE(g){if(!g)return null;if(g.kind==='section'){if(g.solid)g=g.solid;else if(g.fig)g={kind:'polygon',pts:g.fig};else if(g.pts&&g.pts.length)return{P:g.pts.map(p=>p.clone()),E:[]};else return null}
 if(g.kind==='point')return{P:[g.p.clone()],E:[]};
 if(g.kind==='line'){const s=g.seg||clipLine(g.p,g.d);return s?{P:s.map(p=>p.clone()),E:[[0,1]],inf:!g.seg}:null}
 if(g.kind==='polygon')return{P:g.pts.map(p=>p.clone()),E:g.pts.map((_,i)=>[i,(i+1)%g.pts.length])};
 if(g.kind==='solid')return{P:g.V.map(p=>p.clone()),E:g.E.map(e=>[e.a,e.b]),sm:g.E.map(e=>g.sm[e.f[0]]&&g.sm[e.f[1]])};return null}
function transCalc(v,t,st){const s=srcPE(geo(String(v.src??''),st));if(!s||!s.P.length)return null;const srcId=String(v.src);
 if(t==='mudancaF'||t==='mudancaH'){const k=t==='mudancaF'?1:2,N=k===1?Z_.clone():Y_.clone(),Q=k===1?new V(+v.x,+v.y,0):new V(+v.x,0,+v.z),[c_,s_]=cs(ANGV(v,'a')),u=k===1?new V(c_,s_,0):new V(c_,0,s_);
  const m=new V().crossVectors(u,N).normalize(),C=cen(s.P.map(p=>p.clone())),sg=m.dot(C.clone().sub(Q))<0?-1:1,mS=m.multiplyScalar(sg);
  const foot=s.P.map(p=>Q.clone().addScaledVector(u,p.clone().sub(Q).dot(u))),dist=s.P.map(p=>N.dot(p));
  return{kind:'mudanca',k,N,Q,u,mS,...s,foot,dist,srcId}}
 if(t==='rotacaoV'||t==='rotacaoT'){const k=t==='rotacaoV'?1:2,N=k===1?Z_.clone():Y_.clone(),C=k===1?new V(+v.x,+v.y,0):new V(+v.x,0,+v.z),th=(+v.rot||0)*D2R;
  const rot=(p,a)=>p.clone().sub(C).applyAxisAngle(N,a).add(C);return{kind:'rotacao',k,N,C,th,rot,...s,Pr:s.P.map(p=>rot(p,th)),srcId}}
 return null}
let MEMO=new Map();
const byId=id=>S.ents.find(x=>String(x.id)===String(id));
function geo(id,stack=new Set()){if(MEMO.has(id))return MEMO.get(id);const e=byId(id);if(!e||stack.has(e.id))return null;
 stack.add(e.id);let g=null;try{g=calc(e,stack)}catch(err){g=null}stack.delete(e.id);MEMO.set(id,g);return g}
function calc(e,st){const v={...DEF,...e.v},R=(k,kind)=>{const[id,ix]=String(v[k]??'').split('#');let g=geo(id,st);if(g&&g.kind==='section'&&kind!=='section')g=fromInter(g,kind,ix);return g&&g.kind===kind?g:null};
 if(e.k==='shadow'){const L0=e.type==='vetor'?new V(+v.lx,+v.ly,+v.lz):new V(-1,-1,-1),L=L0.lengthSq()<1e-9?new V(-1,-1,-1):L0.clone();return{kind:'shadow',L0,L:L.normalize(),ob:v.ob?String(v.ob):'',rays:v.rays==='1',sep:v.sepr==='1',tg:+v.tg||0,own:v.own==='1'}}
 let P0;if(v.at){const a=R('at','point');if(!a)return null;P0=a.p.clone();v.x=P0.x;v.y=P0.y;v.z=P0.z}else P0=new V(+v.x,+v.y,+v.z);
 const t=e.type;
 if(e.k==='point'){let p;
  if(t==='coords')p=P0;
  else if(t==='bissetor'){const s=v.bis==='24'?-1:1,val=+v.val;p=v.giv==='y'?new V(+v.x,val,s*val):new V(+v.x,s*val,val)}
  else if(t==='naReta'){const l=R('lA','line');if(!l||Math.abs(l.d[v.cv])<1e-9)return null;p=l.p.clone().addScaledVector(l.d,(+v.val-l.p[v.cv])/l.d[v.cv])}
  else if(t==='noPlano'){const pl=R('pl','plane');if(!pl)return null;if(Math.abs(pl.n[v.unk])<1e-9){const k=['y','x','z'].find(q=>q!==v.unk&&Math.abs(pl.n[q])>1e-6);if(!k)return null;v.unk=k;e.v.unk=k}p=P0.clone();p[v.unk]=0;p[v.unk]=(pl.h-pl.n.dot(p))/pl.n[v.unk]}
  else if(t==='interRetaPlano'){const l=R('lA','line'),pl=R('pl','plane');if(!l||!pl)return null;p=lp(l,pl)}
  else if(t==='interRetas'){const a=R('lA','line'),b=R('lB','line');if(!a||!b)return null;const w=a.p.clone().sub(b.p),dd=a.d.dot(b.d),den=1-dd*dd;if(den<1e-9)return null;
   const s=(dd*b.d.dot(w)-a.d.dot(w))/den,u=(b.d.dot(w)-dd*a.d.dot(w))/den,q1=a.p.clone().addScaledVector(a.d,s),q2=b.p.clone().addScaledVector(b.d,u);if(q1.distanceTo(q2)>1e-3)return null;p=q1}
  else if(t==='traco'){const l=R('lA','line');if(!l)return null;p=traces(l)[v.tr]}
  else if(t==='medio'){const a=R('pA','point'),b=R('pB','point');if(!a||!b)return null;p=a.p.clone().add(b.p).multiplyScalar(.5)}
  else if(t==='distancia'){const l=R('lA','line'),a=R('pA','point');if(!l||!a)return null;const q=l.p.clone().addScaledVector(l.d,a.p.clone().sub(l.p).dot(l.d));p=q.addScaledVector(l.d,+v.d)}
  else if(t==='rebatido'||t==='contraRebatido'){const C=coreOf(v.rb),a=R('pA','point');if(!C||!a)return null;
   if(t==='rebatido'){const P=C.onPl(a.p);return{kind:'point',p:C.reb(P),rbc:{C,P,Pr:C.reb(P),only:true}}}
   const Pr=C.flat(a.p),P=C.con(Pr);return{kind:'point',p:P,rbc:{C,P,Pr}}}
  else if(t==='naFace1'||t==='naFace2'){const so=R('so','solid');if(!so)return null;const k=t==='naFace1'?1:2,dir=k===1?Z_.clone():Y_.clone(),base=k===1?new V(+v.x,+v.y,0):new V(+v.x,0,+v.z),up=v.vis!=='2';
   if(so.sphere){const{c,r}=so.sphere,dv=base.clone().sub(c);dv[k===1?'z':'y']=0;const rho=dv.length();if(rho>r+1e-9)return null;const h=Math.sqrt(Math.max(0,r*r-rho*rho))*(up?1:-1);return{kind:'point',p:c.clone().add(dv).addScaledVector(dir,h),face:{so,k,sph:true}}}
   let t0=-1e9,t1=1e9,f0=-1,f1=-1;for(let i=0;i<so.F.length;i++){const n=so.N[i],h=n.dot(so.V[so.F[i][0]]),den=n.dot(dir),num=h-n.dot(base);
    if(Math.abs(den)<1e-12){if(num<0)return null;continue}const tt=num/den;if(den<0){if(tt>t0){t0=tt;f0=i}}else if(tt<t1){t1=tt;f1=i}}
   if(t1-t0<1e-9)return null;return{kind:'point',p:base.clone().addScaledVector(dir,up?t1:t0),face:{so,k,fi:up?f1:f0}}}
  if(p&&t==='interRetaPlano')return{kind:'point',p,meth:{l:R('lA','line'),pl:R('pl','plane')}};
  return p?{kind:'point',p}:null}
 if(e.k==='line'){
  switch(t){
  case'horizontal':{const[c,s]=cs(ANGV(v,'a'));return lnOf(P0,new V(c,s,0))}
  case'frontal':{const[c,s]=cs(ANGV(v,'a'));return lnOf(P0,new V(c,0,s))}
  case'topo':return lnOf(new V(+v.x,0,+v.z),Y_.clone());
  case'vertical':return lnOf(new V(+v.x,+v.y,0),Z_.clone());
  case'fh':return lnOf(new V(0,+v.y,+v.z),X_.clone());
  case'perfil':return lnOf(P0,new V(0,v.y2-v.y,v.z2-v.z));
  case'perfilAng':return lnOf(P0,rampDir(v));
  case'obliqua':return lnOf(P0,new V(v.x2-v.x,v.y2-v.y,v.z2-v.z));
  case'angulos':{const[c1,s1]=cs(ANGV(v,'a1')),[c2,s2]=cs(ANGV(v,'a2'));return lnOf(P0,new V(c1*c2,s1*c2,c1*s2))}
  case'passante':return lnOf(new V(+v.x0,0,0),new V(v.x2-v.x0,+v.y2,+v.z2));
  case'pontos':{const a=R('pA','point'),b=R('pB','point');if(!a||!b)return null;return lnOf(a.p.clone(),b.p.clone().sub(a.p))}
  case'paralela':{const l=R('lA','line');return l?lnOf(P0,l.d.clone()):null}
  case'perpPlano':{const pl=R('pl','plane');return pl?lnOf(P0,pl.n.clone()):null}
  case'maiorDeclive':case'maiorInclinacao':{const pl=R('pl','plane');if(!pl)return null;const ax=t==='maiorDeclive'?Z_:Y_;
   const d=ax.clone().addScaledVector(pl.n,-pl.n.dot(ax));return lnOf(P0.clone().addScaledVector(pl.n,pl.h-pl.n.dot(P0)),d)}
  case'segmento':{const A=P0.clone(),B=new V(+v.x2,+v.y2,+v.z2),l=lnOf(A.clone(),B.clone().sub(A));return l?{...l,seg:[A,B]}:null}
  case'segPontos':{const a=R('pA','point'),b=R('pB','point');if(!a||!b)return null;const l=lnOf(a.p.clone(),b.p.clone().sub(a.p));return l?{...l,seg:[a.p.clone(),b.p.clone()]}:null}
  case'segComp':{const l=R('lA','line'),a=R('pA','point');if(!l||!a||!(+v.d))return null;const A=l.p.clone().addScaledVector(l.d,a.p.clone().sub(l.p).dot(l.d)),B=A.clone().addScaledVector(l.d,+v.d);return{...lnOf(A.clone(),l.d.clone()),seg:[A,B],on:{l,P:a.p.clone()}}}
  case'interPlanos':{const a=R('pl','plane'),b=R('pl2','plane');if(!a||!b)return null;const q=pp(a.n,a.h,b.n,b.h);return q?lnOf(q.p,q.d):null}}
  return null}
 if(e.k==='plane'){const O=new V(+v.x0,0,0);
  switch(t){
  case'horizontal':return plOf(Z_.clone(),new V(0,0,+v.z));
  case'frontal':return plOf(Y_.clone(),new V(0,+v.y,0));
  case'perfil':return plOf(X_.clone(),new V(+v.x,0,0));
  case'topo':{const[c,s]=cs(ANGV(v,'af'));return plOf(new V().crossVectors(Y_,new V(c,0,s)),O)}
  case'vertical':{const[c,s]=cs(ANGV(v,'ah'));return plOf(new V().crossVectors(Z_,new V(c,s,0)),O)}
  case'rampa':return plOf(new V().crossVectors(X_,new V(0,-v.yh,+v.zf)),new V(0,+v.yh,0));
  case'rampaPonto':{const w=v.trc==='h'?new V(0,v.val-P0.y,-P0.z):new V(0,-P0.y,v.val-P0.z);return plOf(new V().crossVectors(X_,w),P0)}
  case'rampaPontos':{const a=R('pA','point'),b=R('pB','point');if(!a||!b)return null;return plOf(new V().crossVectors(X_,b.p.clone().sub(a.p)),a.p)}
  case'rampaAngulo':return plOf(new V().crossVectors(X_,rampDir(v)),P0);
  case'passante':{const[c,s]=cs(+v.a);return plOf(new V().crossVectors(X_,new V(0,c,s)),new V())}
  case'passantePonto':return plOf(new V().crossVectors(X_,P0),new V());
  case'obliquo':{const[c1,s1]=cs(ANGV(v,'ah')),[c2,s2]=cs(ANGV(v,'af'));return plOf(new V().crossVectors(new V(c1,s1,0),new V(c2,0,s2)),O)}
  case'obliquoTraco':{const[c,s]=cs(ANGV(v,'a')),d=v.trc==='h'?new V(c,s,0):new V(c,0,s);return plOf(new V().crossVectors(d,P0.clone().sub(O)),O)}
  case'perpBissetor':{const a=ANGV(v,'ah'),[c1,s1]=cs(a),[c2,s2]=cs(v.bis==='24'?180-a:a);return plOf(new V().crossVectors(new V(c1,s1,0),new V(c2,0,s2)),O)}
  case'tresPontos':{const a=R('pA','point'),b=R('pB','point'),c=R('pC','point');if(!a||!b||!c)return null;return plOf(new V().crossVectors(b.p.clone().sub(a.p),c.p.clone().sub(a.p)),a.p)}
  case'retaPonto':{const l=R('lA','line'),a=R('pA','point');if(!l||!a)return null;return plOf(new V().crossVectors(l.d,a.p.clone().sub(l.p)),l.p)}
  case'duasRetas':{const l1=R('lA','line'),l2=R('lB','line');if(!l1||!l2)return null;let n=new V().crossVectors(l1.d,l2.d);if(n.lengthSq()<1e-10)n=new V().crossVectors(l1.d,l2.p.clone().sub(l1.p));return plOf(n,l1.p)}
  case'maiorDeclive':{const l=R('lA','line');if(!l)return null;return plOf(new V().crossVectors(l.d,new V(-l.d.y,l.d.x,0)),l.p)}
  case'maiorInclinacao':{const l=R('lA','line');if(!l)return null;return plOf(new V().crossVectors(l.d,new V(-l.d.z,0,l.d.x)),l.p)}
  case'paralelo':{const pl=R('pl','plane');return pl?plOf(pl.n.clone(),P0):null}
  case'perpReta':{const l=R('lA','line');return l?plOf(l.d.clone(),P0):null}
  case'bissetor':return plOf(v.bis==='24'?new V(0,1,1):new V(0,1,-1),new V())}
  return null}
 if(e.k==='polygon'){let pts,n,circle=false;
  if(t==='pontos'){pts=['p1','p2','p3','p4','p5','p6'].map(k=>R(k,'point')).filter(Boolean).map(g=>g.p.clone());if(pts.length<3)return null;n=newell(pts);if(!isFinite(n.x))return null;return{kind:'polygon',pts,n:orientN(n,0).n,circle}}
  const first=R(t==='regular'||t==='vertice'||t==='circulo'?'ctr':'pA','point');if(!first)return null;let pl;
  if(String(v.pl).startsWith('@')){const k=v.pl[1],q=first.p;pl=k==='h'?{n:Z_.clone(),h:q.z}:k==='f'?{n:Y_.clone(),h:q.y}:{n:X_.clone(),h:q.x}}else pl=R('pl','plane');
  if(!pl)return null;n=pl.n.clone();const pr=q=>q.clone().addScaledVector(n,pl.h-n.dot(q)),[u,w]=basis(n);
  const ring=(c,R0,f0,N,sg=1)=>{const o=[];for(let i=0;i<N;i++){const f=f0+sg*i*2*Math.PI/N;o.push(c.clone().addScaledVector(u,R0*Math.cos(f)).addScaledVector(w,R0*Math.sin(f)))}return o};
  const angOf=d=>Math.atan2(w.dot(d),u.dot(d)),N=Math.max(3,Math.round(+v.n));
  if(t==='regular'||t==='vertice'||t==='circulo'){const c=pr(first.p);
   if(t==='regular')pts=ring(c,v.s/(2*Math.sin(Math.PI/N)),(v.a-90-180/N)*D2R,N);
   else if(t==='vertice'){const q=R('vtx','point');if(!q)return null;const d=pr(q.p).sub(c);if(d.length()<1e-6)return null;pts=ring(c,d.length(),angOf(d),N)}
   else{if(+v.r<=0)return null;pts=ring(c,+v.r,0,72);circle=true}}
  else if(t==='verticeRaio'){const A=pr(first.p);if(!(+v.r>0))return null;const c=A.clone().addScaledVector(planeDir(n,ANGV(v,'a')),+v.r);pts=ring(c,+v.r,angOf(A.clone().sub(c)),N)}
  else{const A=pr(first.p);let q;if(t==='verticeLado'){let h=Math.abs(n.z)>.999?new V(1,0,0):new V().crossVectors(n,new V(0,0,1)).normalize();if(h.x<-EPS||(Math.abs(h.x)<EPS&&h.y<0))h.negate();
    let up=new V().crossVectors(n,h).normalize();if(Math.abs(n.z)>.999?up.y<0:up.z<-EPS||(Math.abs(up.z)<EPS&&up.y<0))up.negate();const[c_,s_]=cs(ANGV(v,'a'));
    q={p:A.clone().addScaledVector(h,+v.s*c_).addScaledVector(up,+v.s*s_)};if(!(+v.s>0))return null}else q=R(t==='lado'||t==='retangulo'?'pB':'pC','point');if(!q)return null;const B2=pr(q.p),e_=B2.clone().sub(A),Ls=e_.length();if(Ls<1e-6)return null;
   const perp=new V().crossVectors(n,e_).normalize().multiplyScalar(v.side==='2'?-1:1);
   if(t==='lado'||t==='verticeLado'){const c=A.clone().add(B2).multiplyScalar(.5).addScaledVector(perp,Ls/(2*Math.tan(Math.PI/N))),dA=A.clone().sub(c),dB=B2.clone().sub(c);
    const sg=n.dot(new V().crossVectors(dA,dB))>=0?1:-1;pts=ring(c,dA.length(),angOf(dA),N,sg)}
   else if(t==='diagonal'){const c=A.clone().add(B2).multiplyScalar(.5),dA=A.clone().sub(c);pts=ring(c,dA.length(),angOf(dA),N%2?N+1:N)}
   else if(t==='retangulo'){pts=[A,B2,B2.clone().addScaledVector(perp,+v.s),A.clone().addScaledVector(perp,+v.s)]}
   else{const m=A.clone().add(B2).multiplyScalar(.5),q2=new V().crossVectors(n,e_).normalize().multiplyScalar(v.s/2);pts=[A,m.clone().add(q2),B2,m.clone().sub(q2)]}}
  return{kind:'polygon',pts,n:orientN(n.clone(),0).n,circle}}
 if(e.k==='rebat')return t==='rebat'?rebatCalc(v,R):transCalc(v,t,st);
 if(e.k==='solid'&&t==='esfera'){const q=R('ctr','point'),r=+v.r;if(!q||!(r>0))return null;const c=q.p.clone(),nu=32,nv=16,pt=(i,j)=>{const th=Math.PI*j/nv,ph=2*Math.PI*i/nu;return c.clone().add(new V(r*Math.sin(th)*Math.cos(ph),r*Math.sin(th)*Math.sin(ph),r*Math.cos(th)))};
  const F=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=pt(i,j),b=pt(i+1,j),d=pt(i+1,j+1),e_=pt(i,j+1);F.push({pts:j===0?[a,d,e_]:j===nv-1?[a,b,d]:[a,b,d,e_],sm:true})}
  const so=poly3(F);if(so)so.sphere={c,r};return so}
 if(e.k==='solid'){const b=R('pg','polygon')||R('pg','rebat');if(!b)return null;const B_=b.pts,c=cen(B_),F=[{pts:B_}];let gd=null;
  if(t.startsWith('piramide')){let ap;if(t==='piramide')ap=c.clone().addScaledVector(b.n,+v.h);else{const q=R('apex','point');if(!q)return null;ap=q.p.clone()}
   for(let i=0;i<B_.length;i++)F.push({pts:[B_[i],B_[(i+1)%B_.length],ap],sm:b.circle});gd={base:B_,apex:ap}}
  else{let off;if(t==='prisma')off=b.n.clone().multiplyScalar(+v.h);else if(t==='cubo')off=b.n.clone().multiplyScalar(B_[0].distanceTo(B_[1]));
   else if(t==='prismaAresta'){const q=R('ap','point');if(!q)return null;off=q.p.clone().sub(B_[0])}
   else{const q=R('top','point');if(!q)return null;off=q.p.clone().sub(c)}
   const Tp=B_.map(p=>p.clone().add(off));gd={base:B_,top:Tp};F.push({pts:Tp});for(let i=0;i<B_.length;i++){const j=(i+1)%B_.length;F.push({pts:[B_[i],B_[j],Tp[j],Tp[i]],sm:b.circle})}}
  {const r=poly3(F);if(r&&gd)r.gd={...gd,n:b.n.clone().normalize(),h:b.n.clone().normalize().dot(B_[0])};return r}}
 if(e.k==='section'&&t==='inter'){const ga=k=>{const g=geo(String(v[k]),st);if(!g)return null;if(g.kind==='section'){if(g.line)return g.line;if(g.solid)return g.solid;if(g.pts&&g.pts.length===1)return{kind:'point',p:g.pts[0]};return null}return g};return interAny(ga('oA'),ga('oB'))}
 if(e.k==='section'){const so=R('so','solid');if(!so)return null;
  if(t==='retaSolido'){const l=R('lA','line');if(!l)return null;let t0=-1e9,t1=1e9;
   for(let i=0;i<so.F.length;i++){const n=so.N[i],h=n.dot(so.V[so.F[i][0]]),den=n.dot(l.d),num=h-n.dot(l.p);
    if(Math.abs(den)<1e-12){if(num<0)return{kind:'section',pts:[]};continue}const tt=num/den;if(den<0)t0=Math.max(t0,tt);else t1=Math.min(t1,tt)}
   return{kind:'section',pts:t1-t0>1e-9?[l.p.clone().addScaledVector(l.d,t0),l.p.clone().addScaledVector(l.d,t1)]:[]}}
  const pl=R('pl','plane');if(!pl)return null;const k=+v.keep||0;
  const cut=clipSolid(so,pl,k===2?-1:1);return{kind:'section',fig:cut.fig,solid:k?cut.solid:null,src:so}}
 return null}
function poly3(faces){const V_=[],key=new Map(),F=[],sm=[];
 const id=p=>{const k=p.toArray().map(x=>Math.round(x*1e5)).join(',');if(!key.has(k)){key.set(k,V_.length);V_.push(p.clone())}return key.get(k)};
 for(const f of faces){const ix=[];for(const p of f.pts){const i=id(p);if(ix[ix.length-1]!==i)ix.push(i)}if(ix.length>1&&ix[0]===ix[ix.length-1])ix.pop();if(ix.length<3)continue;F.push(ix);sm.push(!!f.sm)}
 if(F.length<4)return null;const C=cen(V_),N=[];
 F.forEach((f,i)=>{let n=newell(f.map(j=>V_[j]));if(n.dot(cen(f.map(j=>V_[j])).sub(C))<0){f.reverse();n.negate()}N.push(n)});
 const E=new Map();F.forEach((f,fi)=>f.forEach((a,i)=>{const b=f[(i+1)%f.length],k=a<b?a+'-'+b:b+'-'+a;if(!E.has(k))E.set(k,{a,b,f:[]});E.get(k).f.push(fi)}));
 return{kind:'solid',V:V_,F,N,sm,E:[...E.values()]}}
function clipSolid(so,pl,s){const out=[],cut=[],d=p=>s*(pl.n.dot(p)-pl.h);
 so.F.forEach((f,fi)=>{const P=f.map(i=>so.V[i]),Rr=[];
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=d(a),db=d(b);
   if(da>=-1e-9)Rr.push(a);if(Math.abs(da)<=1e-9)cut.push(a);
   if((da>1e-9&&db<-1e-9)||(da<-1e-9&&db>1e-9)){const q=a.clone().lerp(b,da/(da-db));Rr.push(q);cut.push(q)}}
  if(Rr.length>=3)out.push({pts:Rr,sm:so.sm[fi]})});
 const cap=orderPlanar(dedupe(cut),pl.n);if(cap.length>=3)out.push({pts:cap});
 return{solid:cap.length>=3?poly3(out):null,fig:cap.length>=3?cap:null}}

/* fold: PFP turns about the LT towards -Y; PPP turns about Z onto PFP, then with it */
let FA=0;
const P1=p=>new V(p.x,p.y,0);
const P2=p=>new V(p.x,-p.z*Math.sin(FA),p.z*Math.cos(FA));
const P3=p=>{const x=(S.px||0)-p.y*Math.sin(FA),y=p.y*Math.cos(FA);return new V(x,y*Math.cos(FA)-p.z*Math.sin(FA),y*Math.sin(FA)+p.z*Math.cos(FA))};
const PM={1:P1,2:P2,3:P3};

function where(p){const t=tr(),e=1e-9,y=p.y,z=p.z;
 if(Math.abs(y)<e&&Math.abs(z)<e)return t.lt0;if(Math.abs(z)<e)return y>0?t.phpA:t.phpP;if(Math.abs(y)<e)return z>0?t.pfpS:t.pfpI;
 let s=t.d(y>0?(z>0?1:4):(z>0?2:3));if(Math.abs(y-z)<e)s+=' · β1/3';if(Math.abs(y+z)<e)s+=' · β2/4';return s}
const co=p=>`(${fmt(p.x)}; ${fmt(p.y)}; ${fmt(p.z)})`;
function traces(ln){const r={};
 if(Math.abs(ln.d.z)>1e-9)r.H=ln.p.clone().addScaledVector(ln.d,-ln.p.z/ln.d.z);
 if(Math.abs(ln.d.y)>1e-9)r.F=ln.p.clone().addScaledVector(ln.d,-ln.p.y/ln.d.y);return r}
function summary(e){const t=tr();MEMO=new Map();const g=geo(String(e.id));if(!g)return t.bad3;
 if(e.k==='point')return co(g.p)+' · '+where(g.p);
 if(e.k==='shadow')return 'L'+co(g.L0)+(g.ob?' · '+(byId(g.ob)?.name||''):'');
 if(e.k==='line'&&g.seg)return co(g.seg[0])+' – '+co(g.seg[1])+' · '+fmt(g.seg[0].distanceTo(g.seg[1]))+' cm';
 if(e.k==='line'){const r=traces(g);return(r.H?'H'+co(r.H):t.noH)+' · '+(r.F?'F'+co(r.F):t.noF)}
 if(e.k==='polygon')return g.circle?t.ty.polygon.circulo:g.pts.length+' '+t.sides;
 if(e.k==='solid')return g.V.length+' '+t.vtx;
 if(e.k==='rebat'&&g.kind==='mudanca')return(byId(g.srcId)?.name||'')+' · '+g.P.length+' '+t.vtx;
 if(e.k==='rebat'&&g.kind==='rotacao')return(byId(g.srcId)?.name||'')+' · '+Math.round(g.th/D2R)+'°';
 if(e.k==='solid'&&g.sphere)return'r = '+fmt(g.sphere.r);
 if(e.k==='rebat')return g.one?t.f.charn+' '+(g.charn==='f'?'f':'h')+(byId(e.v.pl)?.name||'')+' · '+g.fgName+'ᵣ'+co(g.rb[0]):t.f.charn+' '+(g.charn==='f'?'f':'h')+(byId(e.v.pl)?.name||'')+' · '+(g.rb?g.rb.length+' '+t.vtx:t.noFig);
 if(e.k==='section'){if(g.line){const r=traces(g.line);return(r.H?'H'+co(r.H):t.noH)+' · '+(r.F?'F'+co(r.F):t.noF)}if(g.curve)return g.curve.length?g.curve.length+' '+t.sides:t.noCut;if(g.pts)return g.pts.length?(g.pts.length===1?co(g.pts[0])+' · '+where(g.pts[0]):g.pts.map((p,i)=>'XY'[i]+co(p)).join(' · ')):t.noHit;return g.fig?g.fig.length+' '+t.vtx:t.noCut}
 const tr_=(n2)=>{const q=pp(g.n,g.h,n2,0);return q};
 return t.ty.plane[e.type]}

/* interseção genérica: reta, plano ou sólido com reta, plano ou sólido */
function interAny(a,b){const RK={line:0,plane:1,solid:2};if(!a||!b||!(a.kind in RK)||!(b.kind in RK))return null;if(RK[a.kind]>RK[b.kind])[a,b]=[b,a];
 const out=x=>({kind:'section',...x});
 if(a.kind==='line'&&b.kind==='line'){const w=a.p.clone().sub(b.p),dd=a.d.dot(b.d),den=1-dd*dd;if(den<1e-9)return out({pts:[]});
  const s=(dd*b.d.dot(w)-a.d.dot(w))/den,u=(b.d.dot(w)-dd*a.d.dot(w))/den,q1=a.p.clone().addScaledVector(a.d,s),q2=b.p.clone().addScaledVector(b.d,u);return out({pts:q1.distanceTo(q2)>1e-3?[]:[q1]})}
 if(a.kind==='line'&&b.kind==='plane'){const p=lp(a,b);return out({pts:p?[p]:[],meth:p?{l:a,pl:b}:null})}
 if(a.kind==='line'&&b.kind==='solid'){let t0=-1e9,t1=1e9;
  for(let i=0;i<b.F.length;i++){const n=b.N[i],h=n.dot(b.V[b.F[i][0]]),den=n.dot(a.d),num=h-n.dot(a.p);
   if(Math.abs(den)<1e-12){if(num<0)return out({pts:[]});continue}const tt=num/den;if(den<0)t0=Math.max(t0,tt);else t1=Math.min(t1,tt)}
  return out(t1-t0>1e-9?{pts:[a.p.clone().addScaledVector(a.d,t0),a.p.clone().addScaledVector(a.d,t1)],meth:{l:a,so:b}}:{pts:[]})}
 if(a.kind==='plane'&&b.kind==='plane'){const q=pp(a.n,a.h,b.n,b.h);return out({line:q?lnOf(q.p,q.d):null})}
 if(a.kind==='plane'&&b.kind==='solid'){const c=clipSolid(b,a,1);return out({fig:c.fig})}
 // sólido × sólido: A ∩ B (convexos) e as arestas que ficam numa face de cada um
 const fpl=so=>so.F.map((f,i)=>{const n=so.N[i].clone().normalize();return{n,h:n.dot(so.V[f[0]])}});const PA=fpl(a),PB=fpl(b);
 let C=a;for(const q of PB){if(!C)break;C=clipSolid(C,q,-1).solid||(C.V.every(p=>q.n.dot(p)-q.h<=1e-7)?C:null)}
 if(!C)return out({curve:[]});const on=(P,p)=>P.map((q,i)=>Math.abs(q.n.dot(p)-q.h)<1e-5?i:-1).filter(i=>i>=0);
 const curve=[];for(const e of C.E){const p=C.V[e.a],q=C.V[e.b],fa=on(PA,p).filter(i=>on(PA,q).includes(i)),fb=on(PB,p).filter(i=>on(PB,q).includes(i));if(fa.length&&fb.length&&p.distanceTo(q)>1e-6)curve.push([p,q])}
 return out({curve,inter:C})}

/* resultado de uma interseção usado como ponto, reta, figura ou sólido */
function fromInter(g,kind,ix){
 if(kind==='point'&&g.pts&&g.pts.length){const p=g.pts[+ix||0];return p?{kind:'point',p:p.clone()}:null}
 if(kind==='line'&&g.line)return g.line;
 if(kind==='solid'&&g.solid)return g.solid;
 if(kind==='polygon'&&g.fig&&g.fig.length>=3)return{kind:'polygon',pts:g.fig.map(q=>q.clone()),n:newell(g.fig).normalize(),circle:false};
 return null}
function interOpts(k,selfId){const K=REFK[k],o=[];if(!['point','line','solid','polygon'].includes(K))return o;
 for(const x of S.ents){if(x.k!=='section'||x.id===selfId)continue;const g=geo(String(x.id));if(!g)continue;
  if(K==='point'&&g.pts)g.pts.forEach((_,i)=>o.push([g.pts.length===1?String(x.id):x.id+'#'+i,g.pts.length===1?x.name:x.name+' · '+'XY'[i]]));
  if(K==='line'&&g.line)o.push([String(x.id),x.name]);
  if(K==='solid'&&g.solid)o.push([String(x.id),x.name]);
  if(K==='polygon'&&g.fig)o.push([String(x.id),x.name])}
 return o}
