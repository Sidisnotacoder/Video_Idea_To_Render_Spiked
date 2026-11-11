import React from 'react';
import { makeCampaign } from '../../core/Campaign.jsx';
import { HookText } from '../../core/kit/HookText.jsx';
import { Captions } from './Captions.jsx';
import { ASSETS } from './timing.js';
import { EndCard } from './scenes/EndCard.jsx';

/**
 * {{title}}: scenes over a living backdrop, placed by cues.json -> assets.<key> (written by `svf cues {{id}}` from
 * the real voice durations). The machinery (whips, drift, captions, audio) is core/Campaign.jsx. To add a scene:
 * write it in scenes/, register it here under the name cues.json uses, and (optionally) tune how it moves.
 */
const SCENES = { hook: HookText, end: EndCard };
const MOTION = {
	hook: { tin: 0, tout: 0, push: 0 },
	end: { tin: 0, tout: 0, push: 0 },
};

export const {{Id}} = makeCampaign({ assets: ASSETS, scenes: SCENES, motion: MOTION, namespace: '{{namespace}}', Captions });
