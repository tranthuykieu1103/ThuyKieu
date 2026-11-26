import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import type {Edit} from './types';
import {Aroll, modeOf} from './components/Aroll';
import {Captions} from './components/Captions';
import {HookBadge, TopAccent} from './components/Chrome';
import {Background} from './scenes/Background';
import {SceneView} from './scenes/Scenes';
import {T} from './theme';
import {clamp01} from './anim';

export const Reel: React.FC<{edit: Edit}> = ({edit}) => {
  const frame = useCurrentFrame();
  const t = frame / edit.fps;
  const active = edit.scenes.filter((s) => t >= s.from && t < s.to);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* 1. Nền B-roll của scene không dùng A-roll toàn màn hình */}
      {active
        .filter((s) => !['full', 'dim'].includes(modeOf(s)))
        .map((s, i) => (
          <Background
            key={`bg${i}`}
            bg={'bg' in s ? s.bg : undefined}
            warm={s.type === 'imageCard'}
            opacity={Math.min(clamp01((t - s.from) / T.crossfade + 0.0001), clamp01((s.to - t) / T.crossfade))}
          />
        ))}
      {/* 2. A-roll: full / tối đi / PiP / ẩn, có chuyển động mượt giữa các trạng thái */}
      <Aroll edit={edit} t={t} />
      {/* 3. Nội dung scene (card, chữ, chart...) */}
      {active.map((s, i) => (
        <SceneView key={`sc${i}`} s={s} t={t} />
      ))}
      {/* 4. Khung cố định + badge hook */}
      <TopAccent />
      {edit.hookBadge && <HookBadge {...edit.hookBadge} t={t} />}
      {/* 5. Phụ đề karaoke */}
      <Captions words={edit.words} t={t} />
      {/* 6. Âm thanh phụ */}
      {edit.music && <Audio src={staticFile(edit.music.src)} volume={edit.music.volume ?? 0.08} loop />}
      {(edit.sfx ?? []).map((x, i) => (
        <Sequence key={`sfx${i}`} from={Math.round(x.at * edit.fps)}>
          <Audio src={staticFile(x.src)} volume={x.volume ?? 0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
