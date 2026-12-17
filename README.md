<p align="center">
  <img src="images/rosewood-theme-icon.png" width="80" />
  <h2 align="center">Rosewood Theme</h2>
</p>

<p align="center">
  <a href="https://rosewoodtheme.com/" style="margin-right:12px"><img src="images/chips/website.png" width="78" height="22" /></a><a href="#variants" style="margin-right:12px"><img src="images/chips/variants.png" width="86" height="22" /></a><a href="#porting-to-another-editor" style="margin-right:12px"><img src="images/chips/porting-guide.png" width="122" height="22" /></a><a href="PALETTE.md"><img src="images/chips/palette.png" width="78" height="22" /></a>
</p>

<p align="center"><em>A color theme built on one semantic role structure for syntax highlighting, with touches of woodsmoke, fireside amber, and spruce shadow.</em></p>

A family of 6 original color palettes — three dark (Rosewood, Spruce, Mahogany), three light (Aspen, Birch, Maple) — all mapped onto one shared 14-role structure, so every variant is built the same way and reasons about contrast and emphasis the same way.

This repo is the **head repo**: the canonical palette, the design rationale, and a guide for porting it to any editor. It doesn't contain a buildable extension itself — each editor gets its own repo:

- **VS Code** — [rosewood-theme-vscode](https://github.com/Rosewood-Theme/rosewood-theme-vscode) ([Marketplace](https://marketplace.visualstudio.com/items?itemName=rosewood-theme.rosewood-theme))
- JetBrains — not yet ported
- Sublime Text — not yet ported

This theme uses **sparse strong color to highlight what is actually meaningful**:
- function definitions, function calls, class names, and constants are highlighted;
- variables, attributes, and parameters are neutral (the equivalent of plain text);
- code keywords, code "punctuation," and comments recede visually.

See **Color Roles** below for more details.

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
- **Under-highlighting**: there are some monochromatic or extremely desaturated color themes—while these can look elegant, the code then becomes like a long text passage, difficult to skim.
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

A handful of derived tints — lighter/darker variations used for things like `this`/`self` or function parameters — are computed from these 14 roles rather than being independent values. See [PALETTE.md](PALETTE.md) for the raw hex values for every role in every variant.

## Porting to another editor

A port needs to do three things:

1. **Define the 14 roles** for each variant you want to support, starting from [PALETTE.md](PALETTE.md). You don't need all 6 variants to start — even one dark and one light variant is a complete, usable port.
2. **Map each role onto the target editor's own theme schema.** The mapping that matters most: `function`/`class` are the two accent colors (and usually double as the editor's own UI accent, e.g. for buttons or active-tab indicators); `keyword`/`constant` are muted secondary accents; `variable`/`text`/`subtle`/`muted` form the neutral text ramp; `highlightLow`/`Med`/`High` are background-only, for current-line, selection, and stronger emphasis respectively, in that order of intensity.
3. **Re-check contrast for your target surface**, don't just copy hex values blindly. A role's contrast was tuned against *this* project's exact `base`/`surface` values (see [PALETTE.md](PALETTE.md)'s contrast note) — if your target editor composites text over a different background, re-verify WCAG contrast (aim for 4.5:1 on the 5 semantic code roles) rather than assuming the hex alone is enough.

If you're building a from-scratch port (rather than a config-driven one like the VS Code port's [Pinecone](https://github.com/mvllow/pinecone) template), keep the same instinct: one shared role structure, filled in per-variant, rather than hand-tuning each variant's syntax rules independently — that's what keeps the variants feeling like one family instead of six unrelated themes.

## Generating a theme

`pinecone.config.js` here is the single copy of the palette — editor repos don't have their own. It drives [Pinecone](https://github.com/mvllow/pinecone), a generic `$variable`-substitution engine: give it a JSON template written in your target editor's own schema, and it fills in every `$role` placeholder per variant.

```sh
npm install
npm run build    # regenerate rosewood-theme-vscode's theme JSON (expects it checked out as a sibling directory)
npm run watch    # rebuild automatically on save
```

For a new venue, point Pinecone at that venue's own template and output directory instead:

```sh
PINECONE_TEMPLATE=../rosewood-theme-jetbrains/path/to/template.json \
PINECONE_OUTPUT=../rosewood-theme-jetbrains/path/to/output \
npm run build
```

`npm run preview` serves the Shiki-based live preview tool at `localhost:5500/preview/` — a quick way to sanity-check a palette change without opening an editor. It reads the VS Code port's generated theme JSON through a symlink (gitignored, so recreate it after a fresh clone, assuming `rosewood-theme-vscode` is checked out as a sibling directory):

```sh
ln -s ../../rosewood-theme-vscode/themes preview/themes-vscode
```

`npm run sync-assets` copies the icon and screenshots from here into `rosewood-theme-vscode` — the canonical copies live here, but each port still needs its own local copy since VS Code bundles the extension's icon and README images into the package rather than linking out.

## License

MIT — see [LICENSE](LICENSE).

## Acknowledgements

The 14-role structure every variant in this project is built on started as a customization of [Rosé Pine](https://rosepinetheme.com/). Thanks to the Rosé Pine project for the original palette and role design this theme builds on.
