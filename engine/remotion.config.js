import { Config } from '@remotion/cli/config';

// Browser: Remotion downloads its own headless Chrome on first render.
// Set REMOTION_BROWSER (see .env.example) to use a specific executable instead.
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
// ProRes (the alpha renders) rejects a CRF, so only H.264 renders get one.
if (!process.argv.some((a) => a.includes('prores'))) Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setConcurrency(4);
Config.setEntryPoint('src/index.jsx');
// The pricing film's studio is real WebGL; software ANGLE is the backend that renders headless.
Config.setChromiumOpenGlRenderer('angle');
