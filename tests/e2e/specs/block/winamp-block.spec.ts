/**
 * Winamp block in the block editor and on the front end.
 */

/**
 * External dependencies
 */
import path from 'node:path';
import type { Page } from '@playwright/test';

/**
 * Internal dependencies
 */
import { test, expect } from '../../utils/helpers';

const AUDIO_FIXTURE = path.join( __dirname, '../../fixtures/example.mp3' );

/**
 * Asserts that Webamp mounted its player window in the given page.
 *
 * Webamp mounts `#webamp` on the top-level document, not in the editor
 * canvas iframe. The plugin shows and positions the first `#webamp` in the
 * document (`document.getElementById`), so that is the one checked.
 *
 * @param page Page to check.
 */
async function expectWebampMounted( page: Page ) {
	const webamp = page.locator( '#webamp' ).first();

	await expect( webamp ).toHaveClass( /\bis-loaded\b/, { timeout: 15_000 } );
	await expect( webamp ).toHaveCSS( 'display', 'block' );

	const mainWindow = webamp.locator( '#main-window' );
	await expect( mainWindow ).toBeAttached();

	const box = await mainWindow.boundingBox();
	expect( box?.width ).toBeGreaterThan( 0 );
	expect( box?.height ).toBeGreaterThan( 0 );
}

test.describe( 'Winamp block', () => {
	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllMedia();
		await requestUtils.uploadMedia( AUDIO_FIXTURE );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		await requestUtils.deleteAllMedia();
	} );

	test( 'mounts Webamp for a track picked from the Media Library, in the editor and on the front end', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Test Winamp Block' } );
		await editor.insertBlock( { name: 'tenup/winamp-block' } );

		const block = editor.canvas.locator(
			'[data-type="tenup/winamp-block"]'
		);
		await block.getByRole( 'button', { name: 'Media Library' } ).click();

		// The media modal renders in the admin document.
		const modal = page.locator( '.media-modal' );
		await modal.getByRole( 'tab', { name: 'Media Library' } ).click();
		await modal
			.locator( '.attachment' )
			.filter( {
				has: page.locator( '.filename', { hasText: 'example.mp3' } ),
			} )
			.click();
		await modal.locator( '.media-button-select' ).click();

		const postId = await editor.publishPost();

		// Reload so the block is parsed from the saved markup.
		await admin.visitAdminPage(
			'post.php',
			`post=${ postId }&action=edit`
		);
		await block.click();

		await page
			.getByRole( 'toolbar', { name: 'Block tools' } )
			.getByRole( 'button', { name: 'Manage Media' } )
			.click();
		await expect(
			block.locator( '.wp-block-audio audio' )
		).toHaveAttribute( 'src', /example/ );

		await page
			.getByRole( 'toolbar', { name: 'Block tools' } )
			.getByRole( 'button', { name: 'Show Preview' } )
			.click();
		await expectWebampMounted( page );

		const postLink = await page.evaluate( () =>
			window.wp.data.select( 'core/editor' ).getPermalink()
		);
		await page.goto( postLink );

		await expect(
			page.locator( '.wp-block-tenup-winamp-block' )
		).toBeAttached();
		await expectWebampMounted( page );
		await expect( page.locator( '#webamp #main-window' ) ).toBeVisible();
		await expect( page.locator( '#webamp' ) ).toHaveCount( 1 );
	} );
} );
