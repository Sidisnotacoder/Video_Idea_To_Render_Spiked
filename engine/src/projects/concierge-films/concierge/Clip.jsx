import React from 'react';
import { Audio, Freeze, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { SRC } from './timing.js';

/**
 * One screen recording shown through a crop. `view` is the source rectangle
 * (in the recording's 752×480 pixels) that fills the `w`×`h` box. Plays from
 * `startFrom` (source frames) and holds the last frame once the recording runs
 * out, or once it reaches `hold` (source frames): then the picture holds while
 * the voice carries on (the recordings zoom into the UI, which empties a crop
 * aimed at the Concierge).
 */
export const Clip = ({ src, w, h, view, startFrom = 0, length, hold = length, volume = 0, duration }) => {
	const s = w / view.w;
	const left = -view.x * s;
	const top = -view.y * s;
	const avail = Math.max(1, length - startFrom - 1);
	const shown = Math.max(1, Math.min(hold, length) - startFrom - 1);
	const audible = volume !== 0;
	const split = audible && shown < avail;
	const video = (muted) => (
		<OffthreadVideo
			src={staticFile(src)}
			startFrom={startFrom}
			muted={muted}
			volume={volume}
			style={{ position: 'absolute', left, top, width: SRC.w * s, height: SRC.h * s, maxWidth: 'none' }}
		/>
	);
	return (
		<div style={{ position: 'absolute', inset: 0, overflow: 'hidden', width: w, height: h }}>
			<Sequence durationInFrames={Math.min(shown, duration ?? shown)} layout="none">
				{video(!audible || split)}
			</Sequence>
			{(duration ?? 0) > shown && (
				<Sequence from={shown} layout="none">
					<Freeze frame={shown - 1}>{video(true)}</Freeze>
				</Sequence>
			)}
			{split && (
				<Sequence durationInFrames={Math.min(avail, duration ?? avail)} layout="none">
					<Audio src={staticFile(src)} startFrom={startFrom} volume={volume} />
				</Sequence>
			)}
		</div>
	);
};
