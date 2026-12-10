<?php
/**
 * Plugin Name:       Rolefront Job Board
 * Plugin URI:        https://rolefront.com/integrations/wordpress
 * Description:       Add a free, responsive job board and careers page to WordPress with a Gutenberg block or shortcode — resume uploads, screening questions, and Rolefront + Google for Jobs sync.
 * Version:           1.0.0
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Rolefront
 * Author URI:        https://rolefront.com
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       rolefront-job-board
 *
 * @package Rolefront_Job_Board
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ROLEFRONT_JB_VERSION', '1.0.0' );
define( 'ROLEFRONT_JB_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'ROLEFRONT_JB_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'ROLEFRONT_JB_API_HOST', 'https://rolefront.com' );
define( 'ROLEFRONT_JB_OPTION_KEY', 'rolefront_jb_settings' );

/**
 * Return saved plugin settings merged with defaults.
 *
 * @return array<string, mixed>
 */
function rolefront_jb_get_settings() {
	$defaults = array(
		'shop_id'            => '',
		'heading'            => '',
		'accent_color'       => '',
		'show_search'        => true,
		'show_platform_link' => false,
	);

	$saved = get_option( ROLEFRONT_JB_OPTION_KEY, array() );
	if ( ! is_array( $saved ) ) {
		$saved = array();
	}

	return wp_parse_args( $saved, $defaults );
}

/**
 * Sanitize a Rolefront Workspace / Shop ID (numeric ID or domain identifier).
 *
 * @param mixed $value Raw input value.
 * @return string
 */
function rolefront_jb_sanitize_shop_id( $value ) {
	$clean = sanitize_text_field( (string) $value );
	$clean = trim( $clean );
	// Allow digits, letters, dots, and hyphens (numeric shop IDs or myshopify/domain IDs).
	$clean = preg_replace( '/[^a-zA-Z0-9.\-]/', '', $clean );
	return is_string( $clean ) ? $clean : '';
}

/**
 * Sanitize plugin settings array on save.
 *
 * @param mixed $input Raw settings input from Settings API.
 * @return array<string, mixed>
 */
function rolefront_jb_sanitize_settings( $input ) {
	if ( ! is_array( $input ) ) {
		$input = array();
	}

	$accent = '';
	if ( isset( $input['accent_color'] ) ) {
		$maybe_hex = sanitize_hex_color( trim( (string) $input['accent_color'] ) );
		$accent    = is_string( $maybe_hex ) ? $maybe_hex : '';
	}

	return array(
		'shop_id'            => isset( $input['shop_id'] ) ? rolefront_jb_sanitize_shop_id( $input['shop_id'] ) : '',
		'heading'            => isset( $input['heading'] ) ? sanitize_text_field( (string) $input['heading'] ) : '',
		'accent_color'       => $accent,
		'show_search'        => ! empty( $input['show_search'] ),
		'show_platform_link' => ! empty( $input['show_platform_link'] ),
	);
}

/**
 * Register frontend & block-editor assets and the Gutenberg block.
 */
function rolefront_jb_init() {
	wp_register_style(
		'rolefront-job-board-frontend',
		ROLEFRONT_JB_PLUGIN_URL . 'assets/css/rolefront-job-board.css',
		array(),
		ROLEFRONT_JB_VERSION
	);

	wp_register_script(
		'rolefront-job-board-frontend',
		ROLEFRONT_JB_PLUGIN_URL . 'assets/js/rolefront-job-board.js',
		array(),
		ROLEFRONT_JB_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);

	wp_localize_script(
		'rolefront-job-board-frontend',
		'rolefrontJobBoardI18n',
		array(
			'loading'            => __( 'Loading open positions…', 'rolefront-job-board' ),
			'empty'              => __( 'There are currently no open positions. Please check back soon.', 'rolefront-job-board' ),
			'error'              => __( 'Could not load job listings right now. Please try again shortly.', 'rolefront-job-board' ),
			'searchPlaceholder'  => __( 'Search roles or locations…', 'rolefront-job-board' ),
			'remoteOnly'         => __( 'Remote only', 'rolefront-job-board' ),
			'noMatches'          => __( 'No open roles match your filter.', 'rolefront-job-board' ),
			'viewDetails'        => __( 'View & apply', 'rolefront-job-board' ),
			'close'              => __( 'Close', 'rolefront-job-board' ),
			'remote'             => __( 'Remote', 'rolefront-job-board' ),
			'aboutRole'          => __( 'About the role', 'rolefront-job-board' ),
			'responsibilities'   => __( 'Responsibilities', 'rolefront-job-board' ),
			'qualifications'     => __( 'Qualifications', 'rolefront-job-board' ),
			'requirements'       => __( 'Requirements', 'rolefront-job-board' ),
			'skills'             => __( 'Skills', 'rolefront-job-board' ),
			'posted'             => __( 'Posted', 'rolefront-job-board' ),
			'applyBy'            => __( 'Apply by', 'rolefront-job-board' ),
			'applyHeading'       => __( 'Apply for this position', 'rolefront-job-board' ),
			'applyNow'           => __( 'Apply on external site', 'rolefront-job-board' ),
			'applyByEmail'       => __( 'Apply by email', 'rolefront-job-board' ),
			/* translators: %s: Email address where applications should be sent. */
			'emailNote'          => __( 'Send your application to %s.', 'rolefront-job-board' ),
			'firstName'          => __( 'First name', 'rolefront-job-board' ),
			'lastName'           => __( 'Last name', 'rolefront-job-board' ),
			'email'              => __( 'Email address', 'rolefront-job-board' ),
			'resume'             => __( 'Resume (PDF, DOC, or DOCX — max 10 MB)', 'rolefront-job-board' ),
			'chooseFile'         => __( 'Choose a file…', 'rolefront-job-board' ),
			'coverLetter'        => __( 'Cover letter (optional)', 'rolefront-job-board' ),
			'submitApplication'  => __( 'Submit application', 'rolefront-job-board' ),
			'sending'            => __( 'Submitting…', 'rolefront-job-board' ),
			'thankYou'           => __( 'Thank you! Your application has been received.', 'rolefront-job-board' ),
			'resumeRequired'     => __( 'Please attach your resume (PDF, DOC, or DOCX).', 'rolefront-job-board' ),
			'couldNotSubmit'     => __( 'Could not submit your application. Please review your details and try again.', 'rolefront-job-board' ),
			'networkError'       => __( 'Network error. Please check your connection and try again.', 'rolefront-job-board' ),
			'yes'                => __( 'Yes', 'rolefront-job-board' ),
			'no'                 => __( 'No', 'rolefront-job-board' ),
			'other'              => __( 'Other', 'rolefront-job-board' ),
			'otherPlaceholder'   => __( 'Please specify…', 'rolefront-job-board' ),
			'selectOption'       => __( 'Select an option…', 'rolefront-job-board' ),
			/* translators: %s: Public job board name, e.g. Rolefront. */
			'alsoListedOn'       => __( 'Also listed on %s', 'rolefront-job-board' ),
			'salaryFrom'         => __( 'From', 'rolefront-job-board' ),
			'salaryUpTo'         => __( 'Up to', 'rolefront-job-board' ),
			'salaryPer'          => array(
				'HOUR'  => __( '/ hour', 'rolefront-job-board' ),
				'DAY'   => __( '/ day', 'rolefront-job-board' ),
				'WEEK'  => __( '/ week', 'rolefront-job-board' ),
				'MONTH' => __( '/ month', 'rolefront-job-board' ),
				'YEAR'  => __( '/ year', 'rolefront-job-board' ),
			),
			'employmentTypes'    => array(
				'FULL_TIME'  => __( 'Full-time', 'rolefront-job-board' ),
				'PART_TIME'  => __( 'Part-time', 'rolefront-job-board' ),
				'CONTRACTOR' => __( 'Contract', 'rolefront-job-board' ),
				'TEMPORARY'  => __( 'Temporary', 'rolefront-job-board' ),
				'INTERN'     => __( 'Internship', 'rolefront-job-board' ),
				'VOLUNTEER'  => __( 'Volunteer', 'rolefront-job-board' ),
				'PER_DIEM'   => __( 'Per diem', 'rolefront-job-board' ),
				'OTHER'      => __( 'Other', 'rolefront-job-board' ),
			),
		)
	);

	wp_register_style(
		'rolefront-job-board-block-editor-style',
		ROLEFRONT_JB_PLUGIN_URL . 'blocks/job-board/editor.css',
		array( 'wp-edit-blocks' ),
		ROLEFRONT_JB_VERSION
	);

	wp_register_script(
		'rolefront-job-board-block-editor',
		ROLEFRONT_JB_PLUGIN_URL . 'blocks/job-board/editor.js',
		array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ),
		ROLEFRONT_JB_VERSION,
		true
	);

	wp_set_script_translations( 'rolefront-job-board-block-editor', 'rolefront-job-board' );

	$settings = rolefront_jb_get_settings();
	wp_localize_script(
		'rolefront-job-board-block-editor',
		'rolefrontJobBoardEditorData',
		array(
			'defaultShopId'      => (string) $settings['shop_id'],
			'defaultHeading'     => (string) $settings['heading'],
			'defaultAccentColor' => (string) $settings['accent_color'],
			'defaultShowSearch'  => (bool) $settings['show_search'],
			'settingsUrl'        => admin_url( 'options-general.php?page=rolefront-job-board' ),
			'portalUrl'          => ROLEFRONT_JB_API_HOST . '/web',
		)
	);

	register_block_type( ROLEFRONT_JB_PLUGIN_DIR . 'blocks/job-board' );
	add_shortcode( 'rolefront_jobs', 'rolefront_jb_shortcode_handler' );
}
add_action( 'init', 'rolefront_jb_init' );

/**
 * Allowed HTML tags and attributes for Rolefront Job Board container markup.
 *
 * @return array<string, array<string, bool>>
 */
function rolefront_jb_allowed_board_html() {
	return array(
		'div' => array(
			'class'                   => true,
			'data-shop-id'            => true,
			'data-api-host'           => true,
			'data-heading'            => true,
			'data-accent'             => true,
			'data-show-search'        => true,
			'data-show-platform-link' => true,
			'data-locale'             => true,
		),
		'p'   => array(
			'class' => true,
		),
		'a'   => array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
		),
	);
}

/**
 * Render a Rolefront Job Board container and enqueue frontend assets.
 *
 * @param array<string, mixed> $args Optional overrides (shop_id, heading, accent_color, show_search, show_platform_link).
 * @return string
 */
function rolefront_jb_render_board( $args = array() ) {
	$settings = rolefront_jb_get_settings();

	$shop_id = isset( $args['shop_id'] ) && '' !== trim( (string) $args['shop_id'] )
		? rolefront_jb_sanitize_shop_id( $args['shop_id'] )
		: rolefront_jb_sanitize_shop_id( $settings['shop_id'] );

	if ( '' === $shop_id ) {
		if ( current_user_can( 'manage_options' ) ) {
			return sprintf(
				'<div class="rolefront-jb-notice"><p>%s <a href="%s">%s</a></p></div>',
				esc_html__( 'Rolefront Job Board: Add your Workspace ID to display your live job board.', 'rolefront-job-board' ),
				esc_url( admin_url( 'options-general.php?page=rolefront-job-board' ) ),
				esc_html__( 'Open Rolefront Job Board Settings', 'rolefront-job-board' )
			);
		}
		return '';
	}

	$heading = isset( $args['heading'] ) && '' !== trim( (string) $args['heading'] )
		? sanitize_text_field( (string) $args['heading'] )
		: sanitize_text_field( (string) $settings['heading'] );

	$raw_accent = isset( $args['accent_color'] ) && '' !== trim( (string) $args['accent_color'] )
		? (string) $args['accent_color']
		: (string) $settings['accent_color'];
	$accent     = sanitize_hex_color( trim( $raw_accent ) );
	$accent     = is_string( $accent ) ? $accent : '';

	$show_search = isset( $args['show_search'] )
		? rest_sanitize_boolean( $args['show_search'] )
		: (bool) $settings['show_search'];

	$show_platform_link = isset( $args['show_platform_link'] )
		? rest_sanitize_boolean( $args['show_platform_link'] )
		: (bool) $settings['show_platform_link'];

	wp_enqueue_style( 'rolefront-job-board-frontend' );
	wp_enqueue_script( 'rolefront-job-board-frontend' );

	$locale = str_replace( '_', '-', determine_locale() );

	return sprintf(
		'<div class="rolefront-jb-board" data-shop-id="%1$s" data-api-host="%2$s" data-heading="%3$s" data-accent="%4$s" data-show-search="%5$s" data-show-platform-link="%6$s" data-locale="%7$s"><p class="rolefront-jb-status">%8$s</p></div>',
		esc_attr( $shop_id ),
		esc_url( ROLEFRONT_JB_API_HOST ),
		esc_attr( $heading ),
		esc_attr( $accent ),
		$show_search ? '1' : '0',
		$show_platform_link ? '1' : '0',
		esc_attr( $locale ),
		esc_html__( 'Loading open positions…', 'rolefront-job-board' )
	);
}

/**
 * Shortcode handler: [rolefront_jobs id="123" heading="Open Roles" accent="#111827" search="true"].
 *
 * @param array<string, mixed>|string $atts Shortcode attributes.
 * @return string
 */
function rolefront_jb_shortcode_handler( $atts ) {
	$atts = shortcode_atts(
		array(
			'id'      => '',
			'shop_id' => '',
			'heading' => '',
			'accent'  => '',
			'search'  => '',
		),
		$atts,
		'rolefront_jobs'
	);

	$args = array(
		'shop_id'      => '' !== $atts['id'] ? $atts['id'] : $atts['shop_id'],
		'heading'      => $atts['heading'],
		'accent_color' => $atts['accent'],
	);

	if ( '' !== $atts['search'] ) {
		$args['show_search'] = rest_sanitize_boolean( $atts['search'] );
	}

	return rolefront_jb_render_board( $args );
}

/**
 * Register Settings → Rolefront Job Board admin page.
 */
function rolefront_jb_register_admin_menu() {
	add_options_page(
		__( 'Rolefront Job Board Settings', 'rolefront-job-board' ),
		__( 'Rolefront Job Board', 'rolefront-job-board' ),
		'manage_options',
		'rolefront-job-board',
		'rolefront_jb_render_settings_page'
	);
}
add_action( 'admin_menu', 'rolefront_jb_register_admin_menu' );

/**
 * Register settings fields via WordPress Settings API.
 */
function rolefront_jb_register_settings() {
	register_setting(
		'rolefront_jb_settings_group',
		ROLEFRONT_JB_OPTION_KEY,
		array(
			'type'              => 'array',
			'sanitize_callback' => 'rolefront_jb_sanitize_settings',
			'default'           => array(),
		)
	);

	add_settings_section(
		'rolefront_jb_main_section',
		__( 'Careers Page Connection', 'rolefront-job-board' ),
		'rolefront_jb_render_main_section_intro',
		'rolefront-job-board'
	);

	add_settings_field(
		'rolefront_jb_shop_id',
		__( 'Workspace ID (Shop ID)', 'rolefront-job-board' ),
		'rolefront_jb_render_shop_id_field',
		'rolefront-job-board',
		'rolefront_jb_main_section',
		array( 'label_for' => 'rolefront_jb_shop_id' )
	);

	add_settings_field(
		'rolefront_jb_heading',
		__( 'Default Heading (optional)', 'rolefront-job-board' ),
		'rolefront_jb_render_heading_field',
		'rolefront-job-board',
		'rolefront_jb_main_section',
		array( 'label_for' => 'rolefront_jb_heading' )
	);

	add_settings_field(
		'rolefront_jb_accent_color',
		__( 'Button Accent Color (optional)', 'rolefront-job-board' ),
		'rolefront_jb_render_accent_field',
		'rolefront-job-board',
		'rolefront_jb_main_section',
		array( 'label_for' => 'rolefront_jb_accent_color' )
	);

	add_settings_field(
		'rolefront_jb_show_search',
		__( 'Search & Remote Filter', 'rolefront-job-board' ),
		'rolefront_jb_render_show_search_field',
		'rolefront-job-board',
		'rolefront_jb_main_section',
		array( 'label_for' => 'rolefront_jb_show_search' )
	);

	add_settings_field(
		'rolefront_jb_show_platform_link',
		__( 'Optional Rolefront Link', 'rolefront-job-board' ),
		'rolefront_jb_render_show_platform_link_field',
		'rolefront-job-board',
		'rolefront_jb_main_section',
		array( 'label_for' => 'rolefront_jb_show_platform_link' )
	);
}
add_action( 'admin_init', 'rolefront_jb_register_settings' );

/**
 * Intro text for the main settings section.
 */
function rolefront_jb_render_main_section_intro() {
	echo '<p>';
	echo esc_html__( 'Connect your free Rolefront workspace to publish jobs, collect resumes, and manage candidates without bloating your WordPress database.', 'rolefront-job-board' );
	echo '</p>';
}

/**
 * Render Workspace ID input field.
 */
function rolefront_jb_render_shop_id_field() {
	$settings = rolefront_jb_get_settings();
	?>
	<input
		type="text"
		id="rolefront_jb_shop_id"
		name="<?php echo esc_attr( ROLEFRONT_JB_OPTION_KEY ); ?>[shop_id]"
		value="<?php echo esc_attr( (string) $settings['shop_id'] ); ?>"
		class="regular-text"
		placeholder="<?php echo esc_attr__( 'e.g. 1234', 'rolefront-job-board' ); ?>"
	/>
	<p class="description">
		<?php
		echo wp_kses(
			sprintf(
				/* translators: %s: Link to the Rolefront web portal. */
				__( 'Find your Workspace ID in your free %s dashboard under Embed & API.', 'rolefront-job-board' ),
				'<a href="' . esc_url( ROLEFRONT_JB_API_HOST . '/web' ) . '" target="_blank" rel="noopener noreferrer">Rolefront</a>'
			),
			array(
				'a' => array(
					'href'   => true,
					'target' => true,
					'rel'    => true,
				),
			)
		);
		?>
	</p>
	<?php
}

/**
 * Render optional heading input field.
 */
function rolefront_jb_render_heading_field() {
	$settings = rolefront_jb_get_settings();
	?>
	<input
		type="text"
		id="rolefront_jb_heading"
		name="<?php echo esc_attr( ROLEFRONT_JB_OPTION_KEY ); ?>[heading]"
		value="<?php echo esc_attr( (string) $settings['heading'] ); ?>"
		class="regular-text"
		placeholder="<?php echo esc_attr__( 'e.g. Open Positions', 'rolefront-job-board' ); ?>"
	/>
	<p class="description">
		<?php esc_html_e( 'Leave blank to use your Rolefront workspace heading or your own WordPress page heading.', 'rolefront-job-board' ); ?>
	</p>
	<?php
}

/**
 * Render optional accent color input field.
 */
function rolefront_jb_render_accent_field() {
	$settings = rolefront_jb_get_settings();
	?>
	<input
		type="text"
		id="rolefront_jb_accent_color"
		name="<?php echo esc_attr( ROLEFRONT_JB_OPTION_KEY ); ?>[accent_color]"
		value="<?php echo esc_attr( (string) $settings['accent_color'] ); ?>"
		class="small-text"
		placeholder="#111827"
	/>
	<p class="description">
		<?php esc_html_e( 'Optional hex color (e.g. #111827). Leave blank to use the button color from your Rolefront workspace settings.', 'rolefront-job-board' ); ?>
	</p>
	<?php
}

/**
 * Render search/remote filter toggle checkbox.
 */
function rolefront_jb_render_show_search_field() {
	$settings = rolefront_jb_get_settings();
	?>
	<label>
		<input
			type="checkbox"
			id="rolefront_jb_show_search"
			name="<?php echo esc_attr( ROLEFRONT_JB_OPTION_KEY ); ?>[show_search]"
			value="1"
			<?php checked( ! empty( $settings['show_search'] ) ); ?>
		/>
		<?php esc_html_e( 'Show search and remote-only filter bar when 4 or more jobs are open.', 'rolefront-job-board' ); ?>
	</label>
	<?php
}

/**
 * Render optional Rolefront link toggle checkbox (defaults to off per WordPress.org guidelines).
 */
function rolefront_jb_render_show_platform_link_field() {
	$settings = rolefront_jb_get_settings();
	?>
	<label>
		<input
			type="checkbox"
			id="rolefront_jb_show_platform_link"
			name="<?php echo esc_attr( ROLEFRONT_JB_OPTION_KEY ); ?>[show_platform_link]"
			value="1"
			<?php checked( ! empty( $settings['show_platform_link'] ) ); ?>
		/>
		<?php esc_html_e( 'Show an "Also listed on Rolefront" link at the bottom of each job modal (disabled by default).', 'rolefront-job-board' ); ?>
	</label>
	<?php
}

/**
 * Render the Settings → Rolefront Job Board admin page.
 */
function rolefront_jb_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$allowed_inline = array(
		'a'    => array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
		),
		'code' => array(),
	);
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Rolefront Job Board — Careers Page & Job Listings', 'rolefront-job-board' ); ?></h1>

		<div class="card" style="max-width: 720px; margin-top: 16px;">
			<h2><?php esc_html_e( 'Quick Setup (3 steps)', 'rolefront-job-board' ); ?></h2>
			<ol style="margin-left: 18px;">
				<li>
					<?php
					echo wp_kses(
						sprintf(
							/* translators: %s: Link to Rolefront web dashboard. */
							__( 'Sign in free at %s with your work email to publish open roles and get your Workspace ID.', 'rolefront-job-board' ),
							'<a href="' . esc_url( ROLEFRONT_JB_API_HOST . '/web' ) . '" target="_blank" rel="noopener noreferrer">rolefront.com/web</a>'
						),
						$allowed_inline
					);
					?>
				</li>
				<li><?php esc_html_e( 'Paste your Workspace ID below and click Save Changes.', 'rolefront-job-board' ); ?></li>
				<li>
					<?php
					echo wp_kses(
						sprintf(
							/* translators: %s: Shortcode example. */
							__( 'Add the Rolefront Job Board block to your Careers page in Gutenberg, or paste %s in Elementor, Divi, Bricks, or the Classic Editor.', 'rolefront-job-board' ),
							'<code>[rolefront_jobs]</code>'
						),
						$allowed_inline
					);
					?>
				</li>
			</ol>
		</div>

		<form method="post" action="options.php" style="margin-top: 16px;">
			<?php
			settings_fields( 'rolefront_jb_settings_group' );
			do_settings_sections( 'rolefront-job-board' );
			submit_button();
			?>
		</form>

		<div class="card" style="max-width: 720px; margin-top: 16px;">
			<h2><?php esc_html_e( 'Shortcode Reference', 'rolefront-job-board' ); ?></h2>
			<p><?php esc_html_e( 'Use the shortcode anywhere shortcodes are supported:', 'rolefront-job-board' ); ?></p>
			<p><code>[rolefront_jobs]</code></p>
			<p><?php esc_html_e( 'Optional attribute overrides:', 'rolefront-job-board' ); ?></p>
			<p><code>[rolefront_jobs id="1234" heading="Open Roles" accent="#111827" search="true"]</code></p>
			<p>
				<a href="<?php echo esc_url( ROLEFRONT_JB_API_HOST . '/integrations/wordpress' ); ?>" target="_blank" rel="noopener noreferrer">
					<?php esc_html_e( 'Read the WordPress setup guide', 'rolefront-job-board' ); ?>
				</a>
				&middot;
				<a href="<?php echo esc_url( ROLEFRONT_JB_API_HOST . '/legal/privacy' ); ?>" target="_blank" rel="noopener noreferrer">
					<?php esc_html_e( 'Privacy Policy', 'rolefront-job-board' ); ?>
				</a>
				&middot;
				<a href="<?php echo esc_url( ROLEFRONT_JB_API_HOST . '/legal/terms' ); ?>" target="_blank" rel="noopener noreferrer">
					<?php esc_html_e( 'Terms of Service', 'rolefront-job-board' ); ?>
				</a>
			</p>
		</div>
	</div>
	<?php
}

/**
 * Add a convenient Settings link on the Plugins admin list.
 *
 * @param array<int, string> $links Existing action links.
 * @return array<int, string>
 */
function rolefront_jb_plugin_action_links( $links ) {
	$settings_link = sprintf(
		'<a href="%s">%s</a>',
		esc_url( admin_url( 'options-general.php?page=rolefront-job-board' ) ),
		esc_html__( 'Settings', 'rolefront-job-board' )
	);
	array_unshift( $links, $settings_link );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'rolefront_jb_plugin_action_links' );
