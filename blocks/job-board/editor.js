( function ( wp ) {
	'use strict';

	var registerBlockType = wp.blocks.registerBlockType;
	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var useBlockProps = wp.blockEditor.useBlockProps;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var PanelBody = wp.components.PanelBody;
	var TextControl = wp.components.TextControl;
	var ToggleControl = wp.components.ToggleControl;
	var ExternalLink = wp.components.ExternalLink;

	var editorData = window.rolefrontJobBoardEditorData || {};

	registerBlockType( 'rolefront-job-board/job-board', {
		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;
			var blockProps = useBlockProps( { className: 'rolefront-jb-editor-card' } );

			var effectiveShopId = ( attributes.shopId || '' ).trim() || ( editorData.defaultShopId || '' ).trim();
			var effectiveHeading = ( attributes.heading || '' ).trim() || ( editorData.defaultHeading || '' ).trim();
			var effectiveAccent = ( attributes.accentColor || '' ).trim() || ( editorData.defaultAccentColor || '' ).trim();

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __( 'Job Board Settings', 'rolefront-job-board' ), initialOpen: true },
						el( TextControl, {
							label: __( 'Workspace ID (optional override)', 'rolefront-job-board' ),
							value: attributes.shopId || '',
							placeholder: editorData.defaultShopId || __( 'Set in Settings → Rolefront Job Board', 'rolefront-job-board' ),
							help: __( 'Leave blank to use the Workspace ID saved under Settings → Rolefront Job Board.', 'rolefront-job-board' ),
							onChange: function ( value ) {
								setAttributes( { shopId: value } );
							},
						} ),
						el( TextControl, {
							label: __( 'Heading (optional)', 'rolefront-job-board' ),
							value: attributes.heading || '',
							placeholder: editorData.defaultHeading || __( 'e.g. Open Positions', 'rolefront-job-board' ),
							onChange: function ( value ) {
								setAttributes( { heading: value } );
							},
						} ),
						el( TextControl, {
							label: __( 'Button Accent Color (hex)', 'rolefront-job-board' ),
							value: attributes.accentColor || '',
							placeholder: editorData.defaultAccentColor || '#111827',
							help: __( 'Optional hex color such as #111827.', 'rolefront-job-board' ),
							onChange: function ( value ) {
								setAttributes( { accentColor: value } );
							},
						} ),
						el( ToggleControl, {
							label: __( 'Show search & remote filter', 'rolefront-job-board' ),
							help: __( 'Displays search and remote-only controls when 4 or more roles are open.', 'rolefront-job-board' ),
							checked: attributes.showSearch !== false,
							onChange: function ( value ) {
								setAttributes( { showSearch: !! value } );
							},
						} ),
						editorData.portalUrl
							? el(
									'p',
									{ className: 'rolefront-jb-editor-help' },
									el(
										ExternalLink,
										{ href: editorData.portalUrl },
										__( 'Manage jobs in Rolefront', 'rolefront-job-board' )
									)
							  )
							: null
					)
				),
				el(
					'div',
					blockProps,
					el(
						'div',
						{ className: 'rolefront-jb-editor-header' },
						el(
							'span',
							{
								className: 'rolefront-jb-editor-badge',
								style: effectiveAccent ? { backgroundColor: effectiveAccent, color: '#ffffff' } : undefined,
							},
							__( 'Rolefront', 'rolefront-job-board' )
						),
						el(
							'strong',
							{ className: 'rolefront-jb-editor-title' },
							effectiveHeading || __( 'Live Careers Page & Job Board', 'rolefront-job-board' )
						)
					),
					effectiveShopId
						? el(
								'p',
								{ className: 'rolefront-jb-editor-meta' },
								__( 'Connected Workspace ID:', 'rolefront-job-board' ) + ' ',
								el( 'code', null, effectiveShopId ),
								' · ',
								__( 'Your live open roles and inline application form will render on the published page.', 'rolefront-job-board' )
						  )
						: el(
								'div',
								{ className: 'rolefront-jb-editor-warning' },
								el(
									'p',
									null,
									__( 'No Workspace ID configured yet. Enter a Workspace ID in the block sidebar or save your default ID in Settings → Rolefront Job Board.', 'rolefront-job-board' )
								),
								editorData.settingsUrl
									? el(
											'a',
											{ href: editorData.settingsUrl, className: 'components-button is-secondary is-small' },
											__( 'Open Rolefront Job Board Settings', 'rolefront-job-board' )
									  )
									: null
						  )
				)
			);
		},
		save: function () {
			return null;
		},
	} );
} )( window.wp );
