import React from 'react';
import { getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { C } from '../theme.js';

/** Synthetic spectrum for when the score hasn't been generated: a lively, deterministic stand-in. */
const fakeSpectrum = (frame, n) =>
	Array.from({ length: n }, (_, i) => Math.max(0, 0.18 + 0.14 * Math.sin(frame / 4 + i * 0.9) * Math.cos(frame / 7 - i * 0.4)) * (1 - i / n));

/**
 * Spectrum of a film's score at the current global frame. `src` is a file in
 * public/ (default: the showreel's soundtrack.wav). Generated scores aren't in
 * git, so when the file is missing this falls back to a synthetic spectrum
 * instead of failing the render. The file check is fixed for a whole render,
 * so the hook below is always (or never) called.
 */
export const useSpectrum = (offset, n = 32, src = 'soundtrack.wav') => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const available = getStaticFiles().some((f) => f.name === src);
	// eslint-disable-next-line react-hooks/rules-of-hooks
	const audioData = available ? useAudioData(staticFile(src)) : null;
	if (!available) return fakeSpectrum(frame + offset, n);
	if (!audioData) return new Array(n).fill(0);
	return visualizeAudio({ fps, frame: frame + offset, audioData, numberOfSamples: n, optimizeFor: 'speed' });
};

/** Bar waveform synced to the soundtrack. */
export const Waveform = ({ offset, src, bars = 24, height = 40, width = 200, color = C.red, gap = 4, mirror = true }) => {
	const spec = useSpectrum(offset, 32, src);
	const w = (width - gap * (bars - 1)) / bars;
	return (
		<div style={{ display: 'flex', alignItems: 'center', gap, height, width }}>
			{Array.from({ length: bars }).map((_, i) => {
				const j = mirror ? Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2) : i / bars;
				const v = spec[Math.min(31, Math.floor(j * 14))] ?? 0;
				const h = Math.max(3, Math.min(1, Math.pow(v * 3.2, 0.6)) * height);
				return <div key={i} style={{ width: w, height: h, borderRadius: w, background: color }} />;
			})}
		</div>
	);
};
