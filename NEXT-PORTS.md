# Next ports: JetBrains, Sublime Text, and beyond

Research notes on which editors are worth porting to next, concrete next
steps for JetBrains and Sublime Text specifically, and where to point
people at the theme once it exists somewhere other than Instagram.

## Editor priority

By share of developers who report using them (Stack Overflow 2026 Developer
Survey, "used in the past year" — shares add to more than 100% since people
use more than one):

| Editor | Share | Notes |
|---|---|---|
| VS Code | 70.9% | Already ported. |
| Visual Studio | — | 3rd place; a different theming system (not a Pinecone target). |
| JetBrains IDEs (IntelliJ, PhpStorm, etc.) | — | IntelliJ IDEA passed Visual Studio for #2 among pros/learners who use AI tooling (2025 survey). One theme plugin covers all IntelliJ-platform IDEs. |
| Cursor | 17.9% (2025), down in 2026 | Acquired by SpaceX for $60B (2026-08) and rebranded **Grok Build** on 2026-11-30, merged with xAI's existing Grok Build terminal tool, Grok 4.5 now the default model. Was VS Code-compatible under the Cursor name; the rebrand includes a rewritten Agents Window, so VS Code theme/extension compatibility needs re-checking under the new name rather than assumed. Deprioritized for now — less interest in porting to it given how unsettled it currently is. |
| Sublime Text | smaller, stable niche | Simple JSON scheme format, low effort relative to its audience. |
| Zed | fastest-growing editor in the 2026 survey (+4.1 points) | Shipped — see "Zed — done" below. |
| Vim/Neovim | large and growing (Vim specifically gained share in 2026) | Neovim colorscheme ecosystem is huge (Catppuccin, Kanagawa, Tokyonight all have thousands of users via Dotfyle) but it's a different kind of "port": a Lua plugin repo, not a single schema file. Bigger lift, bigger audience. |

**Recommendation:** JetBrains, Sublime, and Zed are all shipped now (see
their own "done" sections below). Neovim is the biggest prize remaining,
but is a different shape of project (a plugin repo rather than a theme
file) so treat it as a separate decision rather than bundling it into "the
next port."

## JetBrains — next steps

JetBrains IDEs (IntelliJ IDEA, PhpStorm, WebStorm, PyCharm, Rider, etc.) all
share one plugin system, so one theme plugin covers the whole product line.

1. **Create the sibling repo.** Same pattern as the VS Code port:
   `rosewood-theme-jetbrains` checked out next to this repo, holding only
   what JetBrains packaging needs.
2. **Write the schema template.** JetBrains theme plugins need two pieces:
   - An editor color scheme (an XML file — easiest built by creating a
     scheme in IntelliJ's own Settings → Editor → Color Scheme UI, then
     exporting and renaming `.icls` → `.xml`).
   - A `*.theme.json` file (the UI theme: panels, icons, chrome) that
     references the color scheme XML via its `editorScheme` field.
   Per this repo's own convention (see README's "Generating a theme"
   section), the goal is a Pinecone-compatible JSON template so
   `pinecone.config.js` can generate the editor scheme automatically from
   the existing palette, the same way the VS Code port works — only the UI
   theme JSON wrapper needs to be hand-written once.
3. **Package and test locally** in a real IntelliJ-based IDE before
   publishing anything (load the plugin unpacked via
   Settings → Plugins → ⚙️ → Install Plugin from Disk).
4. **Publish via JetBrains Marketplace.** Requires a (free) vendor account.
   Manual review by the Marketplace team typically takes 3–4 business days
   before a new plugin goes public.
5. Follow this repo's existing porting checklist (README → "Porting to
   another editor") for which 14 roles need to map to which scheme keys,
   and don't feel obliged to cover all 6 variants in the first pass.

Reference docs: JetBrains' own [Themes — Editor Schemes and Background
Images](https://plugins.jetbrains.com/docs/intellij/themes-extras.html),
[Deploying a Theme](https://plugins.jetbrains.com/docs/intellij/deploying-theme.html),
[Marketplace Getting Started](https://plugins.jetbrains.com/docs/marketplace/getting-started.html).

## Sublime Text — done

**Status as of 2026-12-18:** Shipped. `rosewood-theme-sublime` is live at
https://github.com/Rosewood-Theme/rosewood-theme-sublime — all 6 variants,
each with both a `.sublime-color-scheme` (editor text) and a
`.sublime-theme` (window chrome: title bar, tab bar, status bar, sidebar;
not originally planned, added after testing in real Sublime Text surfaced
the default gray chrome). Background roles for chrome follow the VS Code
port's own split: `$base` for title/tab/status bar + sidebar, `$surface`
only for actual popover surfaces (dropdowns/tooltips/quick panel). README
has the full logo/chips/variants header matching the other ports, with
real per-variant screenshots (not mockups) taken from actual Sublime Text.

Tagged `1.0.1` and submitted to Package Control: PR
https://github.com/sublimehq/package_control_channel/pull/9722 (that repo
now lives under the `sublimehq` org; `wbond/package_control_channel`
redirects there). Per the channel's own template, review is manual and can
take a few weeks — nothing to do but wait on it.

The original plan below is kept as a reference for whoever reads this next
(e.g. for the Zed port), since the steps still describe the general shape
of a Pinecone-driven, from-scratch port:

1. **Create the sibling repo** (`rosewood-theme-sublime`), same pattern.
2. **Write the schema template** mapping the 14 roles to Sublime's scope
   names, again Pinecone-driven if possible so it regenerates from
   `pinecone.config.js` like the VS Code port. (In practice this needed a
   hand-rolled generator script, same as JetBrains — pinecone-cli forces
   its own `<slug>-color-theme.json` output filename, so it can't produce
   Sublime's `.sublime-color-scheme`/`.sublime-theme` names either.)
3. **Test locally** by dropping the generated `.sublime-color-scheme` into
   Sublime's `Packages/User/` folder and selecting it from
   Preferences → Color Scheme.
4. **Publish via Package Control** (the de facto package manager everyone
   uses to discover Sublime themes): fork the
   [Package Control channel repository](https://github.com/wbond/package_control_channel),
   add an entry for the new package in the appropriate alphabetical file,
   run the repo's Channel Repository Tools tests, then open a pull request.
   This is a bit more manual than JetBrains Marketplace or the VS Code
   Marketplace (no self-serve upload button), but low effort for the
   format itself. Needs a tagged semver release (plain `1.0.0`, no `v`
   prefix) before submitting, and the PR body should stay minimal — the
   channel's own `AGENTS.md` asks contributors not to repeat in the PR
   anything a reviewer can already see in the package repo/README.

Reference docs: Sublime's own [Color Schemes
docs](https://www.sublimetext.com/docs/color_schemes.html); the
[Catppuccin Sublime Text
repo](https://github.com/catppuccin/sublime-text) is a good real-world
example of a templated, multi-variant scheme generator similar to what
this repo already does for VS Code.

Reference: [Open VSX "Publishing Extensions"
wiki](https://github.com/eclipse/openvsx/wiki/Publishing-Extensions).

## Zed — done

**Status as of 2026-12-18:** Shipped. `rosewood-theme-zed` holds all 6
variants as 3 theme-family files (`rosewood.json`, `spruce.json`,
`mahogany.json`), each pairing a dark variant with its light counterpart —
Zed's own schema groups a dark/light pair under one family (its bundled
"One" theme does the same with "One Dark"/"One Light"), rather than one
file per variant. Syntax highlighting uses a flat, tree-sitter-style
category map (`keyword`, `function`, `string.escape`, …), not TextMate
scope selectors — a different shape from every other port, taken from
Zed's own bundled `One` theme since neither the schema nor the docs page
enumerate the category names.

Installed and tested in real Zed (both as loose local theme files and as
an actual dev extension via `zed: install dev extension` — no manifest
errors). Every translucent (`$role/NN`) value in the template is baked
into a solid, pre-blended color at build time rather than left as alpha —
GPUI (Zed's renderer) doesn't composite a translucent text color the way
VS Code/Sublime's renderers do, confirmed by three different alpha values
all rendering pixel-identical in a real Zed window; see
`rosewood-theme-zed`'s own CLAUDE.md for the full writeup and the two
upstream GPUI issues this is consistent with.

Zed also supports LSP semantic tokens, but — unlike VS Code's
`semanticTokenColors` — the mapping lives in the user's own settings.json,
not the theme file, so a theme-only extension can't ship it; nearly every
standard token type already resolves through this port's existing syntax
roles via Zed's dot-prefix fallback regardless (confirmed live via Zed's
`dev: open highlights tree view`), with one confirmed, undocumentable gap
(no default distinction for `readonly`/`static` modifiers).

Not yet published to the Zed extension registry. The planned route is a PR
to [zed-industries/extensions](https://github.com/zed-industries/extensions)
(the extension goes in as a git submodule, plus an `extensions.toml`
entry) — the extension id is `rosewood-code-theme` rather than
`rosewood-theme`, both because Zed's publishing rules forbid "zed"/
"extension" in the id/name, and because an unrelated, already-registered
extension (by a different author) already holds the `rosewood-theme` id.

## Where to advertise (beyond Instagram)

- **r/vscode** (Reddit) — active community for VS Code theme discovery;
  the natural first stop once there's something new to show (a new port,
  not just a tweak).
- **r/unixporn** (Reddit) — screenshot/setup-showcase community; themes
  with strong visual identity do well here, framed as "my setup" rather
  than a product pitch.
- **Product Hunt** — recurring theme launches in the "code editors" and
  general dev-tools categories; a JetBrains or Sublime launch (new editor
  support) is a more natural Product Hunt moment than a VS-Code-only
  theme would've been, since it's new, newsworthy surface area.
- **vscodethemes.com** — third-party VS Code theme gallery/previewer that
  pulls from the Marketplace; if Rosewood isn't listed there yet, their
  GitHub repo (`vscodethemes/web`) accepts issues for missing themes.
- **dev.to** — a short "building a 6-variant theme with a single source
  palette" post (the Pinecone-driven approach is itself a reasonably
  distinctive angle, not just "I made a theme") tends to get picked up
  better than a bare announcement.
- **X/Twitter #VSCodeTheme tag** — lower effort, smaller reach, but easy
  to pair with any of the above.

Worth sequencing: JetBrains/Sublime ports first, then one combined
"Rosewood now supports JetBrains and Sublime" push across r/vscode,
Product Hunt, and dev.to, rather than three separate small announcements.

---

*Research done 2026-12-18; editor share figures are from the Stack
Overflow 2026 Developer Survey as reported secondhand (Visual Studio
Magazine, Second Talent) — the primary Stack Overflow survey page wasn't
directly checked, so treat exact percentages as approximate.*
