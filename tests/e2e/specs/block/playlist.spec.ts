/**
 * Winamp block playlist with several tracks.
 */

/**
 * External dependencies
 */
import path from 'node:path';

/**
 * Internal dependencies
 */
import { test, expect, selectFromMediaLibrary } from '../../utils/helpers';

const FIXTURES = path.join( __dirname, '../../fixtures' );

test.describe( 'Winamp block playlist', () => {
	const tracks: { id: number; url: string }[] = [];

	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllMedia();

		for ( const file of [ 'example.mp3', 'second-track.mp3' ] ) {
			const media = await requestUtils.uploadMedia(
				path.join( FIXTURES, file )
			);
			tracks.push( { id: media.id, url: media.source_url } );
		}
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		await requestUtils.deleteAllMedia();
	} );

	test( 'keeps every picked track, in selection order, from the editor to the front-end playlist', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Winamp playlist' } );
		await editor.insertBlock( { name: 'tenup/winamp-block' } );

		const block = editor.canvas.locator(
			'[data-type="tenup/winamp-block"]'
		);

		// The Media Library lists the newest upload first; pick the older one
		// first so the selection order differs from the display order.
		await selectFromMediaLibrary( page, block, [
			'example.mp3',
			'second-track.mp3',
		] );

		await expect
			.poll( async () =>
				( await editor.getBlocks() )[ 0 ].innerBlocks.map(
					( innerBlock ) => [
						innerBlock.name,
						innerBlock.attributes.id,
					]
				)
			)
			.toEqual( tracks.map( ( { id } ) => [ 'core/audio', id ] ) );

		await editor.publishPost();
		const postLink = await page.evaluate( () =>
			window.wp.data.select( 'core/editor' ).getPermalink()
		);
		// Webamp replaces the block's markup once it mounts, so read the
		// track order from the server-rendered page.
		const response = await page.goto( postLink );
		const html = ( await response?.text() ) ?? '';
		const renderedSources = Array.from(
			html.matchAll( /<audio\b[^>]*\sdata-src="([^"]*)"/g ),
			( [ , src ] ) => src
		);
		expect( renderedSources ).toEqual( tracks.map( ( { url } ) => url ) );

		await expect(
			page.locator( '#webamp .playlist-track-titles > div' )
		).toHaveCount( tracks.length );
	} );
} );
