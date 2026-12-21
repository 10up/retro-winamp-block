/**
 * Shared E2E helpers.
 *
 * Every spec imports `test` and `expect` from here instead of from
 * `@wordpress/e2e-test-utils-playwright`. The extended `test` aborts every
 * request that leaves the test site, so no test downloads Webamp skins or
 * skin screenshots from webamp.org.
 */

/**
 * External dependencies
 */
import type { Locator, Page } from '@playwright/test';

/**
 * WordPress dependencies
 */
import { test as base, expect } from '@wordpress/e2e-test-utils-playwright';

export const test = base.extend( {
	page: async ( { page, baseURL }, runTest ) => {
		const siteOrigin = new URL( baseURL as string ).origin;

		await page.route(
			( url ) =>
				url.protocol.startsWith( 'http' ) && url.origin !== siteOrigin,
			( route ) => route.abort( 'blockedbyclient' )
		);

		await runTest( page );
	},
} );

export { expect };

/**
 * Picks audio files in the Media Library modal opened from a Winamp block's
 * placeholder, then confirms the selection.
 *
 * Files are clicked in the order given, which is the selection order the
 * block receives. After the first, each is Ctrl/Cmd-clicked to add it to the
 * selection instead of replacing it.
 *
 * @param page      Page holding the editor.
 * @param block     Locator of the Winamp block in the editor canvas.
 * @param filenames Attachment file names, in the order to select them.
 */
export async function selectFromMediaLibrary(
	page: Page,
	block: Locator,
	filenames: string[]
) {
	await block.getByRole( 'button', { name: 'Media Library' } ).click();

	// The media modal renders in the admin document.
	const modal = page.locator( '.media-modal' );
	await modal.getByRole( 'tab', { name: 'Media Library' } ).click();

	for ( const [ index, filename ] of filenames.entries() ) {
		const escaped = filename.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
		await modal
			.locator( '.attachment' )
			.filter( {
				has: page.locator( '.filename', {
					hasText: new RegExp( `^\\s*${ escaped }\\s*$` ),
				} ),
			} )
			.click( index > 0 ? { modifiers: [ 'ControlOrMeta' ] } : {} );
	}

	await modal.locator( '.media-button-select' ).click();
}
