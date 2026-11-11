import { makeCaptions } from '../../core/Captions.jsx';
import lines from './lines.json';
import voIndex from './vo-index.json';
import { ASSETS } from './timing.js';

/** Burned-in captions (core/Captions.jsx) bound to this project's cues, lines and measured voice lengths. */
export const { Captions, captionsFor } = makeCaptions({ assets: ASSETS, lines: lines.lines, voIndex });
