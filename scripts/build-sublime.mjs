#!/usr/bin/env node
// Generates the Sublime Text port's `.sublime-color-scheme` (editor text) and
// `.sublime-theme` (window chrome: title bar, tabs, status bar, sidebar)
// files from the same pinecone.config.js palette the other ports use.
// pinecone-cli itself can't drive this: it always writes
// "<slug>-color-theme.json", so it can't produce either of Sublime's own
// filenames. This script re-implements its $role substitution instead, as a
// "from-scratch port" per README.md's "Porting to another editor" section —
// comment-stripping included, so both templates can stay documented the same
// way the VS Code port's template is.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import config from '../pinecone.config.js'

const THEME_DIR = '../rosewood-theme-sublime/themes'
const TEMPLATES = [
	{ file: '_pinecone-color-scheme-template.json', suffix: '.sublime-color-scheme' },
	{ file: '_pinecone-ui-theme-template.json', suffix: '.sublime-theme' },
]

const variantKeys = process.env.SUBLIME_VARIANTS ? process.env.SUBLIME_VARIANTS.split(',') : Object.keys(config.variants)

const stripJsonComments = (text) => text.replace(/\\"|"(?:\\"|[^"])*"|(\/\/.*|\/\*[\s\S]*?\*\/)/g, (match, comment) => (comment ? '' : match))

// The ui-theme template also references a couple of non-palette tokens
// (title bar button/text style, icon tint) that only take one of two
// literal values per variant, not a hex color.
const extraTokens = (variant) => ({
	titleBarStyle: variant.type === 'dark' ? 'dark' : 'light',
	baseTint: variant.type === 'dark' ? 'white' : 'black',
})

const resolveToken = (role, variantKey, extra) => {
	if (role in extra) return extra[role]
	const color = config.colors[role]
	if (color === undefined) throw new Error(`Unknown token referenced by template: ${role}`)
	const value = typeof color === 'string' ? color : color[variantKey]
	if (value === undefined) throw new Error(`Role ${role} has no value for variant ${variantKey}`)
	return value
}

// Matches the VS Code port's package.json theme ids: every variant but
// Rosewood itself gets a "Rosewood " prefix.
const schemeId = (variantKey, variant) => (variantKey === 'rosewood' ? variant.name : `Rosewood ${variant.name}`)

for (const { file, suffix } of TEMPLATES) {
	const templatePath = path.join(THEME_DIR, file)
	const template = JSON.parse(stripJsonComments(readFileSync(templatePath, 'utf8')))

	for (const variantKey of variantKeys) {
		const variant = config.variants[variantKey]
		if (!variant) throw new Error(`Unknown variant: ${variantKey}`)

		const id = schemeId(variantKey, variant)
		const extra = extraTokens(variant)
		const substituted = JSON.stringify(template).replace(/"\$([\w/]+)"/g, (match, role) => `"${resolveToken(role, variantKey, extra)}"`)

		const leftover = substituted.match(/"\$[\w/]+"/)
		if (leftover) throw new Error(`Unsubstituted placeholder ${leftover[0]} for variant ${variantKey} in ${file}`)

		const parsed = suffix === '.sublime-color-scheme' ? { name: id, ...JSON.parse(substituted) } : JSON.parse(substituted)
		writeFileSync(path.join(THEME_DIR, `${id}${suffix}`), JSON.stringify(parsed, null, '\t'))
	}
}

console.log(`Generated Sublime Text theme files for: ${variantKeys.join(', ')}`)
