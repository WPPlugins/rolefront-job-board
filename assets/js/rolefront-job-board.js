( function () {
	'use strict';

	var RESUME_ACCEPT =
		'.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
	var OTHER_VALUE = '__other__';
	var ALLOWED_HTML_TAGS = {
		P: true,
		BR: true,
		UL: true,
		OL: true,
		LI: true,
		STRONG: true,
		B: true,
		EM: true,
		I: true,
		U: true,
		H2: true,
		H3: true,
		H4: true,
		BLOCKQUOTE: true,
		A: true,
	};

	var DEFAULT_I18N = {
		loading: 'Loading open positions…',
		empty: 'There are currently no open positions. Please check back soon.',
		error: 'Could not load job listings right now. Please try again shortly.',
		searchPlaceholder: 'Search roles or locations…',
		remoteOnly: 'Remote only',
		noMatches: 'No open roles match your filter.',
		viewDetails: 'View & apply',
		close: 'Close',
		remote: 'Remote',
		aboutRole: 'About the role',
		responsibilities: 'Responsibilities',
		qualifications: 'Qualifications',
		requirements: 'Requirements',
		skills: 'Skills',
		posted: 'Posted',
		applyBy: 'Apply by',
		applyHeading: 'Apply for this position',
		applyNow: 'Apply on external site',
		applyByEmail: 'Apply by email',
		emailNote: 'Send your application to %s.',
		firstName: 'First name',
		lastName: 'Last name',
		email: 'Email address',
		resume: 'Resume (PDF, DOC, or DOCX — max 10 MB)',
		chooseFile: 'Choose a file…',
		coverLetter: 'Cover letter (optional)',
		submitApplication: 'Submit application',
		sending: 'Submitting…',
		thankYou: 'Thank you! Your application has been received.',
		resumeRequired: 'Please attach your resume (PDF, DOC, or DOCX).',
		couldNotSubmit: 'Could not submit your application. Please review your details and try again.',
		networkError: 'Network error. Please check your connection and try again.',
		yes: 'Yes',
		no: 'No',
		other: 'Other',
		otherPlaceholder: 'Please specify…',
		selectOption: 'Select an option…',
		alsoListedOn: 'Also listed on %s',
		salaryFrom: 'From',
		salaryUpTo: 'Up to',
		salaryPer: {
			HOUR: '/ hour',
			DAY: '/ day',
			WEEK: '/ week',
			MONTH: '/ month',
			YEAR: '/ year',
		},
		employmentTypes: {
			FULL_TIME: 'Full-time',
			PART_TIME: 'Part-time',
			CONTRACTOR: 'Contract',
			TEMPORARY: 'Temporary',
			INTERN: 'Internship',
			VOLUNTEER: 'Volunteer',
			PER_DIEM: 'Per diem',
			OTHER: 'Other',
		},
	};

	var t = Object.assign( {}, DEFAULT_I18N, window.rolefrontJobBoardI18n || {} );

	function el( tag, attrs, children ) {
		var node = document.createElement( tag );
		if ( attrs ) {
			Object.keys( attrs ).forEach( function ( key ) {
				var val = attrs[ key ];
				if ( val === null || val === undefined || val === false ) {
					return;
				}
				if ( key === 'className' ) {
					node.className = val;
				} else if ( key === 'textContent' ) {
					node.textContent = val;
				} else if ( key === 'style' && typeof val === 'object' ) {
					Object.keys( val ).forEach( function ( prop ) {
						if ( val[ prop ] ) {
							node.style[ prop ] = val[ prop ];
						}
					} );
				} else if ( key.slice( 0, 2 ) === 'on' && typeof val === 'function' ) {
					node.addEventListener( key.slice( 2 ).toLowerCase(), val );
				} else if ( val === true ) {
					node.setAttribute( key, '' );
				} else {
					node.setAttribute( key, String( val ) );
				}
			} );
		}
		if ( Array.isArray( children ) ) {
			children.forEach( function ( child ) {
				if ( child === null || child === undefined || child === false ) {
					return;
				}
				if ( typeof child === 'string' || typeof child === 'number' ) {
					node.appendChild( document.createTextNode( String( child ) ) );
				} else {
					node.appendChild( child );
				}
			} );
		} else if ( typeof children === 'string' || typeof children === 'number' ) {
			node.appendChild( document.createTextNode( String( children ) ) );
		} else if ( children ) {
			node.appendChild( children );
		}
		return node;
	}

	function safeHref( raw ) {
		if ( typeof raw !== 'string' ) {
			return '';
		}
		var trimmed = raw.trim();
		if ( ! trimmed ) {
			return '';
		}
		try {
			var parsed = new URL( trimmed, window.location.origin );
			if ( parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:' ) {
				return parsed.href;
			}
		} catch ( e ) {
			return '';
		}
		return '';
	}

	function sanitizeNode( sourceNode ) {
		if ( sourceNode.nodeType === Node.TEXT_NODE ) {
			return document.createTextNode( sourceNode.textContent || '' );
		}
		if ( sourceNode.nodeType !== Node.ELEMENT_NODE ) {
			return null;
		}
		var tag = sourceNode.tagName.toUpperCase();
		if ( tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED' ) {
			return null;
		}
		if ( ! ALLOWED_HTML_TAGS[ tag ] ) {
			var frag = document.createDocumentFragment();
			Array.prototype.forEach.call( sourceNode.childNodes, function ( child ) {
				var cleanChild = sanitizeNode( child );
				if ( cleanChild ) {
					frag.appendChild( cleanChild );
				}
			} );
			return frag;
		}
		var out = document.createElement( tag.toLowerCase() );
		if ( tag === 'A' ) {
			var href = safeHref( sourceNode.getAttribute( 'href' ) );
			if ( href ) {
				out.setAttribute( 'href', href );
				if ( href.indexOf( 'mailto:' ) !== 0 ) {
					out.setAttribute( 'target', '_blank' );
					out.setAttribute( 'rel', 'noopener noreferrer' );
				}
			}
		}
		Array.prototype.forEach.call( sourceNode.childNodes, function ( child ) {
			var cleanChild = sanitizeNode( child );
			if ( cleanChild ) {
				out.appendChild( cleanChild );
			}
		} );
		return out;
	}

	/**
	 * Safely insert merchant-authored job HTML using the native Sanitizer API
	 * when available, falling back to strict allowlist DOM reconstruction.
	 */
	function safeSetHTML( container, rawHtml ) {
		if ( ! rawHtml || typeof rawHtml !== 'string' ) {
			return;
		}
		if ( 'setHTML' in Element.prototype ) {
			try {
				container.setHTML( rawHtml, {
					sanitizer: {
						elements: [
							'p',
							'br',
							'ul',
							'ol',
							'li',
							'strong',
							'b',
							'em',
							'i',
							'u',
							'h2',
							'h3',
							'h4',
							'blockquote',
							'a',
						],
						attributes: [ 'href' ],
					},
				} );
				Array.prototype.forEach.call( container.querySelectorAll( 'a' ), function ( link ) {
					var href = safeHref( link.getAttribute( 'href' ) );
					if ( ! href ) {
						link.removeAttribute( 'href' );
					} else {
						link.setAttribute( 'href', href );
						if ( href.indexOf( 'mailto:' ) !== 0 ) {
							link.setAttribute( 'target', '_blank' );
							link.setAttribute( 'rel', 'noopener noreferrer' );
						}
					}
				} );
				return;
			} catch ( e ) {
				// Fall through to DOMParser sanitizer if browser config differs.
			}
		}

		var doc = new DOMParser().parseFromString( rawHtml, 'text/html' );
		var frag = document.createDocumentFragment();
		Array.prototype.forEach.call( doc.body.childNodes, function ( child ) {
			var clean = sanitizeNode( child );
			if ( clean ) {
				frag.appendChild( clean );
			}
		} );
		container.replaceChildren( frag );
	}

	function contrastText( hexColor ) {
		if ( ! hexColor ) {
			return '#ffffff';
		}
		var m = String( hexColor )
			.trim()
			.match( /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i );
		if ( ! m ) {
			return '#ffffff';
		}
		var hex = m[ 1 ];
		if ( hex.length === 3 ) {
			hex = hex[ 0 ] + hex[ 0 ] + hex[ 1 ] + hex[ 1 ] + hex[ 2 ] + hex[ 2 ];
		}
		var r = parseInt( hex.slice( 0, 2 ), 16 );
		var g = parseInt( hex.slice( 2, 4 ), 16 );
		var b = parseInt( hex.slice( 4, 6 ), 16 );
		var lum = ( 0.299 * r + 0.587 * g + 0.114 * b ) / 255;
		return lum > 0.6 ? '#111827' : '#ffffff';
	}

	function isOpenJob( job ) {
		if ( ! job || job.status !== 'active' ) {
			return false;
		}
		if ( ! job.validThrough ) {
			return true;
		}
		var today = new Date().toISOString().slice( 0, 10 );
		return String( job.validThrough ).slice( 0, 10 ) >= today;
	}

	function employmentTypeLabel( type ) {
		if ( ! type ) {
			return '';
		}
		var map = t.employmentTypes || DEFAULT_I18N.employmentTypes;
		return map[ type ] || type;
	}

	function locationText( job, shortMode ) {
		var city = [ job.addressLocality, job.addressRegion ].filter( Boolean ).join( ', ' );
		var place =
			shortMode && city
				? city
				: [ job.streetAddress, job.postalCode, job.addressLocality, job.addressRegion ]
						.filter( Boolean )
						.join( ' ' );
		if ( job.remote ) {
			return place ? t.remote + ' · ' + place : t.remote;
		}
		return place;
	}

	function parseAmount( value ) {
		if ( value === null || value === undefined || value === '' ) {
			return null;
		}
		var n = typeof value === 'string' ? Number( value ) : value;
		return Number.isFinite( n ) && n > 0 ? n : null;
	}

	function salaryText( job, locale ) {
		var min = parseAmount( job.minSalary );
		var max = parseAmount( job.maxSalary );
		if ( min === null && max === null ) {
			return '';
		}
		var hasCents = ( min !== null && ! Number.isInteger( min ) ) || ( max !== null && ! Number.isInteger( max ) );
		var opts = hasCents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {};
		function fmt( n ) {
			try {
				return n.toLocaleString( locale || 'en', opts );
			} catch ( e ) {
				return n.toLocaleString( 'en', opts );
			}
		}
		var cur = job.currency ? job.currency + ' ' : '';
		var range = '';
		if ( min !== null && max !== null ) {
			range = min === max ? cur + fmt( min ) : cur + fmt( min ) + ' – ' + fmt( max );
		} else if ( min !== null ) {
			range = t.salaryFrom + ' ' + cur + fmt( min );
		} else {
			range = t.salaryUpTo + ' ' + cur + fmt( max );
		}
		var perMap = t.salaryPer || DEFAULT_I18N.salaryPer;
		var per = job.salary_basis && perMap[ job.salary_basis ] ? ' ' + perMap[ job.salary_basis ] : '';
		return range + per;
	}

	function formatDate( iso, locale ) {
		if ( ! iso ) {
			return '';
		}
		var d = new Date( iso );
		if ( isNaN( d.getTime() ) ) {
			return '';
		}
		try {
			return d.toLocaleDateString( locale || 'en', { year: 'numeric', month: 'short', day: 'numeric' } );
		} catch ( e ) {
			return d.toISOString().slice( 0, 10 );
		}
	}

	function createModal( job, settings, config ) {
		var uid = 'rfjb-' + String( job.id ) + '-' + Math.random().toString( 36 ).slice( 2, 7 );
		var titleId = uid + '-title';
		var dialog = el( 'dialog', {
			className: 'rolefront-jb-dialog',
			closedby: 'any',
			'aria-labelledby': titleId,
		} );

		if ( config.accent ) {
			dialog.style.setProperty( '--rfjb-accent', config.accent );
			dialog.style.setProperty( '--rfjb-accent-text', contrastText( config.accent ) );
		}

		// Safari fallback for light-dismiss when closedBy is unsupported.
		if ( ! ( 'closedBy' in HTMLDialogElement.prototype ) ) {
			dialog.addEventListener( 'click', function ( event ) {
				if ( event.target !== dialog ) {
					return;
				}
				var rect = dialog.getBoundingClientRect();
				var inside =
					rect.top <= event.clientY &&
					event.clientY <= rect.top + rect.height &&
					rect.left <= event.clientX &&
					event.clientX <= rect.left + rect.width;
				if ( ! inside ) {
					dialog.close();
				}
			} );
		}

		dialog.addEventListener( 'close', function () {
			if ( dialog.parentNode ) {
				dialog.parentNode.removeChild( dialog );
			}
		} );

		var company = job.company_name || ( settings && settings.organization_name ) || '';
		var logo = safeHref( job.logo_url || ( settings && settings.logo_url ) || '' );
		var loc = locationText( job, false );
		var fullLocation = [ loc, job.addressCountry ].filter( Boolean ).join( ', ' );
		var empType = employmentTypeLabel( job.employmentType );
		var salary = salaryText( job, config.locale );
		var posted = formatDate( job.datePosted, config.locale );
		var closing = formatDate( job.validThrough, config.locale );
		var techs = Array.isArray( job.technologies ) ? job.technologies.filter( Boolean ) : [];
		var questions = Array.isArray( job.questions ) ? job.questions : [];
		var hideForm = Boolean( job.hideForm );

		var closeBtn = el(
			'button',
			{
				type: 'button',
				className: 'rolefront-jb-dialog-close',
				'aria-label': t.close,
				onClick: function () {
					dialog.close();
				},
			},
			'×'
		);

		var header = el( 'header', { className: 'rolefront-jb-dialog-header' }, [
			el( 'div', { className: 'rolefront-jb-dialog-brand' }, [
				logo
					? el( 'img', {
							className: 'rolefront-jb-dialog-logo',
							src: logo,
							alt: company,
							loading: 'lazy',
					  } )
					: null,
				el( 'div', null, [
					el( 'h2', {
						id: titleId,
						className: 'rolefront-jb-dialog-title',
						textContent: job.title,
						style:
							settings && settings.job_list_title_color
								? { color: settings.job_list_title_color }
								: undefined,
					} ),
					company ? el( 'p', { className: 'rolefront-jb-dialog-company', textContent: company } ) : null,
				] ),
			] ),
			closeBtn,
		] );

		var metaItems = [];
		if ( fullLocation ) {
			metaItems.push( el( 'li', { textContent: fullLocation } ) );
		}
		if ( empType ) {
			metaItems.push( el( 'li', { textContent: empType } ) );
		}
		if ( salary ) {
			metaItems.push(
				el( 'li', null, [
					el( 'span', {
						className: 'rolefront-jb-salary-badge',
						textContent: salary,
						style: {
							color: ( settings && settings.job_list_salary_text_color ) || '',
							backgroundColor: ( settings && settings.job_list_salary_background_color ) || '',
						},
					} ),
				] )
			);
		}
		if ( posted ) {
			metaItems.push( el( 'li', { textContent: t.posted + ' ' + posted } ) );
		}
		if ( closing ) {
			metaItems.push( el( 'li', { className: 'rolefront-jb-closing', textContent: t.applyBy + ' ' + closing } ) );
		}

		var body = el( 'div', { className: 'rolefront-jb-dialog-body' } );
		if ( metaItems.length ) {
			body.appendChild( el( 'ul', { className: 'rolefront-jb-meta-list' }, metaItems ) );
		}
		if ( techs.length ) {
			body.appendChild(
				el(
					'ul',
					{ className: 'rolefront-jb-chips', 'aria-label': t.skills },
					techs.map( function ( skill ) {
						return el( 'li', { textContent: skill } );
					} )
				)
			);
		}

		[
			[ t.aboutRole, job.description ],
			[ t.responsibilities, job.responsibilities ],
			[ t.qualifications, job.qualifications ],
			[ t.requirements, job.requirements ],
		].forEach( function ( pair ) {
			if ( ! pair[ 1 ] ) {
				return;
			}
			var section = el( 'section', { className: 'rolefront-jb-section' }, [
				el( 'h3', { textContent: pair[ 0 ] } ),
			] );
			var content = el( 'div', { className: 'rolefront-jb-richtext' } );
			safeSetHTML( content, pair[ 1 ] );
			section.appendChild( content );
			body.appendChild( section );
		} );

		// Application area.
		var applyWrap = el( 'section', { className: 'rolefront-jb-apply' } );
		var extUrl = safeHref( job.apply_url || '' );
		if ( hideForm ) {
			if ( extUrl || job.apply_email ) {
				applyWrap.appendChild( el( 'h3', { textContent: t.applyHeading } ) );
				if ( job.apply_email && ! extUrl ) {
					applyWrap.appendChild(
						el( 'p', {
							textContent: t.emailNote.replace( '%s', job.apply_email ),
						} )
					);
				}
				var href = extUrl
					? extUrl
					: 'mailto:' + encodeURIComponent( job.apply_email ) + '?subject=' + encodeURIComponent( job.title );
				applyWrap.appendChild(
					el(
						'a',
						{
							className: 'rolefront-jb-btn',
							href: href,
							target: extUrl ? '_blank' : null,
							rel: extUrl ? 'noopener noreferrer' : null,
						},
						extUrl ? t.applyNow : t.applyByEmail
					)
				);
				body.appendChild( applyWrap );
			}
		} else {
			applyWrap.appendChild( el( 'h3', { textContent: t.applyHeading } ) );
			var form = el( 'form', { className: 'rolefront-jb-form' } );
			var errorEl = el( 'p', { className: 'rolefront-jb-error', role: 'alert', hidden: true } );
			var submitBtn = el( 'button', { type: 'submit', className: 'rolefront-jb-btn' }, t.submitApplication );

			function field( labelText, inputEl, fullWidth ) {
				return el(
					'div',
					{ className: 'rolefront-jb-field' + ( fullWidth ? ' rolefront-jb-field--full' : '' ) },
					[ el( 'label', { for: inputEl.id, textContent: labelText } ), inputEl ]
				);
			}

			var firstInput = el( 'input', {
				id: uid + '-firstname',
				type: 'text',
				name: 'firstname',
				autocomplete: 'given-name',
				required: true,
			} );
			var lastInput = el( 'input', {
				id: uid + '-lastname',
				type: 'text',
				name: 'lastname',
				autocomplete: 'family-name',
				required: true,
			} );
			var emailInput = el( 'input', {
				id: uid + '-email',
				type: 'email',
				name: 'email',
				autocomplete: 'email',
				required: true,
			} );
			var resumeInput = el( 'input', {
				id: uid + '-resume',
				type: 'file',
				name: 'resume',
				accept: RESUME_ACCEPT,
				required: true,
			} );

			form.appendChild( field( t.firstName + ' *', firstInput, false ) );
			form.appendChild( field( t.lastName + ' *', lastInput, false ) );
			form.appendChild( field( t.email + ' *', emailInput, false ) );
			form.appendChild( field( t.resume + ' *', resumeInput, false ) );

			// Screening questions.
			questions.forEach( function ( q ) {
				var qLabel = q.label + ( q.required ? ' *' : '' );
				var qId = uid + '-q-' + q.id;
				if ( q.type === 'yes_no' ) {
					var fs = el( 'fieldset', { className: 'rolefront-jb-field rolefront-jb-field--full rolefront-jb-fieldset' }, [
						el( 'legend', { textContent: qLabel } ),
						el( 'div', { className: 'rolefront-jb-radios' }, [
							el( 'label', null, [
								el( 'input', { type: 'radio', name: 'q_' + q.id, value: 'yes', required: !! q.required } ),
								' ' + t.yes,
							] ),
							el( 'label', null, [
								el( 'input', { type: 'radio', name: 'q_' + q.id, value: 'no', required: !! q.required } ),
								' ' + t.no,
							] ),
						] ),
					] );
					form.appendChild( fs );
				} else if ( q.type === 'long_text' ) {
					form.appendChild(
						field(
							qLabel,
							el( 'textarea', { id: qId, name: 'q_' + q.id, rows: 3, required: !! q.required } ),
							true
						)
					);
				} else if ( q.type === 'choice' ) {
					var select = el( 'select', { id: qId, name: 'q_' + q.id, required: !! q.required }, [
						el( 'option', { value: '', textContent: t.selectOption } ),
					] );
					( q.options || [] ).forEach( function ( opt ) {
						select.appendChild( el( 'option', { value: opt, textContent: opt } ) );
					} );
					var otherInput = null;
					if ( q.allowOther ) {
						select.appendChild( el( 'option', { value: OTHER_VALUE, textContent: t.other } ) );
						otherInput = el( 'input', {
							type: 'text',
							name: 'q_' + q.id + '_other',
							placeholder: t.otherPlaceholder,
							className: 'rolefront-jb-other-input',
							hidden: true,
						} );
						select.addEventListener( 'change', function () {
							var isOther = select.value === OTHER_VALUE;
							otherInput.hidden = ! isOther;
							otherInput.required = isOther && !! q.required;
						} );
					}
					var wrap = field( qLabel, select, true );
					if ( otherInput ) {
						wrap.appendChild( otherInput );
					}
					form.appendChild( wrap );
				} else {
					form.appendChild(
						field(
							qLabel,
							el( 'input', { id: qId, type: 'text', name: 'q_' + q.id, required: !! q.required } ),
							true
						)
					);
				}
			} );

			var coverInput = el( 'textarea', {
				id: uid + '-coverletter',
				name: 'coverletter',
				rows: 4,
			} );
			form.appendChild( field( t.coverLetter, coverInput, true ) );

			// Anti-spam honeypot matching Rolefront /api/apply contract (avoids "website" which browsers autofill).
			form.appendChild(
				el( 'div', { className: 'rolefront-jb-honeypot', 'aria-hidden': 'true' }, [
					el( 'label', { for: uid + '-hp', textContent: 'Leave this field empty' } ),
					el( 'input', {
						id: uid + '-hp',
						type: 'text',
						name: 'pf_hp',
						tabindex: '-1',
						autocomplete: 'off',
					} ),
				] )
			);

			form.appendChild( el( 'div', { className: 'rolefront-jb-actions' }, [ submitBtn, errorEl ] ) );

			form.addEventListener( 'submit', function ( event ) {
				event.preventDefault();
				if ( submitBtn.disabled ) {
					return;
				}
				if ( ! resumeInput.files || ! resumeInput.files[ 0 ] ) {
					errorEl.textContent = t.resumeRequired;
					errorEl.hidden = false;
					return;
				}

				errorEl.hidden = true;
				submitBtn.disabled = true;
				submitBtn.textContent = t.sending;

				var fd = new FormData( form );
				if ( questions.length ) {
					fd.set(
						'q_asked',
						questions
							.map( function ( q ) {
								return q.id;
							} )
							.join( ',' )
					);
				}

				var url = config.apiHost + '/api/apply?id=' + encodeURIComponent( String( job.id ) );
				fetch( url, { method: 'POST', body: fd } )
					.then( function ( res ) {
						if ( res.ok ) {
							applyWrap.replaceChildren(
								el( 'h3', { textContent: t.applyHeading } ),
								el( 'div', { className: 'rolefront-jb-success', role: 'status', textContent: t.thankYou } )
							);
							return;
						}
						return res
							.json()
							.catch( function () {
								return null;
							} )
							.then( function ( data ) {
								errorEl.textContent = ( data && data.error ) || t.couldNotSubmit;
								errorEl.hidden = false;
								submitBtn.disabled = false;
								submitBtn.textContent = t.submitApplication;
							} );
					} )
					.catch( function () {
						errorEl.textContent = t.networkError;
						errorEl.hidden = false;
						submitBtn.disabled = false;
						submitBtn.textContent = t.submitApplication;
					} );
			} );

			applyWrap.appendChild( form );
			body.appendChild( applyWrap );
		}

		// Optional Rolefront link — only rendered when explicitly opted in by site administrator.
		var platformUrl = config.showPlatformLink ? safeHref( job.platform_url || '' ) : '';
		if ( platformUrl ) {
			body.appendChild(
				el( 'p', { className: 'rolefront-jb-platform-link' }, [
					el(
						'a',
						{ href: platformUrl, target: '_blank', rel: 'noopener noreferrer' },
						t.alsoListedOn.replace( '%s', ( settings && settings.platform_name ) || 'Rolefront' )
					),
				] )
			);
		}

		dialog.appendChild( header );
		dialog.appendChild( body );
		document.body.appendChild( dialog );
		dialog.showModal();
	}

	function initBoard( root ) {
		var shopId = ( root.getAttribute( 'data-shop-id' ) || '' ).trim();
		var apiHost = ( root.getAttribute( 'data-api-host' ) || 'https://rolefront.com' ).replace( /\/+$/, '' );
		var headingOverride = ( root.getAttribute( 'data-heading' ) || '' ).trim();
		var accentOverride = ( root.getAttribute( 'data-accent' ) || '' ).trim();
		var showSearch = root.getAttribute( 'data-show-search' ) !== '0';
		var showPlatformLink = root.getAttribute( 'data-show-platform-link' ) === '1';
		var locale = root.getAttribute( 'data-locale' ) || document.documentElement.lang || 'en';

		if ( ! shopId ) {
			return;
		}

		var endpoint = apiHost + '/api/job-posts-open/' + encodeURIComponent( shopId );

		fetch( endpoint )
			.then( function ( res ) {
				if ( ! res.ok ) {
					throw new Error( 'HTTP ' + res.status );
				}
				return res.json();
			} )
			.then( function ( data ) {
				var settings = ( data && data.settings ) || {};
				var allJobs = Array.isArray( data && data.jobPosts ) ? data.jobPosts.filter( isOpenJob ) : [];

				var accent = accentOverride || settings.job_list_button_color || '';
				if ( accent ) {
					root.style.setProperty( '--rfjb-accent', accent );
					root.style.setProperty( '--rfjb-accent-text', contrastText( accent ) );
				}
				if ( settings.job_list_background_color ) {
					root.style.setProperty( '--rfjb-card-bg', settings.job_list_background_color );
				}
				if ( settings.job_list_hover_color ) {
					root.style.setProperty( '--rfjb-card-hover', settings.job_list_hover_color );
				}

				var config = {
					apiHost: apiHost,
					accent: accent,
					locale: locale,
					showPlatformLink: showPlatformLink,
				};

				var headingText = headingOverride || settings.listing_page_content || '';
				var ctaLabel = settings.job_list_button_label || settings.job_list_button_text || t.viewDetails;

				if ( allJobs.length === 0 ) {
					var emptyNodes = [];
					if ( headingText ) {
						emptyNodes.push( el( 'h2', { className: 'rolefront-jb-heading', textContent: headingText } ) );
					}
					emptyNodes.push( el( 'p', { className: 'rolefront-jb-status', textContent: t.empty } ) );
					root.replaceChildren.apply( root, emptyNodes );
					return;
				}

				var query = '';
				var remoteOnly = false;
				var listEl = el( 'div', { className: 'rolefront-jb-list', role: 'list' } );

				function renderJobs() {
					var q = query.trim().toLowerCase();
					var filtered = allJobs.filter( function ( job ) {
						if ( remoteOnly && ! job.remote ) {
							return false;
						}
						if ( ! q ) {
							return true;
						}
						var haystack = [
							job.title,
							job.addressLocality,
							job.addressRegion,
							job.addressCountry,
							employmentTypeLabel( job.employmentType ),
							job.remote ? t.remote : '',
						]
							.filter( Boolean )
							.join( ' ' )
							.toLowerCase();
						return haystack.indexOf( q ) !== -1;
					} );

					if ( filtered.length === 0 ) {
						listEl.replaceChildren( el( 'p', { className: 'rolefront-jb-status', textContent: t.noMatches } ) );
						return;
					}

					var cards = filtered.map( function ( job ) {
						var loc = locationText( job, true );
						var emp = employmentTypeLabel( job.employmentType );
						var sal = salaryText( job, locale );
						var metaParts = [ loc, emp ].filter( Boolean );

						var card = el( 'article', { className: 'rolefront-jb-card', role: 'listitem' }, [
							el( 'div', { className: 'rolefront-jb-card-main' }, [
								el( 'h3', {
									className: 'rolefront-jb-card-title',
									textContent: job.title,
									style: settings.job_list_title_color ? { color: settings.job_list_title_color } : undefined,
								} ),
								metaParts.length || sal
									? el( 'div', { className: 'rolefront-jb-card-meta' }, [
											metaParts.length
												? el( 'span', {
														textContent: metaParts.join( ' · ' ),
														style: settings.job_list_location_color
															? { color: settings.job_list_location_color }
															: undefined,
												  } )
												: null,
											sal
												? el( 'span', {
														className: 'rolefront-jb-salary-badge',
														textContent: sal,
														style: {
															color: settings.job_list_salary_text_color || '',
															backgroundColor: settings.job_list_salary_background_color || '',
														},
												  } )
												: null,
									  ] )
									: null,
							] ),
							el(
								'button',
								{
									type: 'button',
									className: 'rolefront-jb-btn rolefront-jb-card-cta',
									onClick: function () {
										createModal( job, settings, config );
									},
								},
								ctaLabel
							),
						] );

						return card;
					} );

					listEl.replaceChildren.apply( listEl, cards );
				}

				var children = [];
				if ( headingText ) {
					children.push( el( 'h2', { className: 'rolefront-jb-heading', textContent: headingText } ) );
				}

				var hasAnyRemote = allJobs.some( function ( job ) {
					return !! job.remote;
				} );

				if ( showSearch && allJobs.length >= 4 ) {
					var searchInput = el( 'input', {
						type: 'search',
						className: 'rolefront-jb-search',
						placeholder: t.searchPlaceholder,
						'aria-label': t.searchPlaceholder,
						onInput: function ( e ) {
							query = e.target.value;
							renderJobs();
						},
					} );

					var controls = [ searchInput ];
					if ( hasAnyRemote ) {
						var remoteCheck = el( 'input', {
							type: 'checkbox',
							onChange: function ( e ) {
								remoteOnly = !! e.target.checked;
								renderJobs();
							},
						} );
						controls.push( el( 'label', { className: 'rolefront-jb-remote-toggle' }, [ remoteCheck, ' ' + t.remoteOnly ] ) );
					}
					children.push( el( 'div', { className: 'rolefront-jb-controls' }, controls ) );
				}

				children.push( listEl );
				root.replaceChildren.apply( root, children );
				renderJobs();

				// Open specific job directly if linked via ?job=<id>.
				var params = new URLSearchParams( window.location.search );
				var targetId = params.get( 'job' );
				if ( targetId ) {
					var match = allJobs.find( function ( j ) {
						return String( j.id ) === String( targetId );
					} );
					if ( match ) {
						createModal( match, settings, config );
					}
				}
			} )
			.catch( function () {
				root.replaceChildren( el( 'p', { className: 'rolefront-jb-status rolefront-jb-status--error', textContent: t.error } ) );
			} );
	}

	function boot() {
		var boards = document.querySelectorAll( '.rolefront-jb-board[data-shop-id]' );
		Array.prototype.forEach.call( boards, initBoard );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
