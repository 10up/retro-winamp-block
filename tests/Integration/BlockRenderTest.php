<?php
/**
 * Tests the Winamp block's server-side render.
 *
 * @package tenup\Winamp_Block
 */

namespace RetroWinampBlock\Tests\Integration;

use WP_UnitTestCase;

/**
 * Tests the markup the Winamp block renders on the front end.
 */
class BlockRenderTest extends WP_UnitTestCase {

	/**
	 * Audio files must not be loaded by the browser until Webamp plays them,
	 * so the block moves every track URL from `src` to `data-src`.
	 */
	public function test_track_urls_are_moved_to_data_src(): void {
		$first  = 'https://example.org/wp-content/uploads/first.mp3';
		$second = 'https://example.org/wp-content/uploads/second.mp3';

		$content = '<!-- wp:tenup/winamp-block -->
<figure class="wp-block-tenup-winamp-block" data-skin=""><!-- wp:audio -->
<figure class="wp-block-audio"><audio controls src="' . $first . '"></audio></figure>
<!-- /wp:audio -->

<!-- wp:audio -->
<figure class="wp-block-audio"><audio controls src="' . $second . '"></audio></figure>
<!-- /wp:audio --></figure>
<!-- /wp:tenup/winamp-block -->';

		$output = do_blocks( $content );

		$this->assertStringContainsString( 'data-src="' . $first . '"', $output );
		$this->assertStringContainsString( 'data-src="' . $second . '"', $output );
		$this->assertDoesNotMatchRegularExpression( '/(?<!data-)src="/', $output );
	}
}
