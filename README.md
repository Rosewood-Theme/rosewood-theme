# Rosewood Theme

*A color theme built on one semantic role structure for syntax highlighting, with touches of woodsmoke, fireside amber, and spruce shadow.*

A VS Code color theme, built with [Pinecone](https://github.com/mvllow/pinecone), consisting of a small family of original palettes mapped onto one shared role structure.

This theme uses **sparse strong color to highlight what is actually meaningful**: 
- function definitions, function calls, class names, and constants are highlighted;
- variables, attributes, and parameters are white-ish (the equivalent of plain text); 
- code keywords, code "punctuation," and comments recede visually.

In particular, major consideration was given to **grouping "like" syntax together into color families**:
- `function` family (vivid) — function names and calls; also the primary UI accent
- `class` family (vivid) — class/type names; also the secondary UI accent
- `keyword` family (muted) — language keywords and code "punctuation"
- `constant` family (muted) — numbers, strings, booleans, enum values
- `variable` family (neutral) - variables, attributes, and parameters
- `comments` family (neutral) - comments and line numbers; also the UI background

## Variants

**Rosewood**
![Rosewood variant](screenshots/rosewood.png)

**Spruce**
![Spruce variant](screenshots/spruce.png)

**Mahogany**
![Mahogany variant](screenshots/mahogany.png)

**Aspen**
![Aspen variant](screenshots/aspen.png)

**Birch**
![Birch variant](screenshots/birch.png)

**Maple**
![Maple variant](screenshots/maple.png)

## Why I Designed This Color Theme

I have never found a code color theme that I have been 100% happy with.

The main design flaws I see commonly are:

- **Over-highlighting**: most themes assign several unique, bright colors to unique syntactic categories—when everything is highlighted, effectively nothing is. The effect is further exaggerated when bold and/or italicized fonts are also sprinkled in.
- **Under-highlighting**: there are some monochromatic or extremely desaturated color themes—while these can look elegant, the code becomes difficult to skim.
- **Un-harmonious color choices**: colors that seem to have been picked at random on a color wheel.

I wanted to create a code theme that makes the code **highly legible, skimmable,** and **nice to look at.**

## Color Roles

Every variant fills in the same 14 roles, split into three groups:

**Neutral background ramp** (darkest to lightest):
- `base` — editor/sidebar background
- `surface` — panel, dropdown, and widget backgrounds
- `overlay` — borders and dividers
- `muted` — the dimmest readable text (inactive tabs, disabled text)
- `subtle` — secondary text, line numbers
- `text` — primary foreground

**Semantic code roles** (the "sparse strong color"):
- `function` — function names and calls; also the primary UI accent
- `class` — class/type names; also the secondary UI accent
- `keyword` — language keywords
- `constant` — numbers, strings, booleans, enum values
- `error` — the rarest role: thrown errors, invalid syntax

**Highlight ramp** (background-only emphasis, low to high intensity):
- `highlightLow` — current-line highlight, inactive selection
- `highlightMed` — active text selection, hover states
- `highlightHigh` — stronger emphasis (search match borders, bracket match)

A handful of derived tints — lighter/darker variations used for things like `this`/`self` or function parameters — are computed from these 14 roles in `pinecone.config.js` rather than being independent values.

## Developing

```sh
npm run build    # generate all theme JSON files from pinecone.config.js
npm run watch    # rebuild automatically on save
npm run preview  # serve the live preview tool at localhost:5500/preview/
```

`pinecone.config.js` holds the palette (hex values per role per variant) and semantic aliases. `themes/_pinecone-color-theme.json` is the single shared template — every `tokenColors`/`colors` rule lives here once and applies to every variant automatically. `preview/` is a standalone browser tool (Shiki-based) for checking real rendered output across all three sample languages before touching the actual theme in VS Code.

## Acknowledgements

The 14-role structure every variant in this project is built on started as a customization of [Rosé Pine](https://rosepinetheme.com/). Thanks to the Rosé Pine project for the original palette and role design this theme builds on.
