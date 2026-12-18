# MongeSuite

Componentes de Grasshopper (Rhino 8) para ensinar Geometria Descritiva: projeções de Monge, rebatimentos, sombras, secções de sólidos e ferramentas de anotação no viewport.

> Versão atual: **0.5.0** (versão de teste, compilada para .NET 8 contra o SDK mais antigo do Rhino 8, 8.0.23304, para não dar aviso de "newer minor version" em Rhinos menos atualizados. Requer um Rhino 8 que corra em .NET 8 ou mais recente). Descarregar em [Releases](https://github.com/rucativava/MongeSuite/releases/latest).

Há também um esboço web, sem Rhino, em [`web/`](web/README.md).

## Componentes

| Separador > Grupo | Componentes |
|---|---|
| MongeSuite > Projection | Monge Projection, Monge Fold, Monge Rebatimento, Monge Contra-rebatimento |
| MongeSuite > Shadows | Monge Tangent Planes, Monge Shadows |
| MongeSuite > Sections | Monge Section |
| MongeSuite > Utilities | Monge Plane, Monge Hatch, Screen Text+, ScreenText |
| MongeSuite > Style | MongeTextStyle, MongeGeometryStyle, MongeDisplaySettings |

Os componentes do separador Tools vêm da antiga biblioteca MongeTools e mantêm os mesmos IDs, por isso os ficheiros `.gh` antigos abrem com a MongeSuite.

## Instalação no Mac

1. Descarregar `MongeSuite.gha` da [última release](https://github.com/rucativava/MongeSuite/releases/latest).
2. No Rhino, escrever `GrasshopperFolders` e escolher **Libraries**, ou abrir no Finder (Ir > Ir para a pasta…):
   `~/Library/Application Support/McNeel/Rhinoceros/8.0/Plug-ins/Grasshopper (b45a29b1-4343-4035-989e-044e8580d9cf)/Libraries`
3. Copiar `MongeSuite.gha` para essa pasta.
4. **Retirar `MongeTools.gha`** dessa pasta, se existir. Com as duas bibliotecas instaladas, o Grasshopper acusa componentes duplicados.
5. Se o macOS bloquear o ficheiro descarregado, correr no Terminal:
   ```sh
   cd ~/Library/Application\ Support/McNeel/Rhinoceros/8.0/Plug-ins/Grasshopper*/Libraries
   xattr -d com.apple.quarantine MongeSuite.gha
   ```
6. Fechar e voltar a abrir o Rhino.

No Windows o processo é o mesmo: copiar para a pasta Libraries do Grasshopper, retirar `MongeTools.gha` e, se necessário, desbloquear o ficheiro em Propriedades.

## Convenção de eixos

- X = linha de terra (abcissa), Y = afastamento, Z = cota.
- PHP é Z = 0, PFP é Y = 0, PPP é o plano YZ.
- 1.º diedro: Y ≥ 0 e Z ≥ 0. O observador está à frente do PFP (Y positivo) e as abcissas positivas ficam à sua esquerda.
- Direção luminosa convencional: (-1, -1, -1).

## Estrutura do repositório

| Pasta | Conteúdo |
|---|---|
| `source/` | Código C# da versão atual (`source/Tools/` tem os componentes vindos da MongeTools) |
| `icons/` | Ícones da MongeTools (24 e 192 px) |
| `exemplos/` | `MongeTools_Example.gh` |
| `exercicios/` | Exercícios em Grasshopper (`.gh` e `.ghx`) |
| `docs/versoes/` | Notas de cada versão, com novidades, testes sugeridos e limitações |

Os ficheiros `.gha` compilados não estão no repositório: cada versão tem o seu em [Releases](https://github.com/rucativava/MongeSuite/releases).

## Versões

| Tag | Versão | Notas |
|---|---|---|
| `v0.4.2` | MongeSuite 0.4.2 | Fold: PPP em torno de Z para o PFP; lista de planos já ligada |
| `v0.4.1` | MongeSuite 0.4.1 | Names opcional; linhas de chamada só nos vértices; ícone do Fold a 90° |
| `v0.4.0` | MongeSuite 0.4.0 | Fold sem G/N (dobra tudo o que está nas Projection), slider 0–90, arcos; cruz 30% mais fina; Monge Hatch |
| `v0.3.1` | MongeSuite 0.3.1 | Monge Plane: plano por diedro, traços h e f, cor e transparência |
| `v0.3.0` | MongeSuite 0.3.0 | Componentes de estilo (texto, pontos, visibilidade); PPP só na vista Right; Fold do PFP para -Y |
| `v0.2.1` | MongeSuite 0.2.1 | Entradas opcionais voltam a ser opcionais ao abrir ficheiros antigos |
| `v0.2.0` | MongeSuite 0.2.0 | Integra a MongeTools; sombras, planos tangentes, secção, pontos coincidentes |
| `v0.1.0` | MongeSuite 0.1.0 | Monge Projection e Monge Fold |
| `mongetools-v0.5.5` | MongeTools 0.5.5 | Antecessora: Monge Rotation e ScreenText |

## Compilar

- `source/MongeSuite.csproj` usa as DLL do Rhino 8 instalado no Mac:
  ```sh
  dotnet build source/MongeSuite.csproj -c Release
  ```
- `source/MongeSuite.NuGet.csproj` compila sem Rhino, a partir dos pacotes NuGet (Grasshopper 8.38). Precisa da pasta `ref/net8.0` do pacote `Microsoft.WindowsDesktop.App.Ref`:
  ```sh
  dotnet build source/MongeSuite.NuGet.csproj -c Release -p:WindowsDesktopRef=<pasta ref/net8.0>
  ```

O resultado fica em `source/bin/Release/net8.0/MongeSuite.gha` (a pasta `bin/` é ignorada pelo git).

## Limitações conhecidas

Sombras só sobre os planos de projeção (ainda não há sombras de um sólido sobre outro). Visibilidade e invisíveis ainda não estão calculados. A versão 0.2.x ainda não foi testada dentro do Rhino.
