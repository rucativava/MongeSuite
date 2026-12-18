/* ---------- open exercise format (MongeSuite JSON + short text) ----------
   Spec: FORMAT.md / formato.html (generated from fmtSpec()). Keys in English; the
   header is optional; unknown keys warn, x-* keys are ignored; one bad entity never
   stops the rest. */
var FMT_VERSION='1.0.0';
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
  view:{perspective:S.pm||'con',ppp:!!S.show.ppp,fold:S.fold||0,light:S.light||[-1,-1,-1],step:S.step==null?null:S.step}};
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
   const L={};for(const k in x)L[fmtNorm(k)]=x[k];if(x.params&&typeof x.params==='object')for(const k in x.params)L[fmtNorm(k)]=x.params[k];
   const k=fmtKind(L.type??L.kind);if(!k)throw new Error('type "'+(L.type??L.kind)+'"');
   let t=fmtMethod(k,L.method??L.by);if(!t){if(L.method!=null||L.by!=null)throw new Error('method "'+(L.method??L.by)+'"');t=k==='point'&&'x'in L&&'y'in L&&'z'in L?'coords':DEFTYPE[k]}
   const F=TYPES[k][t],v={...DEF};const fl={};for(const f of[...F,...Object.keys(DEF)])fl[fmtNorm(f)]=f;
   for(const kk in L){if(FMT_RESERVED.has(kk)||/^x-/.test(kk))continue;const f=fl[kk];if(!f){W.push((x.name||'#'+(i+1))+': ? '+kk);continue}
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
function fmtApply(r){S.step=null;S.ents=r.ents;S.nid=Math.max(0,...r.ents.map(e=>e.id))+1;S.sel=null;S.preset=null;
 if(r.ents.some(e=>e.sh)&&!r.ents.some(e=>e.k==='shadow'))S.ents.push(shadowEnt(S.nid++,Array.isArray(r.view.light)?r.view.light:null,0,0));
 const v=r.view||{};if(['con','iso','cav','mil'].includes(v.perspective)&&v.perspective!==S.pm){S.pm=v.perspective;try{perspCam();ctlFor('persp');setLayers()}catch(_){}}
 if(typeof v.ppp==='boolean')S.show.ppp=v.ppp;if(typeof v.fold==='number'&&isFinite(v.fold))S.fold=Math.max(0,Math.min(90,v.fold));
 if(Array.isArray(v.light)&&v.light.length===3&&v.light.every(n=>typeof n==='number'&&isFinite(n)))S.light=v.light;
 S.title=(r.meta&&r.meta.title)||'';commit(true);if(Number.isInteger(v.step))setStep(v.step)}

/* ---- the specification (also written to FORMAT.md / formato.html by tools/spec.js) ---- */
function fmtSpec(){const en=T.en,f=en.f||{},sel=en.sel||{},ty=en.ty||{};
 const fdoc=k=>{let d=f[k]||k;if(REFK[k])d+=' — name of a '+(REFK[k]==='caster'?'point, line, figure or solid':REFK[k]==='any'?'any object':REFK[k]==='src'?'point, line, figure or solid':REFK[k]==='figure'?'figure':REFK[k]);
  const sk=sel[k]||(ANG.has(k)?null:null);if(SELK.has(k)&&sk)d+=' — one of: '+Object.entries(sk).map(([a,b])=>'"'+a+'" ('+b+')').join(', ');
  if(ANG.has(k))d+='; side: "'+k+'o" = "e" (opens left) or "d" (opens right)';if(k==='pl')d+=' (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)';
  if(DEF[k]!==undefined&&DEF[k]!==''&&!REFK[k])d+='; default '+JSON.stringify(DEF[k]);if(OPTIONAL.has(k))d+='; optional';return d};
 let ref='';for(const k of KORDER){ref+='\n### '+FMT_KIND[k]+'\n';for(const t in TYPES[k]){const L=(ty[k]&&ty[k][t])||t;ref+='\n- **'+FMT_M[k][t]+'** — '+L+'\n';for(const p of TYPES[k][t])ref+='  - `'+p+'`: '+fdoc(p)+'\n'}}
 return `# MongeSuite exercise format ${FMT_VERSION}

An open, plain-text format for descriptive geometry exercises (Monge method), so that a person or any AI can write an exercise outside MongeSuite and open it in the app. Paste it into the exercise code box, load the .json file, or drop the file on the page.

## Rules for AI assistants

When you are asked to turn a problem statement into a MongeSuite exercise:

1. Answer with one JSON document in a single \`\`\`json code block, and nothing else inside the block.
2. Always include the header: \`"format": "mongesuite"\`, \`"version": "${FMT_VERSION}"\`, \`"meta"\` (at least \`title\`, \`source\`, \`generator\`) and \`"units": "cm"\`.
3. Use the descriptive geometry methods below (oblique plane by its traces, ramp plane, line by two points…) instead of building everything from coordinates. Let the app compute results: use intersection, section and line-solid methods rather than computing those points yourself.
4. Give only the data of the statement and the steps of the construction in drawing order. Objects that are only auxiliary may be \`"visible": false\`.
5. Mark what the exercise asks for with \`"style": {"weight": "thick"}\`. Leave the rest at \`"normal"\`.
6. If something in the statement cannot be expressed, add it in \`"statement"\` and do not invent data.

## Conventions

- Coordinates (abscissa; distance from PFP = y; height = z) in centimetres. Positive abscissas are to the observer's LEFT.
- X = ground line (LT). PHP: z = 0; PFP: y = 0; PPP: x = 0. First dihedron: y ≥ 0 and z ≥ 0.
- Conventional light: direction (-1, -1, -1).
- Angles in degrees. An angle with the ground line also says to which side it opens: \`"ao": "e"\` (left) or \`"d"\` (right) for \`a\`; \`aho\` for \`ah\`, \`afo\` for \`af\`, \`a1o\`, \`a2o\`.

## Minimal document

Only \`entities\` is required; a bare list of entities also opens.

\`\`\`json
{"entities": [
 {"type": "point", "name": "A", "x": 3, "y": 2, "z": 4},
 {"type": "point", "name": "B", "x": -2, "y": 5, "z": 1},
 {"type": "line", "method": "twoPoints", "name": "r", "pA": "A", "pB": "B", "style": {"weight": "thick"}}
]}
\`\`\`

## Full document

\`\`\`json
{
 "format": "mongesuite",
 "version": "${FMT_VERSION}",
 "meta": {"title": "Line and oblique plane", "author": "", "license": "", "lang": "pt", "source": "Exam 708, 2025, 1st phase, ex. 1", "created": "2026-12-18", "generator": "name of the person or AI"},
 "statement": "Text of the statement (optional).",
 "units": "cm",
 "entities": [
  {"type": "plane", "method": "oblique", "name": "α", "x0": 2, "ah": 40, "aho": "d", "af": 55, "afo": "d", "style": {"color": "#7a4fd6", "weight": "normal"}, "visible": true},
  {"type": "point", "method": "coords", "name": "P", "x": -1, "y": 3, "z": 2, "style": {"weight": "normal"}, "visible": true},
  {"type": "line", "method": "perpendicular", "name": "p", "at": "P", "pl": "α", "style": {"weight": "normal"}, "visible": true},
  {"type": "point", "method": "linePlane", "name": "I", "lA": "p", "pl": "α", "style": {"weight": "thick"}, "visible": true}
 ],
 "view": {"perspective": "con", "ppp": false, "fold": 0, "light": [-1, -1, -1], "step": null},
 "x-myschool": {"anything": "extensions start with x- and are kept out of the way"}
}
\`\`\`

## Header (all optional)

- \`format\`: always \`"mongesuite"\`.
- \`version\`: version of this format (semver). Same major version = compatible.
- \`meta\`: \`title\`, \`author\`, \`license\`, \`lang\` (pt, en, …), \`source\` (exam, book, page), \`created\` (YYYY-MM-DD), \`generator\` (who or what wrote it).
- \`statement\`: the text of the problem.
- \`units\`: \`"cm"\`.
- \`view\`: \`perspective\` ("con" conical, "iso" isometric, "cav" cavalier, "mil" military), \`ppp\` (show the profile plane), \`fold\` (0–90, rotation of the PFP in the perspective), \`light\` ([x, y, z]), \`step\` (construction step to open at; null = complete).
- \`steps\`: reserved for future use.
- Keys that start with \`x-\` are extensions: the app ignores them silently. Any other unknown key gives a warning and is ignored.

## Entities

Every entity has:

- \`type\`: point, line, plane, polygon, solid, section, auxiliary, shadow.
- \`method\`: how it is defined (see the reference). If missing, a point with x, y, z is "coords"; otherwise the first method of the type is used.
- \`name\`: unique name, used by other entities to refer to it (Greek letters are fine).
- \`style\`: \`{"color": "#rrggbb", "weight": "thin" | "normal" | "medium" | "thick"}\`. Default weight: "normal".
- \`visible\`: true or false (default true).
- Optional: \`castShadow\`: true (casts a shadow with the conventional light), \`id\` (integer, only needed if two entities share a name).
- The parameters of its method, flat in the entity (or inside \`"params": {…}\`). References to other entities are their names. A section point can be referred to as \`"XY#0"\` and \`"XY#1"\`.

Entities are read in order: an entity can only refer to entities above it. Parsing is tolerant: keys and words are case-insensitive and accents are optional, trailing commas and comments are accepted, numbers can be written "3,5", and an entity with an error is skipped with a warning without stopping the others.

## Short text form (by hand)

One object per line. Words in English, or in Portuguese. The app converts it to the JSON above.

\`\`\`
title: Reta e plano oblíquo
A(3;2;4)
B(-2;5;1)
line r = A B                      # reta r = A B
plane α = oblique x0=2 ah=40 af=55
I = r ∩ α   weight=thick
P(0;4;0) hidden
polygon F = regular @h P n=5 s=4
solid S = pyramid F h=7           # sólido S = pirâmide F h=7
N = S ∩ α                         # section of a solid by a plane
\`\`\`

- \`Name(x; y; z)\` is a point. \`kind name = [method] refs numbers key=value\` defines any object: names fill the method's references in order, plain numbers fill its numeric parameters in order, \`key=value\` sets any parameter.
- \`a ∩ b\` (or \`^\`, \`x\`, \`inter\`) intersects two objects: line ∩ plane → point, line ∩ line → point, plane ∩ plane → line, plane ∩ solid → section, line ∩ solid → entry and exit points.
- At the end of a line: \`weight=thin|normal|medium|thick\` (\`espessura=fina|normal|média|grossa\`), \`color=#rrggbb\` (\`cor=\`), \`hidden\` (\`oculto\`).
- \`#\` or \`//\` start a comment. \`title:\`, \`statement:\`, \`author:\`, \`source:\` fill the header.

## Reference: types, methods and parameters
${ref}
`}
