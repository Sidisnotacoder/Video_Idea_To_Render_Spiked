import React from 'react';
import { Composition } from 'remotion';
import { PROJECTS } from './projects/registry.js';

export const Root = () => (
	<>
		{PROJECTS.flatMap((p) => p.compositions).map(({ id, component, width, height, fps, durationInFrames, defaultProps }) => (
			<Composition key={id} id={id} component={component} width={width} height={height} fps={fps} durationInFrames={durationInFrames} defaultProps={defaultProps} />
		))}
	</>
);
