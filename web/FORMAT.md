# MongeSuite exercise format 1.0.0

An open, plain-text format for descriptive geometry exercises (Monge method), so that a person or any AI can write an exercise outside MongeSuite and open it in the app. Paste it into the exercise code box, load the .json file, or drop the file on the page.

## Rules for AI assistants

When you are asked to turn a problem statement into a MongeSuite exercise:

1. Answer with one JSON document in a single ```json code block, and nothing else inside the block.
2. Always include the header: `"format": "mongesuite"`, `"version": "1.0.0"`, `"meta"` (at least `title`, `source`, `generator`) and `"units": "cm"`.
3. Use the descriptive geometry methods below (oblique plane by its traces, ramp plane, line by two points…) instead of building everything from coordinates. Let the app compute results: use intersection, section and line-solid methods rather than computing those points yourself.
4. Give only the data of the statement and the steps of the construction in drawing order. Objects that are only auxiliary may be `"visible": false`.
5. Mark what the exercise asks for with `"style": {"weight": "thick"}`. Leave the rest at `"normal"`.
6. If something in the statement cannot be expressed, add it in `"statement"` and do not invent data.

## Conventions

- Coordinates (abscissa; distance from PFP = y; height = z) in centimetres. Positive abscissas are to the observer's LEFT.
- X = ground line (LT). PHP: z = 0; PFP: y = 0; PPP: x = 0. First dihedron: y ≥ 0 and z ≥ 0.
- Conventional light: direction (-1, -1, -1).
- Angles in degrees. An angle with the ground line also says to which side it opens: `"ao": "e"` (left) or `"d"` (right) for `a`; `aho` for `ah`, `afo` for `af`, `a1o`, `a2o`.

## Minimal document

Only `entities` is required; a bare list of entities also opens.

```json
{"entities": [
 {"type": "point", "name": "A", "x": 3, "y": 2, "z": 4},
 {"type": "point", "name": "B", "x": -2, "y": 5, "z": 1},
 {"type": "line", "method": "twoPoints", "name": "r", "pA": "A", "pB": "B", "style": {"weight": "thick"}}
]}
```

## Full document

```json
{
 "format": "mongesuite",
 "version": "1.0.0",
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
```

## Header (all optional)

- `format`: always `"mongesuite"`.
- `version`: version of this format (semver). Same major version = compatible.
- `meta`: `title`, `author`, `license`, `lang` (pt, en, …), `source` (exam, book, page), `created` (YYYY-MM-DD), `generator` (who or what wrote it).
- `statement`: the text of the problem.
- `units`: `"cm"`.
- `view`: `perspective` ("con" conical, "iso" isometric, "cav" cavalier, "mil" military), `ppp` (show the profile plane), `fold` (0–90, rotation of the PFP in the perspective), `light` ([x, y, z]), `step` (construction step to open at; null = complete).
- `steps`: reserved for future use.
- Keys that start with `x-` are extensions: the app ignores them silently. Any other unknown key gives a warning and is ignored.

## Entities

Every entity has:

- `type`: point, line, plane, polygon, solid, section, auxiliary, shadow.
- `method`: how it is defined (see the reference). If missing, a point with x, y, z is "coords"; otherwise the first method of the type is used.
- `name`: unique name, used by other entities to refer to it (Greek letters are fine).
- `style`: `{"color": "#rrggbb", "weight": "thin" | "normal" | "medium" | "thick"}`. Default weight: "normal".
- `visible`: true or false (default true).
- Optional: `castShadow`: true (casts a shadow with the conventional light), `id` (integer, only needed if two entities share a name).
- The parameters of its method, flat in the entity (or inside `"params": {…}`). References to other entities are their names. A section point can be referred to as `"XY#0"` and `"XY#1"`.

Entities are read in order: an entity can only refer to entities above it. Parsing is tolerant: keys and words are case-insensitive and accents are optional, trailing commas and comments are accepted, numbers can be written "3,5", and an entity with an error is skipped with a warning without stopping the others.

## Short text form (by hand)

One object per line. Words in English, or in Portuguese. The app converts it to the JSON above.

```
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
```

- `Name(x; y; z)` is a point. `kind name = [method] refs numbers key=value` defines any object: names fill the method's references in order, plain numbers fill its numeric parameters in order, `key=value` sets any parameter.
- `a ∩ b` (or `^`, `x`, `inter`) intersects two objects: line ∩ plane → point, line ∩ line → point, plane ∩ plane → line, plane ∩ solid → section, line ∩ solid → entry and exit points.
- At the end of a line: `weight=thin|normal|medium|thick` (`espessura=fina|normal|média|grossa`), `color=#rrggbb` (`cor=`), `hidden` (`oculto`).
- `#` or `//` start a comment. `title:`, `statement:`, `author:`, `source:` fill the header.

## Reference: types, methods and parameters

### point

- **coords** — by coordinates
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4

- **onBisector** — on a bisector
  - `bis`: bisector — one of: "13" (β1/3 (odd)), "24" (β2/4 (even)); default "13"
  - `x`: abscissa; default 2
  - `giv`: given — one of: "y" (distance), "z" (height); default "y"
  - `val`: value; default 3

- **onLine** — on a line
  - `lA`: line — name of a line
  - `cv`: given coordinate — one of: "x" (abscissa), "y" (distance), "z" (height); default "z"
  - `val`: value; default 3

- **onPlane** — on a plane
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `unk`: computed coordinate — one of: "x" (abscissa), "y" (distance), "z" (height); default "z"
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4

- **linePlane** — line × plane
  - `lA`: line — name of a line
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)

- **lineLine** — line × line
  - `lA`: line — name of a line
  - `lB`: line 2 — name of a line

- **trace** — trace of a line
  - `lA`: line — name of a line
  - `tr`: trace — one of: "H" (H (horizontal)), "F" (F (frontal)); default "H"

- **onFaceTop** — on a face of the solid (top view given)
  - `so`: solid — name of a solid
  - `vis`: face — one of: "1" (visible (from above / front)), "2" (hidden (from below / behind)); default "1"
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3

- **onFaceFront** — on a face of the solid (front view given)
  - `so`: solid — name of a solid
  - `vis`: face — one of: "1" (visible (from above / front)), "2" (hidden (from below / behind)); default "1"
  - `x`: abscissa; default 2
  - `z`: height; default 4

- **midpoint** — midpoint
  - `pA`: point A — name of a point
  - `pB`: point B — name of a point

- **atDistance** — on a line, at a distance
  - `lA`: line — name of a line
  - `pA`: point A — name of a point
  - `d`: distance (cm); default 5

- **rabatted** — rebatted (a point of the plane)
  - `rb`: rebatment — name of a rebat
  - `pA`: point A — name of a point

- **counterRabatted** — counter-rebatted (given rebatted)
  - `rb`: rebatment — name of a rebat
  - `pA`: point A — name of a point

### line

- **horizontal** — horizontal (level)
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30

- **frontal** — frontal
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30

- **perpPFP** — frontal-projecting
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `z`: height; default 4

- **vertical** — vertical
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3

- **parallelLT** — parallel to LT
  - `at`: through point (optional) — name of a point; optional
  - `y`: distance PFP; default 3
  - `z`: height; default 4

- **profile** — profile (two points)
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `y2`: distance B; default 1
  - `z2`: height B; default 7

- **profileAngle** — profile (point and angle)
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `aP`: angle with PHP (°); default 45
  - `sobe`: direction — one of: "f" (rises to the front), "t" (rises to the back); default "f"

- **oblique** — oblique (two points)
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `x2`: abscissa B; default -5
  - `y2`: distance B; default 1
  - `z2`: height B; default 7

- **angles** — point and projection angles
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `a1`: r₁ to LT (°); side: "a1o" = "e" (opens left) or "d" (opens right); default 30
  - `a2`: r₂ to LT (°); side: "a2o" = "e" (opens left) or "d" (opens right); default 30

- **throughLT** — through the LT
  - `x0`: abscissa on LT; default 0
  - `x2`: abscissa B; default -5
  - `y2`: distance B; default 1
  - `z2`: height B; default 7

- **twoPoints** — through two points
  - `pA`: point A — name of a point
  - `pB`: point B — name of a point

- **parallel** — parallel to a line
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `lA`: line — name of a line

- **perpendicular** — perpendicular to a plane
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)

- **steepest** — steepest line of a plane (PHP)
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4

- **steepestFrontal** — steepest line of a plane (PFP)
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4

- **planePlane** — two planes
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `pl2`: plane 2 — name of a plane

- **segment** — segment (two points by coordinates)
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `x2`: abscissa B; default -5
  - `y2`: distance B; default 1
  - `z2`: height B; default 7

- **segmentPoints** — segment (two existing points)
  - `pA`: point A — name of a point
  - `pB`: point B — name of a point

- **segmentLength** — segment on a line (point and length)
  - `lA`: line — name of a line
  - `pA`: point A — name of a point
  - `d`: distance (cm); default 5

### plane

- **horizontal** — horizontal (level)
  - `at`: through point (optional) — name of a point; optional
  - `z`: height; default 4

- **frontal** — frontal
  - `at`: through point (optional) — name of a point; optional
  - `y`: distance PFP; default 3

- **profile** — profile
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2

- **perpPFP** — frontal-projecting
  - `x0`: abscissa on LT; default 0
  - `af`: fα to LT (°); side: "afo" = "e" (opens left) or "d" (opens right); default 50

- **perpPHP** — horizontal-projecting
  - `x0`: abscissa on LT; default 0
  - `ah`: hα to LT (°); side: "aho" = "e" (opens left) or "d" (opens right); default 50

- **ramp** — parallel to LT (traces)
  - `yh`: distance of hα; default 5
  - `zf`: height of fα; default 4

- **rampPoint** — parallel to LT (point and trace)
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `trc`: given trace — one of: "h" (hα (horizontal)), "f" (fα (frontal)); default "h"
  - `val`: value; default 3

- **rampPoints** — parallel to LT (two points)
  - `pA`: point A — name of a point
  - `pB`: point B — name of a point

- **rampAngle** — parallel to LT (point and angle)
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `aP`: angle with PHP (°); default 45
  - `sobe`: direction — one of: "f" (rises to the front), "t" (rises to the back); default "f"

- **throughLT** — through the LT (angle)
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30

- **throughLTPoint** — through the LT (point)
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4

- **oblique** — oblique (traces)
  - `x0`: abscissa on LT; default 0
  - `ah`: hα to LT (°); side: "aho" = "e" (opens left) or "d" (opens right); default 50
  - `af`: fα to LT (°); side: "afo" = "e" (opens left) or "d" (opens right); default 50

- **obliqueTrace** — oblique (trace and point)
  - `x0`: abscissa on LT; default 0
  - `trc`: given trace — one of: "h" (hα (horizontal)), "f" (fα (frontal)); default "h"
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4

- **perpBisector** — perpendicular to a bisector
  - `bis`: bisector — one of: "13" (β1/3 (odd)), "24" (β2/4 (even)); default "13"
  - `x0`: abscissa on LT; default 0
  - `ah`: hα to LT (°); side: "aho" = "e" (opens left) or "d" (opens right); default 50

- **threePoints** — three points
  - `pA`: point A — name of a point
  - `pB`: point B — name of a point
  - `pC`: point C — name of a point

- **linePoint** — line and point
  - `lA`: line — name of a line
  - `pA`: point A — name of a point

- **twoLines** — two lines
  - `lA`: line — name of a line
  - `lB`: line 2 — name of a line

- **fromSteepest** — by a steepest line (PHP)
  - `lA`: line — name of a line

- **fromSteepestFrontal** — by a steepest line (PFP)
  - `lA`: line — name of a line

- **parallel** — parallel to a plane
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)

- **perpendicular** — perpendicular to a line
  - `at`: through point (optional) — name of a point; optional
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `z`: height; default 4
  - `lA`: line — name of a line

- **bisector** — bisector
  - `bis`: bisector — one of: "13" (β1/3 (odd)), "24" (β2/4 (even)); default "13"

### polygon

- **regular** — regular (centre, side, angle)
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `ctr`: centre — name of a point
  - `n`: sides; default 5
  - `s`: length (cm); default 4
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30

- **centreVertex** — regular (centre and vertex)
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `ctr`: centre — name of a point
  - `vtx`: vertex — name of a point
  - `n`: sides; default 5

- **side** — regular (by a side)
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `pA`: point A — name of a point
  - `pB`: point B — name of a point
  - `n`: sides; default 5
  - `side`: side — one of: "1" (side 1), "2" (side 2); default "1"

- **vertexSide** — regular (vertex, side and direction)
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `pA`: point A — name of a point
  - `n`: sides; default 5
  - `s`: length (cm); default 4
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30
  - `side`: side — one of: "1" (side 1), "2" (side 2); default "1"

- **vertexRadius** — regular (vertex and radius direction)
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `pA`: point A — name of a point
  - `n`: sides; default 5
  - `r`: radius; default 3
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30

- **diagonal** — regular (by a diagonal)
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `pA`: point A — name of a point
  - `pC`: point C — name of a point
  - `n`: sides; default 5

- **rectangle** — rectangle
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `pA`: point A — name of a point
  - `pB`: point B — name of a point
  - `s`: length (cm); default 4
  - `side`: side — one of: "1" (side 1), "2" (side 2); default "1"

- **rhombus** — rhombus
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `pA`: point A — name of a point
  - `pC`: point C — name of a point
  - `s`: length (cm); default 4

- **circle** — circle
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `ctr`: centre — name of a point
  - `r`: radius; default 3

- **points** — through its vertices
  - `p1`: point 1 — name of a point
  - `p2`: point 2 — name of a point
  - `p3`: point 3 — name of a point
  - `p4`: point 4 — name of a point; optional
  - `p5`: point 5 — name of a point; optional
  - `p6`: point 6 — name of a point; optional

### solid

- **pyramid** — right pyramid / cone
  - `pg`: base — name of a polygon
  - `h`: height; default 7

- **pyramidApex** — pyramid / cone (apex)
  - `pg`: base — name of a polygon
  - `apex`: apex — name of a point

- **prism** — right prism / cylinder
  - `pg`: base — name of a polygon
  - `h`: height; default 7

- **prismOblique** — oblique prism (top centre)
  - `pg`: base — name of a polygon
  - `top`: top centre — name of a point

- **prismEdge** — oblique prism (lateral edge)
  - `pg`: base — name of a polygon
  - `ap`: vertex A′ — name of a point

- **cube** — cube
  - `pg`: base — name of a polygon

- **sphere** — sphere
  - `ctr`: centre — name of a point
  - `r`: radius; default 3

### section

- **intersection** — intersection of two objects
  - `oA`: object A — name of a any object
  - `oB`: object B — name of a any object

- **planeSection** — plane section / truncation
  - `so`: solid — name of a solid
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `keep`: result — one of: "0" (section figure only), "1" (cut: keep above / front / left), "2" (cut: keep below / back / right); default "0"

- **lineSolid** — line through a solid
  - `lA`: line — name of a line
  - `so`: solid — name of a solid

### auxiliary

- **rabatment** — rebatment of a plane
  - `pl`: plane — name of a plane (for figures also "@h", "@f", "@p": horizontal, frontal or profile plane through the first point)
  - `charn`: hinge — one of: "h" (horizontal trace → PHP), "f" (frontal trace → PFP); default "h"
  - `sent`: direction — one of: "1" (direction 1), "2" (direction 2); default "1"
  - `fg`: point or figure (optional) — name of a figure; optional
  - `modo`: operation — one of: "r" (rebat the figure), "c" (counter-rebat (figure given rebatted)); default "r"
  - `constr`: construction — one of: "arco" (arc), "tri" (rebatment triangle), "ambos" (arc and triangle), "nada" (none); default "arco"

- **changeFrontal** — change of the frontal plane (new ground line in PHP)
  - `src`: object — name of a point, line, figure or solid
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30

- **changeHorizontal** — change of the horizontal plane (new ground line in PFP)
  - `src`: object — name of a point, line, figure or solid
  - `x`: abscissa; default 2
  - `z`: height; default 4
  - `a`: angle (°); side: "ao" = "e" (opens left) or "d" (opens right); default 30

- **rotationVertical** — rotation (vertical axis)
  - `src`: object — name of a point, line, figure or solid
  - `x`: abscissa; default 2
  - `y`: distance PFP; default 3
  - `rot`: rotation angle (°); default 90

- **rotationPerpPFP** — rotation (axis perpendicular to PFP)
  - `src`: object — name of a point, line, figure or solid
  - `x`: abscissa; default 2
  - `z`: height; default 4
  - `rot`: rotation angle (°); default 90

### shadow

- **conventional** — conventional light
  - `ob`: object (optional) — name of a point, line, figure or solid; optional
  - `rays`: light rays — one of: "0" (no), "1" (yes); default "0"
  - `tg`: tangent planes — one of: "0" (no), "1" (traces), "2" (traces and surface); default "0"
  - `sepr`: separatrix — one of: "0" (no), "1" (yes); default "0"
  - `own`: own shadow — one of: "0" (no), "1" (yes); default "0"

- **vector** — given light direction
  - `lx`: light x; default -1
  - `ly`: light y; default -1
  - `lz`: light z; default -1
  - `ob`: object (optional) — name of a point, line, figure or solid; optional
  - `rays`: light rays — one of: "0" (no), "1" (yes); default "0"
  - `tg`: tangent planes — one of: "0" (no), "1" (traces), "2" (traces and surface); default "0"
  - `sepr`: separatrix — one of: "0" (no), "1" (yes); default "0"
  - `own`: own shadow — one of: "0" (no), "1" (yes); default "0"

