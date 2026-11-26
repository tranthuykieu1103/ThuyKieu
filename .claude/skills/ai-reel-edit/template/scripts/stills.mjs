// Render nhanh nhiều khung hình để QA: node scripts/stills.mjs 1.6 8.5 27.5 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const secs = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.REMOTION_CHROME || null;
const comp = await selectComposition({serveUrl, id: 'Reel', browserExecutable});
for (const s of secs) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(s * comp.fps));
  const output = `out/still_${s.toFixed(2)}.png`;
  await renderStill({serveUrl, composition: comp, frame, output, browserExecutable});
  console.log('saved', output);
}
