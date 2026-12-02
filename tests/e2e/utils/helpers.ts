/**
 * Shared E2E helpers.
 *
 * Every spec imports `test` and `expect` from here instead of from
 * `@wordpress/e2e-test-utils-playwright`. The extended `test` aborts every
 * request that leaves the test site, so no test downloads Webamp skins or
 * skin screenshots from webamp.org.
 */

/**
 * WordPress dependencies
 */
import {
	test as base,
	expect,
} from '@wordpress/e2e-test-utils-playwright';

export const test = base.extend( {
	page: async ( { page, baseURL }, use ) => {
		const siteOrigin = new URL( baseURL as string ).origin;

		await page.route(
			( url ) =>
				url.protocol.startsWith( 'http' ) && url.origin !== siteOrigin,
			( route ) => route.abort( 'blockedbyclient' )
		);

		await use( page );
	},
} );

export { expect };
