/** Frosted dark panel: gradient fill, hairline border, top highlight, layered shadow. */
export const glass = (extra = {}) => ({
	background: 'linear-gradient(180deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.022) 36%), rgba(13,13,19,0.86)',
	border: '1px solid rgba(255,255,255,0.13)',
	boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), 0 50px 110px rgba(0,0,0,0.62), 0 10px 30px rgba(0,0,0,0.45)',
	...extra,
});

/** Linear mix. */
export const mix = (a, b, k) => a + (b - a) * k;
