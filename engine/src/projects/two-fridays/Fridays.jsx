import React from 'react';
import { makeCampaign } from '../../core/Campaign.jsx';
import { HookText } from '../../core/kit/HookText.jsx';
import { Captions } from './Captions.jsx';
import { ASSETS } from './timing.js';
import { ForecastScene } from './scenes/ForecastScene.jsx';
import { CallScene } from './scenes/CallScene.jsx';
import { EmailScene } from './scenes/EmailScene.jsx';
import { ColleagueScene } from './scenes/ColleagueScene.jsx';
import { NoteScene } from './scenes/NoteScene.jsx';
import { RewindScene } from './scenes/RewindScene.jsx';
import { SplitScene } from './scenes/SplitScene.jsx';
import { SplitSceneV5 } from './scenes/SplitSceneV5.jsx';
import { SplitSceneV4 } from './scenes/SplitSceneV4.jsx';
import { TitleCard } from './scenes/TitleCard.jsx';
import { BumpEnd, EndCard } from './scenes/EndCards.jsx';

/**
 * One Two Fridays ad: scenes over a living backdrop, placed by cues.json -> assets.<key> (written by
 * `svf cues two-fridays` from the real voice durations). The machinery (whips, drift, captions, audio) is
 * core/Campaign.jsx; this file only says which scenes exist and how each one moves.
 */
const SCENES = { forecast: ForecastScene, call: CallScene, email: EmailScene, colleague: ColleagueScene, note: NoteScene, rewind: RewindScene, title: TitleCard, split: SplitScene, splitV4: SplitSceneV4, splitV5: SplitSceneV5, hook: HookText, end: EndCard, bump: BumpEnd };
const MOTION = {
	hook: { tin: 0, tout: 0, push: 0 },
	split: { tin: 0.3, tout: 0.3, push: 0.015 },
	splitV4: { tin: 0.3, tout: 0.3, push: 0.015 },
	splitV5: { tin: 0.3, tout: 0.3, push: 0.015 },
	rewind: { tin: 0, tout: 0, push: 0 },
	title: { tin: 0.15, tout: 0.3, push: 0.02 },
	end: { tin: 0, tout: 0, push: 0 },
	bump: { tin: 0.08, tout: 0, push: 0 },
	default: { tin: 0.42, tout: 0.42, push: 0.04 },
};

export const Fridays = makeCampaign({ assets: ASSETS, scenes: SCENES, motion: MOTION, namespace: 'fridays', Captions });
