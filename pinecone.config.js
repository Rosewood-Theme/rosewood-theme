import { colorish, defineConfig } from 'pinecone-cli'

// Palette for the 6 shipped variants — 3 dark (rosewood/spruce/mahogany)
// and a light counterpart for each (aspen/birch/maple). Every role below
// needs a value per variant; see README.md's "Color Roles" section for
// what each one drives.
//
// Variant character:
// - rosewood: entirely warm, no cool colors.
// - spruce: cool teal neutrals, warm accents.
// - mahogany: spruce's inverse — warm rust neutrals, a cool accent pop.
// - aspen/birch/maple (light variants): reuse their dark counterpart's
//   hues, re-tuned for a light background — except aspen's neutral
//   scale, which is pink-toned rather than matching rosewood's
//   rust-brown.
//
// Design conventions:
// - `keyword`/punctuation stay low-saturation so they recede.
// - `error` is the rarest, most attention-grabbing role.
// - `function`/`class` are the two most prominent accents, kept well
//   separated in hue from each other and from the background.
// - A few values are intentionally identical across variants for a
//   cohesive family feel.
// - In the light variants, `text` (and its darker tint `textDark`) share
//   one hue across all three, same as the dark variants' own `text`.
const palette = {
	base: {
		rosewood: '#120604',
		spruce: '#040d0c',
		mahogany: '#120604',
		// Pink-toned instead of maple's rust-brown (hue only; same
		// saturation/lightness).
		aspen: '#fbf9fa',
		birch: '#f9fbfa',
		maple: '#fbf9f9',
	},
	surface: {
		rosewood: '#501a0d',
		spruce: '#11322f',
		mahogany: '#33170f',
		aspen: '#f4f1f2',
		birch: '#f1f4f4',
		maple: '#f4f1f1',
	},
	overlay: {
		rosewood: '#652515',
		spruce: '#1d504c',
		mahogany: '#914330',
		aspen: '#e3dde0',
		birch: '#dde3e3',
		maple: '#e3dedd',
	},
	muted: {
		rosewood: '#9f6c60',
		spruce: '#568f8b',
		mahogany: '#9f6c60',
		aspen: '#816e75',
		birch: '#657775',
		maple: '#806f6d',
	},
	// Comment foreground is $subtle/70 (see template).
	subtle: {
		rosewood: '#aa867e',
		spruce: '#759e9b',
		mahogany: '#aa867e',
		aspen: '#6e5e65',
		birch: '#5e6e6d',
		// Same hue as $keyword exactly — ties this variant's neutral ramp
		// to the keyword hue it already sits near.
		maple: '#6e605e',
	},
	text: {
		rosewood: '#fbeee3',
		spruce: '#fbeee3',
		mahogany: '#fbeee3',
		aspen: '#2e261f',
		birch: '#2e261f',
		maple: '#2e261f',
	},
	error: {
		// A vivid pink-red, same hue/saturation everywhere; dark variants
		// share one exact hex, light variants darken it just enough for contrast.
		rosewood: '#f5003d',
		spruce: '#f5003d',
		mahogany: '#f5003d',
		aspen: '#e50039',
		birch: '#e70039',
		maple: '#e50039',
	},
	constant: {
		rosewood: '#f5b714',
		spruce: '#d66c5c',
		mahogany: '#ff9c24',
		// The same vivid gold-yellow as Maple's own $constant. Sits close
		// in hue to $keyword here, kept distinct via saturation/lightness.
		aspen: '#996900',
		// A rosy brick-red rather than a pure true red — sits close to
		// $error, but $error's higher saturation keeps the two distinct.
		birch: '#b2384c',
		// The same vivid gold-yellow as Birch's own $function.
		maple: '#996900',
	},
	keyword: {
		rosewood: '#9b813b',
		spruce: '#2bcabd',
		mahogany: '#d66c5c',
		// Light variants' keyword stays lower-saturation than the other 4
		// accent roles, so it reads as receded relative to $function/$class.
		aspen: '#6e571c',
		birch: '#327e77',
		maple: '#99493d',
	},
	class: {
		rosewood: '#f99b86',
		spruce: '#c4fff7',
		mahogany: '#b4e2cc',
		// The same rosy brick-red as Birch's own $constant. Sits close to
		// $error here, relying on $error's higher saturation to stay distinct.
		aspen: '#b2384c',
		// A deep, fully-saturated teal, explicitly set rather than tuned
		// to a target contrast.
		birch: '#005247',
		// The same deep, fully-saturated teal as Birch's own $class —
		// $function here sits far enough in hue to read as separate.
		maple: '#005247',
	},
	// Also the primary UI accent (see `semantic` below).
	function: {
		rosewood: '#fdc9fc',
		spruce: '#ff9c24',
		mahogany: '#70a472',
		// A periwinkle/lavender, darkened to clear normal-text contrast
		// against this variant's background.
		aspen: '#5163f1',
		// A vivid gold-yellow — far enough in hue from $error's saturated
		// pink-red that the two don't compete.
		birch: '#996900',
		// An explicit, fixed green-teal — sits close in hue to $class
		// above, with lightness as the main separating axis between them.
		maple: '#007a49',
	},
	// highlightLow/Med/High are background-only — low to high emphasis
	// (current line, text selection, stronger emphasis like search matches).
	highlightLow: {
		rosewood: '#2b110b',
		spruce: '#143431',
		mahogany: '#2b110b',
		aspen: '#f3edef',
		birch: '#edf3f2',
		maple: '#f3eeed',
	},
	highlightMed: {
		rosewood: '#6f2f20',
		spruce: '#28534f',
		mahogany: '#512e24',
		aspen: '#e6d5dc',
		birch: '#d5e6e5',
		maple: '#e6d7d5',
	},
	highlightHigh: {
		rosewood: '#914330',
		spruce: '#396a66',
		mahogany: '#694035',
		aspen: '#d9b5c4',
		birch: '#b5d9d6',
		maple: '#d9bab5',
	},
}

// Mixes two per-variant hex colors together at the given alpha (0-1).
const blend = (foreground, background, alpha) => {
	const channels = (hex) =>
		hex
			.replace('#', '')
			.match(/.{2}/g)
			.map((channel) => Number.parseInt(channel, 16))

	const result = {}
	for (const variant of Object.keys(foreground)) {
		const fg = channels(foreground[variant])
		const bg = channels(background[variant])
		result[variant] = `#${fg
			.map((channel, i) =>
				Math.round(channel * alpha + bg[i] * (1 - alpha))
					.toString(16)
					.padStart(2, '0'),
			)
			.join('')}`
	}
	return result
}

// Generates the "role/NN" translucent variants the template references,
// e.g. $error/15. Add more opacities here if your template needs them.
const withOpacityVariants = (roles) => {
	const opacities = [80, 70, 50, 30, 20, 15]
	const result = {}
	for (const role of Object.keys(roles)) {
		for (const opacity of opacities) {
			result[`${role}/${opacity}`] = colorish(roles[role], opacity / 100)
		}
	}
	return result
}

// Lighter tint of $function — basis for function parameters in variants
// where parameters track $function instead of $text (see `parameter`
// below).
const functionLight = {
	rosewood: '#fce6fc',
	spruce: '#fad09e',
	mahogany: '#9dbf9d',
	aspen: '#ab89c2', // same blue-violet hue as $function
	birch: '#d47b11',
	maple: '#519054',
}

// Slightly darker tint of $text — basis for function parameters in
// variants where parameters track $text instead of $function.
const textDark = {
	rosewood: '#e1ccc7',
	spruce: '#fdd1af',
	mahogany: '#fdd1af',
	aspen: '#584c42',
	birch: '#584c42',
	maple: '#584c42',
}

// Function parameters: rosewood tracks $function (via functionLight);
// every other variant tracks $text (via textDark) instead, so parameters
// read as a quiet variation of plain text.
const parameter = {
	...functionLight,
	spruce: textDark.spruce,
	mahogany: textDark.mahogany,
	aspen: textDark.aspen,
	birch: textDark.birch,
	maple: textDark.maple,
}

// Lighter tint of $class, for `this`/`self` — reads as "an instance of
// this class" rather than a tint of $function or $text. General
// property/method-receiver variables (e.g. `node` in `node.value`) use
// plain $text instead (see the template).
const classLight = {
	rosewood: '#f9d5cd',
	spruce: '#e2f3eb',
	mahogany: '#e2f3eb',
	// Same hue as $class, lower saturation, raised lightness — reads as a
	// lighter, softer tint of the rosy brick-red $class.
	aspen: '#ae5866',
	birch: '#437c75',
	maple: '#437c75', // same as Birch's own classLight tint
}

// JetBrains' node-icon badges (class/interface circles) derive an
// auto-lightened fill from whichever color a port assigns them, then draw
// the glyph on top in that same undiluted color — a role that's already a
// soft pastel for the editor doesn't leave enough room between the two to
// stay legible. $classIcon stands in for $class in that one spot only,
// keeping the same hue but pulled to a more moderate lightness/saturation;
// most variants' own $function/$class already have enough room and pass
// through unchanged. Rosewood's $function keeps its own identity here
// rather than a stand-in, even with the same tradeoff.
const functionIcon = {
	...palette.function,
}

const classIcon = {
	...palette.class,
	rosewood: '#d75d42',
	spruce: '#2dd2bc',
	mahogany: '#2dd283',
}

// ---------------------------------------------------------------------------
// Semantic aliases used by the template (accent/status colors, shadows, etc).
// Repoint these to change what "primary"/"secondary" mean without touching
// every place they're used in the template.
// ---------------------------------------------------------------------------
const semantic = {
	onPrimary: palette.base,
	primary: palette.function,
	primaryHover: colorish(palette.function, 0.9),

	onSecondary: palette.base,
	secondary: palette.class,
	secondaryHover: colorish(palette.class, 0.9),

	inputBackground: blend(palette.overlay, palette.surface, 0.5),
	shadow: colorish(palette.surface, 0.3),
	transparent: '#0000',

	classLight, // `this`/`self`
	functionIcon, // JetBrains node-icon badges only
	classIcon, // JetBrains node-icon badges only
	parameter, // function parameters

	// Darker, opaque (non-translucent) tint of $keyword, for code
	// punctuation. In the light variants this is lighter than $keyword
	// instead, since darkening would hurt legibility there.
	keywordDark: {
		rosewood: '#8d7635',
		spruce: '#1d8880',
		mahogany: '#c7563b',
		aspen: '#837143',
		birch: '#547a77',
		maple: '#906964',
	},

	// Lighter, lower-saturation tint of $surface — used for the terminal's
	// cyan slot, as a quiet neutral rather than another bold accent.
	surfaceLight: {
		rosewood: '#c59387',
		spruce: '#6aafa9',
		mahogany: '#c59387',
		aspen: '#d0c8c8',
		birch: '#c8d0d0',
		maple: '#d0c9c8',
	},
}

export default defineConfig({
	options: {
		source: process.env.PINECONE_TEMPLATE ?? '../rosewood-theme-vscode/themes/_pinecone-color-theme.json',
		output: process.env.PINECONE_OUTPUT ?? '../rosewood-theme-vscode/themes',
		prefix: '$',
		includeNonItalicVariants: false,
	},
	variants: {
		rosewood: {
			name: 'Rosewood',
			type: 'dark',
		},
		spruce: {
			name: 'Spruce',
			type: 'dark',
		},
		mahogany: {
			name: 'Mahogany',
			type: 'dark',
		},
		aspen: {
			name: 'Aspen',
			type: 'light',
		},
		birch: {
			name: 'Birch',
			type: 'light',
		},
		maple: {
			name: 'Maple',
			type: 'light',
		},
	},
	colors: {
		...palette,
		...semantic,
		...withOpacityVariants(palette),
	},
})
