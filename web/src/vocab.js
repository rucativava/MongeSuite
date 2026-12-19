/* ---------- vocabulary ---------- */
const ICON={point:'<circle cx="7" cy="7" r="2.2" fill="currentColor" stroke="none"/>',line:'<path d="M1.5 12.5L12.5 1.5"/>',plane:'<path d="M1 11L4.5 3H13L9.5 11Z"/>',polygon:'<path d="M7 1.8L12.6 11.5H1.4Z"/>',solid:'<path d="M2.5 4.5L7 2.2L11.5 4.5V10L7 12.3L2.5 10Z M2.5 4.5L7 6.8L11.5 4.5 M7 6.8V12.3"/>',section:'<path d="M2.5 4.5L7 2.2L11.5 4.5V10L7 12.3L2.5 10Z"/><path d="M1 9.5L13 5" stroke-dasharray="1.6 1.2"/>',rebat:'<path d="M1.5 12H12.5 M3 12A9 9 0 0 1 10.5 3.2 M8.6 2.4L10.8 3.1L10.1 5.3"/>',shadow:'<circle cx="3.5" cy="3.5" r="2"/><path d="M5.2 5.2L8 8 M6 10L9 7.5L13 9.5L10 12.5Z" /><path d="M7 11.5L10 9" stroke-width=".7"/>'};
const EYE='<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M1 7C3 3.5 11 3.5 13 7C11 10.5 3 10.5 1 7Z"/><circle cx="7" cy="7" r="1.8"/></svg>',EYEX='<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M1 7C3 3.5 11 3.5 13 7C11 10.5 3 10.5 1 7Z"/><path d="M2 12L12 2"/></svg>';
const icon=k=>`<svg class="ik" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">${ICON[k]}</svg>`;
const TRASH='<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M1.5 3.5h11M5 3.5V1.5h4v2M3 3.5l.7 9h6.6l.7-9M5.8 6v4.5M8.2 6v4.5"/></svg>';
const T={
pt:{sketch:'Esboço de uma versão web da MongeSuite. A épura (com a PPP opcional) e a perspetiva estão ligadas: o que se define aqui aparece nas duas.',
cmd:'Linha de comando',cmdHint:'Ponto em notação de GD: nome(abcissa; afastamento; cota). Enter para criar.',bad:'Não percebi. Exemplo: P(3; -2; 4)',
add:'Criar',entities:'Entidades',none:'Ainda não há entidades.',name:'nome',type:'tipo',visible:'visível',del:'apagar',
K:{point:'ponto',line:'reta',plane:'plano',polygon:'figura',solid:'sólido',section:'secção / interseção',rebat:'rebatimento',shadow:'sombra'},
showH:'Mostrar',objH:'objetos',refH:'referência',lookH:'Aparência',geo:'Visualização',ref:'Mostrar elementos',ann:'Mostrar · anotação',lay:{h:'lado a lado',v:'empilhadas',ep:'só épura',persp:'só perspetiva'},
fold:'Rebatimento na perspetiva',foldHint:'A épura está sempre rebatida; este cursor só move o PFP (e o PPP) na perspetiva.',space3d:'espaço',epura:'rebatido',
light:'Luz',lightHint:'Direção dos raios luminosos. A convencional é (-1; -1; -1): da esquerda, de cima e da frente.',conv_:'convencional',
views:'Vistas',all:'todas',reset:'repor câmaras',file:'Exercício',prev:'passo anterior',next:'passo seguinte',lw:'espessura das linhas',fs:'tamanho das letras',vl:'letras nos vértices',castSh:'projeta sombra',dyn:'rebatimento dinâmico (na perspetiva)',undo:'desfazer',redo:'refazer',reorder:'arrastar para reordenar (ou setas ↑ ↓)',shHint:'Só as entidades com “incluir nas sombras” ativo fazem sombra. A separatriz aparece mais grossa e os planos tangentes luminosos ligam-na à sombra.',greek:'letras gregas',build_:'Construção',play:'▶ reproduzir',pause:'❚❚ pausa',allSteps:'tudo',stepOf:'passo',buildHint:'Mostra a construção em micro-passos, pela ordem da lista de entidades (arrastar ⋮⋮ para reordenar): projeções, linhas de chamada, arcos, medidas transportadas, resultado.',color:'cor',dna:'Código do exercício',copy:'gerar e copiar',open_:'abrir código',dnaHint:'Todo o exercício num só texto: copia-o para guardar ou partilhar, cola-o aqui e carrega em abrir.',copied:'Código copiado.',made:'Código gerado: seleciona e copia.',badCode:'Este código não é válido.',opened:'Exercício aberto.',load:'carregar',clear:'limpar tudo',lang:'Língua',
presets:{ex:'exemplo (pirâmide com secção e sombras)',e24a:'2024, 2.ª fase: reta a no plano δ',e24b:'2024, 2.ª fase: truncagem da pirâmide',t1:'tutorial: reta × plano oblíquo (método geral)',t2:'tutorial: reta × plano projetante',t3:'tutorial: plano × plano',t4:'tutorial: reta × sólido',t5:'tutorial: plano × sólido (secção)',t6:'tutorial: sólido × sólido',t7:'tutorial: separatriz na pirâmide (planos tangentes)',t8:'tutorial: separatriz no prisma (planos tangentes)'},
conv:'X = linha de terra (abcissa), Y = afastamento, Z = cota. PHP: Z = 0; PFP: Y = 0; PPP: X = 0. 1.º diedro: Y ≥ 0, Z ≥ 0. Abcissas positivas à esquerda do observador. Unidades em cm.',
v_ep:'Épura',v_persp:'Perspetiva',v_axo:'Axonometria',pm:{con:'cónica',iso:'isométrica',cav:'cavaleira',mil:'militar'},pxl:'abcissa do PPP',orto:'ortogonal',op:'opacidade das superfícies',toStack:'trocar para vistas empilhadas',toSide:'trocar para vistas lado a lado',splitT:'arrastar para redimensionar as vistas',v_lat:'Lateral',vt_ep:'dupla projeção ortogonal',vt_persp:'',vt_lat:'PPP',
tips:'Perspetiva: arrastar para rodar, botão direito para deslocar, roda para zoom. Duplo clique no título de uma vista para a maximizar.',
show:{axes:'eixos dos sólidos',pl234:'planos nos 2.º, 3.º e 4.º diedros',shv:'sombras',pcol:'cores por projeção',rays:'raios luminosos',sep:'separatriz e planos tangentes',space:'objetos no espaço',proj:'projeções',traces:'traços',inter:'interseções',fill:'planos preenchidos',shadow:'sombras',hidden:'invisíveis',
 planes:'planos de projeção',ppp:'PPP e 3.ª projeção',diedros:'diedros',bis:'bissetores',grid:'grelha',
 labels:'legendas',calls:'linhas de chamada',spaceOrtho:'espaço na vista lateral'},
f:{tro:'traços noutros diedros',wf:'preenchimento branco',meas:'mostrar medidas',oA:'objeto A',oB:'objeto B',lx:'luz x',ly:'luz y',lz:'luz z',ob:'objeto (opcional)',rays:'raios luminosos',sepr:'separatriz',tg:'planos tangentes',own:'sombra própria',constr:'construção',rb:'rebatimento',charn:'charneira',sent:'sentido',fg:'ponto ou figura (opcional)',modo:'operação',x:'abcissa',y:'afastamento',z:'cota',x2:'abcissa B',y2:'afastamento B',z2:'cota B',x0:'abcissa na LT',at:'pelo ponto (opcional)',
 a:'ângulo (°)',ah:'hα com a LT (°)',af:'fα com a LT (°)',a1:'r₁ com a LT (°)',a2:'r₂ com a LT (°)',aP:'ângulo com o PHP (°)',aF:'ângulo com o PFP (°)',
 yh:'afastamento de hα',zf:'cota de fα',val:'valor',d:'distância (cm)',
 pA:'ponto A',pB:'ponto B',pC:'ponto C',lA:'reta',lB:'reta 2',pl:'plano',pl2:'plano 2',ctr:'centro',vtx:'vértice',apex:'vértice',top:'centro do topo',ap:'vértice A′',pg:'base',so:'sólido',
 n:'n.º de lados',s:'medida (cm)',r:'raio',h:'altura',keep:'resultado',bis:'bissetor',giv:'dado',cv:'coordenada dada',unk:'coordenada a calcular',tr:'traço',trc:'traço dado',sobe:'sentido',side:'lado',
 p1:'ponto 1',p2:'ponto 2',p3:'ponto 3',p4:'ponto 4',p5:'ponto 5',p6:'ponto 6'},
sel:{tro:{'0':'não','1':'finos'},wf:{'0':'não','1':'sim'},meas:{'0':'não','1':'sim'},rays:{'0':'não','1':'sim'},sepr:{'0':'não','1':'sim'},tg:{'0':'não','1':'traços','2':'traços e superfície'},own:{'0':'não','1':'sim'},constr:{arco:'arco',tri:'triângulo de rebatimento',ambos:'arco e triângulo',nada:'nenhuma'},charn:{h:'traço horizontal → PHP',f:'traço frontal → PFP'},sent:{'1':'sentido 1','2':'sentido 2'},modo:{r:'rebater a figura',c:'contra-rebater (figura dada rebatida)'},o:{e:'abre à esquerda',d:'abre à direita'},bis:{'13':'β1/3 (ímpares)','24':'β2/4 (pares)'},giv:{y:'afastamento',z:'cota'},cv:{x:'abcissa',y:'afastamento',z:'cota'},unk:{x:'abcissa',y:'afastamento',z:'cota'},
 tr:{H:'H (horizontal)',F:'F (frontal)'},trc:{h:'hα (horizontal)',f:'fα (frontal)'},sobe:{f:'sobe para a frente',t:'sobe para trás'},side:{'1':'lado 1','2':'lado 2'},
 keep:{'0':'só a figura da secção','1':'corta: fica a parte acima / à frente / à esquerda','2':'corta: fica a parte abaixo / atrás / à direita'}},
atH:'horizontal pelo 1.º ponto',atF:'frontal pelo 1.º ponto',atP:'de perfil pelo 1.º ponto',
ty:{point:{coords:'por coordenadas',bissetor:'de um bissetor',naReta:'de uma reta',noPlano:'de um plano',interRetaPlano:'interseção reta × plano',interRetas:'interseção de duas retas',traco:'traço de uma reta',medio:'ponto médio',distancia:'numa reta, a uma distância',rebatido:'rebatido (de um ponto do plano)',contraRebatido:'contra-rebatido (dado no rebatimento)'},
 line:{horizontal:'horizontal (de nível)',frontal:'frontal (de frente)',topo:'de topo',vertical:'vertical',fh:'fronto-horizontal',perfil:'de perfil (dois pontos)',perfilAng:'de perfil (ponto e ângulo)',obliqua:'oblíqua (dois pontos)',angulos:'por um ponto e ângulos das projeções',passante:'passante',pontos:'por dois pontos criados',paralela:'paralela a uma reta',perpPlano:'perpendicular a um plano',maiorDeclive:'de maior declive de um plano',maiorInclinacao:'de maior inclinação de um plano',interPlanos:'interseção de dois planos'},
 plane:{horizontal:'horizontal (de nível)',frontal:'frontal (de frente)',perfil:'de perfil',topo:'de topo',vertical:'vertical',rampa:'de rampa (traços)',rampaPonto:'de rampa (ponto e um traço)',rampaPontos:'de rampa (dois pontos)',rampaAngulo:'de rampa (ponto e ângulo com o PHP)',passante:'passante (ângulo)',passantePonto:'passante (por um ponto)',obliquo:'oblíquo (traços)',obliquoTraco:'oblíquo (um traço e um ponto)',perpBissetor:'perpendicular a um bissetor',tresPontos:'por três pontos',retaPonto:'por uma reta e um ponto',duasRetas:'por duas retas',maiorDeclive:'por uma reta de maior declive',maiorInclinacao:'por uma reta de maior inclinação',paralelo:'paralelo a um plano',perpReta:'perpendicular a uma reta',bissetor:'bissetor'},
 polygon:{regular:'regular (centro, lado e ângulo)',vertice:'regular (centro e vértice)',lado:'regular (por um lado)',verticeLado:'regular (vértice, lado e direção)',verticeRaio:'regular (vértice e direção do raio)',diagonal:'regular (por uma diagonal)',retangulo:'retângulo (lado e outro lado)',losango:'losango (diagonal e outra diagonal)',circulo:'circunferência',pontos:'pelos seus vértices'},
 solid:{piramide:'pirâmide / cone (altura)',piramideV:'pirâmide / cone (vértice)',prisma:'prisma / cilindro (altura)',prismaObl:'prisma / cilindro oblíquo (centro do topo)',prismaAresta:'prisma / cilindro oblíquo (aresta lateral)',cubo:'cubo'},
 section:{inter:'interseção de dois objetos',seccao:'secção / truncagem por um plano',retaSolido:'interseção de reta com sólido'},rebat:{rebat:'rebatimento de um plano'},shadow:{conv:'luz convencional',vetor:'direção luminosa dada'}},
hint:{point:{coords:'',bissetor:'Pontos do β1/3 têm afastamento = cota; do β2/4, afastamento = −cota.',naReta:'Ponto da reta com a coordenada dada.',rebatido:'Rebate um ponto do plano (se não estiver no plano, usa a sua projeção ortogonal no plano). O ponto rebatido pode ser usado para desenhar figuras no rebatimento (no PHP ou no PFP).',contraRebatido:'Ponto dado já rebatido (no PHP ou no PFP); a página leva-o de volta ao plano.',noPlano:'Dá duas coordenadas; a terceira é calculada para o ponto ficar no plano.',
  interRetaPlano:'Ponto I comum à reta e ao plano.',interRetas:'Ponto comum a duas retas concorrentes.',traco:'Traço horizontal (H) ou frontal (F) da reta.',medio:'Ponto médio do segmento [AB].',distancia:'Ponto da reta à distância dada do ponto A (negativa para o outro sentido). Útil para "a aresta mede 9 cm".'},
 line:{horizontal:'Paralela ao PHP. r₁ faz o ângulo dado com a LT (é o ângulo com o PFP).',frontal:'Paralela ao PFP. r₂ faz o ângulo dado com a LT (é o ângulo com o PHP).',
  topo:'Ortogonal ao PFP: r₂ reduz-se a um ponto.',vertical:'Ortogonal ao PHP: r₁ reduz-se a um ponto.',fh:'Paralela à LT, definida pelo afastamento e pela cota.',
  perfil:'Por A e B com a mesma abcissa.',perfilAng:'Por um ponto, com o ângulo dado com o PHP.',obliqua:'Por A e B.',
  angulos:'Por um ponto, com os ângulos que r₁ e r₂ fazem com a LT. Para uma reta passante, use um ponto da LT.',passante:'Pelo seu ponto na LT e por B.',
  pontos:'Por dois pontos já criados.',paralela:'Pelo ponto, paralela à reta dada.',perpPlano:'Pelo ponto, ortogonal ao plano.',
  maiorDeclive:'Reta do plano que passa pelo ponto (projetado no plano) e faz o maior ângulo com o PHP.',maiorInclinacao:'Reta do plano que passa pelo ponto e faz o maior ângulo com o PFP.',interPlanos:'Reta i comum a dois planos.'},
 plane:{horizontal:'Paralelo ao PHP.',frontal:'Paralelo ao PFP.',perfil:'Ortogonal à LT.',topo:'Ortogonal ao PFP; fα faz o ângulo dado com a LT (diedro com o PHP).',vertical:'Ortogonal ao PHP; hα faz o ângulo dado com a LT (diedro com o PFP).',
  rampa:'Paralelo à LT, pelo afastamento de hα e pela cota de fα.',rampaPonto:'Paralelo à LT, por um ponto e por um dos traços.',rampaPontos:'Paralelo à LT, pelos pontos A e B.',rampaAngulo:'Paralelo à LT, por um ponto, com o diedro dado com o PHP.',
  passante:'Contém a LT, pelo ângulo com o PHP: 45° é o β1/3, 135° é o β2/4.',passantePonto:'Contém a LT e o ponto.',obliquo:'hα e fα concorrem na LT na abcissa dada.',
  obliquoTraco:'Pelo ponto da LT, por um dos traços (com o seu ângulo) e por um ponto.',perpBissetor:'Pelo ponto da LT e por hα; o outro traço sai da condição (ao β2/4: traços coincidentes; ao β1/3: simétricos).',
  tresPontos:'Três pontos não colineares.',retaPonto:'Uma reta e um ponto exterior.',duasRetas:'Duas retas concorrentes ou paralelas.',
  maiorDeclive:'O plano que tem esta reta como reta de maior declive.',maiorInclinacao:'O plano que tem esta reta como reta de maior inclinação.',paralelo:'Pelo ponto, paralelo ao plano dado.',perpReta:'Pelo ponto, ortogonal à reta dada.',bissetor:'β1/3 ou β2/4, para usar em interseções.'},
 polygon:{regular:'Centro, plano, n.º de lados, medida do lado e ângulo de um lado com a horizontal do plano (a LT nos planos horizontal e frontal).',vertice:'Centro e um vértice A; os pontos são projetados no plano.',
  verticeRaio:'Vértice A, raio da circunferência circunscrita e ângulo do raio [AO] com a horizontal do plano (a LT nos planos horizontal e frontal), com a abertura. O centro O fica na ponta do raio.',verticeLado:'Vértice A, medida do lado e ângulo do lado [AB] com a horizontal do plano (a LT nos planos horizontal e frontal), com a abertura; o lado escolhe para que lado de [AB] fica a figura.',lado:'Dois vértices consecutivos A e B; o lado escolhe para que lado de [AB] fica a figura.',diagonal:'Dois vértices opostos A e C (n.º de lados par).',retangulo:'Lado [AB] e medida do outro lado.',losango:'Diagonal [AC] e medida da outra diagonal.',
  circulo:'Centro, plano e raio. Base de cones e cilindros.',pontos:'Pelos pontos indicados, pela ordem. Deixe em branco os que não usa.'},
 solid:{piramide:'Base e altura, na perpendicular ao plano da base.',piramideV:'Base e um ponto para vértice.',prisma:'Base e altura.',prismaObl:'Base e centro da base superior.',prismaAresta:'Base e o extremo A′ da aresta lateral [AA′], que parte do 1.º vértice da base.',cubo:'Base quadrada; altura igual ao lado.'},
 rebat:{rebat:'Roda o plano em torno da charneira (um dos seus traços) até coincidir com o PHP ou o PFP: a figura aparece em verdadeira grandeza. Com contra-rebater, a figura é desenhada já rebatida (no PHP ou no PFP) e a página leva-a de volta ao plano; os sólidos podem usar o resultado como base.'},shadow:{conv:'Raios luminosos com a direção convencional (-1; -1; -1): da esquerda, de cima e da frente. Faz a sombra do objeto escolhido ou, sem objeto, de todas as entidades com “incluir nas sombras” ativo.',vetor:'Raios luminosos com a direção dada. Faz a sombra do objeto escolhido ou, sem objeto, de todas as entidades com “incluir nas sombras” ativo.'},
 section:{inter:'Escolhe dois objetos quaisquer (reta, plano, sólido, ou o resultado de outra interseção). Reta × reta ou reta × plano dá um ponto; reta × sólido, os pontos de entrada e saída; plano × plano, uma reta; plano × sólido, a figura da secção; sólido × sólido, a linha de interseção.',seccao:'Plano secante num sólido: mostra a figura da secção ou corta o sólido e fica com uma das partes.',retaSolido:'Pontos X e Y onde a reta entra e sai do sólido.'}},
lt0:'na LT',phpA:'no PHP anterior',phpP:'no PHP posterior',pfpS:'no PFP superior',pfpI:'no PFP inferior',d:n=>n+'.º diedro',
noH:'sem traço H',noF:'sem traço F',bad3:'falta definir',noCut:'o plano não corta',noFig:'só os traços',noHit:'a reta não toca',vtx:'vértices',sides:'lados',dD:['1.º D','2.º D','3.º D','4.º D']},
en:{sketch:'Sketch of a web version of MongeSuite. The two-view drawing (with the optional profile plane) and the perspective are linked: whatever is defined here shows in both.',
cmd:'Command line',cmdHint:'Point in descriptive geometry notation: name(abscissa; distance from PFP; height). Enter to create.',bad:'Not understood. Example: P(3; -2; 4)',
add:'Create',entities:'Entities',none:'No entities yet.',name:'name',type:'type',visible:'visible',del:'delete',
K:{point:'point',line:'line',plane:'plane',polygon:'figure',solid:'solid',section:'section / intersection',rebat:'rebatment',shadow:'shadow'},
showH:'Show',objH:'objects',refH:'reference',lookH:'Appearance',geo:'Display',ref:'Show elements',ann:'Show · annotation',lay:{h:'side by side',v:'stacked',ep:'drawing only',persp:'perspective only'},
fold:'Fold in the perspective',foldHint:'The two-view drawing is always folded; this slider only moves PFP (and PPP) in the perspective.',space3d:'space',epura:'folded',
light:'Light',lightHint:'Direction of the light rays. The conventional one is (-1; -1; -1).',conv_:'conventional',
views:'Views',all:'all',reset:'reset cameras',file:'Exercise',prev:'previous step',next:'next step',lw:'line weight',fs:'label size',vl:'vertex letters',castSh:'casts shadow',dyn:'dynamic rebatment (in the perspective)',undo:'undo',redo:'redo',reorder:'drag to reorder (or ↑ ↓ keys)',shHint:'Only entities with “include in shadows” on cast a shadow. The separatrix is drawn thicker and the tangent light planes join it to the shadow.',greek:'Greek letters',build_:'Construction',play:'▶ play',pause:'❚❚ pause',allSteps:'all',stepOf:'step',buildHint:'Shows the construction in micro-steps, in the order of the entity list (drag ⋮⋮ to reorder).',color:'colour',dna:'Exercise code',copy:'make and copy',open_:'open code',dnaHint:'The whole exercise as one text: copy it to save or share, paste it here and press open.',copied:'Code copied.',made:'Code made: select and copy it.',badCode:'This code is not valid.',opened:'Exercise opened.',load:'load',clear:'clear all',lang:'Language',
presets:{ex:'example (pyramid with section and shadows)',e24a:'2024, 2nd phase: line a in plane δ',e24b:'2024, 2nd phase: truncated pyramid',t1:'tutorial: line × oblique plane (general method)',t2:'tutorial: line × projecting plane',t3:'tutorial: plane × plane',t4:'tutorial: line × solid',t5:'tutorial: plane × solid (section)',t6:'tutorial: solid × solid',t7:'tutorial: pyramid light/shade line (tangent planes)',t8:'tutorial: prism light/shade line (tangent planes)'},
conv:'X = ground line (abscissa), Y = distance from PFP, Z = height. PHP: Z = 0; PFP: Y = 0; PPP: X = 0. First dihedron: Y ≥ 0, Z ≥ 0. Positive abscissas to the observer\'s left. Units in cm.',
v_ep:'Two-view drawing',v_persp:'Perspective',v_axo:'Axonometry',pm:{con:'conic',iso:'isometric',cav:'cavalier',mil:'military'},pxl:'PPP abscissa',orto:'orthographic',op:'surface opacity',toStack:'switch to stacked views',toSide:'switch to side-by-side views',splitT:'drag to resize the views',v_lat:'Profile',vt_ep:'PHP + PFP',vt_persp:'',vt_lat:'PPP',
tips:'Perspective: drag to orbit, right button to pan, wheel to zoom. Double-click a view title to maximise it.',
show:{axes:'solid axes',pl234:'planes in quadrants II–IV',shv:'shadows',pcol:'colours by projection',rays:'light rays',sep:'separatrix and tangent planes',space:'objects in space',proj:'projections',traces:'traces',inter:'intersections',fill:'filled planes',shadow:'shadows',hidden:'hidden lines',
 planes:'projection planes',ppp:'PPP and 3rd projection',diedros:'dihedra',bis:'bisector planes',grid:'grid',labels:'labels',calls:'projection lines',spaceOrtho:'space in profile view'},
f:{tro:'traces in other dihedra',wf:'white fill',meas:'show lengths',oA:'object A',oB:'object B',lx:'light x',ly:'light y',lz:'light z',ob:'object (optional)',rays:'light rays',sepr:'separatrix',tg:'tangent planes',own:'own shadow',constr:'construction',rb:'rebatment',charn:'hinge',sent:'direction',fg:'point or figure (optional)',modo:'operation',x:'abscissa',y:'distance PFP',z:'height',x2:'abscissa B',y2:'distance B',z2:'height B',x0:'abscissa on LT',at:'through point (optional)',
 a:'angle (°)',ah:'hα to LT (°)',af:'fα to LT (°)',a1:'r₁ to LT (°)',a2:'r₂ to LT (°)',aP:'angle with PHP (°)',aF:'angle with PFP (°)',
 yh:'distance of hα',zf:'height of fα',val:'value',d:'distance (cm)',
 pA:'point A',pB:'point B',pC:'point C',lA:'line',lB:'line 2',pl:'plane',pl2:'plane 2',ctr:'centre',vtx:'vertex',apex:'apex',top:'top centre',ap:'vertex A′',pg:'base',so:'solid',
 n:'sides',s:'length (cm)',r:'radius',h:'height',keep:'result',bis:'bisector',giv:'given',cv:'given coordinate',unk:'computed coordinate',tr:'trace',trc:'given trace',sobe:'direction',side:'side',
 p1:'point 1',p2:'point 2',p3:'point 3',p4:'point 4',p5:'point 5',p6:'point 6'},
sel:{tro:{'0':'no','1':'thin'},wf:{'0':'no','1':'yes'},meas:{'0':'no','1':'yes'},rays:{'0':'no','1':'yes'},sepr:{'0':'no','1':'yes'},tg:{'0':'no','1':'traces','2':'traces and surface'},own:{'0':'no','1':'yes'},constr:{arco:'arc',tri:'rebatment triangle',ambos:'arc and triangle',nada:'none'},charn:{h:'horizontal trace → PHP',f:'frontal trace → PFP'},sent:{'1':'direction 1','2':'direction 2'},modo:{r:'rebat the figure',c:'counter-rebat (figure given rebatted)'},o:{e:'opens left',d:'opens right'},bis:{'13':'β1/3 (odd)','24':'β2/4 (even)'},giv:{y:'distance',z:'height'},cv:{x:'abscissa',y:'distance',z:'height'},unk:{x:'abscissa',y:'distance',z:'height'},
 tr:{H:'H (horizontal)',F:'F (frontal)'},trc:{h:'hα (horizontal)',f:'fα (frontal)'},sobe:{f:'rises to the front',t:'rises to the back'},side:{'1':'side 1','2':'side 2'},
 keep:{'0':'section figure only','1':'cut: keep above / front / left','2':'cut: keep below / back / right'}},
atH:'horizontal through 1st point',atF:'frontal through 1st point',atP:'profile through 1st point',
ty:{point:{coords:'by coordinates',bissetor:'on a bisector',naReta:'on a line',noPlano:'on a plane',interRetaPlano:'line × plane',interRetas:'line × line',traco:'trace of a line',medio:'midpoint',distancia:'on a line, at a distance',rebatido:'rebatted (a point of the plane)',contraRebatido:'counter-rebatted (given rebatted)'},
 line:{horizontal:'horizontal (level)',frontal:'frontal',topo:'frontal-projecting',vertical:'vertical',fh:'parallel to LT',perfil:'profile (two points)',perfilAng:'profile (point and angle)',obliqua:'oblique (two points)',angulos:'point and projection angles',passante:'through the LT',pontos:'through two points',paralela:'parallel to a line',perpPlano:'perpendicular to a plane',maiorDeclive:'steepest line of a plane (PHP)',maiorInclinacao:'steepest line of a plane (PFP)',interPlanos:'two planes'},
 plane:{horizontal:'horizontal (level)',frontal:'frontal',perfil:'profile',topo:'frontal-projecting',vertical:'horizontal-projecting',rampa:'parallel to LT (traces)',rampaPonto:'parallel to LT (point and trace)',rampaPontos:'parallel to LT (two points)',rampaAngulo:'parallel to LT (point and angle)',passante:'through the LT (angle)',passantePonto:'through the LT (point)',obliquo:'oblique (traces)',obliquoTraco:'oblique (trace and point)',perpBissetor:'perpendicular to a bisector',tresPontos:'three points',retaPonto:'line and point',duasRetas:'two lines',maiorDeclive:'by a steepest line (PHP)',maiorInclinacao:'by a steepest line (PFP)',paralelo:'parallel to a plane',perpReta:'perpendicular to a line',bissetor:'bisector'},
 polygon:{regular:'regular (centre, side, angle)',vertice:'regular (centre and vertex)',lado:'regular (by a side)',verticeLado:'regular (vertex, side and direction)',verticeRaio:'regular (vertex and radius direction)',diagonal:'regular (by a diagonal)',retangulo:'rectangle',losango:'rhombus',circulo:'circle',pontos:'through its vertices'},
 solid:{piramide:'pyramid / cone (height)',piramideV:'pyramid / cone (apex)',prisma:'prism / cylinder (height)',prismaObl:'oblique prism (top centre)',prismaAresta:'oblique prism (lateral edge)',cubo:'cube'},
 section:{inter:'intersection of two objects',seccao:'plane section / truncation',retaSolido:'line through a solid'},rebat:{rebat:'rebatment of a plane'},shadow:{conv:'conventional light',vetor:'given light direction'}},
hint:{point:{},line:{},plane:{},polygon:{},solid:{},section:{},rebat:{},shadow:{conv:'Light rays with direction (-1; -1; -1). Casts the shadow of the chosen object or, with none chosen, of every entity with “include in shadows” on.',vetor:'Light rays with the given direction. Casts the shadow of the chosen object or, with none chosen, of every entity with “include in shadows” on.'}},
lt0:'on the LT',phpA:'on PHP, front',phpP:'on PHP, back',pfpS:'on PFP, upper',pfpI:'on PFP, lower',d:n=>['1st','2nd','3rd','4th'][n-1]+' dihedron',
noH:'no H trace',noF:'no F trace',bad3:'incomplete',noCut:'plane misses it',noFig:'traces only',noHit:'line misses it',vtx:'vertices',sides:'sides',dD:['D1','D2','D3','D4']}};
const LANGS='pt en es it fr de cs hr sl sr hu pl el ru tr ar zh ja'.split(' ');
const sysLang=()=>{for(const l of (navigator.languages||[navigator.language||'en'])){const k=String(l).slice(0,2).toLowerCase();if(LANGS.includes(k))return k}return'en'};
const tr=()=>T[S.lang]||T.en;

const XYZ=['at','x','y','z'];
const TYPES={
 point:{coords:['x','y','z'],bissetor:['bis','x','giv','val'],naReta:['lA','cv','val'],noPlano:['pl','unk','x','y','z'],interRetaPlano:['lA','pl'],interRetas:['lA','lB'],traco:['lA','tr'],naFace1:['so','vis','x','y'],naFace2:['so','vis','x','z'],medio:['pA','pB'],distancia:['lA','pA','d'],rebatido:['rb','pA'],contraRebatido:['rb','pA']},
 line:{horizontal:[...XYZ,'a'],frontal:[...XYZ,'a'],topo:['at','x','z'],vertical:['at','x','y'],fh:['at','y','z'],perfil:['x','y','z','y2','z2'],perfilAng:[...XYZ,'aP','sobe'],
  obliqua:['x','y','z','x2','y2','z2'],angulos:[...XYZ,'a1','a2'],passante:['x0','x2','y2','z2'],pontos:['pA','pB'],paralela:[...XYZ,'lA'],perpPlano:[...XYZ,'pl'],
  maiorDeclive:['pl',...XYZ],maiorInclinacao:['pl',...XYZ],interPlanos:['pl','pl2'],segmento:['x','y','z','x2','y2','z2','meas'],segPontos:['pA','pB','meas'],segComp:['lA','pA','d','meas']},
 plane:{horizontal:['at','z'],frontal:['at','y'],perfil:['at','x'],topo:['x0','af'],vertical:['x0','ah'],rampa:['yh','zf'],rampaPonto:[...XYZ,'trc','val'],rampaPontos:['pA','pB'],rampaAngulo:[...XYZ,'aP','sobe'],
  passante:['a'],passantePonto:XYZ,obliquo:['x0','ah','af'],obliquoTraco:['x0','trc','a',...XYZ],perpBissetor:['bis','x0','ah'],tresPontos:['pA','pB','pC'],retaPonto:['lA','pA'],duasRetas:['lA','lB'],
  maiorDeclive:['lA'],maiorInclinacao:['lA'],paralelo:[...XYZ,'pl'],perpReta:[...XYZ,'lA'],bissetor:['bis']},
 polygon:{regular:['pl','ctr','n','s','a'],vertice:['pl','ctr','vtx','n'],lado:['pl','pA','pB','n','side'],verticeLado:['pl','pA','n','s','a','side'],verticeRaio:['pl','pA','n','r','a'],diagonal:['pl','pA','pC','n'],retangulo:['pl','pA','pB','s','side'],losango:['pl','pA','pC','s'],circulo:['pl','ctr','r'],pontos:['p1','p2','p3','p4','p5','p6']},
 solid:{piramide:['pg','h'],piramideV:['pg','apex'],prisma:['pg','h'],prismaObl:['pg','top'],prismaAresta:['pg','ap'],cubo:['pg'],esfera:['ctr','r']},
 section:{inter:['oA','oB'],seccao:['so','pl','keep'],retaSolido:['lA','so']},
 rebat:{rebat:['pl','charn','sent','fg','modo','constr'],mudancaF:['src','x','y','a'],mudancaH:['src','x','z','a'],rotacaoV:['src','x','y','rot'],rotacaoT:['src','x','z','rot']},
 shadow:{conv:['ob','rays','tg','sepr','own'],vetor:['lx','ly','lz','ob','rays','tg','sepr','own']}};
const DEFTYPE={point:'coords',line:'obliqua',plane:'obliquo',polygon:'regular',solid:'piramide',section:'inter',rebat:'rebat',shadow:'conv'};
const REFK={at:'point',pA:'point',pB:'point',pC:'point',ctr:'point',vtx:'point',apex:'point',top:'point',ap:'point',p1:'point',p2:'point',p3:'point',p4:'point',p5:'point',p6:'point',lA:'line',lB:'line',pl:'plane',pl2:'plane',pg:'polygon',so:'solid',fg:'figure',rb:'rebat',ob:'caster',oA:'any',oB:'any',src:'src'};
const SELK=new Set(['vis','bis','giv','cv','unk','tr','trc','sobe','side','keep','charn','sent','modo','constr','rays','sepr','tg','own','meas']);
const ANG=new Set(['a','ah','af','a1','a2']);const ANG90=new Set(['aP','aF']);
const DEF={lw:1,x:2,y:3,z:4,x2:-5,y2:1,z2:7,x0:0,a:30,ah:50,af:50,a1:30,a2:30,aP:45,aF:45,yh:5,zf:4,n:5,s:4,r:3,h:7,keep:'0',val:3,d:5,
 ao:'e',aho:'d',afo:'e',a1o:'e',a2o:'e',bis:'13',giv:'y',cv:'z',unk:'z',tr:'H',trc:'h',sobe:'f',side:'1',charn:'h',sent:'1',modo:'r',constr:'arco',lx:-1,ly:-1,lz:-1,rays:'0',sepr:'0',tg:'0',own:'0',vlon:'0',vl:'',vis:'1',rot:90,src:'',meas:'0'};
/* 0.21 (sugestões de Miguel Magalhães): traços dos planos noutros diedros (tro) e preenchimento branco (wf) */
for(const t in TYPES.plane)TYPES.plane[t].push('tro');for(const t in TYPES.polygon)TYPES.polygon[t].push('wf');for(const t in TYPES.solid)TYPES.solid[t].push('wf');TYPES.section.seccao.push('wf');
Object.assign(DEF,{tro:'0',wf:'0'});SELK.add('tro');SELK.add('wf');
const OPTIONAL=new Set(['at','p4','p5','p6','fg','ob']);
const SHOWG={obj:['space','proj','traces','inter','shv','hidden','axes'],ref:['planes','pl234','diedros','bis','grid','calls','labels'],look:['pcol','bw','fill']};
const KORDER=['point','line','plane','polygon','solid','section','rebat','shadow'];

function shadowEnt(id,l,rays,sep){const cv=!l||l.every(n=>n===-1);return{id,k:'shadow',name:'Sb',type:cv?'conv':'vetor',v:{...DEF,...(cv?{}:{lx:l[0],ly:l[1],lz:l[2]}),rays:rays?'1':'0',sepr:sep?'1':'0'},c:7}}
/* ---------- state ---------- */
const KEY='mongesuite-web-sketch-v4',VERSION='0.21.7',VDATE='16 dez 2026';
const P_=(id,name,x,y,z,c)=>({id,k:'point',name,type:'coords',v:{x,y,z},c});
const PRESETS={
 ex:()=>[P_(2,'O',1,4,1,1),
  {id:3,k:'polygon',name:'pg1',type:'regular',v:{...DEF,pl:'@h',ctr:'2',n:5,s:4.5,a:10},c:2},
  {id:4,k:'solid',name:'S1',type:'piramide',v:{...DEF,pg:'3',h:8},c:3},
  {id:5,k:'plane',name:'θ',type:'topo',v:{...DEF,x0:7,af:48,afo:'d'},c:4},
  {id:6,k:'section',name:'C1',type:'seccao',v:{...DEF,so:'4',pl:'5',keep:'0'},c:5},
  {id:7,k:'rebat',name:'Rb1',type:'rebat',v:{...DEF,pl:'5',charn:'f',sent:'2',fg:'6',modo:'r',constr:'arco'},c:6}],
 e24a:()=>[P_(1,'R',5,3,0,0),P_(2,'S',0,0,0,1),P_(3,'T',-3,1,7,2),
  {id:4,k:'plane',name:'δ',type:'tresPontos',v:{...DEF,pA:'1',pB:'2',pC:'3'},c:3},
  P_(5,'M',-6,0,0,4),
  {id:6,k:'line',name:'r',type:'angulos',v:{...DEF,at:'5',a1:30,a1o:'e',a2:30,a2o:'e'},c:5},
  {id:7,k:'line',name:'t',type:'topo',v:{...DEF,x:0,z:-6},c:6},
  {id:8,k:'point',name:'X',type:'interRetaPlano',v:{...DEF,lA:'6',pl:'4'},c:7},
  {id:9,k:'point',name:'Y',type:'interRetaPlano',v:{...DEF,lA:'7',pl:'4'},c:8},
  {id:10,k:'line',name:'a',type:'pontos',v:{...DEF,pA:'8',pB:'9'},c:9}],
 e24b:()=>[P_(1,'O',3,6,2,0),P_(2,'A',0,10,2,1),
  {id:3,k:'polygon',name:'ABC',type:'vertice',v:{...DEF,pl:'@h',ctr:'1',vtx:'2',n:3},c:2},
  {id:4,k:'solid',name:'S1',type:'piramide',v:{...DEF,pg:'3',h:9},c:3},
  {id:5,k:'plane',name:'ω',type:'obliquo',v:{...DEF,x0:-6,ah:45,aho:'e',af:45,afo:'e'},c:4},
  {id:6,k:'section',name:'T1',type:'seccao',v:{...DEF,so:'4',pl:'5',keep:'2'},c:5}],
 t1:()=>[{id:1,k:'plane',name:'α',type:'obliquo',v:{...DEF,x0:-7,ah:25,aho:'e',af:30,afo:'e'},c:4},
  {id:2,k:'line',name:'r',type:'obliqua',v:{...DEF,x:5,y:1,z:2,x2:-4,y2:6,z2:6},c:2},
  {id:3,k:'point',name:'I',type:'interRetaPlano',v:{...DEF,lA:'2',pl:'1'},c:0}],
 t2:()=>[{id:1,k:'plane',name:'α',type:'vertical',v:{...DEF,x0:5,ah:50,aho:'d'},c:4},
  {id:2,k:'line',name:'r',type:'obliqua',v:{...DEF,x:5,y:1,z:2,x2:-4,y2:6,z2:6},c:2},
  {id:3,k:'point',name:'I',type:'interRetaPlano',v:{...DEF,lA:'2',pl:'1'},c:0}],
 t3:()=>[{id:1,k:'plane',name:'α',type:'obliquo',v:{...DEF,x0:8,ah:40,aho:'d',af:50,afo:'d'},c:4},
  {id:2,k:'plane',name:'β',type:'obliquo',v:{...DEF,x0:-6,ah:45,aho:'e',af:40,afo:'e'},c:2},
  {id:3,k:'section',name:'i',type:'inter',v:{...DEF,oA:'1',oB:'2'},c:0}],
 t4:()=>[P_(1,'O',0,4,0,1),{id:2,k:'polygon',name:'ABCD',type:'regular',v:{...DEF,pl:'@h',ctr:'1',n:4,s:5,a:15},c:3},
  {id:3,k:'solid',name:'S',type:'piramide',v:{...DEF,pg:'2',h:7},c:3},
  {id:4,k:'line',name:'r',type:'obliqua',v:{...DEF,x:6,y:1,z:1,x2:-5,y2:7,z2:5},c:2},
  {id:5,k:'section',name:'I',type:'inter',v:{...DEF,oA:'4',oB:'3'},c:0}],
 t5:()=>[P_(1,'O',0,4,0,1),{id:2,k:'polygon',name:'ABCD',type:'regular',v:{...DEF,pl:'@h',ctr:'1',n:4,s:5,a:15},c:3},
  {id:3,k:'solid',name:'S',type:'piramide',v:{...DEF,pg:'2',h:7},c:3},
  {id:4,k:'plane',name:'θ',type:'topo',v:{...DEF,x0:4,af:40,afo:'d'},c:4},
  {id:5,k:'section',name:'C',type:'inter',v:{...DEF,oA:'4',oB:'3'},c:0}],
 t6:()=>[P_(1,'O',0,4,0,1),{id:2,k:'polygon',name:'ABCD',type:'regular',v:{...DEF,pl:'@h',ctr:'1',n:4,s:5,a:15},c:3},
  {id:3,k:'solid',name:'S1',type:'piramide',v:{...DEF,pg:'2',h:8},c:3},
  P_(4,'Q',0,1,2,5),{id:5,k:'polygon',name:'EFGH',type:'regular',v:{...DEF,pl:'@f',ctr:'4',n:4,s:3,a:0},c:2},
  {id:6,k:'solid',name:'S2',type:'prisma',v:{...DEF,pg:'5',h:6},c:2},
  {id:7,k:'section',name:'i',type:'inter',v:{...DEF,oA:'3',oB:'6'},c:0}],
 t7:()=>[P_(1,'O',0,5,0,1),{id:2,k:'polygon',name:'ABCDE',type:'regular',v:{...DEF,pl:'@h',ctr:'1',n:5,s:4,a:10},c:3},
  {id:3,k:'solid',name:'S',type:'piramide',v:{...DEF,pg:'2',h:7},c:3},
  {id:4,k:'shadow',name:'Sb',type:'conv',v:{...DEF,ob:'3',tg:'1',sepr:'1'},c:7}],
 t8:()=>[P_(1,'O',0,5,0,1),{id:2,k:'polygon',name:'ABCD',type:'regular',v:{...DEF,pl:'@h',ctr:'1',n:4,s:4,a:20},c:3},
  {id:3,k:'solid',name:'S',type:'prisma',v:{...DEF,pg:'2',h:5},c:3},
  {id:4,k:'shadow',name:'Sb',type:'conv',v:{...DEF,ob:'3',tg:'1',sepr:'1'},c:7}],
 t9:()=>[{id:1,k:'line',name:'AB',type:'segmento',v:{...DEF,x:5,y:2,z:1,x2:-3,y2:5,z2:6},c:0},
  {id:2,k:'line',name:'f',type:'frontal',v:{...DEF,x:2,y:3,z:2,a:35,ao:'d'},c:2},P_(3,'P',4,3,1,4),
  {id:4,k:'line',name:'CD',type:'segComp',v:{...DEF,lA:'2',pA:'3',d:6},c:3}],
 t10:()=>[{id:1,k:'line',name:'AB',type:'segmento',v:{...DEF,x:5,y:4,z:2,x2:-2,y2:1,z2:5},c:0},
  {id:2,k:'shadow',name:'Sb',type:'conv',v:{...DEF,ob:'1'},c:7}],
 t11:()=>[{id:1,k:'line',name:'r',type:'obliqua',v:{...DEF,x:6,y:5,z:0,x2:-4,y2:0,z2:6},c:0},
  {id:2,k:'shadow',name:'Sb',type:'conv',v:{...DEF,ob:'1'},c:7}],
 t12:()=>[{id:1,k:'plane',name:'α',type:'vertical',v:{...DEF,x0:-2,ah:55,aho:'e'},c:4},
  {id:2,k:'shadow',name:'Sb',type:'conv',v:{...DEF,ob:'1'},c:7}],
 t13:()=>[{id:1,k:'line',name:'AB',type:'segmento',v:{...DEF,x:4,y:1,z:1,x2:-3,y2:3,z2:4},c:0},
  {id:2,k:'rebat',name:'Md',type:'mudancaF',v:{...DEF,src:'1',x:0,y:5.5,a:15.95,ao:'d'},c:3}],
 t14:()=>[{id:1,k:'line',name:'AB',type:'segmento',v:{...DEF,x:4,y:1,z:1,x2:-3,y2:3,z2:4},c:0},
  {id:2,k:'rebat',name:'Rt',type:'rotacaoV',v:{...DEF,src:'1',x:4,y:1,rot:15.95},c:3}],
 t15:()=>[P_(1,'O',0,5,5,1),{id:2,k:'solid',name:'E',type:'esfera',v:{...DEF,ctr:'1',r:4},c:3},
  {id:3,k:'point',name:'P',type:'naFace1',v:{...DEF,so:'2',vis:'1',x:-1.5,y:6.5},c:0}],
 t16:()=>[P_(1,'O',0,4,0,1),{id:2,k:'polygon',name:'ABCD',type:'regular',v:{...DEF,pl:'@h',ctr:'1',n:4,s:5,a:15},c:3},
  {id:3,k:'solid',name:'S',type:'piramide',v:{...DEF,pg:'2',h:7},c:3},
  {id:4,k:'point',name:'P',type:'naFace1',v:{...DEF,so:'3',vis:'1',x:-1,y:5},c:0}],};
const SEL0={ex:null,e24a:null,e24b:null,t1:null,t2:null,t3:null,t4:null,t5:null,t6:null,t7:null,t8:null,t9:null,t10:null,t11:null,t12:null,t13:null,t14:null,t15:null,t16:null};
function fresh(p='ex'){const ents=PRESETS[p]();return{ents,nid:Math.max(...ents.map(e=>e.id))+1,sel:SEL0[p],preset:p,fold:0,lang:sysLang(),lay:'h',light:[-1,-1,-1],cav:{a:45,k:.5},mil:30,
 show:{shv:true,axes:true,pcol:false,space:true,proj:true,traces:true,inter:false,fill:true,bw:false,shadow:false,hidden:true,planes:true,pl234:false,ppp:false,diedros:true,bis:false,grid:false,labels:true,calls:true,spaceOrtho:true}}}
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.ents)){S=fresh();try{const o=JSON.parse(localStorage.getItem('mongesuite-web-sketch-v3'));if(o&&Array.isArray(o.ents)){S.ents=o.ents;S.nid=o.nid;S.sel=null;S.light=o.light||S.light;S.lang=o.lang||'pt'}}catch(e){}}
S.step=null;
if(S.show&&S.show.shadow&&!S.ents.some(e=>e.k==='shadow')){S.ents.push(shadowEnt(S.nid++,S.light,S.show.rays,S.show.sep));S.show.shadow=false}if(!S.lay)S.lay=S.max||'h';delete S.max;
S.show={...fresh().show,...S.show};if(!(S.lw>0))S.lw=1;S.opa??=100;S.px??=0;S.split??=.55;S.pm??='con';if(!S.cav||!(S.cav.k>0))S.cav={a:45,k:.5};if(!isFinite(S.mil))S.mil=30;if(!(S.fs>0))S.fs=12;if(!Array.isArray(S.light))S.light=[-1,-1,-1];
const HIST=[],REDO=[];let lastSnap=null,snapT=0;const snap=()=>JSON.stringify({ents:S.ents,nid:S.nid,light:S.light,rul:S.rul||[]});
function track(full){const cur=snap();if(lastSnap==null){lastSnap=cur;return}if(cur===lastSnap)return;const now=performance.now();if(full||now-snapT>600){HIST.push(lastSnap);if(HIST.length>150)HIST.shift();REDO.length=0}snapT=now;lastSnap=cur}
function restore(txt){const o=JSON.parse(txt);S.ents=o.ents;S.nid=o.nid;S.light=o.light||S.light;S.rul=o.rul||[];S.step=null;if(!S.ents.some(e=>e.id===S.sel))S.sel=null;lastSnap=txt;snapT=0}
function undo(){if(!HIST.length)return false;REDO.push(snap());restore(HIST.pop());return true}
function redo(){if(!REDO.length)return false;HIST.push(snap());restore(REDO.pop());return true}
const save=f=>{track(f);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};lastSnap=snap();
