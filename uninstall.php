<?php
/**
 * Uninstall cleanup for Rolefront Job Board.
 *
 * @package Rolefront_Job_Board
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'rolefront_jb_settings' );
