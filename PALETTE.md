# Palette Reference

The canonical hex values for all 6 variants, as the current VS Code port
defines them (see [rosewood-theme-vscode](https://github.com/Rosewood-Theme/rosewood-theme-vscode)'s
`pinecone.config.js` for the generating source and any opacity/derived-tint
formulas). See [README.md](README.md#color-roles) for what each role drives.

A handful of derived tints (lighter/darker variations for things like
`this`/`self`, function parameters, or translucent `role/NN` variants used
for hover/active states) are computed from these 14 base roles rather than
being independent values — a port doesn't need to reproduce them exactly,
just something in the same spirit.

## Dark variants

| Role | Rosewood | Spruce | Mahogany |
|---|---|---|---|
| `base` | `#1b0608` | `#051210` | `#160805` |
| `surface` | `#43090f` | `#11322f` | `#33170f` |
| `overlay` | `#65151d` | `#1d504c` | `#914330` |
| `muted` | `#9f6c60` | `#568f8b` | `#9f6c60` |
| `subtle` | `#aa867e` | `#759e9b` | `#aa867e` |
| `text` | `#fbeee3` | `#fbeee3` | `#fbeee3` |
| `error` | `#f5003d` | `#f5003d` | `#f5003d` |
| `constant` | `#f5b714` | `#d66c5c` | `#ff9c24` |
| `keyword` | `#9b813b` | `#2bcabd` | `#d66c5c` |
| `class` | `#f99b86` | `#c4fff7` | `#b4e2cc` |
| `function` | `#fdc9fc` | `#ff9c24` | `#70a472` |
| `highlightLow` | `#2b0b0e` | `#143431` | `#2b110b` |
| `highlightMed` | `#6f2028` | `#28534f` | `#512e24` |
| `highlightHigh` | `#91303a` | `#396a66` | `#694035` |

## Light variants

| Role | Aspen | Birch | Maple |
|---|---|---|---|
| `base` | `#fbf9fa` | `#f9fbfa` | `#fbf9f9` |
| `surface` | `#f4f1f2` | `#f1f4f4` | `#f4f1f1` |
| `overlay` | `#e3dde0` | `#dde3e3` | `#e3dedd` |
| `muted` | `#816e75` | `#657775` | `#806f6d` |
| `subtle` | `#6e5e65` | `#5e6e6d` | `#6e605e` |
| `text` | `#2e261f` | `#2e261f` | `#2e261f` |
| `error` | `#e50039` | `#e70039` | `#e50039` |
| `constant` | `#996900` | `#b2384c` | `#996900` |
| `keyword` | `#6e571c` | `#327e77` | `#99493d` |
| `class` | `#b2384c` | `#005247` | `#005247` |
| `function` | `#5163f1` | `#996900` | `#007a49` |
| `highlightLow` | `#f3edef` | `#edf3f2` | `#f3eeed` |
| `highlightMed` | `#e6d5dc` | `#d5e6e5` | `#e6d7d5` |
| `highlightHigh` | `#d9b5c4` | `#b5d9d6` | `#d9bab5` |

Every variant's 5 "semantic code roles" (`function`, `class`, `keyword`,
`constant`, `error`) meet WCAG AA contrast (4.5:1) against that variant's
own `base`.
