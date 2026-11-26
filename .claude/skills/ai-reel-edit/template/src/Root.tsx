import {Composition} from 'remotion';
import {Reel} from './Reel';
import {SIZE} from './theme';
import edit from '../public/edit.json';
import type {Edit} from './types';

const e = edit as unknown as Edit;

export const RemotionRoot = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={SIZE.W}
    height={SIZE.H}
    fps={e.fps}
    durationInFrames={Math.round(e.durationSec * e.fps)}
    defaultProps={{edit: e}}
  />
);
