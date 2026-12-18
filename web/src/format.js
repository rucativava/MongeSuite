/* ---------- open exercise format (MongeSuite JSON + short text) ----------
   Spec: FORMAT.md / formato.html (generated from fmtSpec()). Keys in English; the
   header is optional; unknown keys warn, x-* keys are ignored; one bad entity never
   stops the rest. */
var FMT_VERSION='1.0.0';
var FMT_URL='https://github.com/rucativava/MongeSuite/blob/main/web/FORMAT.md';
var FMT_KIND={point:'point',line:'line',plane:'plane',polygon:'polygon',solid:'solid',section:'section',rebat:'auxiliary',shadow:'shadow'};
var FMT_M={
 point:{coords:'coords',bissetor:'onBisector',naReta:'onLine',noPlano:'onPlane',interRetaPlano:'linePlane',interRetas:'lineLine',traco:'trace',naFace1:'onFaceTop',naFace2:'onFaceFront',medio:'midpoint',distancia:'atDistance',rebatido:'rabatted',contraRebatido:'counterRabatted'},
 line:{horizontal:'horizontal',frontal:'frontal',topo:'perpPFP',vertical:'vertical',fh:'parallelLT',perfil:'profile',perfilAng:'profileAngle',obliqua:'oblique',angulos:'angles',passante:'throughLT',pontos:'twoPoints',paralela:'parallel',perpPlano:'perpendicular',maiorDeclive:'steepest',maiorInclinacao:'steepestFrontal',interPlanos:'planePlane',segmento:'segment',segPontos:'segmentPoints',segComp:'segmentLength'},
 plane:{horizontal:'horizontal',frontal:'frontal',perfil:'profile',topo:'perpPFP',vertical:'perpPHP',rampa:'ramp',rampaPonto:'rampPoint',rampaPontos:'rampPoints',rampaAngulo:'rampAngle',passante:'throughLT',passantePonto:'throughLTPoint',obliquo:'oblique',obliquoTraco:'obliqueTrace',perpBissetor:'perpBisector',tresPontos:'threePoints',retaPonto:'linePoint',duasRetas:'twoLines',maiorDeclive:'fromSteepest',maiorInclinacao:'fromSteepestFrontal',paralelo:'parallel',perpReta:'perpendicular',bissetor:'bisector'},
 polygon:{regular:'regular',vertice:'centreVertex',lado:'side',verticeLado:'vertexSide',verticeRaio:'vertexRadius',diagonal:'diagonal',retangulo:'rectangle',losango:'rhombus',circulo:'circle',pontos:'points'},
 solid:{piramide:'pyramid',piramideV:'pyramidApex',prisma:'prism',prismaObl:'prismOblique',prismaAresta:'prismEdge',cubo:'cube',esfera:'sphere'},
 section:{inter:'intersection',seccao:'planeSection',retaSolido:'lineSolid'},
 rebat:{rebat:'rabatment',mudancaF:'changeFrontal',mudancaH:'changeHorizontal',rotacaoV:'rotationVertical',rotacaoT:'rotationPerpPFP'},
 shadow:{conv:'conventional',vetor:'vector'}};
var FMT_W={thin:.6,normal:1,medium:1.6,thick:2.4};
/* words accepted for kinds and weights (en + pt first, then a few others); compared without accents/case */
var FMT_KW={point:'point ponto punto punkt pt',line:'line linha reta recta retta droite gerade linea segment segmento',plane:'plane plano piano plan ebene',polygon:'polygon figure figura poligono polygone',solid:'solid solido solide korper',section:'section seccao secao interseccao intersecao intersection sezione schnitt',rebat:'auxiliary aux rabatment rebatimento metodo method',shadow:'shadow sombra ombre schatten'};
var FMT_WW={thin:'thin fina fino fine',normal:'normal regular',medium:'medium media medio moyenne mittel',thick:'thick grossa grosso bold epaisse dick'};
function fmtNorm(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
function fmtKind(w){const n=fmtNorm(w);for(const k in FMT_KIND)if(n===k||n===fmtNorm(FMT_KIND[k])||FMT_KW[k].split(' ').includes(n))return k;return null}
function fmtMethod(k,w){if(w==null||w==='')return null;const n=fmtNorm(w).replace(/[\s_-]/g,'');for(const t in FMT_M[k])if(fmtNorm(t)===n||fmtNorm(FMT_M[k][t])===n)return t;return null}
function fmtWeight(w){if(typeof w==='number'&&isFinite(w))return w>2?2.4:w>1.3?1.6:w<.8?.6:1;const n=fmtNorm(w);for(const k in FMT_W)if(FMT_WW[k].split(' ').includes(n))return FMT_W[k];return null}
function fmtWName(lw){let b='normal',d=9;for(const k in FMT_W){const x=Math.abs(FMT_W[k]-(+lw||1));if(x<d){d=x;b=k}}return b}
const FMT_RESERVED=new Set(['type','kind','method','by','name','id','style','visible','hidden','params','castshadow','note','label','color','weight']);

/* ---- export: app state → document ---- */
function fmtDoc(title){const names={},cnt={};for(const e of S.ents)cnt[e.name]=(cnt[e.name]||0)+1;for(const e of S.ents)names[e.id]=cnt[e.name]>1?e.id:e.name;
 const ref=x=>{const s=String(x);if(s[0]==='@')return s;const[id,ix]=s.split('#');const n=names[+id];return n==null?s:(ix!=null?n+'#'+ix:n)};
 const ents=S.ents.map(e=>{const o={type:FMT_KIND[e.k],method:FMT_M[e.k][e.type]||e.type,name:e.name};if(Object.values(cnt).some(n=>n>1))o.id=e.id;
  const F=TYPES[e.k][e.type]||[];for(const k of Object.keys(e.v)){if(k==='lw')continue;const x=e.v[k];if(x===''||x==null)continue;if(!F.includes(k)&&x===DEF[k])continue;o[k]=REFK[k]?ref(x):x}
  o.style={color:colOf(e.c),weight:fmtWName(e.v.lw)};o.visible=!e.hide;if(e.sh)o.castShadow=true;return o});
 const d={format:'mongesuite',version:FMT_VERSION,meta:{title:title||'',generator:'MongeSuite '+VERSION,created:new Date().toISOString().slice(0,10),lang:S.lang},units:'cm',entities:ents,
  view:{perspective:S.pm||'con',ppp:!!S.show.ppp,axes:S.show.axes!==false,fold:S.fold||0,light:S.light||[-1,-1,-1],step:S.step==null?null:S.step}};
 if(!d.meta.title)delete d.meta.title;return d}
function fmtJSON(title){const d=fmtDoc(title),E=d.entities;d.entities='@@E@@';return JSON.stringify(d,null,1).replace('"@@E@@"','[\n'+E.map(e=>'  '+JSON.stringify(e).replace(/","/g,'", "').replace(/,"/g,', "').replace(/":/g,'": ')).join(',\n')+'\n ]')}

/* ---- tolerant parsing ---- */
function fmtLoose(txt){let s=String(txt).replace(/^\uFEFF/,'').trim();const f=s.match(/```[a-z]*\s*\n([\s\S]*?)```/i);if(f)s=f[1].trim();
 try{return JSON.parse(s)}catch(_){}
 let r='',q=null;for(let i=0;i<s.length;i++){const c=s[i];if(q){r+=c;if(c==='\\'){r+=s[++i]||'';continue}if(c===q)q=null;continue}
  if(c==='"'||c==="'"){q=c;r+=c;continue}if(c==='/'&&s[i+1]==='/'){while(i<s.length&&s[i]!=='\n')i++;r+='\n';continue}if(c==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i+2);if(i<0)break;i++;continue}r+=c}
 r=r.replace(/'((?:[^'\\]|\\.)*)'/g,(m,b)=>'"'+b.replace(/"/g,'\\"')+'"').replace(/([{,]\s*)([A-Za-z_$][\w$-]*)\s*:/g,'$1"$2":').replace(/,\s*([}\]])/g,'$1');
 return JSON.parse(r)}

/* ---- import: document (or bare list) → entities, with warnings ---- */
function fmtRead(o){const W=[];if(Array.isArray(o))o={entities:o};if(!o||typeof o!=='object')throw new Error('no entities');
 const list=o.entities||o.entidades||o.objects||o.elements;if(!Array.isArray(list))throw new Error('no entities');
 if(o.format&&fmtNorm(o.format)!=='mongesuite')W.push('format "'+o.format+'"');
 if(o.version&&+String(o.version).split('.')[0]>+FMT_VERSION.split('.')[0])W.push('version '+o.version+' > '+FMT_VERSION);
 for(const k in o)if(!['format','version','meta','statement','units','entities','entidades','objects','elements','view','steps'].includes(k)&&!/^x-/i.test(k))W.push('? '+k);
 if(o.units&&!/^cm$/i.test(o.units))W.push('units '+o.units+' (cm)');
 const ents=[],byName={},used=new Set();let nid=1;
 const pre=list.map((x,i)=>{const id=Number.isInteger(+x?.id)&&x?.id!==''&&x?.id!=null&&!used.has(+x.id)?+x.id:null;if(id!=null)used.add(id);return id});
 const nextId=()=>{while(used.has(nid))nid++;used.add(nid);return nid};
 const look=(x,kind)=>{if(x==null||x==='')return'';if(typeof x==='number'){return byId[x]!=null?String(x):(W.push('ref '+x),'')}const s=String(x).trim();if(s[0]==='@')return s;
  const[n,ix]=s.split('#');const e=byName[n]||byName[fmtNorm(n)];if(!e){W.push('ref "'+s+'"');return''}return String(e.id)+(ix!=null?'#'+ix:'')};
 const byId={};
 list.forEach((x,i)=>{try{if(!x||typeof x!=='object')throw new Error('not an object');
   const L={},O={};for(const k in x){L[fmtNorm(k)]=x[k];O[fmtNorm(k)]=k}if(x.params&&typeof x.params==='object')for(const k in x.params){L[fmtNorm(k)]=x.params[k];O[fmtNorm(k)]=k}
   const k=fmtKind(L.type??L.kind);if(!k)throw new Error('type "'+(L.type??L.kind)+'"');
   let t=fmtMethod(k,L.method??L.by);if(!t){if(L.method!=null||L.by!=null)throw new Error('method "'+(L.method??L.by)+'"');t=k==='point'&&'x'in L&&'y'in L&&'z'in L?'coords':DEFTYPE[k]}
   const F=TYPES[k][t],v={...DEF};const fl={};for(const f of[...Object.keys(DEF),...F])fl[fmtNorm(f)]=f;// os parâmetros do tipo ganham (af ≠ aF só pela caixa)
   for(const kk in L){if(FMT_RESERVED.has(kk)||/^x-/.test(kk))continue;const f=O[kk]in DEF||F.includes(O[kk])?O[kk]:fl[kk];if(!f){W.push((x.name||'#'+(i+1))+': ? '+kk);continue}
    let val=L[kk];if(REFK[f]){v[f]=look(val,REFK[f]);continue}
    if(typeof DEF[f]==='number'||(DEF[f]==null&&!SELK.has(f))){const n=typeof val==='number'?val:parseFloat(String(val).replace(',','.'));if(isFinite(n))v[f]=n;else W.push((x.name||'#'+(i+1))+': '+kk+'='+val);continue}
    if(typeof val==='boolean')val=val?'1':'0';v[f]=String(val)}
   const st=x.style&&typeof x.style==='object'?x.style:{},wv=st.weight??x.weight;if(wv!=null){const w=fmtWeight(wv);if(w)v.lw=w;else W.push((x.name||'')+': weight '+wv)}
   const cv=st.color??x.color;let c=ents.length%NHUE;if(cv!=null){if(typeof cv==='number'&&cv>=0)c=cv%PAL.length;else{const h=String(cv).trim().toLowerCase(),i2=PAL.findIndex(p=>p.toLowerCase()===h);c=i2>=0?i2:/^#[0-9a-f]{6}$/.test(h)?h:(W.push((x.name||'')+': color '+cv),c)}}
   const id=pre[i]!=null?pre[i]:nextId(),name=String(x.name??'').trim().slice(0,12)||(PREF[k]||k[0])+id;
   const e={id,k,name,type:t,v,c,hide:x.visible===false||x.hidden===true};if(x.castShadow||x.castshadow)e.sh=true;
   ents.push(e);byId[id]=e;byName[name]=e;byName[fmtNorm(name)]=e}catch(err){W.push('#'+(i+1)+(x&&x.name?' '+x.name:'')+': '+err.message)}});
 if(!ents.length)throw new Error(W.join('; ')||'no entities');
 return{ents,meta:o.meta||{},view:o.view||{},warn:W}}

/* ---- short text language → document ---- */
var FMT_INTER=/\s*(?:∩|\^|\bx\b|\binter\b|\bintersect(?:s|ion)?\b|\bcap\b)\s*/i;
function fmtText(txt){const ents=[],meta={},W=[],kinds={};
 const num=s=>{const n=parseFloat(String(s).replace(',','.'));return isFinite(n)&&/^[-+]?\d*[.,]?\d+$/.test(String(s).trim())?n:null};
 const lines=String(txt).split(/\r?\n/);
 for(let li=0;li<lines.length;li++){let line=lines[li].replace(/\s(#|\/\/).*$/,'').trim();if(!line||line[0]==='#'||line.startsWith('//'))continue;
  let m=line.match(/^(title|titulo|título|statement|enunciado|author|autor|source|fonte)\s*:\s*(.*)$/i);
  if(m){const k=fmtNorm(m[1]);const key={titulo:'title',enunciado:'statement',autor:'author',fonte:'source'}[k]||k;if(key==='statement')meta.statement=m[2];else meta[key]=m[2];continue}
  try{const style={};let vis=true;
   line=line.replace(/\b(weight|espessura|grossura)\s*[=:]\s*(\S+)/i,(_,a,b)=>{style.weight=b;return''}).replace(/\b(color|colour|cor)\s*[=:]\s*(\S+)/i,(_,a,b)=>{style.color=b;return''})
    .replace(/(^|\s)(hidden|oculto|oculta|escondido)(?=\s|$)/i,()=>{vis=false;return' '}).trim();
   const push=o=>{if(Object.keys(style).length)o.style=style;if(!vis)o.visible=false;ents.push(o);kinds[o.name]=fmtKind(o.type)};
   // A(3;2;4)  ·  A = (3, 2, 4)
   m=line.match(/^([^\s(=]+)\s*=?\s*\(\s*([-+\d.,]+)\s*[;,\s]\s*([-+\d.,]+)\s*[;,\s]\s*([-+\d.,]+)\s*\)$/);
   if(m){const c=[m[2],m[3],m[4]].map(s=>+s.replace(',','.'));if(c.some(n=>!isFinite(n)))throw new Error('coordinates');push({type:'point',name:m[1],x:c[0],y:c[1],z:c[2]});continue}
   // I = r ∩ α
   m=line.match(/^(?:(\S+)\s+)?([^\s=]+)\s*=\s*([^\s∩^]+)\s*(?:∩|\^|\s+x\s+|\s+inter\s+|\s+intersect\s+|\s+cap\s+)\s*([^\s]+)(?:\s+(.*))?$/i);
   if(m&&kinds[m[3]]!==undefined&&kinds[m[4]]!==undefined){const a=kinds[m[3]],b=kinds[m[4]],n=m[2],has=(p,q)=>(a===p&&b===q)||(a===q&&b===p),fst=p=>a===p?m[3]:m[4],snd=p=>a===p?m[4]:m[3];
    let o;if(has('line','plane'))o={type:'point',method:'linePlane',name:n,lA:fst('line'),pl:fst('plane')};else if(a==='line'&&b==='line')o={type:'point',method:'lineLine',name:n,lA:m[3],lB:m[4]};
    else if(a==='plane'&&b==='plane')o={type:'line',method:'planePlane',name:n,pl:m[3],pl2:m[4]};else if(has('plane','solid'))o={type:'section',method:'planeSection',name:n,so:fst('solid'),pl:fst('plane'),keep:(m[5]||'0').trim()};
    else if(has('line','solid'))o={type:'section',method:'lineSolid',name:n,lA:fst('line'),so:fst('solid')};else o={type:'section',method:'intersection',name:n,oA:m[3],oB:m[4]};
    if(m[1]&&fmtKind(m[1])&&fmtKind(m[1])!==fmtKind(o.type))W.push((li+1)+': '+m[1]);push(o);continue}
   // kind name [=] [method] args…   (point A 3 2 4 · reta r = A B · plano θ = rampa 4 5 · polygon F = regular @h O n=5 s=4)
   const tk=line.split(/[\s;]+/).filter(Boolean);if(tk[1]&&tk[1].length>1&&tk[1].endsWith('='))tk[1]=tk[1].slice(0,-1);if(tk[2]==='=')tk.splice(2,1);else if(tk[2]&&tk[2][0]==='='&&tk[2].length>1)tk[2]=tk[2].slice(1);const k=fmtKind(tk[0]);if(!k)throw new Error('?');
   const name=tk[1];if(!name)throw new Error('name');let rest=tk.slice(2),t=null;
   if(rest.length&&fmtMethod(k,rest[0])){t=fmtMethod(k,rest[0]);rest=rest.slice(1)}
   if(!t&&fmtNorm(tk[0]).startsWith('segment'))t='segPontos';
   const kv={},pos=[];for(const r of rest){const q=r.match(/^([A-Za-z]\w*)=(.*)$/);if(q)kv[q[1]]=q[2];else pos.push(r)}
   const refs=pos.filter(p=>num(p)==null),nums=pos.filter(p=>num(p)!=null).map(num);
   if(!t){const rk=refs.map(r=>r[0]==='@'?'plane':kinds[r]);const c=(p)=>rk.filter(x=>x===p).length;
    t=k==='point'?(nums.length>=3?'coords':DEFTYPE.point):k==='line'?(c('point')>=2?'pontos':c('plane')===2?'interPlanos':nums.length>=6?'obliqua':DEFTYPE.line)
     :k==='plane'?(c('point')>=3?'tresPontos':c('line')>=2?'duasRetas':c('line')===1&&c('point')===1?'retaPonto':DEFTYPE.plane)
     :k==='polygon'?(c('point')>=3&&!c('plane')?'pontos':c('point')===1&&nums.length===1&&c('plane')?'circulo':DEFTYPE.polygon)
     :k==='solid'?(c('polygon')&&c('point')?'piramideV':c('point')===1&&nums.length===1?'esfera':DEFTYPE.solid)
     :k==='section'?(c('solid')&&c('plane')?'seccao':c('solid')&&c('line')?'retaSolido':'inter'):DEFTYPE[k]}
   const F=TYPES[k][t],o={type:k,method:t,name};
   let ri=0,ni=0;for(const f of F){if(f in kv)continue;if(REFK[f]){if(f==='at'&&!refs.length)continue;if(ri<refs.length){const want=REFK[f],r=refs[ri];const rk=r[0]==='@'?'plane':kinds[r];
      if(['point','line','plane','polygon','solid'].includes(want)&&rk&&rk!==want&&!(want==='polygon'&&rk==='polygon'))continue;o[f]=refs[ri++]}}
    else if(!SELK.has(f)&&ni<nums.length)o[f]=nums[ni++]}
   if(ri<refs.length||ni<nums.length)W.push((li+1)+': '+[...refs.slice(ri),...nums.slice(ni)].join(' '));
   Object.assign(o,kv);push(o)}catch(err){W.push((li+1)+': «'+lines[li].trim()+'»'+(err.message&&err.message!=='?'?' ('+err.message+')':''))}}
 return{doc:{format:'mongesuite',version:FMT_VERSION,meta,entities:ents},warn:W}}

/* ---- open anything: MS1./MS0. code, JSON document, bare list, short text ---- */
async function fmtOpen(txt){const s=String(txt||'').trim();if(!s)throw new Error('empty');
 if(/^MS[01]\./.test(s.replace(/\s+/g,'')))return{ms:true};
 let doc=null,W=[];if(/^[\[{]|^```/.test(s)){try{doc=fmtLoose(s)}catch(e){W.push('JSON: '+e.message)}}
 if(!doc){const r=fmtText(s);if(!r.doc.entities.length)throw new Error(W.concat(r.warn).join('; ')||'?');doc=r.doc;W=r.warn}
 const r=fmtRead(doc);r.warn=W.concat(r.warn);return r}
function fmtApply(r){S.step=null;S.rul=[];S.ents=r.ents;S.nid=Math.max(0,...r.ents.map(e=>e.id))+1;S.sel=null;S.preset=null;
 if(r.ents.some(e=>e.sh)&&!r.ents.some(e=>e.k==='shadow'))S.ents.push(shadowEnt(S.nid++,Array.isArray(r.view.light)?r.view.light:null,0,0));
 const v=r.view||{};if(['con','iso','cav','mil'].includes(v.perspective)&&v.perspective!==S.pm){S.pm=v.perspective;try{perspCam();ctlFor('persp');setLayers()}catch(_){}}
 if(typeof v.ppp==='boolean')S.show.ppp=v.ppp;if(typeof v.axes==='boolean')S.show.axes=v.axes;if(typeof v.fold==='number'&&isFinite(v.fold))S.fold=Math.max(0,Math.min(90,v.fold));
 if(Array.isArray(v.light)&&v.light.length===3&&v.light.every(n=>typeof n==='number'&&isFinite(n)))S.light=v.light;
 S.title=(r.meta&&r.meta.title)||'';commit(true);if(Number.isInteger(v.step))setStep(v.step)}

/* ---- the specification: src/spec.md (pt) and src/spec.en.md (en) → FMT_DOCS in src/specdoc.js, + generated reference ---- */
var FMT_URLS={pt:'https://github.com/rucativava/MongeSuite/blob/main/web/FORMAT.pt.md',en:FMT_URL};
function fmtLang(l){return l==='pt'?'pt':'en'}
function fmtSpec(lang){lang=fmtLang(lang||(typeof S!=='undefined'&&S.lang)||'en');const pt=lang==='pt',P_=T[lang],f=P_.f||{},sel=P_.sel||{},ty=P_.ty||{},K=P_.K||{};
 const W=pt?{caster:'ponto, reta, figura ou sólido',any:'qualquer objeto',src:'ponto, reta, figura ou sólido',figure:'ponto ou figura',point:'ponto',line:'reta',plane:'plano',polygon:'figura',solid:'sólido',rebat:'método auxiliar',nameOf:'nome de',open:'abertura em',or:'ou',def:'por defeito',opt:'opcional',pl:' (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)',m1:' método',mn:' métodos',hd:'| método | descrição | parâmetros |'}
  :{caster:'a point, line, figure or solid',any:'any object',src:'a point, line, figure or solid',figure:'a point or figure',point:'a point',line:'a line',plane:'a plane',polygon:'a figure',solid:'a solid',rebat:'an auxiliary method',nameOf:'name of',open:'opening in',or:'or',def:'default',opt:'optional',pl:' (or `"@h"`, `"@f"`, `"@p"`: horizontal, frontal or profile through the 1st point)',m1:' method',mn:' methods',hd:'| method | description | parameters |'};
 const kindOf=r=>W[r]||r;
 const fdoc=(k,kk)=>{let d=f[k]||k;if(REFK[k])d+=' — '+W.nameOf+' '+kindOf(REFK[k]);
  if(SELK.has(k)&&sel[k])d+=' — '+Object.entries(sel[k]).map(([a,b])=>'`"'+a+'"` '+b).join(', ');
  if(ANG.has(k))d+='; '+W.open+' `'+k+'o`: `"e"` '+W.or+' `"d"`';if(k==='pl'&&kk==='polygon')d+=W.pl;
  if(DEF[k]!==undefined&&DEF[k]!==''&&!REFK[k])d+='; '+W.def+' `'+JSON.stringify(DEF[k])+'`';if(OPTIONAL.has(k))d+='; '+W.opt;return d};
 let ref='',ki=0;for(const k of KORDER){const nm=Object.keys(TYPES[k]).length;ref+='\n### 16.'+(++ki)+' '+FMT_KIND[k]+' · '+(K[k]||k)+'\n\n<details>\n<summary>'+nm+(nm===1?W.m1:W.mn)+': '+Object.keys(TYPES[k]).map(t=>FMT_M[k][t]).join(', ')+'</summary>\n\n'+W.hd+'\n|---|---|---|\n';
  for(const t in TYPES[k]){const L=(ty[k]&&ty[k][t])||t;ref+='| `'+FMT_M[k][t]+'` ('+t+') | '+L+' | '+TYPES[k][t].map(p=>'`'+p+'`: '+fdoc(p,k)).join('<br>')+' |\n'}ref+='\n</details>\n'}
 const doc=typeof FMT_DOCS==='object'&&FMT_DOCS?FMT_DOCS[lang]:'';
 return String(doc||'').replace(/\{\{VERSION\}\}/g,FMT_VERSION).replace(/\{\{APPVERSION\}\}/g,typeof VERSION==='string'?VERSION:'').replace('{{REFERENCE}}',ref.trim())}
/* minimal Markdown → HTML for the spec (headings with ids, lists, tables, ~~~ code, `code`, **bold**) */
function fmtHTML(md,idp){const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const inl=s=>esc(s).replace(/&lt;br&gt;/g,'<br>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
 const slug=s=>(idp||'')+fmtNorm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 let h='',code=false,lists=[],tbl=null;const toc=[];
 const closeL=(n=0)=>{while(lists.length>n)h+='</'+lists.pop()+'>'};const closeT=()=>{if(tbl){h+='</tbody></table></div>';tbl=null}};
 for(const l of String(md).split('\n')){
  if(/^(~~~|```)/.test(l)){if(code){h+='</code></pre>';code=false}else{closeL();closeT();h+='<pre><code>';code=true}continue}
  if(code){h+=esc(l)+'\n';continue}
  let m=l.match(/^(#{1,3}) (.*)$/);if(m){closeL();closeT();const n=m[1].length,id=slug(m[2]);if(n>1)toc.push({n,id,t:m[2]});h+=`<h${n} id="${id}">${inl(m[2])}</h${n}>`;continue}
  m=l.match(/^<(\/?details)>$/);if(m){closeL();closeT();h+='<'+m[1]+'>';continue}m=l.match(/^<summary>(.*)<\/summary>$/);if(m){h+='<summary>'+inl(m[1])+'</summary>';continue}
  if(/^\|/.test(l)){closeL();const c=l.replace(/^\||\|$/g,'').split('|').map(x=>x.trim());if(c.every(x=>/^-+$/.test(x)))continue;
   if(!tbl){tbl=1;h+='<div class="tw"><table><thead><tr>'+c.map(x=>'<th>'+inl(x)+'</th>').join('')+'</tr></thead><tbody>';continue}h+='<tr>'+c.map(x=>'<td>'+inl(x)+'</td>').join('')+'</tr>';continue}
  closeT();
  m=l.match(/^(\s*)(- |\d+\. )(.*)$/);if(m){const d=m[1].length?2:1,tg=/\d/.test(m[2])?'ol':'ul';while(lists.length>d)h+='</'+lists.pop()+'>';while(lists.length<d){lists.push(tg);h+='<'+tg+'>'}h+='<li>'+inl(m[3])+'</li>';continue}
  if(!l.trim()){closeL();continue}closeL();h+='<p>'+inl(l)+'</p>'}
 closeL();closeT();if(code)h+='</code></pre>';
 let tocH='<nav class="toc">';for(let i=0;i<toc.length;i++){const x=toc[i];if(x.n!==2)continue;const sub=[];for(let j=i+1;j<toc.length&&toc[j].n===3;j++)sub.push(toc[j]);const A=`<a href="#${x.id}">${inl(x.t)}</a>`;tocH+=sub.length?`<details><summary>${A}</summary><div class="tsub">${sub.map(y=>`<a href="#${y.id}">${inl(y.t)}</a>`).join('')}</div></details>`:A}tocH+='</nav>';
 return{html:h,toc:tocH}}
var FMT_CSS=`.sd{font-size:13px;line-height:1.6;color:#111}.sd h1{font-size:20px;font-weight:400;margin:0 0 10px;line-height:1.3}
.sd h2{font-size:12px;font-weight:400;text-transform:uppercase;letter-spacing:.08em;margin:34px 0 12px;padding-top:10px;border-top:1px solid #111}
.sd h3{font-size:13px;font-weight:400;margin:22px 0 6px;color:#111}.sd p{margin:0 0 9px}.sd ul,.sd ol{margin:0 0 11px;padding-inline-start:22px}.sd li{margin:3px 0}
.sd pre{background:#f2f2f0;padding:10px 12px;overflow:auto;font-size:11.5px;line-height:1.45;margin:0 0 14px}.sd code{font-family:inherit;font-size:.94em;background:#f2f2f0;padding:0 3px}.sd pre code{background:none;padding:0}
.sd .tw{overflow:auto;margin:0 0 14px}.sd table{border-collapse:collapse;width:100%;font-size:12px;line-height:1.5}.sd th,.sd td{border-bottom:1px solid #ddd;padding:5px 10px 5px 0;text-align:start;vertical-align:top}
.sd th{font-weight:400;color:#777;border-bottom:1px solid #111}.sd td code{white-space:nowrap}.sd b{font-weight:400;border-bottom:1px solid #111}
.toc a{display:block;font-size:12px;line-height:1.45;color:#111;text-decoration:none;padding:3px 0}.toc a:hover{text-decoration:underline}.toc details>summary{list-style:none;cursor:pointer;position:relative;padding-inline-end:14px}.toc details>summary::-webkit-details-marker{display:none}.toc details>summary::after{content:'+';position:absolute;right:0;top:3px;font-size:12px;color:#777}.toc details[open]>summary::after{content:'−'}.toc .tsub{padding:0 0 4px 12px;border-inline-start:1px solid #ddd;margin-inline-start:4px}.toc .tsub a{font-size:11.5px;color:#444}
.sd details{margin:0 0 14px}.sd details>summary{cursor:pointer;font-size:12px;color:#444;padding:4px 0;list-style:none}.sd details>summary::-webkit-details-marker{display:none}.sd details>summary::before{content:'+ ';color:#111}.sd details[open]>summary::before{content:'− '}`;
