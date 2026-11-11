/**
 * The comparison in the pricing story. Only published, checkable facts:
 * list price, what else you must license, how you're billed, and what each
 * product says it's for. Nothing about what a competitor can't do.
 *
 * Checked 2026-10-13 against the vendors' own pages (re-check before any
 * public use; these move):
 *  - Microsoft 365 Copilot: $30/user/mo paid yearly ($31.50 paid monthly on an
 *    annual commitment); needs a qualifying Microsoft 365 plan.
 *    https://www.microsoft.com/en-us/microsoft-365/copilot/enterprise
 *  - ChatGPT Business: Standard $25/user/mo monthly, $20 yearly; Premium $125 / $100;
 *    2-seat minimum. https://help.openai.com/en/articles/8542115-chatgpt-business-general-faq
 *  - Claude Team (Cowork is listed in Team's features): Standard $25/seat/mo
 *    monthly, $20 yearly; Premium $125 / $100. https://claude.com/pricing
 *  - Agentforce for Sales add-on: $125/user/mo, unmetered employee use; or
 *    Flex Credits at $500 per 100k (20 credits an action).
 *    https://www.salesforce.com/agentforce/pricing/ (its prerequisite Salesforce
 *    edition isn't on that page; "a Salesforce CRM license" is the general case)
 *  - SpikedAI Business Pro (on its card in Compare.jsx): pricingV2.js.
 *
 * Logos (named cut only): salesforce.png was already in public/logos;
 * microsoft.svg is the four-square mark drawn from Microsoft's colors; openai.svg and claude.svg are from simple-icons@13.21.0
 * (cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/), fill set to the brand
 * color. `color` is each vendor's brand color, used for the column's top bar.
 *
 * `category` replaces the name in the unnamed cut (CLAUDE.md: never name a
 * competitor in public copy), and `unnamed` overrides any cell that names one.
 */
export const COMPETITORS = [
	{
		name: 'Microsoft 365 Copilot',
		plan: 'Copilot add-on',
		logo: 'logos/microsoft.svg',
		color: '#0078D4',
		category: 'Office suite AI add-on',
		price: '$30',
		priceNote: 'per user / mo, paid yearly',
		needs: 'A Microsoft 365 plan',
		billing: 'Per user, annual commitment',
		builtFor: 'Microsoft 365 apps and documents',
		unnamed: { needs: 'An office suite plan', builtFor: 'Office apps and documents' },
	},
	{
		name: 'ChatGPT Business',
		plan: 'OpenAI · Standard seat',
		logo: 'logos/openai.svg',
		color: '#10A37F',
		category: 'General AI assistant',
		price: '$25',
		priceNote: 'per user / mo ($20 yearly)',
		needs: 'No other license',
		billing: 'Per seat. Premium seats $125',
		builtFor: 'General-purpose chat and writing',
	},
	{
		name: 'Claude Cowork',
		plan: 'Claude Team · Standard seat',
		logo: 'logos/claude.svg',
		color: '#D97757',
		category: 'Desktop AI assistant',
		price: '$25',
		priceNote: 'per seat / mo ($20 yearly)',
		needs: 'No other license',
		billing: 'Per seat. Premium seats $125',
		builtFor: 'General-purpose work and desktop tasks',
	},
	{
		name: 'Salesforce Agentforce',
		plan: 'Agentforce for Sales add-on',
		logo: 'logos/salesforce.png',
		color: '#00A1E0',
		category: 'CRM agent add-on',
		price: '$125',
		priceNote: 'per user / mo add-on',
		needs: 'A Salesforce CRM license',
		billing: 'Per user, or Flex Credits per action',
		builtFor: 'Workflows inside Salesforce CRM',
		unnamed: { needs: 'A license for that CRM', builtFor: 'Workflows inside one CRM' },
	},
];

/**
 * The wall of squares in the comparison: one published fact per square, each
 * from the COMPETITORS entries above, interleaved so the wall reads as a mix.
 * `unnamed` replaces any fact that names a product in the unnamed cut.
 */
const by = Object.fromEntries(COMPETITORS.map((c) => [c.name, c]));
const sq = (name, fact, unnamed) => {
	const c = by[name];
	return { vendor: c.name, logo: c.logo, color: c.color, category: c.category, fact, unnamed: unnamed ?? fact };
};
export const SQUARES = [
	sq('Microsoft 365 Copilot', '$30 / user / mo, paid yearly'),
	sq('ChatGPT Business', '$25 / user / mo, or $20 yearly'),
	sq('Salesforce Agentforce', '$125 / user / mo add-on'),
	sq('Claude Cowork', '$25 / seat / mo, or $20 yearly'),
	sq('Salesforce Agentforce', 'Requires a Salesforce CRM license', 'Requires a license for that CRM'),
	sq('ChatGPT Business', 'Premium seats $125'),
	sq('Microsoft 365 Copilot', 'Requires a Microsoft 365 plan', 'Requires an office suite plan'),
	sq('Salesforce Agentforce', 'Or Flex Credits, $500 per 100k', 'Or credits, $500 per 100k'),
	sq('Claude Cowork', 'Premium seats $125'),
	sq('Microsoft 365 Copilot', 'Annual commitment'),
	sq('ChatGPT Business', '2-seat minimum'),
	sq('Salesforce Agentforce', '20 credits an action'),
];

export const FOOTNOTE = {
	named: 'Published US list prices from each vendor’s pricing page, checked October 13, 2026. Monthly billing unless noted.',
	unnamed: 'Published US list prices of leading AI plans in each category, checked October 13, 2026. Monthly billing unless noted.',
};
