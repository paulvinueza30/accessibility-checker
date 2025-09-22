export default {
	id: 'link-is-naked',
	evaluate( node ) {
		// Get the href attribute
		const href = node.getAttribute( 'href' );
		
		// Skip if there's no href
		if ( ! href ) {
			return false;
		}
		
		// Skip mailto, tel, and anchor links
		if ( href.startsWith( 'mailto:' ) || href.startsWith( 'tel:' ) || href.startsWith( '#' ) ) {
			return false;
		}
		
		// Get the text content of the link
		const linkText = node.textContent.trim();
		
		// If there's no text, this would be caught by the empty link rule
		if ( ! linkText ) {
			return false;
		}
		
		// Check for aria-label that might provide better text
		if ( node.hasAttribute( 'aria-label' ) && node.getAttribute( 'aria-label' ).trim() !== '' ) {
			// If there's an aria-label, the visible text isn't the only text available
			return false;
		}
		
		// Check aria-labelledby
		if ( node.hasAttribute( 'aria-labelledby' ) ) {
			const labelledbyIds = node.getAttribute( 'aria-labelledby' ).split( ' ' );
			const labelledbyElements = labelledbyIds.map( ( id ) => document.getElementById( id ) ).filter( Boolean );
			if ( labelledbyElements.some( ( el ) => el.textContent.trim() !== '' ) ) {
				return false;
			}
		}
		
		// Normalize both href and link text for comparison
		// Remove protocol (http://, https://, ftp://, etc.)
		const normalizedHref = href.replace( /^[a-zA-Z]+:\/\//, '' )
			// Remove trailing slash
			.replace( /\/$/, '' )
			// Remove www. prefix
			.replace( /^www\./, '' )
			// Convert to lowercase
			.toLowerCase();
		
		// Normalize the link text similarly
		const normalizedText = linkText
			// Remove protocol
			.replace( /^[a-zA-Z]+:\/\//, '' )
			// Remove trailing slash
			.replace( /\/$/, '' )
			// Remove www. prefix
			.replace( /^www\./, '' )
			// Convert to lowercase
			.toLowerCase()
			// Remove any extra whitespace
			.replace( /\s+/g, ' ' );
		
		// Check if the normalized text matches the normalized href
		// This catches cases like:
		// - <a href="https://example.com">https://example.com</a>
		// - <a href="https://example.com">example.com</a>
		// - <a href="https://www.example.com">www.example.com</a>
		// - <a href="https://example.com/">example.com/</a>
		if ( normalizedText === normalizedHref ) {
			return true;
		}
		
		// Also check if the text is just the href as-is (exact match)
		if ( linkText === href ) {
			return true;
		}
		
		// Check for relative URLs that might be displayed as text
		// For example: <a href="/page/path">/page/path</a>
		if ( href.startsWith( '/' ) && linkText === href ) {
			return true;
		}
		
		// Check if the text looks like a URL pattern (contains domain-like structure)
		// This catches cases where the text might be slightly different but still a URL
		const urlPattern = /^(?:https?:\/\/)?(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)$/;
		
		// If the text matches a URL pattern and contains significant parts of the href
		if ( urlPattern.test( linkText ) ) {
			// Extract domain from href
			let hrefDomain = '';
			try {
				// Try to parse as URL
				if ( href.startsWith( 'http' ) || href.startsWith( '//' ) ) {
					const url = new URL( href, window.location.origin );
					hrefDomain = url.hostname.replace( /^www\./, '' ).toLowerCase();
				} else if ( ! href.startsWith( '/' ) ) {
					// Relative URL without leading slash, might be a domain
					hrefDomain = href.split( '/' )[0].replace( /^www\./, '' ).toLowerCase();
				}
			} catch ( e ) {
				// If URL parsing fails, try to extract domain manually
				const match = href.match( /(?:https?:\/\/)?(?:www\.)?([^\/]+)/ );
				if ( match ) {
					hrefDomain = match[1].toLowerCase();
				}
			}
			
			// Extract domain from link text
			const textMatch = linkText.match( /(?:https?:\/\/)?(?:www\.)?([^\/\s]+)/ );
			const textDomain = textMatch ? textMatch[1].toLowerCase() : '';
			
			// If the domains match, it's likely a naked link
			if ( hrefDomain && textDomain && hrefDomain === textDomain ) {
				return true;
			}
		}
		
		// Not a naked link
		return false;
	},
};