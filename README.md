# MongeSuite

Tools for teaching descriptive geometry (Monge projection), made for teachers to show in class:

- **Web app**: épure and 3D view side by side, in the browser, with no installation. Live at [pedroazambujavarela.net/mongesuite](https://pedroazambujavarela.net/mongesuite); code in [`web/`](web/README.md).
- **Grasshopper plugin** (Rhino 8): Monge projections, rabatments, shadows, solid sections and viewport annotation tools.

Release notes: [CHANGELOG.md](CHANGELOG.md). Exercise format: [FORMAT.md](web/FORMAT.md).

## Grasshopper plugin

> Current version: **0.2.1** (test version, built for .NET 8 against RhinoCommon/Grasshopper 8). Download it from [Releases](https://github.com/rucativava/MongeSuite/releases/latest).

### Components

| Tab > Group | Components |
|---|---|
| MongeSuite > Projection | Monge Projection, Monge Fold |
| MongeSuite > Shadows | Monge Tangent Planes, Monge Shadows |
| MongeSuite > Solids | Monge Section |
| Tools > Preview | Monge Rotation |
| Tools > Dimensions | Screen Text+, ScreenText, ScreenTextStyle |

The components in the Tools tab come from the former MongeTools library and keep the same IDs, so old `.gh` files open with MongeSuite.

### Installing on a Mac

1. Download `MongeSuite.gha` from the [latest release](https://github.com/rucativava/MongeSuite/releases/latest).
2. In Rhino, type `GrasshopperFolders` and choose **Libraries**, or open in Finder (Go > Go to Folder…):
   `~/Library/Application Support/McNeel/Rhinoceros/8.0/Plug-ins/Grasshopper (b45a29b1-4343-4035-989e-044e8580d9cf)/Libraries`
3. Copy `MongeSuite.gha` into that folder.
4. **Remove `MongeTools.gha`** from that folder, if it is there. With both libraries installed, Grasshopper reports duplicate components.
5. If macOS blocks the downloaded file, run in Terminal:
   ```sh
   cd ~/Library/Application\ Support/McNeel/Rhinoceros/8.0/Plug-ins/Grasshopper*/Libraries
   xattr -d com.apple.quarantine MongeSuite.gha
   ```
6. Quit and reopen Rhino.

On Windows it works the same way: copy the file into Grasshopper's Libraries folder, remove `MongeTools.gha` and, if needed, unblock the file in Properties.

### Axis convention

- X = ground line (abscissa), Y = depth (afastamento), Z = height (cota).
- The horizontal plane (PHP) is Z = 0, the frontal plane (PFP) is Y = 0, the profile plane (PPP) is the YZ plane.
- First dihedral angle: Y ≥ 0 and Z ≥ 0. The observer stands in front of the PFP (positive Y) and positive abscissas are to their left.
- Conventional light direction: (-1, -1, -1).

### Building

- `source/MongeSuite.csproj` uses the DLLs of the Rhino 8 installed on the Mac:
  ```sh
  dotnet build source/MongeSuite.csproj -c Release
  ```
- `source/MongeSuite.NuGet.csproj` builds without Rhino, from the NuGet packages (Grasshopper 8.38). It needs the `ref/net8.0` folder of the `Microsoft.WindowsDesktop.App.Ref` package:
  ```sh
  dotnet build source/MongeSuite.NuGet.csproj -c Release -p:WindowsDesktopRef=<ref/net8.0 folder>
  ```

The result is `source/bin/Release/net8.0/MongeSuite.gha` (the `bin/` folder is ignored by git).

### Known limitations

Shadows fall only on the projection planes (no shadows of one solid on another yet). Visibility and hidden lines are not computed yet. Version 0.2.x has not yet been tested inside Rhino.

## Repository

| Folder | Contents |
|---|---|
| `web/` | Web app (see [web/README.md](web/README.md)) |
| `source/` | C# source of the plugin (`source/Tools/` holds the components from MongeTools) |
| `icons/` | MongeTools icons (24 and 192 px) |
| `exemplos/` | `MongeTools_Example.gh` |
| `exercicios/` | Grasshopper exercises (`.gh` and `.ghx`) |
| `docs/versoes/` | Notes for each plugin version (Portuguese): new features, suggested tests, limitations |

Compiled `.gha` files are not in the repository: each version has its own in [Releases](https://github.com/rucativava/MongeSuite/releases).

| Tag | Version | Notes |
|---|---|---|
| `v0.2.1` | MongeSuite 0.2.1 | Optional inputs stay optional when opening older files |
| `v0.2.0` | MongeSuite 0.2.0 | Includes MongeTools; shadows, tangent planes, section, coincident points |
| `v0.1.0` | MongeSuite 0.1.0 | Monge Projection and Monge Fold |
| `mongetools-v0.5.5` | MongeTools 0.5.5 | Predecessor: Monge Rotation and ScreenText |

## Licence

Copyright © 2026 Pedro Azambuja Varela. All rights reserved. Free for teachers to use in their classes; any other use needs the author's written permission. See [LICENSE](LICENSE).
