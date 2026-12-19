/* ---------- panel ---------- */
const POOL={point:'ABCDEGKLMNPQRSTUVWXYZ',line:'rstuvwmnabcde',plane:'αβγδπρσθωλμν'};
const PREF={polygon:'pg',solid:'S',section:'C',rebat:'Rb',shadow:'Sb'};
function newName(k){const used=new Set(S.ents.map(e=>e.name));if(POOL[k])return[...POOL[k]].find(c=>!used.has(c))||k[0]+S.nid;let i=1;while(used.has(PREF[k]+i))i++;return PREF[k]+i}
const refOk=(x,k)=>{const K=REFK[k];if(K==='any')return['line','plane','solid'].includes(x.k)||x.k==='section'&&(x.type==='inter'||x.type==='seccao'&&+x.v.keep>0);if(K==='caster')return['point','line','plane','polygon','solid','section'].includes(x.k)||x.k==='rebat'&&x.type==='rebat';if(K==='src')return['point','line','polygon','solid','section'].includes(x.k);if(K==='rebat')return x.k==='rebat'&&x.type==='rebat';if(K==='figure')return x.k==='point'||x.k==='polygon'||x.k==='section'&&x.type==='seccao';if(K==='polygon')return x.k==='polygon'||x.k==='rebat'&&x.v.modo==='c';return x.k===K};
function fillRefs(e){const F=TYPES[e.k][e.type];let taken=new Set();
 for(const k of F){if(!REFK[k])continue;if(e.v[k]!=null&&e.v[k]!==''&&(String(e.v[k])[0]==='@'||byId(String(e.v[k]).split('#')[0]))){taken.add(String(e.v[k]));continue}
  if(k==='pl'&&e.k==='polygon'){e.v.pl='@h';continue}if(OPTIONAL.has(k)){e.v[k]='';continue}
  const c=S.ents.filter(x=>refOk(x,k)&&x.id!==e.id&&!taken.has(String(x.id))).pop();e.v[k]=c?String(c.id):'';if(c)taken.add(String(c.id))}}
function addEnt(k,v={},name){const cnt=S.ents.filter(e=>e.k===k).length;
 const e={id:S.nid++,k,name:name||newName(k),type:DEFTYPE[k],v:{...DEF,...(k==='plane'?{af:40}:{}),...(k==='point'?{x:4-3*(cnt%4),y:2+cnt%3,z:3+cnt%4}:{}),...v},c:S.ents.length%NHUE};
 fillRefs(e);S.ents.push(e);S.step=null;S.sel=e.id;commit(true)}
const tog=keys=>keys.map(k=>`<button data-show="${k}" class="chk${S.show[k]?' on':''}"><span>${tr().show[k]}${k==='pcol'?`<span class="pcs" aria-hidden="true"><i style="background:${PCOL[1]}"></i><i style="background:${PCOL[2]}"></i>${S.show.ppp?`<i style="background:${PCOL[3]}"></i>`:''}</span>`:k==='bw'?`<span class="pcs bws" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i></span>`:''}</span></button>`).join('');
const F_VAL={naReta:'cv',bissetor:'giv'};
const opts=(k,o,cur)=>`<select data-r="${k}">${o.map(([v,n])=>`<option value="${esc(v)}"${String(cur??'')===String(v)?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
function field(e,k){const t=tr(),vk=k==='val'?(F_VAL[e.type]&&e.v[F_VAL[e.type]]):null,lb=vk?t.f[vk]:(t.f[k]||T.pt.f[k]||k);
 if(REFK[k]){const o=[['','—']];if(k==='pl'&&e.k==='polygon')o.push(['@h',t.atH],['@f',t.atF],['@p',t.atP]);
  S.ents.filter(x=>refOk(x,k)&&x.id!==e.id).forEach(x=>o.push([String(x.id),x.name]));
  for(const q of interOpts(k,e.id))if(!o.some(z=>z[0]===q[0]))o.push(q);
  return`<label>${lb}${opts(k,o,e.v[k])}</label>`}
 if(SELK.has(k)){const O=t.sel[k];return`<label${k==='keep'?' style="grid-column:span 3"':''}>${lb}${opts(k,Object.entries(O),e.v[k]??DEF[k])}</label>`}
 const inp=`<input type="number" step="${ANG.has(k)||ANG90.has(k)?5:k==='n'?1:.5}" data-k="${k}" value="${fmt(e.v[k]??DEF[k])}" aria-label="${esc(lb)}">`;
 if(ANG.has(k))return`<label class="ang">${lb}<div>${inp}${opts(k+'o',Object.entries(t.sel.o),e.v[k+'o']??DEF[k+'o']??'e')}</div></label>`;
 return`<label>${lb}${inp}</label>`}
function showAbout(on){let m=document.getElementById('aboutm');if(!on){if(m)m.remove();return}const a=ABOUT[S.lang]||ABOUT.en;if(!m){m=document.createElement('div');m.id='aboutm';document.body.appendChild(m);m.addEventListener('click',ev=>{const cs=ev.target.closest('[data-copyspec]');if(cs)return copySpec(cs);if(ev.target.closest('[data-spec]')){showAbout(false);return showSpec(true)}if(ev.target===m||ev.target.closest('[data-x]'))showAbout(false)})}
 m.dir=S.lang==='ar'?'rtl':'ltr';m.innerHTML=`<div class="abx" role="dialog" aria-modal="true" aria-labelledby="abt"><button class="x" data-x aria-label="×">×</button><h2 id="abt">MongeSuite <span>v${VERSION}</span></h2>${[1,3,5,9].map(i=>`<h3>${a[i]}</h3><p>${a[i+1]}</p>`).join('')}<h3>${tr().views}</h3><p>${tr().tips}</p><p>${tr().conv}</p><h3>${tr().fmtH}</h3><p>${tr().fmtP}</p><p><button class="lnk" data-spec>${tr().fmtLink}</button> · <button class="lnk" data-copyspec>${tr().fmtCopy}</button></p><p class="cp">${a[11]}<br><a href="https://pedroazambujavarela.net" target="_blank" rel="noopener">pedroazambujavarela.net</a></p></div>`;m.querySelector('.x').focus()}
var SPECL=null;function showSpec(on,lang){let m=document.getElementById('specm');if(!on){if(m)m.remove();SPECL=null;return}const t=tr();SPECL=fmtLang(lang||SPECL||S.lang);const L=SPECL;
 if(!document.getElementById('fmtcss')){const st=document.createElement('style');st.id='fmtcss';st.textContent=FMT_CSS;document.head.appendChild(st)}
 const H=fmtHTML(fmtSpec(L),'fs-');if(!m){m=document.createElement('div');m.id='specm';document.body.appendChild(m);
  m.addEventListener('click',ev=>{const a=ev.target.closest('.toc a');if(a){ev.preventDefault();const el=m.querySelector(a.getAttribute('href'));if(el){const d=el.nextElementSibling;if(d&&d.tagName==='DETAILS')d.open=true;el.scrollIntoView({block:'start'})}return}
   const sl=ev.target.closest('[data-slang]');if(sl)return showSpec(true,sl.dataset.slang);const cs=ev.target.closest('[data-copyspec]');if(cs)return copySpec(cs);if(ev.target===m||ev.target.closest('[data-x]'))showSpec(false)})}
 m.innerHTML=`<div class="spx" role="dialog" aria-modal="true" aria-labelledby="spt"><div class="sph"><span id="spt">${t.fmtH} <span class="v">${FMT_VERSION}</span></span><span class="slg">${['en','pt'].map(x=>`<button data-slang="${x}"${x===L?' class="on" aria-pressed="true"':' aria-pressed="false"'}>${x.toUpperCase()}</button>`).join('')}</span><span class="sp"></span><button data-copyspec>${t.fmtCopy}</button><a href="${FMT_URLS[L]}" target="_blank" rel="noopener" title="GitHub · web/${L==='pt'?'FORMAT.pt.md':'FORMAT.md'}">${t.fmtPage}</a><button class="x" data-x aria-label="×">×</button></div><div class="spb">${H.toc}<div class="sd" lang="${L}">${H.html}</div></div></div>`;
 const sd=m.querySelector('.sd');if(sd)sd.scrollTop=0;m.querySelector('[data-copyspec]').focus()}
async function openAny(txt){const t=tr(),msg=s=>{const m=$('#dnamsg');if(m)m.textContent=s};
 try{const r=await fmtOpen(txt);if(r.ms)return fromDNA(txt);fmtApply(r);const w=r.warn;msg(t.opened+(w.length?' '+t.fmtW+' ('+w.length+'): '+w.slice(0,4).join(' · ')+(w.length>4?' …':''):''));if(w.length)console.warn('MongeSuite:',w)}
 catch(e){msg(t.badCode+(e&&e.message&&e.message!=='0'?' ('+e.message+')':''))}}
function saveJSON(){const name=(S.title||(S.preset&&tr().presets[S.preset])||'MongeSuite').replace(/[\\/:*?"<>|]+/g,' ').trim().slice(0,60)||'MongeSuite';exSave(name+'.json',fmtJSON(S.title||(S.preset&&tr().presets[S.preset])||''),'application/json')}
async function copySpec(b){const txt=fmtSpec(SPECL||S.lang);let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(_){try{const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(__){}}
 if(b){const o=b.textContent;b.textContent=ok?tr().fmtCopied:'×';setTimeout(()=>{if(b.isConnected)b.textContent=o},1800)}}
function readFile(f){if(!f)return;const r=new FileReader();r.onload=()=>{const ta=$('#dna');const txt=String(r.result);if(ta&&txt.length<400000)ta.value=txt;openAny(txt)};r.readAsText(f)}
addEventListener('dragover',ev=>{if(ev.dataTransfer&&[...ev.dataTransfer.types].includes('Files')){ev.preventDefault();ev.dataTransfer.dropEffect='copy'}});
addEventListener('drop',ev=>{const f=ev.dataTransfer&&ev.dataTransfer.files&&ev.dataTransfer.files[0];if(!f)return;ev.preventDefault();if(!dnaOpen){dnaOpen=true;panel()}readFile(f)});
const MQD=matchMedia('(prefers-color-scheme: dark)');let DARK=(()=>{const v=localStorage.getItem('ms_theme');return v?v==='dark':MQD.matches})();document.documentElement.classList.toggle('light',!DARK);
MQD.addEventListener&&MQD.addEventListener('change',e=>{if(localStorage.getItem('ms_theme'))return;DARK=e.matches;document.documentElement.classList.toggle('light',!DARK);panel()});
let visOpen=localStorage.getItem('ms_vis')!=='0',dnaOpen=false,cmdOpen=false,colOpen=null,greekOpen=false,caret=null;const GREEK=[...'αβγδεζηθικλμνξπρστυφχψωΓΔΘΛΠΣΦΨΩᵣ₁₂₃′″'];
const kindLine=e=>{const t=tr(),kind=e.k==='point'?t.K.point:['solid','section','rebat'].includes(e.k)?t.ty[e.k][e.type]:t.K[e.k]+' '+t.ty[e.k][e.type],smy=summary(e);return kind+(smy&&!kind.includes(smy)?' · '+smy:'')+(e.k==='shadow'&&SHOUT[e.id]?' · ⚠ '+(t.sh1||T.en.sh1):'')};
function card(e){const t=tr(),sel=S.sel===e.id,kl=kindLine(e);let body='';
 if(sel){const TY=TYPES[e.k],F=TY[e.type];
  body=`<div class="eb"><div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)"><label>${t.name}<span class="nmr"><input data-f="name" value="${esc(e.name)}" maxlength="40"><button class="ic gk${greekOpen?' on':''}" data-greek title="${t.greek}" aria-label="${t.greek}" aria-expanded="${greekOpen}">αβ</button></span></label>
  ${Object.keys(TY).length>1?`<label>${t.type}<select data-f="type">${Object.keys(TY).filter(k=>!(e.k==='section'&&k==='retaSolido'&&e.type!==k)).map(k=>`<option value="${k}"${k===e.type?' selected':''}>${t.ty[e.k][k]}</option>`).join('')}</select></label>`:'<span></span>'}</div>
  ${greekOpen?`<div class="pal gkp">${GREEK.map(l=>`<button data-gl="${l}" aria-label="${l}">${l}</button>`).join('')}</div>`:''}
  <h4 class="ch">${t.cGeo}</h4>
  <div class="grid">${F.filter(k=>k!=='wf'&&!STYK.includes(k)&&!(k.length===1&&'xyz'.includes(k)&&(e.v.at||e.type==='noPlano'&&e.v.unk===k))).map(k=>field(e,k)).join('')}</div>
  ${(()=>{const h=t.hint[e.k][e.type]||(S.lang==='pt'||S.lang==='en'?T.pt.hint[e.k][e.type]:'');return h?`<div class="sub">${h}</div>`:''})()}
  ${e.k==='rebat'&&e.type==='rebat'?`<div class="row dyn"><label style="flex:1">${t.dyn} <span class="dv">${Math.round(e.v.din??100)}%</span><input type="range" data-din min="0" max="100" step="1" value="${e.v.din??100}"></label><button data-dinplay>${t.play}</button></div>`:''}
  ${S.ents.some(x=>x.k==='shadow')&&e.k!=='shadow'&&!(e.k==='rebat'&&!(e.type==='rebat'&&e.v.modo==='c'&&e.v.fg))?`<div class="row"><button data-cast class="chk${e.sh?' on':''}" title="${esc(t.castT)}">${t.castSh}</button></div>`:''}
  <h4 class="ch">${t.cSty}</h4>
  ${styleRow(e,F)}
  ${F.some(k=>STYK.includes(k))?`<div class="grid">${F.filter(k=>STYK.includes(k)).map(k=>field(e,k)).join('')}</div>`:''}
  ${['polygon','solid'].includes(e.k)?`<div class="row vlr"><button data-vlon class="chk${e.v.vlon==='1'?' on':''}">${t.vl}</button>${e.v.vlon==='1'?`<input data-vl value="${esc(e.v.vl||'')}" placeholder="${esc((vlNames(e,geo(String(e.id)))||[]).join(' '))}" aria-label="${t.vl}" style="flex:1;min-width:0">`:''}</div>`:''}</div>`}
 return`<div class="ent${sel?' sel':''}${e.hide?' off':''}" data-id="${e.id}"><div class="eh" data-pick><button class="hd" data-hd title="${t.reorder}" aria-label="${t.reorder} ${esc(e.name)}">⋮⋮</button><button class="sw" data-sw style="background:${colOf(e.c)}" title="${t.color}" aria-label="${t.color} ${esc(e.name)}" aria-expanded="${colOpen===e.id}"></button>${icon(e.k)}<span class="nw"><span class="nm">${esc(e.name)}</span><span class="kd" title="${esc(kl)}">${esc(kl)}</span></span><button class="ic${e.hide?'':' on0'}" data-hide title="${t.visible}" aria-label="${t.visible} ${esc(e.name)}" aria-pressed="${!e.hide}">${e.hide?EYEX:EYE}</button><button class="ic" data-dup title="${t.dup}" aria-label="${t.dup} ${esc(e.name)}"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><rect x="2.5" y="5.5" width="8" height="8"/><path d="M5.5 5.5v-3h8v8h-3"/></svg></button><button class="ic" data-del title="${t.del}" aria-label="${t.del} ${esc(e.name)}">${TRASH}</button></div>${colOpen===e.id?palHTML(e):''}${body}</div>`}
const stepTxt=k=>{const t=tr(),n=STEPS.length,st=k>0?STEPS[k-1]:null,e=st!=null?S.ents[Math.floor(st/100)]:null;return`${t.stepOf} ${k}/${n}${e?' · '+e.name+' · '+(st%100+1):''}`};
function timeline(){const t=tr(),n=STEPS.length,k=S.step==null?n:S.step;
 return`<input type="range" id="step" min="0" max="${n}" step="1" value="${k}" aria-label="${t.build_}"><div class="tport"><button data-stepfirst title="${t.first}" aria-label="${t.first}"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2.5v11" stroke="currentColor" fill="none"/><path d="M13 3L5 8l8 5z" fill="currentColor"/></svg></button><button data-stepback title="${t.prev}" aria-label="${t.prev}"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M12 3L4 8l8 5z" fill="none" stroke="currentColor"/></svg></button><button data-play class="pl${playing?' on':''}" title="${(playing?t.pause:t.play).replace(/^\S+\s/,'')}" aria-label="${(playing?t.pause:t.play).replace(/^\S+\s/,'')}">${playing?'<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor"/></svg>':'<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5l10 5.5-10 5.5z" fill="currentColor"/></svg>'}</button><button data-stepfwd title="${t.next}" aria-label="${t.next}"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3l8 5-8 5z" fill="none" stroke="currentColor"/></svg></button><button data-stepall class="${S.step==null?'on':''}" title="${t.last}" aria-label="${t.last}"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 2.5v11" stroke="currentColor" fill="none"/><path d="M3 3l8 5-8 5z" fill="currentColor"/></svg></button></div><div class="row stl"><span class="sub" id="stepv">${esc(stepTxt(k))}</span></div>`}
function setStep(k){const n=STEPS.length;S.step=k>=n?null:Math.max(0,k);applyStep();const kk=S.step==null?n:S.step;
 const r=$('#step');if(r){r.max=n;r.value=kk}const sv=$('#stepv');if(sv)sv.textContent=stepTxt(kk);
 const a=P.querySelector('[data-stepall]');if(a)a.classList.toggle('on',S.step==null)}
let playing=false,playT=0;
function play(on){playing=on;clearTimeout(playT);if(on){if(S.step==null)setStep(0);const tick=()=>{if(!playing)return;const n=STEPS.length,k=(S.step==null?n:S.step)+1;setStep(k);if(k>=n){playing=false;panel();return}playT=setTimeout(tick,matchMedia('(prefers-reduced-motion: reduce)').matches?300:650)};playT=setTimeout(tick,400)}panel()}
function panel(){const t=tr();document.documentElement.lang=S.lang;$('#panel').dir=S.lang==='ar'?'rtl':'ltr';const pn0=$('#panel'),sc=pn0.scrollTop,fa=document.activeElement,fk=fa&&pn0.contains(fa)?[...fa.attributes].filter(x=>x.name.startsWith('data-')).map(x=>'['+x.name+'="'+CSS.escape(x.value)+'"]').join(''):'';
 $('#panel').innerHTML=`<header class="top"><h1>MongeSuite</h1><span class="tr"><label class="lng" title="${t.lang}"><span>${S.lang.toUpperCase()}</span><select id="langsel" aria-label="${t.lang}">${LORDER.map(k=>`<option value="${k}"${S.lang===k?' selected':''}>${LANGN[k]}</option>`).join('')}</select></label><span class="thm" role="group" aria-label="${t.theme}"><button data-theme="light" class="${DARK?'':'on'}" aria-pressed="${!DARK}" title="${t.light}" aria-label="${t.light}"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/></svg></button><button data-theme="dark" class="${DARK?'on':''}" aria-pressed="${DARK}" title="${t.dark}" aria-label="${t.dark}"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M13 10.5A5.5 5.5 0 0 1 5.5 3a5.5 5.5 0 1 0 7.5 7.5z"/></svg></button></span></span></header><p class="sub tag">${t.sketch}</p>
 <section class="grp"><h2>${t.file}</h2><select id="preset" aria-label="${t.file}">${Object.keys(PRESETS).map(k=>`<option value="${k}"${S.preset===k?' selected':''}>${t.presets[k]}</option>`).join('')}</select><div class="row" style="margin-top:4px"><button data-preset>${t.load}</button><button data-export aria-haspopup="dialog">${t.ex[0].toLowerCase()}…</button><span class="sp"></span><button class="txt" data-clear>${t.clear}</button></div>
 <details id="dnad"${dnaOpen?" open":""}><summary class="dsum">${t.dna}</summary><textarea id="dna" rows="3" spellcheck="false" aria-label="${t.dna}" placeholder="${t.fmtPh}"></textarea><div class="row" style="margin-top:4px"><button data-undna>${t.open_}</button><label class="fbtn" title="${t.fmtFile}"><input type="file" id="fmtfile" accept=".json,.txt,.ms,application/json,text/plain" hidden>${t.fmtFile}</label><span class="sp"></span><button class="lnk" data-spec title="${t.fmtLink}">ⓘ ${t.fmtInfo}</button></div><div class="row" style="margin-top:4px"><button data-copyjson title="${t.cpJT||''}">${t.cpJ}</button><button data-savejson title="${t.fmtSave}">${t.fmtSaveB}</button><span class="sp"></span><button class="lnk sm" data-dna title="${t.cpCT||''}">${t.copy}</button></div><p class="sub" id="dnamsg">${t.dnaHint}</p></details>
 <h3>${t.build_}</h3>${timeline()}</section>
 <section class="grp"><h2 class="hx">${t.grpM}<span class="ur"><button class="urb" data-undo ${HIST.length?'':'disabled'} title="${t.undo} (Ctrl/⌘+Z)" aria-label="${t.undo}">↶ <span>${t.undo}</span></button><button class="urb" data-redo ${REDO.length?'':'disabled'} title="${t.redo} (Ctrl/⌘+Shift+Z)" aria-label="${t.redo}">↷ <span>${t.redo}</span></button></span></h2><h3>${t.add}</h3><div class="adds">${KORDER.map(k=>`<button data-add="${k}" class="addb">${icon(k)}<span>${t.K[k]}</span></button>`).join('')}</div>
 <h3>${t.entities}</h3><div id="ents">${S.ents.map(card).join('')||`<p class="sub">${t.none}</p>`}</div></section>
 <details class="grp" id="visd"${visOpen?' open':''}><summary><h2>${t.grpV}</h2></summary>
 <h3>${t.views}</h3><div class="chks vws" role="group" aria-label="${t.views}">${(()=>{const ep=S.lay!=='persp',pe=S.lay!=='ep',ck=(on,last,attr,txt,cls='',ti='')=>`<button ${attr} class="chk${on?' on':''}${cls}" aria-pressed="${on}" title="${ti}"${last?' disabled':''}><span>${txt}</span></button>`;
  return ck(ep,ep&&!pe,'data-vck="ep"',t.v_ep+' (PHP + PFP)','',t.vkE)+ck(!!S.show.ppp,!ep,`data-epm="${S.show.ppp?'2':'3'}"`,'PPP',' sub'+(ep?'':' dim'),t.vkP)+ck(pe,pe&&!ep,'data-vck="persp"',t.v_persp,'',t.vkS)})()}</div>
 <h3>${t.showH}</h3><h4>${t.objH}</h4><div class="chks">${tog(SHOWG.obj)}</div><h4>${t.refH}</h4><div class="chks">${tog(SHOWG.ref)}</div>
 <h3>${t.lookH}</h3><div class="chks">${tog(SHOWG.look)}</div><label class="rng">${t.op} <span id="opv">${S.opa}%</span><input type="range" id="op" min="0" max="100" step="1" value="${S.opa}"></label>
 <div class="grid" style="grid-template-columns:1fr 1fr"><label class="rng">${t.lw} <span id="lwv">${fmt(S.lw)}</span><input type="range" id="lw" min=".5" max="5" step=".25" value="${S.lw}"></label><label class="rng">${t.fs} <span id="fsv">${S.fs}</span><input type="range" id="fs" min="8" max="32" step="1" value="${S.fs}"></label></div></details>
 <div class="foot"><p class="sub"><button class="lnk" data-about aria-haspopup="dialog">${(ABOUT[S.lang]||ABOUT.en)[0]}</button> · v${VERSION} · <a href="https://pedroazambujavarela.net" target="_blank" rel="noopener">pedroazambujavarela.net</a></p><p class="sub">${(ABOUT[S.lang]||ABOUT.en)[11]}</p></div>`;
 const pp=!!S.show.ppp;VW.ep.el.querySelector('.t').innerHTML=`<span class="tt">${t.v_ep}:</span><span class="pls">PHP – PFP –</span><button class="vtg${pp?' on':''}" data-epm="${pp?2:3}" role="switch" aria-checked="${pp}" title="${t.show.ppp}" aria-label="${t.show.ppp}"><span class="bx" aria-hidden="true">${pp?'■':'□'}</span> PPP</button>`;
 VW.persp.el.querySelector('.t').innerHTML=`<span class="tt">${S.pm==='con'?t.v_persp:t.v_axo}</span><span class="vseg" role="group" aria-label="${t.v_persp}">${Object.keys(t.pm).map(m=>`<button data-pm="${m}" class="${S.pm===m?'on':''}" aria-pressed="${S.pm===m}">${t.pm[m]}</button>`).join('')}</span>${S.pm==='con'?'':`<span class="ax">${axoT()}</span>`}`;
 const fit=`<button data-reset class="fit" title="${t.fit}" aria-label="${t.fit}"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4"/></svg></button>`;
 const rul=`<button data-ruler class="rulb${RUL.on?' on':''}" aria-pressed="${RUL.on}" title="${t.rulerT}" aria-label="${t.rulerB}"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M1.5 11.5l10-10 3 3-10 10z"/><path d="M4.5 8.5l1.5 1.5M6.5 6.5l1 1M8.5 4.5l1.5 1.5M10.5 2.5l1 1"/></svg></button>`;
const rs=S.rsnap||{p:1,i:1},IC={p:'<rect x="4.5" y="4.5" width="7" height="7"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/>',i:'<path d="M2 3l12 10M2 13L14 3"/><circle cx="8" cy="8" r="2.2"/>',l:'<path d="M1.5 12.5l13-9"/><path d="M6 6.5l2 2M8 6.5l-2 2" transform="translate(1 1)"/>',g:'<path d="M1.5 5.5h13M1.5 10.5h13M5.5 1.5v13M10.5 1.5v13"/>',c:'<path d="M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.7 9h6.6l.7-9M6.8 7v4.5M9.2 7v4.5"/>'},svg=k=>`<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">${IC[k]}</svg>`,
  rtg=k=>`<button class="${rs[k]?'on':''}" data-rsnap="${k}" title="${t.rsH}: ${t.rs[k]}" aria-label="${t.rsH}: ${t.rs[k]}" aria-pressed="${!!rs[k]}">${svg(k)}</button>`,
  rcol=RUL.on?`<span class="rcol">${['p','i'].map(rtg).join('')}<button data-rclr title="${t.rClr}" aria-label="${t.rClr}" ${(S.rul||[]).length?'':'disabled'}>${svg('c')}</button></span>`:'';
 VW.ep.el.querySelector('.vb').innerHTML=`<span class="rbox">${rul}${rcol}</span>`+fit;VW.ep.el.querySelector('.vs').innerHTML=`${pp?`<span>${t.pxl}</span><input type="range" id="pxr" min="-12" max="12" step="any" value="${-S.px}" aria-label="${t.pxl}"><span id="pxv" style="display:inline-block;min-width:5ch;text-align:right">${(+S.px||0).toFixed(1)}</span>`:''}`;
 VW.persp.el.querySelector('.vb').innerHTML=fit;VW.persp.el.querySelector('.vs').innerHTML=`<span title="${t.fold}">${t.fold}</span><input type="range" id="fold" min="0" max="90" step="1" value="${S.fold}" aria-label="${t.fold}"><span id="foldv" style="display:inline-block;min-width:4ch;text-align:right">${Math.round(S.fold)}°</span>`;
 const sb=$('#spbtn');sb.title=S.lay==='v'?t.toSide:t.toStack;sb.setAttribute('aria-label',sb.title);$('#split').title=t.splitT;
 sb.innerHTML=`<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13"/>${S.lay==='v'?'<path d="M8 1.5v13"/>':'<path d="M1.5 8h13"/>'}</svg>`;
 layout();applyTips();const pn=$('#panel');pn.scrollTop=sc;if(fk){const el=pn.querySelector(fk);if(el)el.focus({preventScroll:true})}}
function layout(){const mx=S.lay==='ep'||S.lay==='persp',v=S.lay==='v',a=S.split||.55;views.classList.toggle('max',mx);views.classList.toggle('tb',v);
 views.style.gridTemplate=mx?'':v?`minmax(0,${a}fr) minmax(0,${1-a}fr)/minmax(0,1fr)`:`minmax(0,1fr)/minmax(0,${a}fr) minmax(0,${1-a}fr)`;
 const sp=$('#split');sp.hidden=mx;sp.className=v?'v':'h';sp.style.left=v?'':`calc(${a*100}% - 5px)`;sp.style.top=v?`calc(${a*100}% - 5px)`:'';
 for(const k in VW)VW[k].el.classList.toggle('act',mx&&S.lay===k)}
views.querySelectorAll('.vb').forEach(b=>['pointerdown','touchstart','touchmove','wheel','dblclick'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation())));views.querySelectorAll('.vp .t').forEach(b=>['pointerdown','touchstart','touchmove','wheel'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation())));
{let rp=null;const inEp=ev=>ev.target.closest&&ev.target.closest('.vp[data-v="ep"]');views.addEventListener('pointerdown',ev=>{rp=RUL.on&&ev.button===0&&inEp(ev)?[ev.clientX,ev.clientY]:null},true);views.addEventListener('pointermove',ev=>{if(!RUL.on)return;if(inEp(ev)&&!ev.target.closest('.vb,.vp .t'))rulerMove(ev);else RUL.hov=null},true);views.addEventListener('pointerleave',()=>{RUL.hov=null});views.addEventListener('pointerup',ev=>{if(rp&&Math.hypot(ev.clientX-rp[0],ev.clientY-rp[1])<4&&!ev.target.closest('.vb,.vp .t'))rulerClick(ev);rp=null},true)}
views.addEventListener('click',ev=>{const b=ev.target.closest('.vb button,.vp .t button');if(!b)return;
 if(b.dataset.ruler!==undefined){rulerSet(!RUL.on);return panel()}
 if(b.dataset.rsnap){const rs=S.rsnap=S.rsnap||{p:1,i:1};rs[b.dataset.rsnap]=rs[b.dataset.rsnap]?0:1;save();return panel()}
 if(b.dataset.rclr!==undefined){S.rul=[];RUL.pend=null;return commit(true)}
 if(b.dataset.reset!==undefined){if(b.closest('.vp').dataset.v==='persp')fitPersp();else{VW.ep.cam=makeOrtho(new V(0,0,50),new V(0,-1,0));ctlFor('ep');setLayers();fitEp()}return}
 if(b.dataset.pm){if(b.dataset.pm===S.pm&&(S.pm==='cav'||S.pm==='mil')){if(S.pm==='cav')S.cav={a:45,k:.5};else S.mil=30;axoSet();save();return panel()}setPM(b.dataset.pm);return panel()}
 if(b.dataset.epm){const on=b.dataset.epm==='3';if(!!S.show.ppp===on)return;S.show.ppp=on;commit(true);requestAnimationFrame(()=>requestAnimationFrame(fitEp));return}});
views.addEventListener('input',ev=>{if(ev.target.id==='fold'){S.fold=+ev.target.value;$('#foldv').textContent=S.fold+'°';return commit()}if(ev.target.id!=='pxr')return;S.px=-Math.round(+ev.target.value*10)/10;$('#pxv').textContent=(+S.px||0).toFixed(1);commit()});
{const SP=$('#split');SP.addEventListener('pointerdown',ev=>{if(ev.target.closest('#spbtn'))return;ev.preventDefault();SP.setPointerCapture(ev.pointerId);
 const mv=e=>{const r=views.getBoundingClientRect();S.split=Math.max(.15,Math.min(.85,S.lay==='v'?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width));layout()},
  up=()=>{SP.removeEventListener('pointermove',mv);SP.removeEventListener('pointerup',up);save()};SP.addEventListener('pointermove',mv);SP.addEventListener('pointerup',up)});
 $('#spbtn').addEventListener('click',()=>{S.lay=S.lay==='v'?'h':'v';save();panel()})}
function commit(full){save(full);build();if(full)panel()}
const ent=el=>byId(el.closest('.ent')?.dataset.id);
const P=$('#panel');
P.addEventListener('change',ev=>{if(ev.target.id==='fmtfile'){readFile(ev.target.files[0]);ev.target.value=''}});
P.addEventListener('mousedown',ev=>{if(ev.target.closest('[data-greek],[data-gl]'))ev.preventDefault()});
P.addEventListener('toggle',ev=>{if(ev.target.id==='dnad')dnaOpen=ev.target.open;if(ev.target.id==='visd'){visOpen=ev.target.open;try{localStorage.setItem('ms_vis',visOpen?'1':'0')}catch(_){}}},true);
P.addEventListener('focusout',ev=>{const el=ev.target;if(el.dataset&&el.dataset.f==='name'){const e=ent(el);if(e)caret={id:e.id,s:el.selectionStart,e:el.selectionEnd}}});
P.addEventListener('click',ev=>{const b=ev.target.closest('button,[data-pick]');if(!b)return;const d=b.dataset;
 if('sw'in d){ev.stopPropagation();const e=ent(b);colOpen=colOpen===e.id?null:e.id;return panel()}
 if(d.wfv!==undefined){const e=ent(b);e.v.wf=d.wfv;return commit(true)}if(d.lwv!==undefined){const e=ent(b);e.v.lw=+d.lwv;return commit(true)}if(d.col!==undefined){const e=ent(b);e.c=+d.col;colOpen=null;return commit(true)}if(d.colr!==undefined){const e=ent(b);e.c=d.colr;addRec(d.colr);colOpen=null;return commit(true)}
 if('hd'in d){ev.stopPropagation();return}
 if('about'in d){showAbout(true);return}
 if('export'in d){showExport(true);return}
 if('undo'in d){if(undo())commit(true);return}
 if('redo'in d){if(redo())commit(true);return}
 if('dinplay'in d){const e=ent(b);cancelAnimationFrame(anim);const t0=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1600;e.v.din=0;
  const st=now=>{const k=Math.min(1,(now-t0)/dur),q=k<.5?2*k*k:1-((-2*k+2)**2)/2;e.v.din=Math.round(q*1000)/10;const r=P.querySelector(`.ent[data-id="${e.id}"] [data-din]`);if(r){r.value=e.v.din;r.previousElementSibling.textContent=Math.round(e.v.din)+'%'}build();if(k<1)anim=requestAnimationFrame(st);else commit(true)};anim=requestAnimationFrame(st);return}
 if('play'in d)return play(!playing);
 if('greek'in d){greekOpen=!greekOpen;return panel()}
 if(d.gl){const e=ent(b),inp=P.querySelector('.ent.sel [data-f="name"]');let nm=inp&&inp.value===''?'':e.name,s=nm.length,en=nm.length;if(inp&&document.activeElement===inp){s=inp.selectionStart;en=inp.selectionEnd}else if(caret&&caret.id===e.id){s=caret.s;en=caret.e}
  nm=(nm.slice(0,s)+d.gl+nm.slice(en)).slice(0,8);e.name=nm;caret={id:e.id,s:s+1,e:s+1};commit(true);const i2=P.querySelector('.ent.sel [data-f="name"]');if(i2){i2.focus({preventScroll:true});i2.setSelectionRange(s+1,s+1)}return}
 if('stepfirst'in d){playing=false;clearTimeout(playT);setStep(0);return panel()}
 if('stepall'in d){playing=false;clearTimeout(playT);setStep(STEPS.length);return panel()}
 if('stepback'in d){playing=false;clearTimeout(playT);return setStep((S.step==null?STEPS.length:S.step)-1)}
 if('stepfwd'in d){playing=false;clearTimeout(playT);return setStep((S.step==null?STEPS.length:S.step)+1)}
 if('pick'in d){const e=ent(b);S.sel=S.sel===e.id?null:e.id;return commit(true)}
 if(d.add)return addEnt(d.add);
 if(d.show){S.show[d.show]=!S.show[d.show];if(S.show[d.show]&&d.show==='bw')S.show.pcol=false;if(S.show[d.show]&&d.show==='pcol')S.show.bw=false;setLayers();return commit(true)}
 if(d.fold!==undefined)return animFold(+d.fold);
 if(d.lay!==undefined){S.lay=d.lay;save();return panel()}
 if(d.theme!==undefined){DARK=d.theme==='dark';document.documentElement.classList.toggle('light',!DARK);try{localStorage.setItem('ms_theme',d.theme)}catch(_){}return panel()}
 if(d.epm!==undefined){S.show.ppp=d.epm==='3';commit(true);requestAnimationFrame(()=>requestAnimationFrame(fitEp));return}if(d.vck!==undefined){let ep=S.lay!=='persp',pe=S.lay!=='ep';if(d.vck==='ep')ep=!ep;else pe=!pe;if(!ep&&!pe)return;if(S.lay==='h'||S.lay==='v')S.ori=S.lay;S.lay=ep&&pe?(S.ori||'h'):ep?'ep':'persp';save();return panel()}if(d.vm!==undefined){if(S.lay==='h'||S.lay==='v')S.ori=S.lay;S.lay=d.vm==='both'?(S.ori||'h'):d.vm;save();return panel()}
 if(d.vw!==undefined){const on={ep:S.lay!=='persp',persp:S.lay!=='ep'},o=S.ori||'h';on[d.vw]=!on[d.vw];if(!on.ep&&!on.persp)return;if(S.lay==='h'||S.lay==='v')S.ori=S.lay;S.lay=on.ep&&on.persp?(S.ori||'h'):on.ep?'ep':'persp';save();return panel()}
 if('reset'in d)return camsReset();
 if('preset'in d){const f=fresh($('#preset').value);S.rul=[];S.ents=f.ents;S.nid=f.nid;S.sel=f.sel;S.preset=f.preset;S.step=null;return commit(true)}
 if('dna'in d)return toDNA();if('undna'in d)return openAny($('#dna').value);if('savejson'in d)return saveJSON();if('copyjson'in d)return copyJSON();if('spec'in d)return showSpec(true);if('copyspec'in d)return copySpec(b);
 if('clear'in d){S.step=null;S.ents=[];S.rul=[];S.sel=null;return commit(true)}
 if(d.lang){S.lang=d.lang;return commit(true)}
 if('vlon'in d){const e=ent(b);e.v.vlon=e.v.vlon==='1'?'0':'1';return commit(true)}
 if('cast'in d){const e=ent(b);e.sh=!e.sh;return commit(true)}
 if('hide'in d){const e=ent(b);e.hide=!e.hide;return commit(true)}
 if('dup'in d){const e=ent(b);if(!e)return;const used=new Set(S.ents.map(x=>x.name));let nm=e.name+'′';while(used.has(nm)&&nm.length<e.name.length+4)nm+='′';if(used.has(nm))nm=newName(e.k);
  const c=JSON.parse(JSON.stringify(e));c.id=S.nid++;c.name=nm;S.ents.splice(S.ents.indexOf(e)+1,0,c);S.step=null;S.sel=c.id;return commit(true)}if('del'in d){const e=ent(b);S.ents=S.ents.filter(x=>x!==e);S.step=null;S.sel=null;return commit(true)}});
const refreshSums=()=>P.querySelectorAll('.ent').forEach(el=>{const e=byId(el.dataset.id);const k=el.querySelector('.kd');if(e&&k){k.textContent=k.title=kindLine(e)}});
const STYK=['tro','meas','constr','rays','sepr','tg','own'];
function styleRow(e,F){const t=tr(),w0=+e.v.lw||1,wf=e.v.wf==='1';
 const lw=`<div class="lws" role="group" aria-label="${t.lwE}"><span>${t.lwE}</span>${LWV.map((w,i)=>`<button data-lwv="${w}" class="${w0===w?'on':''}" title="${t.lwN[i]}" aria-label="${t.lwE}: ${t.lwN[i]}" aria-pressed="${w0===w}"><i style="height:${Math.max(1,Math.round(w*1.6))}px"></i></button>`).join('')}</div>`;
 const fl=F.includes('wf')?`<div class="wfs"><span>&nbsp;</span><button data-wfv="${wf?'0':'1'}" class="chk${wf?' on':''}" aria-pressed="${wf}" title="${t.f.wf}">${t.f.wf}</button></div>`:'';
 return`<div class="sty">${lw}${fl}</div>`}
function palHTML(e){const t=tr(),sw=(c,i)=>`<button data-col="${i}" style="background:${c}" class="${typeof e.c!=='string'&&(e.c|0)%PAL.length===i?'on':''}" aria-label="${t.color} ${i+1}"></button>`,cur=colOf(e.c),rec=(S.crec||[]);
 return`<div class="pal">${PAL.slice(0,NHUE).map(sw).join('')}<span class="br"></span>${PAL.slice(NHUE).map((c,i)=>sw(c,i+NHUE)).join('')}<label class="cx${typeof e.c==='string'&&!rec.includes(e.c)?' on':''}" title="${t.colOther}" style="${typeof e.c==='string'?'background:'+cur:''}">+<input type="color" data-colx value="${cur}" aria-label="${t.colOther}"></label>${rec.length?`<span class="br"></span>${rec.map(c=>`<button data-colr="${c}" style="background:${c}" class="${e.c===c?'on':''}" aria-label="${t.colOther} ${c}"></button>`).join('')}`:''}</div>`}
const LWV=[.6,1,1.6,2.4];
const addRec=c=>{S.crec=[c,...(S.crec||[]).filter(x=>x!==c)].slice(0,NHUE)};
P.addEventListener('input',ev=>{const el=ev.target;
 if(el.dataset.colx!==undefined){const e=ent(el);if(e){e.c=el.value.toLowerCase();el.parentNode.style.background=e.c;const sw=el.closest('.ent').querySelector('.sw');if(sw)sw.style.background=e.c;commit()}return}
 if(el.id==='lw'){S.lw=+el.value;$('#lwv').textContent=fmt(S.lw);setLW();return save()}
 if(el.id==='fs'){S.fs=+el.value;$('#fsv').textContent=S.fs;return save()}
 if(el.id==='op'){S.opa=+el.value;$('#opv').textContent=S.opa+'%';return commit()}
 if(el.id==='step'){playing=false;clearTimeout(playT);return setStep(+el.value)}
 if(el.id==='fold'){S.fold=+el.value;$('#foldv').textContent=S.fold+'°';P.querySelectorAll('[data-fold]').forEach(b=>b.classList.toggle('on',+b.dataset.fold===S.fold));return commit()}
 const e=el.closest('.ent')&&ent(el);if(!e)return;
 if(el.dataset.din!==undefined){e.v.din=+el.value;el.previousElementSibling.textContent=Math.round(e.v.din)+'%'}
 else if(el.dataset.k){const n=parseFloat(el.value);if(!isFinite(n))return;e.v[el.dataset.k]=n}
 else if(el.dataset.vl!==undefined){e.v.vl=el.value}
 else if(el.dataset.f==='name'){e.name=el.value;el.closest('.ent').querySelector('.nm').textContent=e.name}
 else return;
 commit();refreshSums()});
P.addEventListener('change',ev=>{if(ev.target.id==='langsel'){S.lang=ev.target.value;return commit(true)}if(ev.target.dataset.colx!==undefined){const e=ent(ev.target);if(e){e.c=ev.target.value.toLowerCase();addRec(e.c);colOpen=null;commit(true)}return}const el=ev.target,e=el.closest('.ent')&&ent(el);if(!e)return;
 if(el.dataset.f==='type'){e.type=el.value;fillRefs(e);commit(true)}
 else if(el.dataset.r){e.v[el.dataset.r]=el.value;if(['at','unk','cv','giv','modo','pl','ob'].includes(el.dataset.r))commit(true);else{commit();refreshSums()}}
 else if(el.dataset.f==='name'){if(!e.name){e.name='?';el.value='?'}commit();P.querySelectorAll(`option[value="${e.id}"]`).forEach(o=>o.textContent=e.name);refreshSums()}});
function moveEnt(id,to){const i=S.ents.findIndex(e=>String(e.id)===String(id));if(i<0)return;const[e]=S.ents.splice(i,1);S.ents.splice(Math.max(0,Math.min(S.ents.length,to)),0,e);S.step=null;commit(true)}
let drag=null;
P.addEventListener('pointerdown',ev=>{const h=ev.target.closest('[data-hd]');if(!h||ev.button!==0)return;ev.preventDefault();
 const card=h.closest('.ent'),cards=[...P.querySelectorAll('#ents .ent')],i0=cards.indexOf(card),rects=cards.map(c=>c.getBoundingClientRect());
 drag={card,cards,i0,rects,hh:rects[i0].height+4,y0:ev.clientY,to:i0,id:card.dataset.id};card.classList.add('dragging');cards.forEach(c=>{if(c!==card)c.style.transition='transform .16s ease'});h.setPointerCapture(ev.pointerId)});
P.addEventListener('pointermove',ev=>{if(!drag)return;const{cards,i0,rects,hh,card}=drag,dy=ev.clientY-drag.y0;card.style.transform=`translateY(${dy}px)`;
 const cy=rects[i0].top+rects[i0].height/2+dy;let to=i0;
 for(let j=0;j<cards.length;j++){if(j===i0)continue;const m=rects[j].top+rects[j].height/2;if(j<i0&&cy<m)to=Math.min(to,j);if(j>i0&&cy>m)to=Math.max(to,j)}
 drag.to=to;cards.forEach((c,j)=>{if(j===i0)return;const s=i0<to&&j>i0&&j<=to?-hh:to<i0&&j>=to&&j<i0?hh:0;c.style.transform=s?`translateY(${s}px)`:''})});
const endDrag=()=>{if(!drag)return;const d=drag;drag=null;d.cards.forEach(c=>{c.style.transform='';c.style.transition='';c.classList.remove('dragging')});if(d.to!==d.i0)moveEnt(d.id,d.to)};
P.addEventListener('pointerup',endDrag);P.addEventListener('pointercancel',endDrag);
addEventListener('keydown',ev=>{if(ev.key==='Escape'&&RUL.on){rulerSet(false);panel()}if(ev.key==='Escape'&&document.getElementById('specm')){showSpec(false);return}if(ev.key==='Escape'&&document.getElementById('aboutm')){showAbout(false);return}if(ev.key==='Escape'&&document.getElementById('expm')){showExport(false);return}const tg=ev.target,typing=tg&&(tg.tagName==='INPUT'&&tg.type!=='range'||tg.tagName==='TEXTAREA'||tg.tagName==='SELECT');
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'&&!typing){ev.preventDefault();if(ev.shiftKey?redo():undo())commit(true);return}
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='y'&&!typing){ev.preventDefault();if(redo())commit(true);return}
 const h=tg&&tg.closest&&tg.closest('[data-hd]');if(h&&(ev.key==='ArrowUp'||ev.key==='ArrowDown')){ev.preventDefault();const id=h.closest('.ent').dataset.id,i=S.ents.findIndex(e=>String(e.id)===id);moveEnt(id,i+(ev.key==='ArrowUp'?-1:1));P.querySelector(`.ent[data-id="${id}"] [data-hd]`)?.focus()}});
P.addEventListener('keydown',ev=>{if(ev.target.id!=='cmd'||ev.key!=='Enter')return;
 const m=ev.target.value.trim().replace(/,/g,'.').match(/^([^\s(;]{1,8})\s*\(\s*(-?[\d.]+)\s*;\s*(-?[\d.]+)\s*;\s*(-?[\d.]+)\s*\)$/);
 if(!m){$('#msg').textContent=tr().bad;return}
 addEnt('point',{x:+m[2],y:+m[3],z:+m[4]},m[1]);setTimeout(()=>$('#cmd')?.focus(),0)});

/* ---------- exercise code ---------- */
const b64u={enc:u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
 dec:s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))}};
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
function packEnts(){return{v:1,l:S.light,e:S.ents.map(e=>{const d={};for(const k in e.v){const x=e.v[k];if(x===''||x==null||x===DEF[k])continue;d[k]=x}
 const r=[e.id,KORDER.indexOf(e.k),e.name,e.type,d,e.c];r.push(e.hide?1:0);if(e.sh)r.push(1);return r})}}
async function copyJSON(){const t=tr(),txt=fmtJSON(S.title||(S.preset&&t.presets[S.preset])||''),ta=$('#dna');ta.value=txt;ta.select();let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(_){try{ok=document.execCommand('copy')}catch(__){}}
 $('#dnamsg').textContent=ok?t.cpJok:t.made}
async function toDNA(){const t=tr(),u=new TextEncoder().encode(JSON.stringify(packEnts()));let code;
 try{code='MS1.'+b64u.enc(await pipe(u,new CompressionStream('deflate-raw')))}catch(_){code='MS0.'+b64u.enc(u)}
 const ta=$('#dna');ta.value=code;ta.select();let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(_){try{ok=document.execCommand('copy')}catch(__){}}
 $('#dnamsg').textContent=ok?t.copied:t.made}
async function fromDNA(txt){const t=tr(),msg=s=>{const m=$('#dnamsg');if(m)m.textContent=s};
 try{const m=String(txt).replace(/\s+/g,'').match(/^MS([01])\.([A-Za-z0-9_-]+)$/);if(!m)throw 0;
  let u=b64u.dec(m[2]);if(m[1]==='1')u=await pipe(u,new DecompressionStream('deflate-raw'));
  const o=JSON.parse(new TextDecoder().decode(u));if(!o||!Array.isArray(o.e))throw 0;
  const ents=o.e.map(r=>{const k=KORDER[r[1]];if(!k||!TYPES[k][r[3]])throw 0;const v={...DEF};
   for(const[a,b]of Object.entries(r[4]||{}))if(typeof b==='number'&&isFinite(b)||typeof b==='string'&&b.length<12)v[a]=b;
   return{id:+r[0]|0,k,name:String(r[2]).slice(0,8)||'?',type:r[3],v,c:typeof r[5]==='string'&&/^#[0-9a-f]{6}$/i.test(r[5])?r[5].toLowerCase():(+r[5]|0)%PAL.length,hide:!!r[6],sh:!!r[7]}});
  if(new Set(ents.map(e=>e.id)).size!==ents.length)throw 0;
  if(ents.some(e=>e.sh)&&!ents.some(e=>e.k==='shadow'))ents.push(shadowEnt(Math.max(0,...ents.map(e=>e.id))+1,Array.isArray(o.l)?o.l:null,0,0));
  S.step=null;S.rul=[];S.ents=ents;S.nid=Math.max(0,...ents.map(e=>e.id))+1;S.sel=null;
  if(Array.isArray(o.l)&&o.l.length===3&&o.l.every(n=>typeof n==='number'&&isFinite(n)))S.light=o.l;
  commit(true);const ta=$('#dna');if(ta)ta.value=txt;msg(t.opened)}catch(_){msg(t.badCode)}}
let anim=0;
function animFold(to){cancelAnimationFrame(anim);const from=S.fold,t0=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?1:900;
 const step=now=>{const k=Math.min(1,(now-t0)/dur),e=k<.5?2*k*k:1-((-2*k+2)**2)/2;S.fold=Math.round((from+(to-from)*e)*10)/10;
  const f=$('#fold');if(f)f.value=S.fold;const fv=$('#foldv');if(fv)fv.textContent=Math.round(S.fold)+'°';build();
  if(k<1)anim=requestAnimationFrame(step);else{S.fold=to;commit(true)}};anim=requestAnimationFrame(step)}
views.addEventListener('dblclick',ev=>{if(ev.target.closest('button'))return;const t=ev.target.closest('.t');if(!t)return;const k=t.closest('.vp').dataset.v;S.lay=S.lay===k?'h':k;save();panel()});

camsReset();build();panel();frame();
/* ---------- dicas ---------- */
function applyTips(){const h=HINT[S.lang]||(S.lang==='pt'?HINT.pt:null),set=(sel,txt)=>{if(!txt)return;document.querySelectorAll(sel).forEach(e=>{if(!e.title&&!e.dataset.tip)e.title=txt})};
 if(h){set('[data-about]',h.about);set('#preset',h.preset);set('[data-preset]',h.load);set('[data-clear]',h.clear);set('#dnad>summary',h.dna);set('[data-dna]',h.copy);set('[data-undna]',h.open_);set('#step',h.step);set('[data-export]',h.export);
  for(const k in h.add)set(`[data-add="${k}"]`,h.add[k]);set('.eh .nw',h.pick);for(const k in h.vm)set(`[data-vm="${k}"]`,h.vm[k]);for(const k in h.show)set(`[data-show="${k}"]`,h.show[k]);
  set('#op',h.op);set('#lw',h.lw);set('#fs',h.fs);for(const k in h.pm)set(`[data-pm="${k}"]`,h.pm[k]);set('#fold',h.fold);set('#pxr',h.pxl)}
 document.querySelectorAll('button[aria-label]:not([title]),input[aria-label]:not([title]),select[aria-label]:not([title])').forEach(e=>{if(!e.dataset.tip)e.title=e.getAttribute('aria-label')})}
{const tip=document.createElement('div');tip.id='uitip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);let tm=0,cur=null;
 const hide=()=>{clearTimeout(tm);tip.style.display='none';if(cur&&cur.dataset.tip!=null&&!cur.title){cur.title=cur.dataset.tip}cur=null};
 document.addEventListener('pointerover',ev=>{if(ev.pointerType==='touch')return;const el=ev.target.closest('[title]');if(!el||el===cur)return;hide();cur=el;el.dataset.tip=el.title;el.removeAttribute('title');
  tm=setTimeout(()=>{if(cur!==el||!el.isConnected)return;tip.textContent=el.dataset.tip;tip.style.display='block';const r=el.getBoundingClientRect(),w=tip.offsetWidth,hh=tip.offsetHeight;let x=Math.min(Math.max(6,r.left+r.width/2-w/2),innerWidth-w-6),y=r.bottom+6;if(y+hh>innerHeight-6)y=r.top-hh-6;tip.style.left=x+'px';tip.style.top=y+'px'},380)});
 document.addEventListener('pointerout',ev=>{if(cur&&(!ev.relatedTarget||!cur.contains(ev.relatedTarget)))hide()});
 for(const e of['pointerdown','scroll','keydown'])document.addEventListener(e,hide,true)}

}
</script>
</body></html>
