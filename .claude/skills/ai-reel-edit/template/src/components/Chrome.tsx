import {COLOR, FONT, SIZE} from '../theme';
import {enterExit} from '../anim';

// Khung cố định: thanh coral ngắn + hairline ở đỉnh (xuất hiện suốt video)
export const TopAccent = () => (
  <>
    <div style={{position: 'absolute', left: SIZE.safeX, top: 98, width: 94, height: 6, background: COLOR.accent}} />
    <div
      style={{position: 'absolute', left: SIZE.safeX, right: SIZE.safeX, top: 122, height: 2, background: COLOR.hairline}}
    />
  </>
);

// Badge hook màu cam ở đầu video
export const HookBadge: React.FC<{text: string; from: number; to: number; t: number}> = ({text, from, to, t}) => {
  if (t < from || t >= to) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 196,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: FONT.badge,
        fontWeight: 800,
        fontSize: 38,
        lineHeight: 1.18,
        color: COLOR.badge,
        textTransform: 'uppercase',
        whiteSpace: 'pre-line',
        textShadow: '0 0 4px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.35)',
        ...enterExit(t, from, to),
        transform: 'none',
      }}
    >
      {text}
    </div>
  );
};
