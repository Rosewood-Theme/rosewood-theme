#!/usr/bin/env node
// Generates the Zed port's theme-family JSON files from the same
// pinecone.config.js palette the other ports use. pinecone-cli itself
// can't drive this: Zed's schema nests a dark/light pair of themes inside
// one family file, which isn't a flat $role substitution over a single
// output file the way the VS Code port is. This script re-implements the
// same $role substitution as a "from-scratch port" per README.md's
// "Porting to another editor" section, applying the one theme-level
// template (`_pinecone-zed-theme-template.json`) twice per pair and
// wrapping the results into a family file, matching how Zed's own bundled
// themes (e.g. "One" with "One Dark"/"One Light") group a dark/light pair
// under one family.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import config from '../pinecone.config.js'

// Pre-blends a role's hex toward the variant's own background at build
// time, as a solid (alpha-less) color. GPUI (Zed's renderer) doesn't
// composite a translucent text color the way VS Code/Sublime's renderers
// do — three different alpha values (70%/60%/40%) on "$subtle/NN" all
// rendered identically in a real Zed window, confirmed live, even though
// the alpha channel is carried through gpui's own source faithfully (see
// crates/gpui/src/text_system/line.rs). Baking the blend in ourselves
// sidesteps whatever that pipeline does, rather than depending on it.
const blendHex = (fgHex, bgHex, fgWeight) => {
	const toRgb = (hex) => {
		const h = hex.replace('#', '')
		return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
	}
	const [fr, fg, fb] = toRgb(fgHex)
	const [br, bg, bb] = toRgb(bgHex)
	const mix = (f, b) => Math.round(f * fgWeight + b * (1 - fgWeight))
	return `#${[mix(fr, br), mix(fg, bg), mix(fb, bb)].map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

// Walks a parsed style/syntax object and replaces every translucent
// "#rrggbbaa" value (every "$role/NN" placeholder resolves to one of
// these) with its solid blendHex equivalent against the variant's own
// $base — every UI surface in this theme sits on $base except a handful
// of popover-style surfaces (see this repo's own CLAUDE.md), so it's the
// right universal backdrop to blend against. Leaves 4-digit values like
// "$transparent" (`#0000`) alone, since those are meant to stay invisible
// (e.g. a ghost element before hover), not a muted tint of something.
const solidify = (value, baseHex) => {
	if (Array.isArray(value)) return value.map((v) => solidify(v, baseHex))
	if (value && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, solidify(v, baseHex)]))
	}
	if (typeof value === 'string' && /^#[0-9a-fA-F]{8}$/.test(value)) {
		const alpha = parseInt(value.slice(7, 9), 16) / 255
		return blendHex(value.slice(0, 7), baseHex, alpha)
	}
	return value
}

const THEME_DIR = '../rosewood-theme-zed/themes'
const TEMPLATE_FILE = '_pinecone-zed-theme-template.json'

// Each pair shares a hue family (see pinecone.config.js's own comments on
// aspen/birch/maple reusing their dark counterpart's hues) and becomes one
// theme-family file, named for the family rather than either variant, so
// Zed's theme picker groups them the same way PALETTE.md's own tables do.
const PAIRS = [
	{ file: 'rosewood', family: 'Rosewood', dark: 'rosewood', light: 'aspen' },
	{ file: 'spruce', family: 'Spruce', dark: 'spruce', light: 'birch' },
	{ file: 'mahogany', family: 'Mahogany', dark: 'mahogany', light: 'maple' },
]

const stripJsonComments = (text) => text.replace(/\\"|"(?:\\"|[^"])*"|(\/\/.*|\/\*[\s\S]*?\*\/)/g, (match, comment) => (comment ? '' : match))

// Zed's theme picker lists every variant from every family in one flat,
// filter-as-you-type list (not grouped/ordered like Sublime's separate
// color-scheme/theme pickers), so "Rosewood" needs to lead the label for
// every variant to group together under a search for the family name,
// with the appearance as a trailing disambiguator. Reuses the "Rosewood "
// prefix convention build-sublime.mjs already uses (Rosewood itself stays
// unprefixed there to avoid "Rosewood Rosewood").
const themeLabel = (variantKey, variant) => {
	const appearance = variant.type === 'dark' ? 'Dark' : 'Light'
	const suffix = variantKey === 'rosewood' ? '' : ` ${variant.name}`
	return `Rosewood${suffix} · ${appearance}`
}

const resolveToken = (role, variantKey) => {
	const color = config.colors[role]
	if (color === undefined) throw new Error(`Unknown token referenced by template: ${role}`)
	const value = typeof color === 'string' ? color : color[variantKey]
	if (value === undefined) throw new Error(`Role ${role} has no value for variant ${variantKey}`)
	return value
}

const templatePath = path.join(THEME_DIR, TEMPLATE_FILE)
const templateText = stripJsonComments(readFileSync(templatePath, 'utf8'))

const variantKeys = process.env.ZED_FAMILIES ? process.env.ZED_FAMILIES.split(',') : PAIRS.map((p) => p.file)
const pairs = PAIRS.filter((p) => variantKeys.includes(p.file))

for (const { file, family, dark, light } of pairs) {
	const themes = [dark, light].map((variantKey) => {
		const variant = config.variants[variantKey]
		if (!variant) throw new Error(`Unknown variant: ${variantKey}`)

		const substituted = templateText.replace(/"\$([\w/]+)"/g, (match, role) => `"${resolveToken(role, variantKey)}"`)

		const leftover = substituted.match(/"\$[\w/]+"/)
		if (leftover) throw new Error(`Unsubstituted placeholder ${leftover[0]} for variant ${variantKey} in ${TEMPLATE_FILE}`)

		const { style } = JSON.parse(substituted)

		// Zed-only: every translucent value becomes a solid, pre-blended
		// one — see blendHex's and solidify's own comments for why.
		const solidStyle = solidify(style, resolveToken('base', variantKey))

		return { name: themeLabel(variantKey, variant), appearance: variant.type, style: solidStyle }
	})

	const familyJson = {
		$schema: 'https://zed.dev/schema/themes/v0.2.0.json',
		name: family,
		author: 'Kate Salesin',
		themes,
	}

	writeFileSync(path.join(THEME_DIR, `${file}.json`), JSON.stringify(familyJson, null, '\t'))
}

console.log(`Generated Zed theme families for: ${pairs.map((p) => p.family).join(', ')}`)
