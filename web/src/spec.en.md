# MongeSuite exercise format {{VERSION}}

Specification of the open format used to write, save and share Descriptive Geometry exercises for MongeSuite. This document describes version {{VERSION}} of the format and accompanies MongeSuite {{APPVERSION}}.

## 1. Introduction

A Descriptive Geometry exercise is, at heart, an ordered list of objects: points, lines, planes, figures, solids, and the operations that relate them (intersections, sections, rabatments, shadows). The MongeSuite format writes that list as plain text that both people and programs can read.

The format exists for three things:

- **Writing exercises outside the application**, by hand or with an artificial intelligence assistant, starting from a problem statement.
- **Saving and sharing exercises** in a `.json` file that anyone can open, read and correct in a text editor.
- **Stability**: an exercise written today should open the same way in future versions of the application.

The application reads the format in three equivalent ways: pasted into the "Exercise code" box, opened with the "open file…" button, or dropped onto the page. It also writes it: the "save .json" button saves the current exercise in this format.

## 2. Principles

The format follows seven principles. When an unforeseen case is in doubt, these principles decide.

1. **Descriptive Geometry first.** Objects are defined by the methods of the discipline (oblique plane by its traces, plane parallel to the ground line, line of steepest slope, section by a plane…) and not only by coordinates. The file describes the construction, not the drawing.
2. **The application computes, the file declares.** Intersections, sections, entry and exit points and shadows are requested as operations. Whoever writes the file does not compute those points.
3. **Readable by people.** Short, stable keys, names identical to those of the problem statement (A, r, α, θ), one entity per line.
4. **Only the essential is required.** Only the list of entities is required. Everything else has a default value.
5. **Tolerant when reading, strict when writing.** The application accepts small imperfections (capitals, accents, trailing commas, comments) and always writes the complete, canonical format.
6. **One error does not spoil the rest.** An invalid entity is skipped with a warning, and the others still open.
7. **Extensible without breaking anything.** New fields come in with an `x-` prefix, and versions follow clear compatibility rules.

## 3. Overview

The smallest possible document is a list of entities:

~~~json
{"entities": [
 {"type": "point", "name": "A", "x": 3, "y": 2, "z": 4},
 {"type": "point", "name": "B", "x": -2, "y": 5, "z": 1},
 {"type": "line", "method": "twoPoints", "name": "r", "pA": "A", "pB": "B"}
]}
~~~

The same exercise, written in full, as the application saves it:

~~~json
{
 "format": "mongesuite",
 "version": "{{VERSION}}",
 "meta": {"title": "Line through two points", "author": "Pedro Varela", "license": "CC BY 4.0", "lang": "en", "source": "Worksheet 3, ex. 2", "created": "2026-12-18", "generator": "MongeSuite {{APPVERSION}}"},
 "statement": "Represent the line r, defined by the points A(3; 2; 4) and B(-2; 5; 1).",
 "units": "cm",
 "entities": [
  {"type": "point", "method": "coords", "name": "A", "x": 3, "y": 2, "z": 4, "style": {"color": "#1f5fd6", "weight": "normal"}, "visible": true},
  {"type": "point", "method": "coords", "name": "B", "x": -2, "y": 5, "z": 1, "style": {"color": "#1f5fd6", "weight": "normal"}, "visible": true},
  {"type": "line", "method": "twoPoints", "name": "r", "pA": "A", "pB": "B", "style": {"color": "#d4302a", "weight": "thick"}, "visible": true}
 ],
 "view": {"perspective": "con", "ppp": false, "axes": true, "fold": 0, "light": [-1, -1, -1], "step": null}
}
~~~

## 4. Document structure

A document is a JSON object (RFC 8259) encoded in UTF-8. The top-level fields are:

| field | type | required | description |
|---|---|---|---|
| `format` | text | no | Identifies the format. Fixed value: `"mongesuite"`. |
| `version` | text | no | Format version, in the semver scheme (`"1.0.0"`). See section 11. |
| `meta` | object | no | Data about the exercise: title, author, source… See section 5. |
| `statement` | text | no | The problem statement, as given. |
| `units` | text | no | Units of measurement. Only `"cm"` exists. |
| `entities` | list | **yes** | The objects of the exercise, in construction order. See section 6. |
| `view` | object | no | How the exercise is presented when it opens. See section 8. |
| `steps` | — | no | Reserved for future versions. |
| `x-…` | any | no | Extensions. See section 12. |

Instead of the object, the list of entities alone (`[ {…}, {…} ]`) is also accepted.

## 5. Header

The header is everything that is not `entities`. It is optional for the application, but **always recommended**, because it identifies the file and says where it comes from. Anyone writing an exercise for other people should fill it in.

The `meta` field has the following subfields, all text and all optional:

| field | description | example |
|---|---|---|
| `title` | Short title of the exercise. | `"Exam 708, 2025, 1st round, ex. 1"` |
| `author` | Who wrote the exercise. | `"Pedro Varela"` |
| `license` | Licence under which the exercise may be used. | `"CC BY 4.0"` |
| `lang` | Language of the title and statement (ISO 639-1 code). | `"en"` |
| `source` | Origin: exam, book, page, worksheet. | `"Exam 708, 2025, 1st round"` |
| `created` | Creation date, YYYY-MM-DD. | `"2026-12-18"` |
| `generator` | Program, person or AI that generated the file. | `"MongeSuite {{APPVERSION}}"` |

## 6. Entities

### 6.1 Common fields

Each entity is an object with these fields:

| field | type | required | description |
|---|---|---|---|
| `type` | text | **yes** | The kind of object: `point`, `line`, `plane`, `polygon`, `solid`, `section`, `auxiliary` or `shadow`. |
| `method` | text | no | How the object is defined (section 7 and the reference in section 16). If missing, a point with `x`, `y` and `z` is `coords`, and the other types use the first method of their list. |
| `name` | text | no | Name of the object (A, r, α, ABCDE…), up to 12 characters. Other entities use it to refer to this one. If missing, the application assigns a name. |
| `style` | object | no | Colour and line weight (6.3). |
| `visible` | boolean | no | `false` hides the object without deleting it. Defaults to `true`. |
| `castShadow` | boolean | no | `true` makes the object cast a shadow (with the exercise's light). |
| `id` | integer | no | Only needed when two entities share the same name. |
| parameters | various | depends on the method | The method's data, at the same level as the fields above (or inside `"params": {…}`). |

### 6.2 Names, references and order

- An entity refers to another **by name**: `"pA": "A"`, `"pl": "α"`. Greek letters, primes and subscripts are allowed.
- Entities are read **in list order**. An entity may only refer to entities above it. The order of the list is also the order of the step-by-step construction.
- The two points of a line–solid intersection are referred to as `"XY#0"` (entry) and `"XY#1"` (exit).
- For figures, the plane can be a plane of the exercise or one of these shortcuts: `"@h"` (horizontal plane through the first point), `"@f"` (frontal), `"@p"` (profile).
- If two objects have the same name, the reference goes to the most recent one above. To avoid ambiguity, use unique names.

### 6.3 Style

| field | values | description |
|---|---|---|
| `color` | `"#rrggbb"` | Colour of the object. Colours from the application's palette stay linked to the palette. |
| `weight` | `"thin"`, `"normal"`, `"medium"`, `"thick"` | Weight of the object's lines. Defaults to `"normal"`. |

Line weight sets the hierarchy of the drawing, especially in black and white:

| weight | usual use |
|---|---|
| `thin` | Auxiliary objects: construction planes and lines. |
| `normal` | The data given in the statement. |
| `medium` | Intermediate results. |
| `thick` | What the exercise asks for: the solution. |

Projection lines, arcs and construction lines never get thicker: they are always thin.

## 7. Entity types

Each type has several methods. Each type is explained here with an example. The full list of methods and parameters is in the reference (section 16).

### 7.1 Points (`point`)

By coordinates, or built from other objects: on a bisector plane, on a line, on a plane, intersections, traces of lines, points on the faces of a solid, midpoint, at a given distance, rabatted and counter-rabatted.

~~~json
{"type": "point", "method": "onLine", "name": "M", "lA": "r", "cv": "z", "val": 3}
~~~

### 7.2 Lines and segments (`line`)

Every position of a line relative to the projection planes (horizontal, frontal, frontal-projecting, horizontal-projecting, parallel to the ground line, profile, oblique, through the ground line), lines through points, parallels, lines perpendicular to planes, lines of steepest slope and of greatest inclination, intersection of two planes, and segments.

~~~json
{"type": "line", "method": "horizontal", "name": "h", "at": "A", "a": 30, "ao": "e"}
~~~

The three segment methods accept `"meas": "1"`, which shows the lengths: the true length in space and the length of each projection in the épure, marked **TL** (true length) in the projection where the segment appears in true length. It serves to show, for example, that a frontal segment appears in true length on the frontal projection plane.

~~~json
{"type": "line", "method": "segmentPoints", "name": "AB", "pA": "A", "pB": "B", "meas": "1"}
~~~

### 7.3 Planes (`plane`)

Every position of a plane (horizontal, frontal, profile, frontal-projecting, horizontal-projecting, parallel to the ground line, through the ground line, oblique), defined by traces, by points, by lines, parallel, perpendicular, and the bisector planes.

In the épure each trace is drawn in full only where it bounds the first dihedral angle, and its label stays clear of figures and solids. With `"tro": "1"`, the parts in the other dihedral angles are shown too, very thin.

~~~json
{"type": "plane", "method": "oblique", "name": "α", "x0": 2, "ah": 40, "aho": "d", "af": 55, "afo": "d"}
~~~

### 7.4 Figures (`polygon`)

Regular polygons (by centre and side, centre and vertex, by one side, by one diagonal), rectangles, rhombuses, circles and polygons through points, lying in a plane.

~~~json
{"type": "polygon", "method": "regular", "name": "ABCDE", "pl": "@h", "ctr": "O", "n": 5, "s": 4, "a": 10}
~~~

Figures, solids and sections accept `"wf": "1"`: the fill becomes white (in space and in the épure) and the colour stays only on the outline.

### 7.5 Solids (`solid`)

Pyramids and cones, prisms and cylinders (right and oblique), cubes and spheres. The base is a figure already defined. The axis of each solid (from the centre of the base to the apex or to the centre of the other base; for spheres, the three axes through the centre) is drawn as a dash-dot line, in space and in the épure, unless `view.axes` is `false`.

~~~json
{"type": "solid", "method": "pyramid", "name": "S", "pg": "ABCDE", "h": 7}
~~~

### 7.6 Sections and intersections (`section`)

Intersection of any two objects, section (or truncation) of a solid by a plane, and entry and exit points of a line through a solid.

~~~json
{"type": "section", "method": "planeSection", "name": "N", "so": "S", "pl": "α", "keep": "1"}
~~~

### 7.7 Auxiliary methods (`auxiliary`)

Rabatment and counter-rabatment of planes, change of the frontal or horizontal projection plane, and rotations.

~~~json
{"type": "auxiliary", "method": "rabatment", "name": "Rb1", "pl": "α", "charn": "h", "fg": "ABCDE", "modo": "r"}
~~~

### 7.8 Shadows (`shadow`)

Shadows with the conventional light or another direction, with light rays, shadow line (separatrix), tangent planes and self-shadow.

~~~json
{"type": "shadow", "method": "conventional", "name": "Sb1", "ob": "S", "rays": "1", "own": "1"}
~~~

## 8. View

The `view` field says how the exercise is presented when it opens. All subfields are optional.

| field | values | description |
|---|---|---|
| `perspective` | `"con"`, `"iso"`, `"cav"`, `"mil"` | Conical, isometric, cavalier or military perspective. |
| `ppp` | `true`, `false` | Show the profile plane and the 3rd projection. |
| `axes` | `true`, `false` | Show the axes of solids, as dash-dot lines. Defaults to `true`. |
| `fold` | 0 to 90 | Rotation of the frontal plane (PFP) in the perspective, in degrees. |
| `light` | `[x, y, z]` | Light direction. The conventional one is `[-1, -1, -1]`. |
| `step` | integer or `null` | Construction step at which the exercise opens. `null` shows everything. |

## 9. Geometric conventions

- **Axes.** X is the ground line (abscissa), Y the depth (afastamento) and Z the height (cota). The horizontal projection plane (PHP) is z = 0, the frontal projection plane (PFP) is y = 0 and the profile projection plane (PPP) is x = 0.
- **Direction of abscissas.** Positive abscissas lie to the observer's **left**.
- **Dihedra.** In the 1st dihedron, y ≥ 0 and z ≥ 0. The other dihedra follow the usual convention.
- **Units.** Centimetres. Angles in degrees.
- **Opening of angles.** An angle with the ground line also says which way it opens, in a field with the same name ending in `o`: `"e"` (opens to the left, *esquerda*) or `"d"` (to the right, *direita*). For example, `"a": 30, "ao": "e"`, `"ah": 40, "aho": "d"`, `"af": 55, "afo": "d"`.
- **Conventional light.** Direction (-1, -1, -1): from the left, from above and from the front.
- **Numbers.** Decimal point or comma (`3.5` or `"3,5"`).

## 10. Tolerance and warnings

The application reads the format tolerantly, so that a file written by hand or by an AI opens without friction:

- Upper and lower case make no difference, in keys or values (`"Point"`, `"POINT"`, `"pa"`).
- Accents are optional in keywords (`"seccao"`, `"secção"`).
- It accepts trailing commas, `//` and `/* */` comments, single quotes, unquoted keys and a ```json code block around the document.
- Methods accept the English name from this specification or the internal Portuguese name (`"oblique"` or `"obliquo"`).
- An entity with an unknown type or method is skipped. The others open.
- A reference to a name that does not exist is left empty, and the object shows as "not yet defined".
- Unknown fields are ignored.

Each of these cases produces a **warning**, shown below the exercise code box. A warning does not prevent the exercise from opening.

## 11. Versions and compatibility

The format version follows the semver scheme (major.minor.patch):

- **patch** (1.0.0 → 1.0.1): clarifications in the text, no changes to the format.
- **minor** (1.0 → 1.1): adds types, methods, parameters or optional fields. Older files remain valid.
- **major** (1.x → 2.0): changes the meaning of something that already existed. The application warns when it opens a file from a major version newer than its own.

The names of the types, methods and parameters of this version do not change meaning within version 1.

## 12. Extensions

Any field starting with `x-`, at the top of the document or inside an entity, is an extension. The application ignores it without a warning, and whoever wrote it can use it for anything: notes, marking criteria, data from another application.

~~~json
{"type": "point", "name": "I", "lA": "r", "pl": "α", "method": "linePlane", "x-criteria": "2 points"}
~~~

When an extension proves useful to everyone, it can enter the format in a minor version, without the prefix.

## 13. Short text form

For writing by hand there is a text form, one line per object, with words in English or Portuguese. The application converts it to the JSON format.

~~~
title: Line and oblique plane
A(3;2;4)
B(-2;5;1)
line r = A B
plane α = oblique x0=2 ah=40 af=55
I = r ∩ α   weight=thick
O(0;4;0) hidden
polygon F = regular @h O n=5 s=4
solid S = pyramid F h=7
N = S ∩ α
~~~

Rules:

- `Name(x; y; z)` is a point by coordinates.
- `type name = [method] references numbers key=value` defines any object. Names fill the method's references in order. Bare numbers fill the numeric parameters in order. `key=value` sets any parameter.
- Without a method, the application picks one from the arguments: two points make a line, three points a plane, a figure and a point a pyramid, a solid and a plane a section.
- `a ∩ b` (or `^`, `x`, `inter`) is the intersection of two objects: line ∩ plane gives a point, line ∩ line a point, plane ∩ plane a line, plane ∩ solid a section, line ∩ solid the entry and exit points.
- At the end of the line: `weight=thin|normal|medium|thick` (or `espessura=fina|normal|média|grossa`), `color=#rrggbb` (`cor=`) and `hidden` (`oculto`).
- `#` and `//` start a comment. `title:` (`título:`), `statement:` (`enunciado:`), `author:` (`autor:`) and `source:` (`fonte:`) fill in the header.
- Type words: point/ponto, line/reta/linha, segment/segmento, plane/plano, polygon/figura/polígono, solid/sólido, section/secção/interseção, auxiliary/método, shadow/sombra.

## 14. Instructions for AI assistants

This section is meant to be pasted into a conversation with an AI assistant, together with the problem statement. When asked to turn a problem statement into a MongeSuite exercise:

1. Reply with **a single JSON document** inside a ```json block, and nothing else inside the block.
2. **Always include the header**: `"format": "mongesuite"`, `"version": "{{VERSION}}"`, `"meta"` (at least `title`, `source` and `generator`, with your name) and `"units": "cm"`. Copy the statement into `"statement"`.
3. Use the **Descriptive Geometry methods** from the reference (oblique plane by its traces, plane parallel to the ground line, line through two points…), and not only coordinates. Do not invent methods or parameters that are not in the reference.
4. **Do not compute what the application computes.** For intersections, sections, entry and exit points, rabatments and shadows, use the corresponding methods.
5. Write the entities **in the order of the construction** on paper. Purely auxiliary objects may have `"visible": false`.
6. Mark what the exercise asks for with `"style": {"weight": "thick"}`. The given data stay `"normal"`, and auxiliary objects `"thin"`.
7. Follow the conventions of section 9, especially **positive abscissas to the left** and the opening of angles (`ao`, `aho`, `afo`).
8. If some part of the statement cannot be written with this version of the format, say so in `"statement"` and **do not invent data**.

## 15. Complete example

Regular pentagonal pyramid with its base on the horizontal plane, cut by an oblique plane, with its shadow:

~~~json
{
 "format": "mongesuite",
 "version": "{{VERSION}}",
 "meta": {"title": "Section of a pyramid by an oblique plane", "lang": "en", "source": "specification example", "generator": "MongeSuite {{APPVERSION}}"},
 "statement": "A regular pentagonal pyramid has its base on the horizontal projection plane, centre O(0; 5; 0), sides of 4 cm and height 8 cm. Determine the section made by the oblique plane α and the shadow of the pyramid.",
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

## 16. Reference: types, methods and parameters

For each type, the methods (English name and, in brackets, the internal name, which is also accepted), and the parameters of each method. Default values apply when a parameter is missing.

{{REFERENCE}}

## 17. Relation to the MS1. code

JSON is the way to save and share exercises. MongeSuite can also produce, through a discreet link ("short code"), an `MS1.…` code: the same content compressed into one line, useful when space is short. It is not a separate format: it is not written by hand and is not documented here. `MS1.` codes still open in the same box as JSON.
