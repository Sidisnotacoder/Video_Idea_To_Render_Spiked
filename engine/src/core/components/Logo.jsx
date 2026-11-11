import React from 'react';
import { C } from '../theme.js';

// static/spiked_logo.svg, split per glyph so the wordmark can assemble letter by letter.
const GLYPHS = [
	'M632 485H463Q450 444 412.5 422.0Q375 400 320 400Q268 400 236.5 418.5Q205 437 205 470Q205 497 227.5 516.0Q250 535 289 543L388 563Q433 572 462.0 579.5Q491 587 531.0 604.0Q571 621 594.5 641.5Q618 662 635.5 696.5Q653 731 653 775Q653 883 561.5 948.0Q470 1013 349 1013Q209 1013 122.0 947.5Q35 882 15 764H185Q213 875 353 875Q404 875 440.5 856.0Q477 837 477 796Q477 763 442.5 743.0Q408 723 342 709L254 691Q29 645 29 480Q29 410 75.5 359.0Q122 308 188.5 285.5Q255 263 330 263Q404 263 466.0 284.5Q528 306 574.5 357.5Q621 409 632 485Z',
	'M897 462V535Q922 493 968.0 471.5Q1014 450 1062 450Q1168 450 1233.5 525.5Q1299 601 1299.0 731.0Q1299 861 1233.5 937.0Q1168 1013 1062 1013Q1014 1013 968.0 991.5Q922 970 897 928V1175H732V462ZM1008 578Q955 578 922.0 615.0Q889 652 889.0 731.0Q889 810 922.0 847.5Q955 885 1008 885Q1060 885 1094.0 844.0Q1128 803 1128.0 731.0Q1128 659 1094.0 618.5Q1060 578 1008 578Z',
	'M1382 462H1548V1000H1382ZM1382 275H1547V407H1382Z',
	'M1666 275H1831V667L2012 462H2207L2015 668L2223 1000H2030L1903 788L1831 865V1000H1666Z',
	'M2657 831H2809Q2775 921 2701.0 967.0Q2627 1013 2541 1013Q2408 1013 2327.0 936.5Q2246 860 2246 728Q2246 602 2329.5 524.0Q2413 446 2534 446Q2667 446 2743.0 537.0Q2819 628 2811 773H2412Q2416 827 2451.5 856.0Q2487 885 2536 885Q2625 885 2657 831ZM2534 572Q2487 572 2453.5 597.0Q2420 622 2414 673H2647Q2645 624 2614.0 598.0Q2583 572 2534 572Z',
	'M3265 275H3430V1000H3265V928Q3240 970 3194.0 991.5Q3148 1013 3100 1013Q2994 1013 2928.5 937.0Q2863 861 2863.0 731.0Q2863 601 2928.5 525.5Q2994 450 3100 450Q3148 450 3194.0 471.5Q3240 493 3265 535ZM3154 578Q3102 578 3068.0 618.5Q3034 659 3034.0 731.0Q3034 803 3068.0 844.0Q3102 885 3154 885Q3207 885 3240.0 847.5Q3273 810 3273.0 731.0Q3273 652 3240.0 615.0Q3207 578 3154 578Z',
];

/**
 * The SpikedAI mark: red square, white stem + dot.
 * stem/dot: 0..1 build-in progress. `letters`: array of 0..1 per glyph (or one number for all).
 */
export const Logo = ({ height = 100, stem = 1, dot = 1, letters = 1, wordColor = '#f2f2f2', showWord = true, squareColor = C.logoRed, style }) => {
	const lt = (i) => (Array.isArray(letters) ? letters[i] ?? 0 : letters);
	const width = showWord ? (height * 460.9) / 100 : height;
	return (
		<svg width={width} height={height} viewBox={`0 0 ${showWord ? 460.9 : 100} 100`} style={{ display: 'block', overflow: 'visible', ...style }}>
			<defs>
				<clipPath id="spk-word-clip"><rect x="100" y="0" width="361" height="100" /></clipPath>
			</defs>
			<rect width="100" height="100" fill={squareColor} />
			<rect x="41" y="12" width="18" height={58 * stem} fill="white" />
			<rect x="41" y="76" width="18" height="12" fill="white" transform={`translate(50 82) scale(${dot}) translate(-50 -82)`} />
			{showWord && (
				<g clipPath="url(#spk-word-clip)">
					{GLYPHS.map((d, i) => (
						<g key={i} transform={`translate(0 ${(1 - lt(i)) * 105})`} opacity={lt(i) > 0 ? 1 : 0}>
							<g transform="translate(112,-14.71) scale(0.09)">
								<path d={d} fill={wordColor} />
							</g>
						</g>
					))}
				</g>
			)}
		</svg>
	);
};

/** Just the red-square mark at a given size. */
export const Mark = ({ size = 100, stem = 1, dot = 1, style, color }) => (
	<Logo height={size} stem={stem} dot={dot} showWord={false} squareColor={color} style={style} />
);
