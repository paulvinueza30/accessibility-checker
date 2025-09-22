export default {
	id: 'link_naked',
	selector: 'a[href]',
	tags: [ 'wcag2a', 'wcag2.4.4', 'best-practices' ],
	metadata: {
		description: 'Ensures links do not display raw URLs as their text content',
		help: 'Links should have descriptive text instead of displaying the raw URL',
		helpUrl: 'https://a11ychecker.com/help/link-naked',
	},
	any: [],
	all: [],
	none: [ 'link-is-naked' ],
};