/**
 * Winamp block skin choice.
 */

/**
 * External dependencies
 */
import path from 'node:path';

/**
 * Internal dependencies
 */
import { test, expect, selectFromMediaLibrary } from '../../utils/helpers';

const AUDIO_FIXTURE = path.join( __dirname, '../../fixtures/example.mp3' );

const SKIN_ID = 'cd251187a5e6ff54ce938d26f1f2de02';
const SKIN_URL = `https://skins.webamp.org/skin/${ SKIN_ID }/Winamp3_Classified_v5.5.wsz/`;

test.describe( 'Winamp block skin', () => {
	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllMedia();
		await requestUtils.uploadMedia( AUDIO_FIXTURE );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		await requestUtils.deleteAllMedia();
	} );

	test( 'loads the skin picked in the editor from the Webamp skin CDN on the front end', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Winamp skin' } );
		await editor.insertBlock( { name: 'tenup/winamp-block' } );

		const block = editor.canvas.locator(
			'[data-type="tenup/winamp-block"]'
		);
		await selectFromMediaLibrary( page, block, [ 'example.mp3' ] );

		await block.click();
		await editor.openDocumentSettingsSidebar();
		// The radio inputs are visually hidden; their labels hold the skin preview.
		await page.locator( `label[for="${ SKIN_URL }"]` ).click();
		await expect
			.poll( async () => ( await editor.getBlocks() )[ 0 ].attributes )
			.toMatchObject( { currentSkin: SKIN_URL } );

		await editor.publishPost();
		const postLink = await page.evaluate( () =>
			window.wp.data.select( 'core/editor' ).getPermalink()
		);

		// Only count requests from the front-end page: the editor loads the
		// same skin for its own preview.
		const skinRequest = page.waitForRequest(
			( request ) =>
				request.frame().url() === postLink &&
				request.url().startsWith( 'https://cdn.webampskins.org/skins/' )
		);
		await page.goto( postLink );

		expect( ( await skinRequest ).url() ).toBe(
			`https://cdn.webampskins.org/skins/${ SKIN_ID }.wsz`
		);
	} );
} );
