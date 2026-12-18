# Notas de versão

Histórico das versões da MongeSuite: a app web (épura e perspetiva no browser) e o plugin para Grasshopper. A versão mais recente aparece primeiro.

- App: [pedroazambujavarela.net/mongesuite](https://pedroazambujavarela.net/mongesuite)
- Formato de exercício: [FORMAT.md](web/FORMAT.md) (English) · [FORMAT.pt.md](web/FORMAT.pt.md) (português)

## MongeSuite (web)

### 0.20 · 18 dez 2026

Medir na épura e construção das secções curvas. Medidas em VG nos segmentos, eixos dos sólidos a traço-ponto, régua dinâmica com atração a pontos e interseções, 8 pontos notáveis nas curvas (eixos e 45°), secção de cone e cilindro construída pelas geratrizes, passo a passo. O JSON passa a ser a forma de partilhar exercícios.

- **0.20.10** o JSON passa a ser a forma de partilhar: a caixa chama-se "Exercício em texto (JSON)", "copiar JSON" e "guardar .json" em destaque; o código MS1. fica numa ligação pequena "código curto" e continua a abrir-se. Especificação §17 atualizada.
- **0.20.9** "gerar e copiar" passa a "copiar código" (MS1., compacto) e há "copiar JSON" ao lado: põe o exercício em JSON legível na caixa e na área de transferência.
- **0.20.8** secção de cone ou cilindro por plano projetante: cada ponto notável é achado pela sua geratriz (geratriz na projeção em que a secção se reduz ao traço, chamada do pé na base, geratriz na outra projeção, chamada do ponto), em passos separados; quando a geratriz sai quase paralela às chamadas usa-se o paralelo (plano paralelo à base). Corrigido o formato aberto: "af" era lido como "aF" (as chaves com a mesma grafia sem caixa trocavam-se).
- **0.20.7** os 8 pontos notáveis das curvas são os extremos dos eixos maior e menor e os pontos a 45° (ângulo paramétrico), calculados pelos momentos da área da curva; 1 e 5 no eixo maior, 3 e 7 no menor.
- **0.20.6** curvas (secções e rebatimentos de cones, cilindros, esferas) só com 8 pontos notáveis com ponto, nome, linha de chamada e construção (antes eram os 72); "pirâmide / cone (altura)" e "prisma / cilindro (altura)" em vez de "reto".
- **0.20.5** sem pontos fantasma na régua: não atrai aos vértices interiores de curvas (arcos de rebatimento), às junções onde uma linha só continua noutra, nem a cruzamentos quase paralelos.
- **0.20.4** régua só com atração a pontos e a interseções (retiradas linhas e grelha); pontos incluem os pés das linhas de chamada na LT (onde a chamada atravessa a LT). Teste t51: todos os pontos com nome na épura dos exemplos (vértices, V, pontos rebatidos) e os pés na LT são apanhados.
- **0.20.3** régua dinâmica: depois do primeiro clique segue o cursor, com marcações (0,5 cm, 1 cm e 5 cm, conforme o zoom) e a distância junto ao cursor; marcador do tipo de atração (quadrado ponto, × interseção, losango linha, círculo grelha); as medições fixas também têm marcações.
- **0.20.2** botões da régua quadrados com ícones, em coluna logo abaixo da régua (pontos, interseções, linhas, grelha, limpar); a atração apanha todos os pontos desenhados na épura, declarados ou não (vértices de figuras e sólidos, extremos e pés das linhas de chamada, traços, eixos), e interseções de quaisquer linhas.
- **0.20.1** régua com opções de atração por baixo do botão (pontos, interseções, linhas, grelha 0,5 cm), botão "limpar medições", medições no desfazer/refazer e guardadas com o exercício local (não entram no código nem no .json).
- **0.20.0 (ideias do Miguel, GEOMETER)** medidas nos segmentos ("mostrar medidas": VG no espaço e comprimento de cada projeção, com VG na projeção em verdadeira grandeza); eixos dos sólidos a traço-ponto no espaço e na épura (esferas: três eixos), em Mostrar → objetos e em view.axes no formato; régua na épura (clicar em dois pontos mede a distância em cm, com atração aos pontos desenhados; Esc apaga). Especificação EN/PT atualizada (meas, axes). A sombra própria na épura e a invisibilidade da sombra projetada atrás do sólido já existiam.

### 0.19 · 18 dez 2026

Formato aberto de exercício: os exercícios podem ser escritos fora da app, à mão ou por uma IA, em JSON documentado (especificação em português e inglês).

- **0.19.3** especificação em inglês e português, geradas da mesma fonte (src/spec.en.md e src/spec.md): FORMAT.md (inglês) e FORMAT.pt.md, format.html e formato.html, cada uma com ligação para a outra. Na app, a janela da especificação abre na língua da interface (português, ou inglês nas outras línguas), com EN · PT para trocar; "abrir no GitHub" e "copiar especificação para IA" seguem essa língua.
- **0.19.2** referência (secção 16) com subsecções 16.1–16.8 por tipo, tabelas recolhíveis (<details>, também no GitHub) e índice com subitens recolhíveis. "abrir no GitHub" leva a web/FORMAT.md no GitHub.
- **0.19.1** especificação do formato reescrita como documento (src/spec.md: introdução, princípios, estrutura, cabeçalho, entidades, estilo, tipos com exemplos, vista, convenções, tolerância, versões, extensões, texto curto, instruções para IA, exemplo completo, referência gerada); janela própria com índice; ligação "ⓘ formato" junto ao código do exercício e no Sobre; formato.html com índice lateral.
- **0.19.0** formato aberto de exercício (FORMAT.md, formato.html): JSON com chaves em inglês e cabeçalho opcional, lista solta, texto curto (A(3;2;4), reta r = A B, I = r ∩ α) em inglês e português; leitura tolerante com avisos; abrir por colar, ficheiro ou arrastar; exportar .json (no código do exercício e na janela de exportar); "copiar especificação para IA" no Sobre. O MS1. continua a funcionar.

### 0.18 · 18 dez 2026

Espessura de linha por objeto.

- **0.18.0** espessura por objeto (fina, normal, média, grossa) no quadro da cor de cada entidade; fica no código do exercício e na exportação (ideia do GEOMETER do Miguel).

### 0.17 · 17 dez 2026

Exportação para PDF, SVG e DXF; dicas em todos os controlos; modo preto e branco; vistas mais simples de controlar.

- **0.17.8** cabeçalho "Épura: PHP – PFP – □ PPP" sem moldura; PPP a cinzento quando desligado.
- **0.17.7** épura com "PHP · PFP" fixo e interruptor □/■ PPP (em vez de dupla/tripla).
- **0.17.6** cursores (abcissa do PPP, rotação do PFP) por baixo dos botões de modo, à esquerda; enquadrar sozinho à direita.
- **0.17.5** o cursor da perspetiva passa a chamar-se "rodar para a épura" (não confundir com o método do rebatimento).
- **0.17.4** amostra do preto e branco à direita (linha inteira, como as cores por projeção).
- **0.17.3** preto e branco logo a seguir a cores por projeção, com amostra de traços (grosso, fino, tracejado); os dois modos excluem-se.
- **0.17.2** enquadrar na perspetiva ajusta ao conteúdo (cónica, isométrica, cavaleira, militar; planos e retas infinitas não contam); enquadrar de cada vista só mexe nessa vista; Aparência: preto e branco (só espessura e tracejado hierarquizam).
- **0.17.1** fonte JetBrains Mono embutida para o PDF (sem pedido externo); erro do PDF aparece na janela de exportação.
- **0.17.0** dicas próprias em todos os controlos (pt e en; nas outras línguas, o nome do controlo); exportar: PDF vetorial gerado na página (jsPDF + svg2pdf, fonte JetBrains Mono; impressão como recurso), SVG e DXF (dentro de .zip no Claude), com escolha das vistas, folha (A4, A3, A2, Letter), orientação e título; a folha leva MongeSuite, o endereço, os direitos reservados, a data e o passo.

### 0.16 · 17 dez 2026

Painel reorganizado por hierarquia (Exercício, Modelo, Visualização); tema claro/escuro da barra; transporte da construção.

- **0.16.0** hierarquia do painel em três grupos (Exercício, Modelo, Visualização recolhível); secções com filete; interruptores ■/□; vistas como controlo segmentado (épura / ambas / perspetiva); criar em grelha; entidades com nome e tipo em duas linhas; desfazer/refazer junto a Entidades; "limpar" discreto; língua "PT ▾" e barra lateral clara ou escura (sol e lua; o papel fica sempre branco) no cabeçalho; Sobre, versão e site no rodapé; ajuda dentro do Sobre; nas vistas, o modo fica junto ao título (épura dupla/tripla, cónica/isométrica/cavaleira/militar) e os parâmetros e o botão enquadrar à direita.

### 0.15 · 17 dez 2026

Nome MongeSuite; língua no cabeçalho.

- **0.15.0** nome MongeSuite (sem "web"); subtítulo curto; língua no cabeçalho (código, lista com os nomes); secção Língua retirada.

### 0.14 · 17 dez 2026

Segmentos, sombras de retas e planos, mudança de diedro, rotação, esfera, pontos nas faces; janela "Sobre" e licença.

- **0.14.4** o rebatimento dinâmico roda também o outro traço do plano (na perspetiva).
- **0.14.3** painel reorganizado (Exercício com código recolhido, Construção sem texto explicativo, Criar, Entidades, depois Mostrar/Aparência/Vistas); linha de comando retirada; exemplo base sem o ponto A; pontos da secção numerados (1₂… no traço, chamadas, 1₁…).
- **0.14.2** "Sobre" numa janela a meio do ecrã (papel branco; fecha com ×, Esc ou clique fora), aberto por uma ligação discreta ao lado da versão; sem a secção "o que ainda não faz".
- **0.14.1** botão "Sobre" (o que é, o que não é, o que faz, o que ainda não faz, aviso) em 18 línguas; direitos no rodapé; LICENSE: todos os direitos reservados, uso gratuito por professores nas aulas.
- **0.14.0** segmento de reta (coordenadas; dois pontos; ponto e comprimento numa reta); sombras de segmentos e retas com quebra na LT (sombra virtual e ponto Q) e de planos (parte no 1.º diedro); mudança de diedro (novo plano frontal ou horizontal) e rotação (eixo vertical ou de topo) passo a passo; esfera; ponto numa face de um sólido ou na esfera (reta da face / paralelo); tutoriais t9–t16.

### 0.13 · 16 dez 2026

Paleta de cores com neutros, cor livre e cores recentes.

- **0.13.1** paleta em grelha de 12 colunas que se ajusta à largura do painel (12 cores numa fila, neutros na seguinte); sem barra de deslocamento horizontal no painel.
- **0.13.0** paleta de cores com 12 cores, fila de neutros (preto, três cinzentos, castanho), "outra cor…" pelo seletor nativo do sistema e fila de recentes; cores livres guardadas em hex no código do exercício (códigos antigos abrem iguais).

### 0.12 · 16 dez 2026

Passos com a ordem de GD A (reta × plano, reta × sólido, planos tangentes); exemplos-tutorial; opacidade contínua.

- **0.12.4** opacidade contínua até 100 % (a superfície do sólido é desenhada por último; arestas invisíveis por cima).
- **0.12.3** superfícies dos sólidos com opacidade abaixo de 100 % deixam de tapar o que está atrás (projeções nos planos, outras linhas); só a 100 % escondem.
- **0.12.2** passos pela ordem de GD (projeção em VG, chamadas, outra projeção) em pontos, traços, polígonos, sólidos e figuras; reta × sólido mostra a construção com plano auxiliar π projetante (secção 1, 2, 3 em r₁, chamadas, secção₂, X₂ e Y₂, chamadas, X₁ e Y₁).
- **0.12.1** oito exemplos-tutorial no menu de exercícios (reta × plano oblíquo e projetante, plano × plano, reta × sólido, plano × sólido, sólido × sólido, separatriz na pirâmide e no prisma); plano × plano passo a passo (H, chamada, F, chamada, reta); resumo das interseções com reta e linha.
- **0.12.0** passos de GD A: reta × plano pelo método geral (plano auxiliar π projetante que contém a reta, pontos H e F, reta i, ponto pedido em i₂ ∩ r₂ e chamada; leitura direta quando o plano é projetante); planos tangentes pelo método (raio luminoso por V, sombra Vs no plano da base, tangentes t e t′ à base; no prisma, sombra A′s, direção A A′s e tangentes paralelas), depois traços dos planos tangentes e separatriz.

### 0.11 · 16 dez 2026

Painel reorganizado (Mostrar, Aparência, Vistas).

- **0.11.0** painel reorganizado: Mostrar (objetos / referência) liga e desliga elementos; Aparência (cores por projeção, planos preenchidos, opacidade, espessura, letras) muda o modo de os ver; Vistas tem só Épura e Perspetiva, sempre uma ligada; repor câmara e rebatimento do PFP passam para dentro das vistas.

### 0.10 · 16 dez 2026

Interseção genérica de dois objetos, com resultados reutilizáveis.

- **0.10.1** "reta × sólido" sai da lista (continua a abrir em exercícios antigos); os resultados de uma interseção (pontos X e Y, reta, figura, sólido) podem ser escolhidos noutras entidades.
- **0.10.0** novo tipo "interseção de dois objetos" (por defeito em secção / interseção): reta, plano ou sólido com reta, plano ou sólido, incluindo resultados de outras interseções; sólido × sólido dá a linha de interseção (sólidos convexos).

### 0.9 · 15 dez 2026 – 16 dez 2026

PPP na épura; perspetiva cónica, isométrica, cavaleira e militar; sombras com planos tangentes; rebatimento dinâmico; 18 línguas; arestas invisíveis.

- **0.9.10** a origem mostra só o traço; (0; 0; 0) aparece ao passar o rato.
- **0.9.9** arestas invisíveis calculadas pelas faces (qualquer opacidade, silhuetas de cones e cilindros); nomes até 40 caracteres; origem marcada com (0; 0; 0) e traço em pontos, proporcional ao texto.
- **0.9.8** arestas invisíveis a tracejado na perspetiva (calculadas pela profundidade); PHP e PFP só no 1.º diedro por defeito (opção "planos nos 2.º, 3.º e 4.º diedros"); hover numa entidade mostra os valores declarados; eixo x com origem e +x / −x sempre visíveis.
- **0.9.7** na cavaleira, arrastar para baixo aumenta o coeficiente de redução.
- **0.9.6** arrastar na cavaleira e na militar com a frente do objeto a seguir o rato; voltar a clicar repõe a vista sem perder o zoom (e mudar de axonometria mantém o zoom); a sombra só se faz do objeto escolhido ou das entidades com "projeta sombra".
- **0.9.5** cavaleira roda no sentido do arrasto; voltar a clicar no botão da vista repõe-na; letras da figura da base ficam visíveis com o sólido; com opacidade < 100 % a sombra escondida pelo sólido aparece na épura, esbatida.
- **0.9.4** letras nos vértices de figuras e sólidos (à escolha, com ≡ nos coincidentes); arrastar na cavaleira muda ângulo e coeficiente, na militar roda a planta; a sombra não perde intensidade com a opacidade e vê-se através do sólido.
- **0.9.3** a opacidade também pinta as projeções dos sólidos (e das figuras, com planos preenchidos) na épura; o valor da abcissa do PPP tem largura fixa e mostra sempre uma casa decimal.
- **0.9.2** 18 línguas (PT, EN, ES, IT, FR, DE, CS, HR, SL, SR latino, HU, PL, EL, RU, TR, AR, ZH, JA), no menu pelo nome original, primeiro as escritas latinas por ordem alfabética e depois as outras; traduções assistidas, por rever.
- **0.9.1** botão do separador num canto (sem piscar); cursor do PPP contínuo e no sentido do PPP; órbita na isométrica (passa a axonometria ortogonal); a sombra usa a cor da entidade sombra e a truncagem também faz sombra; opacidade linear com arestas ocultas a aparecer aos poucos.
- **0.9.0** PPP ligada na própria épura, com cursor para a abcissa; perspetiva cónica, isométrica, cavaleira e militar; separador arrastável entre as vistas, com botão para empilhar ou pôr lado a lado; reordenar entidades com as outras a acomodar-se; sombras com planos tangentes (traços e superfície), separatriz e sombra própria, nas cores das projeções; rebatimento dinâmico na entidade rebatimento; opacidade das superfícies; 16 línguas (por defeito a do sistema).

### 0.8 · 15 dez 2026

Primeiro esboço em three.js: épura e perspetiva, sombras como entidade, desfazer/refazer.

- **0.8.0** sombra como entidade em Criar (luz convencional ou dada, objeto, raios, separatriz); layouts (lado a lado, empilhadas, só épura, só perspetiva) e PPP na épura com chamadas 2–3 e arco 1–3; ao editar, os outros elementos a 50 %; botão de cores por projeção com as cores; Mostrar dividido em Visualização e Mostrar elementos; olho para esconder em cada entidade; desfazer/refazer (Ctrl+Z); arrastar ⋮⋮ para reordenar a construção; transporte de medidas em passos separados.

### 0.4 – 0.7 (esboços anteriores)

- **0.7.x** cores por projeção, linhas grossas, micro-passos, rebatimento com a ordem de desenho do GD.
- **0.5–0.6** rebatimento e contra-rebatimento, pontos rebatidos.
- **0.4** linha do tempo, versão, código do exercício.

## MongeSuite para Grasshopper

Notas completas de cada versão em [docs/versoes](docs/versoes). Ficheiros `.gha` em [Releases](https://github.com/rucativava/MongeSuite/releases).

- **0.2.1** · 10 dez 2026: as entradas opcionais (P2 do Monge Section, Light point das sombras) voltam a ser opcionais ao abrir ficheiros antigos.
- **0.2.0** · 10 dez 2026: os componentes da MongeTools passam para a MongeSuite (separador Tools), com os mesmos IDs; sombras, planos tangentes e secções. Retirar `MongeTools.gha` da pasta Libraries.
- **0.1.0** · 11 nov 2026: primeira versão, separador MongeSuite com o grupo Projection.
- **MongeTools 0.5.5** · 11 nov 2026: biblioteca anterior (rotação no viewport, textos no ecrã).
