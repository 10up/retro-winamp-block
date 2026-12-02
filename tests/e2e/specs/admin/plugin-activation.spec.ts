/**
 * Plugin activation from the Plugins screen.
 */

/**
 * Internal dependencies
 */
import { test, expect } from '../../utils/helpers';

test.describe( 'Plugin activation', () => {
	test.afterAll( async ( { requestUtils } ) => {
		// Leave the plugin active for the other specs.
		await requestUtils.activatePlugin( 'retro-winamp-block' );
	} );

	test( 'deactivates and reactivates from the Plugins screen', async ( {
		admin,
		page,
	} ) => {
		await admin.visitAdminPage( 'plugins.php' );

		const row = page.locator( 'tr[data-slug="retro-winamp-block"]' );

		await row
			.getByRole( 'link', { name: 'Deactivate Retro Winamp Block' } )
			.click();
		await expect( page.getByText( 'Plugin deactivated.' ) ).toBeVisible();
		await expect( row ).toHaveClass( /\binactive\b/ );

		await row
			.getByRole( 'link', { name: 'Activate Retro Winamp Block' } )
			.click();
		await expect( page.getByText( 'Plugin activated.' ) ).toBeVisible();
		await expect( row ).toHaveClass( /\bactive\b/ );
	} );
} );
