import { existsSync } from 'node:fs';
import { Config } from '@remotion/cli/config';

// The cloud container ships Playwright's Chromium; use it there so Remotion
// doesn't download its own. On a laptop that path doesn't exist and Remotion
// fetches its headless Chrome on first render. REMOTION_BROWSER overrides both.
const CONTAINER_BROWSER = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const browser = process.env.REMOTION_BROWSER ?? (existsSync(CONTAINER_BROWSER) ? CONTAINER_BROWSER : null);
if (browser) Config.setBrowserExecutable(browser);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
// ProRes (the alpha renders) rejects a CRF, so only H.264 renders get one.
if (!process.argv.some((a) => a.includes('prores'))) Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setConcurrency(4);
Config.setEntryPoint('src/index.jsx');
// The pricing film's studio is real WebGL; software ANGLE is the backend that renders in the container.
Config.setChromiumOpenGlRenderer('angle');
