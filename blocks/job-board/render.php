<?php
/**
 * Dynamic server-side render template for the rolefront-job-board/job-board block.
 *
 * @package Rolefront_Job_Board
 * @var array<string, mixed> $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$rolefront_jb_board_html = rolefront_jb_render_board(
	array(
		'shop_id'      => isset( $attributes['shopId'] ) ? (string) $attributes['shopId'] : '',
		'heading'      => isset( $attributes['heading'] ) ? (string) $attributes['heading'] : '',
		'accent_color' => isset( $attributes['accentColor'] ) ? (string) $attributes['accentColor'] : '',
		'show_search'  => isset( $attributes['showSearch'] ) ? (bool) $attributes['showSearch'] : true,
	)
);
?>
<div <?php echo wp_kses_data( get_block_wrapper_attributes() ); ?>>
	<?php echo wp_kses( $rolefront_jb_board_html, rolefront_jb_allowed_board_html() ); ?>
</div>
