#!/usr/bin/env node
// Generates the JetBrains port's editor color scheme (XML) and theme.json
// wrapper from the same pinecone.config.js palette the VS Code port uses.
// pinecone-cli itself can't drive this: it JSON-parses its source template
// and always writes "<slug>-color-theme.json", so it can't produce XML or
// JetBrains' expected ".theme.json" filenames. This script re-implements
// its $role substitution for both file types instead, as a "from-scratch
// port" per README.md's "Porting to another editor" section.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import config from '../pinecone.config.js'

const THEME_DIR = '../rosewood-theme-jetbrains/src/main/resources/theme'
const TEMPLATES = [
	{ file: '_pinecone-scheme-template.xml', suffix: '.xml' },
	{ file: '_pinecone-theme-template.json', suffix: '.theme.json' },
]

const variantKeys = process.env.JETBRAINS_VARIANTS ? process.env.JETBRAINS_VARIANTS.split(',') : Object.keys(config.variants)

const resolveColor = (role, variantKey) => {
	const color = config.colors[role]
	if (color === undefined) throw new Error(`Unknown color role referenced by template: ${role}`)
	const value = typeof color === 'string' ? color : color[variantKey]
	if (value === undefined) throw new Error(`Role ${role} has no value for variant ${variantKey}`)
	return value.replace(/^#/, '')
}

// Matches the VS Code port's package.json theme labels: every variant but
// Rosewood itself gets a "Rosewood " prefix, and every variant gets a
// "Dark · "/"Light · " prefix on top of that, for picker grouping.
const displayName = (variantKey, variant) => {
	const ideName = variantKey === 'rosewood' ? variant.name : `Rosewood ${variant.name}`
	const typeLabel = variant.type === 'dark' ? 'Dark' : 'Light'
	return `${typeLabel} · ${ideName}`
}

for (const { file, suffix } of TEMPLATES) {
	const templatePath = path.join(THEME_DIR, file)
	const template = readFileSync(templatePath, 'utf8')
	const isJson = suffix.endsWith('.json')

	for (const variantKey of variantKeys) {
		const variant = config.variants[variantKey]
		if (!variant) throw new Error(`Unknown variant: ${variantKey}`)

		// "Default" (the stock scheme's own parent) leans light — a dark
		// variant parenting from it falls back to light colors for any
		// attribute we haven't overridden ourselves, instead of a dark one.
		// Light variants stay on "Default" itself: "IntelliJ Light" is the
		// bundled scheme's own display name but isn't reliably resolvable
		// as a parent_scheme reference across IDE builds (confirmed by a
		// real InvalidDataException naming it on load), while "Default" is.
		const parentScheme = variant.type === 'dark' ? 'Darcula' : 'Default'

		let output = template
			.replaceAll('$variantName', variant.name)
			.replaceAll('$displayName', displayName(variantKey, variant))
			.replaceAll('$parentScheme', parentScheme)
		if (isJson) output = output.replace('$isDark', String(variant.type === 'dark'))

		output = output.replace(/"\$([\w/]+)"/g, (match, role) => {
			const hex = resolveColor(role, variantKey)
			return isJson ? `"#${hex}"` : `"${hex}"`
		})

		const leftover = output.match(/"\$[\w/]+"/)
		if (leftover) throw new Error(`Unsubstituted placeholder ${leftover[0]} in ${file}`)

		const outPath = path.join(THEME_DIR, `${variant.name}${suffix}`)
		writeFileSync(outPath, output)
	}
}

console.log(`Generated JetBrains theme files for: ${variantKeys.join(', ')}`)
