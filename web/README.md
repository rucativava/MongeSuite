# MongeSuite web (esboço)

Versão web da MongeSuite para Geometria Descritiva A: épura (com PPP opcional) e perspetiva ligadas, painel para definir entidades com o vocabulário de GD, rebatimentos, sombras e uma linha do tempo da construção em micro-passos.

- `index.html`: a página completa, num só ficheiro (three.js r128 via CDN). Abre-se diretamente no browser ou publica-se como está.
- `src/`: as partes de que `index.html` é feito. Depois de editar, correr `./build.sh`.
- `testes/`: scripts Playwright (`node testes/t13.js`). Precisam de `playwright` e `three@0.128.0` instalados.

## Código do exercício

Cada exercício cabe num texto `MS1.…` (JSON comprimido em base64url) que se copia, guarda e partilha. Os códigos antigos continuam a abrir: os valores por defeito (`DEF`) não mudam e os tipos de entidade novos entram sempre no fim de `KORDER`.

## Versões

- 0.8.0: sombra como entidade em Criar (luz convencional ou dada, objeto, raios, separatriz); layouts (lado a lado, empilhadas, só épura, só perspetiva) e PPP na épura com chamadas 2–3 e arco 1–3; ao editar, os outros elementos a 50 %; botão de cores por projeção com as cores; Mostrar dividido em Visualização e Mostrar elementos; olho para esconder em cada entidade; desfazer/refazer (Ctrl+Z); arrastar ⋮⋮ para reordenar a construção; transporte de medidas em passos separados.
- 0.7.x: cores por projeção, linhas grossas, micro-passos, rebatimento com a ordem de desenho do GD.
- 0.5–0.6: rebatimento e contra-rebatimento, pontos rebatidos.
- 0.4: linha do tempo, versão, código do exercício.
