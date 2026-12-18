# MongeSuite (web)

Web version of MongeSuite for teaching descriptive geometry (Monge projection): a linked épure (with an optional profile plane) and 3D view, a panel to define entities with descriptive-geometry vocabulary, rabatments, shadows, sections, and a step-by-step construction timeline. Built for teachers to demonstrate in class.

Live: [pedroazambujavarela.net/mongesuite](https://pedroazambujavarela.net/mongesuite)

## Files

- `index.html`: the whole app in one file (three.js r128 from a CDN). Open it in a browser or upload it as is.
- `format.html`, `formato.html`: the exercise format specification (English, Portuguese).
- `FORMAT.md`, `FORMAT.pt.md`: the same specification as Markdown.
- `src/`: the parts `index.html` is built from (`i18n.js` holds the languages other than Portuguese and English; `spec.en.md` and `spec.md` are the specification sources). After editing, run `./build.sh`.
- `testes/`: Playwright scripts (`node testes/t13.js`). They need `playwright` and `three@0.128.0`.

## Exercises

Exercises are saved and shared as JSON in an open format, documented in [FORMAT.md](FORMAT.md). The app also opens short `MS1.…` codes (the same JSON, compressed). Old exercises keep opening: default values (`DEF`) never change and new entity types are always added at the end of `KORDER`.

## Versions

Short release notes: [CHANGELOG.md](../CHANGELOG.md). Detailed history (Portuguese): [HISTORY.pt.md](HISTORY.pt.md).

## Licence

All rights reserved; free for teachers to use in class. See [LICENSE](../LICENSE).
