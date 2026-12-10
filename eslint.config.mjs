/**
 * ESLint flat config.
 *
 * Keeps the project's previous `recommended-with-formatting` preset (the
 * `@wordpress/scripts` default is `recommended`, which adds Prettier).
 */

/**
 * External dependencies
 */
import { createRequire } from 'node:module';

/**
 * WordPress dependencies
 */
import wpPlugin from '@wordpress/eslint-plugin';

const require = createRequire( import.meta.url );

export default [
	{
		ignores: [
			'build/**',
			'node_modules/**',
			'vendor/**',
			'tests/**',
			'**/*.min.js',
		],
	},
	...wpPlugin.configs[ 'recommended-with-formatting' ],
	{
		languageOptions: {
			parserOptions: {
				requireConfigFile: false,
				babelOptions: {
					presets: [
						require.resolve( '@wordpress/babel-preset-default' ),
					],
				},
			},
		},
		settings: {
			'import/resolver': {
				node: {
					extensions: [ '.js', '.jsx', '.ts', '.tsx' ],
					moduleDirectory: [ 'node_modules', 'src' ],
				},
			},
			'import/core-modules': [
				'@wordpress/api-fetch',
				'@wordpress/blob',
				'@wordpress/block-editor',
				'@wordpress/blocks',
				'@wordpress/components',
				'@wordpress/compose',
				'@wordpress/data',
				'@wordpress/date',
				'@wordpress/dom-ready',
				'@wordpress/edit-post',
				'@wordpress/element',
				'@wordpress/hooks',
				'@wordpress/i18n',
				'@wordpress/keycodes',
				'@wordpress/plugins',
				'@wordpress/primitives',
				'@wordpress/rich-text',
			],
			'import/ignore': [ 'node_modules', '\\.(css|scss|sass)$' ],
		},
	},
];
