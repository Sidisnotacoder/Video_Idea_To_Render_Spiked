import React from 'react';
import { Freeze, useCurrentFrame } from 'remotion';
import { FPS, warp } from './timing.js';

/**
 * Plays its children at source time: every useCurrentFrame() inside sees the
 * stage's own frame (cues.json seconds), while this wrapper's frame runs on
 * the short cut's clock. See `warp` in timing.js.
 */
export const Warped = ({ children }) => {
	const f = useCurrentFrame();
	return <Freeze frame={Math.round(warp(f / FPS) * FPS)}>{children}</Freeze>;
};
