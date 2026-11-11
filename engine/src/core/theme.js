/** Mirrors src/app.css tokens in spiked-landing-page-new (dark theme). */
export const C = {
	bg: '#080809',
	s1: '#0a0a0a',
	s2: '#121214',
	s3: '#18181b',
	s4: '#27272a',
	line: 'rgba(255,255,255,0.08)',
	line2: 'rgba(255,255,255,0.14)',
	text: '#ffffff',
	text2: '#a1a1aa',
	muted: '#52525b',
	faint: '#3f3f46',
	red: '#ef4444',
	redHover: '#dc2626',
	logoRed: '#ff1f3d',
	badgeRed: '#e8172c',
	cream: '#f7f3ec',
	creamLine: '#ddd6c9',
	ink: '#111111',
	green: '#10b981',
	amber: '#f59e0b',
	blue: '#3b82f6',
	cyan: '#22d3ee',
};

export const FONT = {
	sans: '"Inter", system-ui, sans-serif',
	mono: '"JetBrains Mono", ui-monospace, monospace',
};

/** `.monochrome` from app.css: white → pink → red gradient-clipped text. */
export const monochrome = {
	background: 'linear-gradient(180deg, #ffffff 0%, #fecaca 55%, #f87171 100%)',
	WebkitBackgroundClip: 'text',
	backgroundClip: 'text',
	WebkitTextFillColor: 'transparent',
	filter: 'drop-shadow(0 0 20px rgb(239 68 68 / .25))',
};

/** Light-theme `.monochrome` (for the cream hero card). */
export const monochromeLight = {
	background: 'linear-gradient(180deg, #111111 0%, #880000 55%, #ef4444 100%)',
	WebkitBackgroundClip: 'text',
	backgroundClip: 'text',
	WebkitTextFillColor: 'transparent',
};
