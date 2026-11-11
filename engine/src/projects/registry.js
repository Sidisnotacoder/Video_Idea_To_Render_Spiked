/**
 * The only file Root.jsx reads. To add a project: create projects/<id>/index.js exporting
 * `compositions` (array of { id, component, width, height, fps, durationInFrames, defaultProps? })
 * and add it here. Projects must never import each other; shared code lives in src/core/.
 */
import { compositions as websiteFilms } from './website-films/index.js';
import { compositions as conciergeFilms } from './concierge-films/index.js';
import { compositions as logo } from './logo/index.js';
import { compositions as watchRubyWork } from './watch-ruby-work/index.js';
import { compositions as twoFridays } from './two-fridays/index.js';
// svf:imports (`svf new` adds projects here)

export const PROJECTS = [
	{ id: 'website-films', compositions: websiteFilms },
	{ id: 'concierge-films', compositions: conciergeFilms },
	{ id: 'logo', compositions: logo },
	{ id: 'watch-ruby-work', compositions: watchRubyWork },
	{ id: 'two-fridays', compositions: twoFridays },
	// svf:projects
];
