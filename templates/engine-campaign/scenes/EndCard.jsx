import React from 'react';
import { End } from '../../../core/kit/End.jsx';

/** The end card with the football sting. Props come from the cue sheet: { lines, sub, url, cutBeat }. */
export const EndCard = ({ p = {} }) => (
	<End url={p.url ?? 'spiked.ai'} lines={p.lines ?? ['YOUR LINE', 'GOES HERE.']} sub={p.sub ?? ''} cutBeat={p.cutBeat ?? 6.08} />
);
