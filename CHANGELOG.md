# Release notes

MongeSuite: descriptive geometry (Monge projection) for teachers. Newest first.
App: [pedroazambujavarela.net/mongesuite](https://pedroazambujavarela.net/mongesuite) · Exercise format: [FORMAT.md](web/FORMAT.md)

## Web app

**0.22** · 19 Dec 2026 (suggestion from Miguel Magalhães)
- Point and vertex labels placed automatically: off lines, off the ground line, outside figures and solids, not over other labels (also in exports).
- Labels at a constant distance from their point; points on one horizontal (e.g. the ground line) get aligned labels.
- Section and own-shadow hatching parallel to the X axis.

**0.21** · 19 Dec 2026 (suggestions from Miguel Magalhães)
- Profile plane labelled yz at abscissa 0, and y′z′ when moved (an auxiliary plane parallel to yz).
- Plane traces drawn only where they bound the first dihedral angle (other parts optional, very thin); trace labels kept clear of figures and solids.
- Optional white fill for figures, solids and sections.
- Duplicate button on each entity (between the eye and the bin).
- Entity card split into geometry and style.
- Plane trace labels at the far end of the trace, never on the line.
- Line through a sphere: the auxiliary section is drawn as a circle (centre and compass), not 32 numbered points.
- Views as checkboxes (Épure, with PPP below it, and Perspective); one view always stays on.
- Line weight as sample buttons and a white-fill checkbox in the entity card.
- Shadows only for objects in the first dihedral angle (as in GD A); the shadow card warns otherwise.

**0.20** · 18 Dec 2026
- Segment lengths and true length (TL), dash-dot solid axes, measuring ruler in the épure with snapping (ideas from Miguel Magalhães).
- Curved sections show 8 key points (major/minor axes and 45°); cone and cylinder sections are built step by step through generatrices.
- JSON is now the way to share exercises; the short MS1. code stays as a small link.

**0.19** · 18 Dec 2026
- Open exercise format (JSON), documented in English and Portuguese, so exercises can be written by hand or by any AI.

**0.18** · 18 Dec 2026
- Line weight per object.

**0.17** · 17 Dec 2026
- Export to PDF, SVG and DXF; tooltips on every control; black-and-white mode.

**0.14 – 0.16** · 17 Dec 2026
- Segments, shadows of lines and planes, change of reference plane, rotation, sphere, points on faces.
- Reorganised panel, light/dark sidebar, playback of the construction, About and licence.

**0.12 – 0.13** · 16 Dec 2026
- Construction steps in the order used in class (line × plane, line × solid, tangent planes); tutorial examples; colour palette.

**0.9 – 0.11** · 15–16 Dec 2026
- Profile plane in the épure; perspective, isometric, cavalier and military views; shadows with tangent planes; dynamic rabatment; 18 languages; hidden edges; intersection of any two objects.

**0.4 – 0.8** · earlier sketches
- Épure and 3D view, rabatment, shadows, undo/redo, construction timeline.

## Grasshopper plugin

Full notes in [docs/versoes](docs/versoes); `.gha` files in [Releases](https://github.com/rucativava/MongeSuite/releases).

- **0.2.1** · 10 Dec 2026: optional inputs stay optional in older files.
- **0.2.0** · 10 Dec 2026: MongeTools merged in (Tools tab, same IDs); shadows, tangent planes, sections.
- **0.1.0** · 11 Nov 2026: first release (Projection).
- **MongeTools 0.5.5** · 11 Nov 2026: previous library.
