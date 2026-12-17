/**
 * Mock whiteboard content (illustrative scenario: no real company, account or customer). Every card's shape follows the
 * renderer's own sample data, Spiked-AI-Tavus origin/main whiteboard-renderer/src/fixtures/cards.ts, i.e. what Ruby sends with
 * canvas_show_text (title + markdown body) and canvas_show_chart (title, chart_type, data, x_label, y_label).
 */
export const NOTE = {
	title: 'Pilot scope',
	body: [
		"Let's keep the pilot to **two teams** for the first month.",
		'We can widen it once the feedback loop is working.',
	],
};

export const TABLE = {
	title: 'Who owns each layer',
	head: ['Layer', 'Owner', 'Status'],
	rows: [
		['Infrastructure', 'Platform team', 'Live'],
		['Models', 'ML team', 'In review'],
		['Security', 'Security team', 'Live'],
		['Context', 'Data team', 'Planned'],
		['Feedback loops', 'Product', 'Planned'],
	],
};

export const KPIS = {
	title: 'Q4 at a glance',
	intro: 'Strong quarter, with churn the one thing to watch.',
	tiles: [['$4.2M', 'Q4 revenue'], ['38%', 'churn'], ['12 days', 'time to close'], ['94', 'NPS']],
	outro: 'Churn is driven mostly by the two smallest plans.',
};

export const MINUTES = {
	title: 'Meeting minutes',
	intro: 'Recap of the architecture review.',
	summary: 'Three layers, with one security gateway in front of the models. Where EU data lives is still open.',
	decisions: ['One security gateway in front of the models', 'Separate serving from the data layer'],
	questions: ['Which region should EU data live in?', 'Who owns labelling for feedback?'],
	steps: [
		{ text: 'Share region requirements', owner: 'Priya', due: 'Friday' },
		{ text: 'Draft the gateway design', owner: 'Daniel', due: 'Next week' },
	],
	risks: ['Extra latency from the gateway hop'],
};

/** The diagram before and after "add a security layer between the gateway and the models". `new` boxes pulse green. */
export const DIAGRAM_V1 = {
	title: 'Reference architecture',
	layers: [
		{ name: 'Edge', node: 'API Gateway' },
		{ name: 'Models', node: 'LLM Service' },
		{ name: 'Infrastructure', node: 'Database', db: true },
	],
};
export const DIAGRAM_V2 = {
	title: 'Reference architecture',
	layers: [
		{ name: 'Edge', node: 'API Gateway' },
		{ name: 'Security', node: 'Auth and Policy', new: true },
		{ name: 'Models', node: 'LLM Service' },
		{ name: 'Infrastructure', node: 'Database', db: true },
	],
};

export const BAR = {
	title: 'Pipeline',
	data: [['Qualified', 18], ['Demo', 11], ['Proposal', 7], ['Closed', 4]],
	x: 'Stage',
	y: 'Count',
};

export const LINE = {
	title: 'Weekly active users',
	data: [['W1', 1240], ['W2', 1810], ['W3', 2650], ['W4', 2480], ['W5', 3320], ['W6', 4105]],
	x: 'Week',
	y: 'Users',
};

export const PIE = {
	title: 'Where the budget goes',
	data: [['Infrastructure', 42], ['Models', 28], ['Security', 14], ['Context', 11], ['Feedback loops', 5]],
};
