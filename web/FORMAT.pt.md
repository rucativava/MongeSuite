# Formato de exercício MongeSuite 1.0.0

[English](FORMAT.md) · **Português**


Especificação do formato aberto com que se escrevem, guardam e partilham exercícios de Geometria Descritiva para a MongeSuite. Este documento descreve a versão 1.0.0 do formato e acompanha a MongeSuite 0.21.2.

## 1. Introdução

Um exercício de Geometria Descritiva é, no fundo, uma lista ordenada de objetos: pontos, retas, planos, figuras, sólidos, e as operações que os relacionam (interseções, secções, rebatimentos, sombras). O formato MongeSuite escreve essa lista num texto simples, legível por pessoas e por programas.

O formato existe para três coisas:

- **Escrever exercícios fora da aplicação**, à mão ou com um assistente de inteligência artificial, a partir de um enunciado.
- **Guardar e partilhar exercícios** num ficheiro `.json` que qualquer pessoa pode abrir, ler e corrigir num editor de texto.
- **Dar estabilidade**: um exercício escrito hoje deve abrir da mesma maneira nas versões futuras da aplicação.

A aplicação lê o formato de três maneiras equivalentes: colado na caixa "Código do exercício", aberto com o botão "abrir ficheiro…", ou arrastado para a página. Também o escreve: o botão "guardar .json" guarda o exercício atual neste formato.

## 2. Princípios

O formato segue sete princípios. Quando houver dúvida sobre um caso não previsto, são estes princípios que decidem.

1. **Geometria Descritiva primeiro.** Os objetos definem-se pelos métodos da disciplina (plano oblíquo pelos traços, plano de rampa, reta de maior declive, secção por um plano…) e não apenas por coordenadas. O ficheiro descreve a construção, não o desenho.
2. **A aplicação calcula, o ficheiro declara.** Interseções, secções, pontos de entrada e saída e sombras são pedidos como operações. Quem escreve o ficheiro não calcula esses pontos.
3. **Legível por pessoas.** Chaves curtas e estáveis, nomes iguais aos do enunciado (A, r, α, θ), uma entidade por linha.
4. **Só o essencial é obrigatório.** Apenas a lista de entidades é obrigatória. Tudo o resto tem um valor por defeito.
5. **Tolerante na leitura, rigoroso na escrita.** A aplicação aceita pequenas imperfeições (maiúsculas, acentos, vírgulas a mais, comentários) e escreve sempre o formato completo e canónico.
6. **Um erro não estraga o resto.** Uma entidade inválida é ignorada com um aviso, e as outras abrem na mesma.
7. **Extensível sem partir nada.** Campos novos entram com prefixo `x-`, e as versões seguem regras claras de compatibilidade.

## 3. Visão geral

O documento mais pequeno possível é uma lista de entidades:

~~~json
{"entities": [
 {"type": "point", "name": "A", "x": 3, "y": 2, "z": 4},
 {"type": "point", "name": "B", "x": -2, "y": 5, "z": 1},
 {"type": "line", "method": "twoPoints", "name": "r", "pA": "A", "pB": "B"}
]}
~~~

O mesmo exercício, escrito por completo, como a aplicação o guarda:

~~~json
{
 "format": "mongesuite",
 "version": "1.0.0",
 "meta": {"title": "Reta por dois pontos", "author": "Pedro Varela", "license": "CC BY 4.0", "lang": "pt", "source": "Ficha 3, ex. 2", "created": "2026-12-18", "generator": "MongeSuite 0.21.2"},
 "statement": "Represente a reta r, definida pelos pontos A(3; 2; 4) e B(-2; 5; 1).",
 "units": "cm",
 "entities": [
  {"type": "point", "method": "coords", "name": "A", "x": 3, "y": 2, "z": 4, "style": {"color": "#1f5fd6", "weight": "normal"}, "visible": true},
  {"type": "point", "method": "coords", "name": "B", "x": -2, "y": 5, "z": 1, "style": {"color": "#1f5fd6", "weight": "normal"}, "visible": true},
  {"type": "line", "method": "twoPoints", "name": "r", "pA": "A", "pB": "B", "style": {"color": "#d4302a", "weight": "thick"}, "visible": true}
 ],
 "view": {"perspective": "con", "ppp": false, "axes": true, "fold": 0, "light": [-1, -1, -1], "step": null}
}
~~~

## 4. Estrutura do documento

Um documento é um objeto JSON (RFC 8259) codificado em UTF-8. Os campos de topo são:

| campo | tipo | obrigatório | descrição |
|---|---|---|---|
| `format` | texto | não | Identifica o formato. Valor fixo: `"mongesuite"`. |
| `version` | texto | não | Versão do formato, no esquema semver (`"1.0.0"`). Ver secção 11. |
| `meta` | objeto | não | Dados sobre o exercício: título, autor, fonte… Ver secção 5. |
| `statement` | texto | não | O enunciado, tal como foi dado. |
| `units` | texto | não | Unidades das medidas. Só existe `"cm"`. |
| `entities` | lista | **sim** | Os objetos do exercício, pela ordem de construção. Ver secção 6. |
| `view` | objeto | não | Como o exercício se apresenta ao abrir. Ver secção 8. |
| `steps` | — | não | Reservado para versões futuras. |
| `x-…` | qualquer | não | Extensões. Ver secção 12. |

Também se aceita, em vez do objeto, apenas a lista de entidades (`[ {…}, {…} ]`).

## 5. Cabeçalho

O cabeçalho é tudo o que não é `entities`. É opcional para a aplicação, mas **recomendado sempre**, porque identifica o ficheiro e diz de onde vem. Quem escreve um exercício para outras pessoas deve preenchê-lo.

O campo `meta` tem os seguintes subcampos, todos de texto e todos opcionais:

| campo | descrição | exemplo |
|---|---|---|
| `title` | Título curto do exercício. | `"Exame 708, 2025, 1.ª fase, ex. 1"` |
| `author` | Quem escreveu o exercício. | `"Pedro Varela"` |
| `license` | Licença de uso do exercício. | `"CC BY 4.0"` |
| `lang` | Língua do título e do enunciado (código ISO 639-1). | `"pt"` |
| `source` | Origem: exame, livro, página, ficha. | `"Exame 708, 2025, 1.ª fase"` |
| `created` | Data de criação, AAAA-MM-DD. | `"2026-12-18"` |
| `generator` | Programa, pessoa ou IA que gerou o ficheiro. | `"MongeSuite 0.21.2"` |

## 6. Entidades

### 6.1 Campos comuns

Cada entidade é um objeto com estes campos:

| campo | tipo | obrigatório | descrição |
|---|---|---|---|
| `type` | texto | **sim** | O tipo de objeto: `point`, `line`, `plane`, `polygon`, `solid`, `section`, `auxiliary` ou `shadow`. |
| `method` | texto | não | Como o objeto é definido (secção 7 e referência na secção 16). Se faltar, um ponto com `x`, `y` e `z` é `coords`, e os outros tipos usam o primeiro método da sua lista. |
| `name` | texto | não | Nome do objeto (A, r, α, ABCDE…), até 12 caracteres. Serve para outras entidades se referirem a ele. Se faltar, a aplicação dá um nome. |
| `style` | objeto | não | Cor e espessura (6.3). |
| `visible` | booleano | não | `false` esconde o objeto, sem o apagar. Por defeito, `true`. |
| `castShadow` | booleano | não | `true` faz o objeto projetar sombra (com a luz do exercício). |
| `id` | inteiro | não | Só é preciso quando duas entidades têm o mesmo nome. |
| parâmetros | vários | conforme o método | Os dados do método, ao mesmo nível dos campos acima (ou dentro de `"params": {…}`). |

### 6.2 Nomes, referências e ordem

- Uma entidade refere-se a outra **pelo nome**: `"pA": "A"`, `"pl": "α"`. Letras gregas, plicas e índices são permitidos.
- As entidades leem-se **pela ordem da lista**. Uma entidade só pode referir entidades que estão acima dela. A ordem da lista é também a ordem da construção passo a passo.
- Os dois pontos de uma interseção de reta com sólido referem-se como `"XY#0"` (entrada) e `"XY#1"` (saída).
- Nas figuras, o plano pode ser um plano do exercício ou um destes atalhos: `"@h"` (plano horizontal pelo primeiro ponto), `"@f"` (frontal), `"@p"` (de perfil).
- Se dois objetos tiverem o mesmo nome, a referência vai para o mais recente acima. Para evitar ambiguidades, use nomes únicos.

### 6.3 Estilo

| campo | valores | descrição |
|---|---|---|
| `color` | `"#rrggbb"` | Cor do objeto. As cores da paleta da aplicação ficam associadas à paleta. |
| `weight` | `"thin"`, `"normal"`, `"medium"`, `"thick"` | Espessura das linhas do objeto. Por defeito, `"normal"`. |

A espessura serve para hierarquizar o desenho, sobretudo em preto e branco:

| espessura | uso habitual |
|---|---|
| `thin` | Objetos auxiliares: planos e retas de construção. |
| `normal` | Os dados do enunciado. |
| `medium` | Resultados intermédios. |
| `thick` | O que o exercício pede: a solução. |

As linhas de chamada, os arcos e os traços de construção não engrossam: são sempre finos.

## 7. Tipos de entidade

Cada tipo tem vários métodos. Aqui explica-se cada tipo com um exemplo. A lista completa de métodos e parâmetros está na referência (secção 16).

### 7.1 Pontos (`point`)

Por coordenadas, ou construídos a partir de outros objetos: num bissetor, numa reta, num plano, interseções, traços de retas, pontos nas faces de um sólido, ponto médio, a uma distância dada, rebatidos e contra-rebatidos.

~~~json
{"type": "point", "method": "onLine", "name": "M", "lA": "r", "cv": "z", "val": 3}
~~~

### 7.2 Retas e segmentos (`line`)

Todas as posições da reta em relação aos planos de projeção (horizontal, frontal, de topo, vertical, fronto-horizontal, de perfil, oblíqua, passante), retas por pontos, paralelas, perpendiculares a planos, retas de maior declive e de maior inclinação, interseção de dois planos, e segmentos.

~~~json
{"type": "line", "method": "horizontal", "name": "h", "at": "A", "a": 30, "ao": "e"}
~~~

Os três tipos de segmento aceitam `"meas": "1"`, que mostra as medidas: o comprimento em verdadeira grandeza no espaço e o comprimento de cada projeção na épura, com a indicação **VG** na projeção em que o segmento está em verdadeira grandeza. Serve para demonstrar, por exemplo, que um segmento frontal aparece em VG no plano frontal de projeção.

~~~json
{"type": "line", "method": "segmentPoints", "name": "AB", "pA": "A", "pB": "B", "meas": "1"}
~~~

### 7.3 Planos (`plane`)

Todas as posições do plano (horizontal, frontal, de perfil, de topo, vertical, de rampa, passante, oblíquo), definidos pelos traços, por pontos, por retas, paralelos, perpendiculares, e os bissetores.

Na épura, cada traço é desenhado a cheio só na parte que limita o 1.º diedro, e a notação fica fora das figuras e dos sólidos. Com `"tro": "1"`, as partes nos outros diedros aparecem também, muito finas.

~~~json
{"type": "plane", "method": "oblique", "name": "α", "x0": 2, "ah": 40, "aho": "d", "af": 55, "afo": "d"}
~~~

### 7.4 Figuras (`polygon`)

Polígonos regulares (por centro e lado, centro e vértice, por um lado, por uma diagonal), retângulos, losangos, círculos e polígonos por pontos, contidos num plano.

~~~json
{"type": "polygon", "method": "regular", "name": "ABCDE", "pl": "@h", "ctr": "O", "n": 5, "s": 4, "a": 10}
~~~

Figuras, sólidos e secções aceitam `"wf": "1"`: o preenchimento passa a branco (no espaço e na épura) e a cor fica só no contorno.

### 7.5 Sólidos (`solid`)

Pirâmides e cones, prismas e cilindros (retos e oblíquos), cubos e esferas. A base é uma figura já definida. O eixo de cada sólido (do centro da base ao vértice ou ao centro da outra base; nas esferas, os três eixos pelo centro) desenha-se a traço-ponto, no espaço e na épura, enquanto `view.axes` não for `false`.

~~~json
{"type": "solid", "method": "pyramid", "name": "S", "pg": "ABCDE", "h": 7}
~~~

### 7.6 Secções e interseções (`section`)

Interseção de dois objetos quaisquer, secção (ou truncagem) de um sólido por um plano, e pontos de entrada e saída de uma reta num sólido.

~~~json
{"type": "section", "method": "planeSection", "name": "N", "so": "S", "pl": "α", "keep": "1"}
~~~

### 7.7 Métodos auxiliares (`auxiliary`)

Rebatimento e contra-rebatimento de planos, mudança do plano frontal ou horizontal de projeção, e rotações.

~~~json
{"type": "auxiliary", "method": "rabatment", "name": "Rb1", "pl": "α", "charn": "h", "fg": "ABCDE", "modo": "r"}
~~~

### 7.8 Sombras (`shadow`)

Sombras com a luz convencional ou com outra direção, com raios luminosos, separatriz, planos tangentes e sombra própria.

~~~json
{"type": "shadow", "method": "conventional", "name": "Sb1", "ob": "S", "rays": "1", "own": "1"}
~~~

## 8. Vista

O campo `view` diz como o exercício se apresenta ao abrir. Todos os subcampos são opcionais.

| campo | valores | descrição |
|---|---|---|
| `perspective` | `"con"`, `"iso"`, `"cav"`, `"mil"` | Perspetiva cónica, isométrica, cavaleira ou militar. |
| `ppp` | `true`, `false` | Mostrar o plano de perfil e a 3.ª projeção. |
| `axes` | `true`, `false` | Mostrar os eixos dos sólidos, a traço-ponto. Por defeito, `true`. |
| `fold` | 0 a 90 | Rotação do PFP na perspetiva, em graus. |
| `light` | `[x, y, z]` | Direção da luz. A convencional é `[-1, -1, -1]`. |
| `step` | inteiro ou `null` | Passo da construção em que o exercício abre. `null` mostra tudo. |

## 9. Convenções geométricas

- **Eixos.** X é a linha de terra (abcissa), Y o afastamento e Z a cota. O PHP é z = 0, o PFP é y = 0 e o PPP é x = 0.
- **Sentido das abcissas.** As abcissas positivas ficam à **esquerda** do observador.
- **Diedros.** No 1.º diedro, y ≥ 0 e z ≥ 0. Os outros diedros seguem a convenção habitual.
- **Unidades.** Centímetros. Ângulos em graus.
- **Abertura dos ângulos.** Um ângulo com a linha de terra diz também para que lado abre, num campo com o mesmo nome terminado em `o`: `"e"` (abre para a esquerda) ou `"d"` (para a direita). Por exemplo, `"a": 30, "ao": "e"`, `"ah": 40, "aho": "d"`, `"af": 55, "afo": "d"`.
- **Luz convencional.** Direção (-1, -1, -1): da esquerda, de cima e da frente.
- **Números.** Ponto ou vírgula decimal (`3.5` ou `"3,5"`).

## 10. Tolerância e avisos

A aplicação lê o formato com tolerância, para que um ficheiro escrito à mão ou por uma IA abra sem fricção:

- Maiúsculas e minúsculas são indiferentes, nas chaves e nos valores (`"Point"`, `"POINT"`, `"pa"`).
- Os acentos são opcionais nas palavras-chave (`"seccao"`, `"secção"`).
- Aceita vírgulas a mais, comentários `//` e `/* */`, aspas simples, chaves sem aspas e o bloco de código ```json à volta do documento.
- Os métodos aceitam o nome em inglês desta especificação ou o nome interno em português (`"oblique"` ou `"obliquo"`).
- Uma entidade com um tipo ou método desconhecido é ignorada. As outras abrem.
- Uma referência a um nome que não existe fica vazia, e o objeto aparece como "falta definir".
- Campos desconhecidos são ignorados.

Cada um destes casos gera um **aviso**, mostrado por baixo da caixa do código do exercício. Um aviso não impede a abertura do exercício.

## 11. Versões e compatibilidade

A versão do formato segue o esquema semver (maior.menor.correção):

- **correção** (1.0.0 → 1.0.1): esclarecimentos no texto, sem mudanças no formato.
- **menor** (1.0 → 1.1): acrescenta tipos, métodos, parâmetros ou campos opcionais. Os ficheiros antigos continuam válidos.
- **maior** (1.x → 2.0): muda o significado de algo que já existia. A aplicação avisa quando abre um ficheiro de uma versão maior mais recente do que a sua.

Os nomes dos tipos, métodos e parâmetros desta versão não mudam de significado dentro da versão 1.

## 12. Extensões

Qualquer campo que comece por `x-`, no topo do documento ou dentro de uma entidade, é uma extensão. A aplicação ignora-o sem aviso, e quem o escreveu pode usá-lo para o que quiser: notas, critérios de correção, dados de outra aplicação.

~~~json
{"type": "point", "name": "I", "lA": "r", "pl": "α", "method": "linePlane", "x-criterio": "2 pontos"}
~~~

Quando uma extensão se mostrar útil a todos, pode entrar no formato numa versão menor, sem o prefixo.

## 13. Forma de texto curta

Para escrever à mão, há uma forma de texto, uma linha por objeto, com palavras em português ou em inglês. A aplicação converte-a para o formato JSON.

~~~
title: Reta e plano oblíquo
A(3;2;4)
B(-2;5;1)
reta r = A B
plano α = oblique x0=2 ah=40 af=55
I = r ∩ α   espessura=grossa
O(0;4;0) oculto
figura F = regular @h O n=5 s=4
sólido S = pirâmide F h=7
N = S ∩ α
~~~

Regras:

- `Nome(x; y; z)` é um ponto por coordenadas.
- `tipo nome = [método] referências números chave=valor` define qualquer objeto. Os nomes preenchem, por ordem, as referências do método. Os números soltos preenchem, por ordem, os parâmetros numéricos. `chave=valor` define qualquer parâmetro.
- Sem método, a aplicação escolhe-o pelos argumentos: dois pontos fazem uma reta, três pontos um plano, uma figura e um ponto uma pirâmide, um sólido e um plano uma secção.
- `a ∩ b` (ou `^`, `x`, `inter`) é a interseção de dois objetos: reta ∩ plano dá um ponto, reta ∩ reta um ponto, plano ∩ plano uma reta, plano ∩ sólido uma secção, reta ∩ sólido os pontos de entrada e saída.
- No fim da linha: `espessura=fina|normal|média|grossa` (ou `weight=thin|normal|medium|thick`), `cor=#rrggbb` (`color=`) e `oculto` (`hidden`).
- `#` e `//` começam um comentário. `title:` (`título:`), `statement:` (`enunciado:`), `author:` (`autor:`) e `source:` (`fonte:`) preenchem o cabeçalho.
- Palavras dos tipos: ponto/point, reta/linha/line, segmento/segment, plano/plane, figura/polígono/polygon, sólido/solid, secção/interseção/section, método/auxiliary, sombra/shadow.

## 14. Instruções para assistentes de IA

Esta secção é para colar numa conversa com um assistente de IA, junto com o enunciado. Quando te pedirem para transformar um enunciado num exercício MongeSuite:

1. Responde com **um único documento JSON** dentro de um bloco ```json, e nada mais dentro do bloco.
2. Inclui **sempre o cabeçalho**: `"format": "mongesuite"`, `"version": "1.0.0"`, `"meta"` (pelo menos `title`, `source` e `generator`, com o teu nome) e `"units": "cm"`. Copia o enunciado para `"statement"`.
3. Usa os **métodos de Geometria Descritiva** da referência (plano oblíquo pelos traços, plano de rampa, reta por dois pontos…), e não apenas coordenadas. Não inventes métodos nem parâmetros que não estejam na referência.
4. **Não calcules o que a aplicação calcula.** Para interseções, secções, pontos de entrada e saída, rebatimentos e sombras, usa os métodos respetivos.
5. Escreve as entidades **pela ordem da construção** no papel. Os objetos só auxiliares podem ter `"visible": false`.
6. Marca o que o exercício pede com `"style": {"weight": "thick"}`. Os dados ficam `"normal"`, e os auxiliares `"thin"`.
7. Respeita as convenções da secção 9, sobretudo as **abcissas positivas à esquerda** e a abertura dos ângulos (`ao`, `aho`, `afo`).
8. Se alguma parte do enunciado não se puder escrever com esta versão do formato, diz isso em `"statement"` e **não inventes dados**.

## 15. Exemplo completo

Pirâmide pentagonal regular com a base no PHP, seccionada por um plano oblíquo, com sombra:

~~~json
{
 "format": "mongesuite",
 "version": "1.0.0",
 "meta": {"title": "Secção de uma pirâmide por um plano oblíquo", "lang": "pt", "source": "exemplo da especificação", "generator": "MongeSuite 0.21.2"},
 "statement": "Uma pirâmide pentagonal regular tem a base no PHP, centro O(0; 5; 0), um lado com 4 cm e altura 8 cm. Determine a secção produzida pelo plano oblíquo α e a sombra da pirâmide.",
 "units": "cm",
 "entities": [
  {"type": "point", "method": "coords", "name": "O", "x": 0, "y": 5, "z": 0, "style": {"weight": "thin"}},
  {"type": "polygon", "method": "regular", "name": "ABCDE", "pl": "@h", "ctr": "O", "n": 5, "s": 4, "a": 10},
  {"type": "solid", "method": "pyramid", "name": "S", "pg": "ABCDE", "h": 8},
  {"type": "plane", "method": "oblique", "name": "α", "x0": 6, "ah": 35, "aho": "d", "af": 40, "afo": "d", "style": {"weight": "thin"}},
  {"type": "section", "method": "planeSection", "name": "N", "so": "S", "pl": "α", "keep": "0", "style": {"weight": "thick"}},
  {"type": "shadow", "method": "conventional", "name": "Sb", "ob": "S", "rays": "0", "own": "1"}
 ],
 "view": {"perspective": "con", "ppp": false, "axes": true, "fold": 0, "light": [-1, -1, -1], "step": null}
}
~~~

## 16. Referência: tipos, métodos e parâmetros

Para cada tipo, os métodos (nome em inglês e, entre parênteses, o nome interno, também aceite), e os parâmetros de cada método. Os valores por defeito aplicam-se quando o parâmetro falta.

### 16.1 point · ponto

<details>
<summary>13 métodos: coords, onBisector, onLine, onPlane, linePlane, lineLine, trace, onFaceTop, onFaceFront, midpoint, atDistance, rabatted, counterRabatted</summary>

| método | descrição | parâmetros |
|---|---|---|
| `coords` (coords) | por coordenadas | `x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4` |
| `onBisector` (bissetor) | de um bissetor | `bis`: bissetor — `"13"` β1/3 (ímpares), `"24"` β2/4 (pares); por defeito `"13"`<br>`x`: abcissa; por defeito `2`<br>`giv`: dado — `"y"` afastamento, `"z"` cota; por defeito `"y"`<br>`val`: valor; por defeito `3` |
| `onLine` (naReta) | de uma reta | `lA`: reta — nome de reta<br>`cv`: coordenada dada — `"x"` abcissa, `"y"` afastamento, `"z"` cota; por defeito `"z"`<br>`val`: valor; por defeito `3` |
| `onPlane` (noPlano) | de um plano | `pl`: plano — nome de plano<br>`unk`: coordenada a calcular — `"x"` abcissa, `"y"` afastamento, `"z"` cota; por defeito `"z"`<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4` |
| `linePlane` (interRetaPlano) | interseção reta × plano | `lA`: reta — nome de reta<br>`pl`: plano — nome de plano |
| `lineLine` (interRetas) | interseção de duas retas | `lA`: reta — nome de reta<br>`lB`: reta 2 — nome de reta |
| `trace` (traco) | traço de uma reta | `lA`: reta — nome de reta<br>`tr`: traço — `"H"` H (horizontal), `"F"` F (frontal); por defeito `"H"` |
| `onFaceTop` (naFace1) | numa face do sólido (dada a projeção horizontal) | `so`: sólido — nome de sólido<br>`vis`: face — `"1"` visível (de cima / da frente), `"2"` invisível (de baixo / de trás); por defeito `"1"`<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3` |
| `onFaceFront` (naFace2) | numa face do sólido (dada a projeção frontal) | `so`: sólido — nome de sólido<br>`vis`: face — `"1"` visível (de cima / da frente), `"2"` invisível (de baixo / de trás); por defeito `"1"`<br>`x`: abcissa; por defeito `2`<br>`z`: cota; por defeito `4` |
| `midpoint` (medio) | ponto médio | `pA`: ponto A — nome de ponto<br>`pB`: ponto B — nome de ponto |
| `atDistance` (distancia) | numa reta, a uma distância | `lA`: reta — nome de reta<br>`pA`: ponto A — nome de ponto<br>`d`: distância (cm); por defeito `5` |
| `rabatted` (rebatido) | rebatido (de um ponto do plano) | `rb`: rebatimento — nome de método auxiliar<br>`pA`: ponto A — nome de ponto |
| `counterRabatted` (contraRebatido) | contra-rebatido (dado no rebatimento) | `rb`: rebatimento — nome de método auxiliar<br>`pA`: ponto A — nome de ponto |

</details>

### 16.2 line · reta

<details>
<summary>19 métodos: horizontal, frontal, perpPFP, vertical, parallelLT, profile, profileAngle, oblique, angles, throughLT, twoPoints, parallel, perpendicular, steepest, steepestFrontal, planePlane, segment, segmentPoints, segmentLength</summary>

| método | descrição | parâmetros |
|---|---|---|
| `horizontal` (horizontal) | horizontal (de nível) | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30` |
| `frontal` (frontal) | frontal (de frente) | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30` |
| `perpPFP` (topo) | de topo | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`z`: cota; por defeito `4` |
| `vertical` (vertical) | vertical | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3` |
| `parallelLT` (fh) | fronto-horizontal | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4` |
| `profile` (perfil) | de perfil (dois pontos) | `x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`y2`: afastamento B; por defeito `1`<br>`z2`: cota B; por defeito `7` |
| `profileAngle` (perfilAng) | de perfil (ponto e ângulo) | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`aP`: ângulo com o PHP (°); por defeito `45`<br>`sobe`: sentido — `"f"` sobe para a frente, `"t"` sobe para trás; por defeito `"f"` |
| `oblique` (obliqua) | oblíqua (dois pontos) | `x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`x2`: abcissa B; por defeito `-5`<br>`y2`: afastamento B; por defeito `1`<br>`z2`: cota B; por defeito `7` |
| `angles` (angulos) | por um ponto e ângulos das projeções | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`a1`: r₁ com a LT (°); abertura em `a1o`: `"e"` ou `"d"`; por defeito `30`<br>`a2`: r₂ com a LT (°); abertura em `a2o`: `"e"` ou `"d"`; por defeito `30` |
| `throughLT` (passante) | passante | `x0`: abcissa na LT; por defeito `0`<br>`x2`: abcissa B; por defeito `-5`<br>`y2`: afastamento B; por defeito `1`<br>`z2`: cota B; por defeito `7` |
| `twoPoints` (pontos) | por dois pontos criados | `pA`: ponto A — nome de ponto<br>`pB`: ponto B — nome de ponto |
| `parallel` (paralela) | paralela a uma reta | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`lA`: reta — nome de reta |
| `perpendicular` (perpPlano) | perpendicular a um plano | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`pl`: plano — nome de plano |
| `steepest` (maiorDeclive) | de maior declive de um plano | `pl`: plano — nome de plano<br>`at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4` |
| `steepestFrontal` (maiorInclinacao) | de maior inclinação de um plano | `pl`: plano — nome de plano<br>`at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4` |
| `planePlane` (interPlanos) | interseção de dois planos | `pl`: plano — nome de plano<br>`pl2`: plano 2 — nome de plano |
| `segment` (segmento) | segmento (dois pontos por coordenadas) | `x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`x2`: abcissa B; por defeito `-5`<br>`y2`: afastamento B; por defeito `1`<br>`z2`: cota B; por defeito `7`<br>`meas`: mostrar medidas — `"0"` não, `"1"` sim; por defeito `"0"` |
| `segmentPoints` (segPontos) | segmento (por dois pontos criados) | `pA`: ponto A — nome de ponto<br>`pB`: ponto B — nome de ponto<br>`meas`: mostrar medidas — `"0"` não, `"1"` sim; por defeito `"0"` |
| `segmentLength` (segComp) | segmento numa reta (ponto e comprimento) | `lA`: reta — nome de reta<br>`pA`: ponto A — nome de ponto<br>`d`: distância (cm); por defeito `5`<br>`meas`: mostrar medidas — `"0"` não, `"1"` sim; por defeito `"0"` |

</details>

### 16.3 plane · plano

<details>
<summary>22 métodos: horizontal, frontal, profile, perpPFP, perpPHP, ramp, rampPoint, rampPoints, rampAngle, throughLT, throughLTPoint, oblique, obliqueTrace, perpBisector, threePoints, linePoint, twoLines, fromSteepest, fromSteepestFrontal, parallel, perpendicular, bisector</summary>

| método | descrição | parâmetros |
|---|---|---|
| `horizontal` (horizontal) | horizontal (de nível) | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`z`: cota; por defeito `4`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `frontal` (frontal) | frontal (de frente) | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`y`: afastamento; por defeito `3`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `profile` (perfil) | de perfil | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `perpPFP` (topo) | de topo | `x0`: abcissa na LT; por defeito `0`<br>`af`: fα com a LT (°); abertura em `afo`: `"e"` ou `"d"`; por defeito `50`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `perpPHP` (vertical) | vertical | `x0`: abcissa na LT; por defeito `0`<br>`ah`: hα com a LT (°); abertura em `aho`: `"e"` ou `"d"`; por defeito `50`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `ramp` (rampa) | de rampa (traços) | `yh`: afastamento de hα; por defeito `5`<br>`zf`: cota de fα; por defeito `4`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `rampPoint` (rampaPonto) | de rampa (ponto e um traço) | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`trc`: traço dado — `"h"` hα (horizontal), `"f"` fα (frontal); por defeito `"h"`<br>`val`: valor; por defeito `3`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `rampPoints` (rampaPontos) | de rampa (dois pontos) | `pA`: ponto A — nome de ponto<br>`pB`: ponto B — nome de ponto<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `rampAngle` (rampaAngulo) | de rampa (ponto e ângulo com o PHP) | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`aP`: ângulo com o PHP (°); por defeito `45`<br>`sobe`: sentido — `"f"` sobe para a frente, `"t"` sobe para trás; por defeito `"f"`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `throughLT` (passante) | passante (ângulo) | `a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `throughLTPoint` (passantePonto) | passante (por um ponto) | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `oblique` (obliquo) | oblíquo (traços) | `x0`: abcissa na LT; por defeito `0`<br>`ah`: hα com a LT (°); abertura em `aho`: `"e"` ou `"d"`; por defeito `50`<br>`af`: fα com a LT (°); abertura em `afo`: `"e"` ou `"d"`; por defeito `50`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `obliqueTrace` (obliquoTraco) | oblíquo (um traço e um ponto) | `x0`: abcissa na LT; por defeito `0`<br>`trc`: traço dado — `"h"` hα (horizontal), `"f"` fα (frontal); por defeito `"h"`<br>`a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30`<br>`at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `perpBisector` (perpBissetor) | perpendicular a um bissetor | `bis`: bissetor — `"13"` β1/3 (ímpares), `"24"` β2/4 (pares); por defeito `"13"`<br>`x0`: abcissa na LT; por defeito `0`<br>`ah`: hα com a LT (°); abertura em `aho`: `"e"` ou `"d"`; por defeito `50`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `threePoints` (tresPontos) | por três pontos | `pA`: ponto A — nome de ponto<br>`pB`: ponto B — nome de ponto<br>`pC`: ponto C — nome de ponto<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `linePoint` (retaPonto) | por uma reta e um ponto | `lA`: reta — nome de reta<br>`pA`: ponto A — nome de ponto<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `twoLines` (duasRetas) | por duas retas | `lA`: reta — nome de reta<br>`lB`: reta 2 — nome de reta<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `fromSteepest` (maiorDeclive) | por uma reta de maior declive | `lA`: reta — nome de reta<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `fromSteepestFrontal` (maiorInclinacao) | por uma reta de maior inclinação | `lA`: reta — nome de reta<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `parallel` (paralelo) | paralelo a um plano | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`pl`: plano — nome de plano<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `perpendicular` (perpReta) | perpendicular a uma reta | `at`: pelo ponto (opcional) — nome de ponto; opcional<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`z`: cota; por defeito `4`<br>`lA`: reta — nome de reta<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |
| `bisector` (bissetor) | bissetor | `bis`: bissetor — `"13"` β1/3 (ímpares), `"24"` β2/4 (pares); por defeito `"13"`<br>`tro`: traços noutros diedros — `"0"` não, `"1"` finos; por defeito `"0"` |

</details>

### 16.4 polygon · figura

<details>
<summary>10 métodos: regular, centreVertex, side, vertexSide, vertexRadius, diagonal, rectangle, rhombus, circle, points</summary>

| método | descrição | parâmetros |
|---|---|---|
| `regular` (regular) | regular (centro, lado e ângulo) | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`ctr`: centro — nome de ponto<br>`n`: n.º de lados; por defeito `5`<br>`s`: medida (cm); por defeito `4`<br>`a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `centreVertex` (vertice) | regular (centro e vértice) | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`ctr`: centro — nome de ponto<br>`vtx`: vértice — nome de ponto<br>`n`: n.º de lados; por defeito `5`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `side` (lado) | regular (por um lado) | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`pA`: ponto A — nome de ponto<br>`pB`: ponto B — nome de ponto<br>`n`: n.º de lados; por defeito `5`<br>`side`: lado — `"1"` lado 1, `"2"` lado 2; por defeito `"1"`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `vertexSide` (verticeLado) | regular (vértice, lado e direção) | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`pA`: ponto A — nome de ponto<br>`n`: n.º de lados; por defeito `5`<br>`s`: medida (cm); por defeito `4`<br>`a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30`<br>`side`: lado — `"1"` lado 1, `"2"` lado 2; por defeito `"1"`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `vertexRadius` (verticeRaio) | regular (vértice e direção do raio) | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`pA`: ponto A — nome de ponto<br>`n`: n.º de lados; por defeito `5`<br>`r`: raio; por defeito `3`<br>`a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `diagonal` (diagonal) | regular (por uma diagonal) | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`pA`: ponto A — nome de ponto<br>`pC`: ponto C — nome de ponto<br>`n`: n.º de lados; por defeito `5`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `rectangle` (retangulo) | retângulo (lado e outro lado) | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`pA`: ponto A — nome de ponto<br>`pB`: ponto B — nome de ponto<br>`s`: medida (cm); por defeito `4`<br>`side`: lado — `"1"` lado 1, `"2"` lado 2; por defeito `"1"`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `rhombus` (losango) | losango (diagonal e outra diagonal) | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`pA`: ponto A — nome de ponto<br>`pC`: ponto C — nome de ponto<br>`s`: medida (cm); por defeito `4`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `circle` (circulo) | circunferência | `pl`: plano — nome de plano (ou `"@h"`, `"@f"`, `"@p"`: horizontal, frontal ou de perfil pelo 1.º ponto)<br>`ctr`: centro — nome de ponto<br>`r`: raio; por defeito `3`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `points` (pontos) | pelos seus vértices | `p1`: ponto 1 — nome de ponto<br>`p2`: ponto 2 — nome de ponto<br>`p3`: ponto 3 — nome de ponto<br>`p4`: ponto 4 — nome de ponto; opcional<br>`p5`: ponto 5 — nome de ponto; opcional<br>`p6`: ponto 6 — nome de ponto; opcional<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |

</details>

### 16.5 solid · sólido

<details>
<summary>7 métodos: pyramid, pyramidApex, prism, prismOblique, prismEdge, cube, sphere</summary>

| método | descrição | parâmetros |
|---|---|---|
| `pyramid` (piramide) | pirâmide / cone (altura) | `pg`: base — nome de figura<br>`h`: altura; por defeito `7`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `pyramidApex` (piramideV) | pirâmide / cone (vértice) | `pg`: base — nome de figura<br>`apex`: vértice — nome de ponto<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `prism` (prisma) | prisma / cilindro (altura) | `pg`: base — nome de figura<br>`h`: altura; por defeito `7`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `prismOblique` (prismaObl) | prisma / cilindro oblíquo (centro do topo) | `pg`: base — nome de figura<br>`top`: centro do topo — nome de ponto<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `prismEdge` (prismaAresta) | prisma / cilindro oblíquo (aresta lateral) | `pg`: base — nome de figura<br>`ap`: vértice A′ — nome de ponto<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `cube` (cubo) | cubo | `pg`: base — nome de figura<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `sphere` (esfera) | esfera | `ctr`: centro — nome de ponto<br>`r`: raio; por defeito `3`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |

</details>

### 16.6 section · secção / interseção

<details>
<summary>3 métodos: intersection, planeSection, lineSolid</summary>

| método | descrição | parâmetros |
|---|---|---|
| `intersection` (inter) | interseção de dois objetos | `oA`: objeto A — nome de qualquer objeto<br>`oB`: objeto B — nome de qualquer objeto |
| `planeSection` (seccao) | secção / truncagem por um plano | `so`: sólido — nome de sólido<br>`pl`: plano — nome de plano<br>`keep`: resultado — `"0"` só a figura da secção, `"1"` corta: fica a parte acima / à frente / à esquerda, `"2"` corta: fica a parte abaixo / atrás / à direita; por defeito `"0"`<br>`wf`: preenchimento branco — `"0"` não, `"1"` sim; por defeito `"0"` |
| `lineSolid` (retaSolido) | interseção de reta com sólido | `lA`: reta — nome de reta<br>`so`: sólido — nome de sólido |

</details>

### 16.7 auxiliary · método auxiliar

<details>
<summary>5 métodos: rabatment, changeFrontal, changeHorizontal, rotationVertical, rotationPerpPFP</summary>

| método | descrição | parâmetros |
|---|---|---|
| `rabatment` (rebat) | rebatimento de um plano | `pl`: plano — nome de plano<br>`charn`: charneira — `"h"` traço horizontal → PHP, `"f"` traço frontal → PFP; por defeito `"h"`<br>`sent`: sentido — `"1"` sentido 1, `"2"` sentido 2; por defeito `"1"`<br>`fg`: ponto ou figura (opcional) — nome de ponto ou figura; opcional<br>`modo`: operação — `"r"` rebater a figura, `"c"` contra-rebater (figura dada rebatida); por defeito `"r"`<br>`constr`: construção — `"arco"` arco, `"tri"` triângulo de rebatimento, `"ambos"` arco e triângulo, `"nada"` nenhuma; por defeito `"arco"` |
| `changeFrontal` (mudancaF) | mudança do plano frontal (nova LT no PHP) | `src`: objeto — nome de ponto, reta, figura ou sólido<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30` |
| `changeHorizontal` (mudancaH) | mudança do plano horizontal (nova LT no PFP) | `src`: objeto — nome de ponto, reta, figura ou sólido<br>`x`: abcissa; por defeito `2`<br>`z`: cota; por defeito `4`<br>`a`: ângulo (°); abertura em `ao`: `"e"` ou `"d"`; por defeito `30` |
| `rotationVertical` (rotacaoV) | rotação (eixo vertical) | `src`: objeto — nome de ponto, reta, figura ou sólido<br>`x`: abcissa; por defeito `2`<br>`y`: afastamento; por defeito `3`<br>`rot`: ângulo de rotação (°); por defeito `90` |
| `rotationPerpPFP` (rotacaoT) | rotação (eixo de topo) | `src`: objeto — nome de ponto, reta, figura ou sólido<br>`x`: abcissa; por defeito `2`<br>`z`: cota; por defeito `4`<br>`rot`: ângulo de rotação (°); por defeito `90` |

</details>

### 16.8 shadow · sombra

<details>
<summary>2 métodos: conventional, vector</summary>

| método | descrição | parâmetros |
|---|---|---|
| `conventional` (conv) | luz convencional | `ob`: objeto (opcional) — nome de ponto, reta, figura ou sólido; opcional<br>`rays`: raios luminosos — `"0"` não, `"1"` sim; por defeito `"0"`<br>`tg`: planos tangentes — `"0"` não, `"1"` traços, `"2"` traços e superfície; por defeito `"0"`<br>`sepr`: separatriz — `"0"` não, `"1"` sim; por defeito `"0"`<br>`own`: sombra própria — `"0"` não, `"1"` sim; por defeito `"0"` |
| `vector` (vetor) | direção luminosa dada | `lx`: luz x; por defeito `-1`<br>`ly`: luz y; por defeito `-1`<br>`lz`: luz z; por defeito `-1`<br>`ob`: objeto (opcional) — nome de ponto, reta, figura ou sólido; opcional<br>`rays`: raios luminosos — `"0"` não, `"1"` sim; por defeito `"0"`<br>`tg`: planos tangentes — `"0"` não, `"1"` traços, `"2"` traços e superfície; por defeito `"0"`<br>`sepr`: separatriz — `"0"` não, `"1"` sim; por defeito `"0"`<br>`own`: sombra própria — `"0"` não, `"1"` sim; por defeito `"0"` |

</details>

## 17. Relação com o código MS1.

O JSON é a forma de guardar e partilhar exercícios. A MongeSuite também gera, por uma ligação discreta ("código curto"), um código `MS1.…`: o mesmo conteúdo comprimido numa só linha, útil quando o espaço é curto. Não é um formato à parte: não se escreve à mão e não está documentado aqui. Os códigos `MS1.` continuam a abrir-se na mesma caixa que o JSON.
