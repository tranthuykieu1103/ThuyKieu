import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import type {ArollMode, Edit, Scene} from '../types';
import {COLOR, SIZE, T} from '../theme';
import {clamp01, easeInOut, lerp} from '../anim';

type State = {x: number; y: number; w: number; h: number; r: number; b: number; op: number; dim: number};

const FULL: State = {x: 0, y: 0, w: SIZE.W, h: SIZE.H, r: 0, b: 0, op: 1, dim: 0};
const pip = (side: 'l' | 'r'): State => ({
  x: side === 'l' ? SIZE.pip.side : SIZE.W - SIZE.pip.side - SIZE.pip.w,
  y: SIZE.pip.top,
  w: SIZE.pip.w,
  h: SIZE.pip.h,
  r: SIZE.pip.radius,
  b: SIZE.pip.border,
  op: 1,
  dim: 0,
});

const DIM_SCENES = ['title', 'quote', 'bigText', 'keyword', 'steps', 'cta'];

export const modeOf = (s: Scene | undefined): ArollMode => {
  if (!s) return 'full';
  if (DIM_SCENES.includes(s.type)) return 'dim';
  if ('pip' in s && s.pip) return s.pip === 'tl' ? 'pip-tl' : 'pip-tr';
  if (s.type === 'ring' || s.type === 'chart') return 'pip-tl';
  if (s.type === 'imageCard') return 'pip-tr';
  return 'hidden';
};

const stateOf = (m: ArollMode): State => {
  switch (m) {
    case 'dim':
      return {...FULL, dim: 0.52};
    case 'pip-tl':
      return pip('l');
    case 'pip-tr':
      return pip('r');
    case 'hidden':
      return {...FULL, op: 0};
    default:
      return FULL;
  }
};

const sceneAt = (scenes: Scene[], t: number) => scenes.find((s) => t >= s.from && t < s.to);

const mix = (a: State, b: State, p: number): State => {
  // Khi một đầu là "hidden" thì giữ nguyên khung của đầu kia, chỉ đổi độ mờ (crossfade)
  const ga = a.op === 0 ? {...b, op: 0} : a;
  const gb = b.op === 0 ? {...a, op: 0} : b;
  return {
    x: lerp(ga.x, gb.x, p),
    y: lerp(ga.y, gb.y, p),
    w: lerp(ga.w, gb.w, p),
    h: lerp(ga.h, gb.h, p),
    r: lerp(ga.r, gb.r, p),
    b: lerp(ga.b, gb.b, p),
    op: lerp(ga.op, gb.op, p),
    dim: lerp(ga.dim, gb.dim, p),
  };
};

export const Aroll: React.FC<{edit: Edit; t: number}> = ({edit, t}) => {
  const {scenes} = edit;
  // Tìm ranh giới scene gần nhất đã qua -> nội suy trạng thái
  const bounds = Array.from(new Set(scenes.flatMap((s) => [s.from, s.to])))
    .filter((b) => b <= t)
    .sort((a, b) => b - a);
  let st = stateOf(modeOf(sceneAt(scenes, t)));
  for (const b of bounds) {
    const before = modeOf(sceneAt(scenes, b - 0.001));
    const after = modeOf(sceneAt(scenes, b + 0.001));
    if (before === after) continue;
    const isMove = before.startsWith('pip') || after.startsWith('pip');
    const dur = isMove && before !== 'hidden' && after !== 'hidden' ? T.pipMove : T.crossfade;
    if (t - b < dur) st = mix(stateOf(before), stateOf(after), easeInOut(clamp01((t - b) / dur)));
    break;
  }

  const zoom = (edit.zooms ?? []).find((z) => t >= z.from && t < z.to);
  const isPip = st.w < SIZE.W * 0.9;
  const scale = zoom && !isPip ? zoom.scale ?? 1.15 : 1;

  return (
    <AbsoluteFill style={{opacity: st.op}}>
      <div
        style={{
          position: 'absolute',
          left: st.x,
          top: st.y,
          width: st.w,
          height: st.h,
          borderRadius: st.r,
          overflow: 'hidden',
          boxShadow: st.b > 0.5 ? `0 0 0 ${st.b}px ${COLOR.blush}, 0 18px 50px rgba(0,0,0,0.55)` : undefined,
        }}
      >
        <OffthreadVideo
          src={staticFile(edit.aroll)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 35%',
            transform: `scale(${scale})`,
            transformOrigin: '50% 38%',
          }}
        />
        <AbsoluteFill style={{background: `rgba(0,0,0,${st.dim})`}} />
      </div>
    </AbsoluteFill>
  );
};
