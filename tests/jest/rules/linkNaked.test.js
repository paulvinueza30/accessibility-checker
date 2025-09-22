import axe from 'axe-core';

// Set up axe with your rules before tests
beforeAll( async () => {
	// Dynamically import rule and check modules
	const linkNakedRule = await import( '../../../src/pageScanner/rules/link-naked.js' );
	const linkIsNakedCheck = await import( '../../../src/pageScanner/checks/link-is-naked.js' );

	// Configure axe with the imported rules and checks
	axe.configure( {
		rules: [ linkNakedRule.default ],
		checks: [ linkIsNakedCheck.default ],
	} );
} );

// Reset the document between tests
beforeEach( () => {
	document.body.innerHTML = '';
} );

describe( 'link-naked rule', () => {
	it( 'should flag links with URL as text content (https)', async () => {
		document.body.innerHTML = `
			<a href="https://example.com">https://example.com</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 1 );
		expect( results.violations[0].id ).toBe( 'link_naked' );
	} );

	it( 'should flag links with URL as text content (without protocol)', async () => {
		document.body.innerHTML = `
			<a href="https://example.com">example.com</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 1 );
		expect( results.violations[0].id ).toBe( 'link_naked' );
	} );

	it( 'should flag links with URL as text content (with www)', async () => {
		document.body.innerHTML = `
			<a href="https://www.example.com">www.example.com</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 1 );
		expect( results.violations[0].id ).toBe( 'link_naked' );
	} );

	it( 'should flag links with URL as text content (with trailing slash)', async () => {
		document.body.innerHTML = `
			<a href="https://example.com/">example.com/</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 1 );
		expect( results.violations[0].id ).toBe( 'link_naked' );
	} );

	it( 'should flag relative URLs displayed as text', async () => {
		document.body.innerHTML = `
			<a href="/page/path">/page/path</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 1 );
		expect( results.violations[0].id ).toBe( 'link_naked' );
	} );

	it( 'should not flag links with descriptive text', async () => {
		document.body.innerHTML = `
			<a href="https://example.com">Visit our website</a>
			<a href="https://example.com">Example Company</a>
			<a href="https://example.com">Click here to learn more</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 0 );
	} );

	it( 'should not flag mailto links', async () => {
		document.body.innerHTML = `
			<a href="mailto:test@example.com">test@example.com</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 0 );
	} );

	it( 'should not flag tel links', async () => {
		document.body.innerHTML = `
			<a href="tel:+1234567890">+1234567890</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 0 );
	} );

	it( 'should not flag anchor links', async () => {
		document.body.innerHTML = `
			<a href="#section">#section</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 0 );
	} );

	it( 'should not flag links with aria-label providing descriptive text', async () => {
		document.body.innerHTML = `
			<a href="https://example.com" aria-label="Visit Example Company">https://example.com</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 0 );
	} );

	it( 'should flag multiple naked links', async () => {
		document.body.innerHTML = `
			<a href="https://example.com">https://example.com</a>
			<a href="https://another.com">another.com</a>
			<a href="https://test.org">www.test.org</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 3 );
		expect( results.violations[0].id ).toBe( 'link_naked' );
	} );

	it( 'should handle complex URLs with paths and parameters', async () => {
		document.body.innerHTML = `
			<a href="https://example.com/path/to/page?param=value">https://example.com/path/to/page?param=value</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 1 );
		expect( results.violations[0].id ).toBe( 'link_naked' );
	} );

	it( 'should not flag links where text contains more than just the URL', async () => {
		document.body.innerHTML = `
			<a href="https://example.com">Check out https://example.com for more info</a>
			<a href="https://example.com">Visit: example.com</a>
		`;
		
		const results = await axe.run( document.body, {
			runOnly: {
				type: 'rule',
				values: [ 'link_naked' ],
			},
		} );
		
		expect( results.violations.length ).toBe( 0 );
	} );
} );