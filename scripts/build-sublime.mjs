#!/usr/bin/env node
// Generates the Sublime Text port's `.sublime-color-scheme` files from the
// same pinecone.config.js palette the other ports use. pinecone-cli itself
// can't drive this: it always writes "<slug>-color-theme.json", so it can't
// produce Sublime's own ".sublime-color-scheme" filenames. This script
// re-implements its $role substitution instead, as a "from-scratch port"
// per README.md's "Porting to another editor" section — comment-stripping
// included, so the template can stay documented the same way the VS Code
// port's template is.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import config from '../pinecone.config.js'

const THEME_DIR = '../rosewood-theme-sublime/themes'
const TEMPLATE_FILE = '_pinecone-color-scheme-template.json'

const variantKeys = process.env.SUBLIME_VARIANTS ? process.env.SUBLIME_VARIANTS.split(',') : Object.keys(config.variants)

const stripJsonComments = (text) => text.replace(/\\"|"(?:\\"|[^"])*"|(\/\/.*|\/\*[\s\S]*?\*\/)/g, (match, comment) => (comment ? '' : match))

const resolveColor = (role, variantKey) => {
	const color = config.colors[role]
	if (color === undefined) throw new Error(`Unknown color role referenced by template: ${role}`)
	const value = typeof color === 'string' ? color : color[variantKey]
	if (value === undefined) throw new Error(`Role ${role} has no value for variant ${variantKey}`)
	return value
}

// Matches the VS Code port's package.json theme ids: every variant but
// Rosewood itself gets a "Rosewood " prefix.
const schemeId = (variantKey, variant) => (variantKey === 'rosewood' ? variant.name : `Rosewood ${variant.name}`)

const templatePath = path.join(THEME_DIR, TEMPLATE_FILE)
const template = JSON.parse(stripJsonComments(readFileSync(templatePath, 'utf8')))

for (const variantKey of variantKeys) {
	const variant = config.variants[variantKey]
	if (!variant) throw new Error(`Unknown variant: ${variantKey}`)

	const id = schemeId(variantKey, variant)
	const substituted = JSON.stringify(template).replace(/"\$([\w/]+)"/g, (match, role) => `"${resolveColor(role, variantKey)}"`)

	const leftover = substituted.match(/"\$[\w/]+"/)
	if (leftover) throw new Error(`Unsubstituted placeholder ${leftover[0]} for variant ${variantKey}`)

	const parsed = { name: id, ...JSON.parse(substituted) }
	writeFileSync(path.join(THEME_DIR, `${id}.sublime-color-scheme`), JSON.stringify(parsed, null, '\t'))
}

console.log(`Generated Sublime Text theme files for: ${variantKeys.join(', ')}`)
