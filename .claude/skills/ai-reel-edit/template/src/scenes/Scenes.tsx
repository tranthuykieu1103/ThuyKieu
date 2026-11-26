import {Img, staticFile} from 'remotion';
import type {Scene} from '../types';
import {COLOR, FONT, SIZE} from '../theme';
import {clamp01, easeInOut, easeOut, enterExit, reveal} from '../anim';

const serif = (size: number, weight = 700, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: FONT.serif,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.08,
  color: COLOR.white,
  ...extra,
});
const mono = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: FONT.mono,
  fontSize: size,
  letterSpacing: '0.22em',
  textTransform: 'uppercase',
  color: COLOR.muted,
  ...extra,
});
const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});

// Dải mờ ngang phía sau chữ (dùng cho title / quote / cta)
const Band: React.FC<{top: number; height: number; children: React.ReactNode}> = ({top, height, children}) => (
  <div
    style={abs({
      left: 48,
      right: 48,
      top,
      height,
      background: 'rgba(22,22,26,0.38)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
    })}
  >
    {children}
  </div>
);

export const SceneView: React.FC<{s: Scene; t: number}> = ({s, t}) => {
  const anim = enterExit(t, s.from, s.to);
  const local = t - s.from;

  switch (s.type) {
    case 'title':
      return (
        <div style={{...abs({inset: 0}), ...anim}}>
          <Band top={680} height={440}>
            {s.lines.map((l, i) => (
              <div
                key={i}
                style={{
                  ...serif(112, 700, {
                    fontStyle: l.italic ? 'italic' : 'normal',
                    color: l.italic ? COLOR.blush : COLOR.white,
                    fontSize: l.italic ? 120 : 112,
                  }),
                  ...reveal(t, l.at),
                }}
              >
                {l.text}
              </div>
            ))}
          </Band>
        </div>
      );

    case 'quote':
      return (
        <div style={{...abs({inset: 0}), ...anim}}>
          <Band top={800} height={330}>
            <div style={serif(110, 700, {color: COLOR.blush, height: 60, lineHeight: 1})}>”</div>
            <div style={serif(58, 400, {fontStyle: 'italic', color: COLOR.blush, lineHeight: 1.3, padding: '0 40px'})}>
              {s.text}
            </div>
          </Band>
        </div>
      );

    case 'bigText':
      return (
        <div style={{...abs({left: 170, right: 170, top: 830, textAlign: 'center'}), ...anim}}>
          <div style={serif(84, 700, {lineHeight: 1.2, textShadow: '0 3px 14px rgba(0,0,0,0.6)'})}>{s.text}</div>
        </div>
      );

    case 'keyword':
      return (
        <div style={{...abs({left: 0, right: 0, top: 860, textAlign: 'center'}), ...anim}}>
          <span style={serif(96, 700, {fontStyle: 'italic', background: COLOR.tagBg, padding: '2px 26px 10px'})}>
            {s.tag}
          </span>
          {s.sub && (
            <div style={mono(30, {color: 'rgba(255,255,255,0.9)', letterSpacing: '0.08em', textTransform: 'none', marginTop: 26})}>
              {s.sub}
            </div>
          )}
        </div>
      );

    case 'steps':
      return (
        <div style={{...abs({left: 110, top: 540}), ...anim}}>
          <div style={serif(54, 700)}>{s.title}</div>
          {s.items.map((it, i) => (
            <div key={i} style={{display: 'flex', gap: 30, marginTop: 50, ...reveal(t, it.at)}}>
              <div style={{width: 14, height: 14, background: COLOR.blush, marginTop: 14}} />
              <div>
                {it.meta && <div style={mono(24, {letterSpacing: '0.04em', textTransform: 'none'})}>{it.meta}</div>}
                <div style={serif(46, 400, {letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.82)', marginTop: 8})}>
                  {it.text}
                </div>
                <div style={{width: 2, height: 110, background: COLOR.hairline, marginTop: 18, marginLeft: -36}} />
              </div>
            </div>
          ))}
        </div>
      );

    case 'cta': {
      const bounce = Math.sin(local * 5) * 6;
      return (
        <div style={{...abs({inset: 0}), ...anim}}>
          <Band top={720} height={480}>
            <div style={serif(86, 700, {lineHeight: 1.12, padding: '0 50px'})}>{s.title}</div>
            {s.sub && <div style={serif(40, 400, {marginTop: 34, color: 'rgba(255,255,255,0.88)'})}>{s.sub}</div>}
            <div style={{...mono(30, {letterSpacing: '0.9em', color: COLOR.white}), marginTop: 50, transform: `translateY(${bounce}px)`}}>
              ↓↓↓
            </div>
          </Band>
        </div>
      );
    }

    case 'flow':
      return (
        <div style={{...abs({left: 0, right: 0, top: 760, display: 'flex', flexDirection: 'column', alignItems: 'center'}), ...anim}}>
          {s.boxes.map((b, i) => (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', ...reveal(t, b.at)}}>
              {i > 0 && <div style={serif(44, 400, {color: COLOR.muted, margin: '34px 0'})}>↓</div>}
              <div style={{...serif(52, 700), padding: '40px 34px', background: COLOR.boxBg, border: `2px solid ${COLOR.boxBorder}`, minWidth: 480, textAlign: 'center'}}>
                {b.text}
              </div>
            </div>
          ))}
        </div>
      );

    case 'ring': {
      const p = easeOut(clamp01(local / (s.countSec ?? 1.0)));
      const val = Math.round(s.value * p);
      const R = 200;
      const C = 2 * Math.PI * R;
      return (
        <div style={{...abs({inset: 0}), ...anim}}>
          <svg width={560} height={560} style={abs({left: 260, top: 620})} viewBox="0 0 560 560">
            <circle cx={280} cy={280} r={R} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={20} />
            <circle
              cx={280}
              cy={280}
              r={R}
              fill="none"
              stroke={COLOR.blush}
              strokeWidth={20}
              strokeLinecap="round"
              strokeDasharray={`${C * (val / 100)} ${C}`}
              transform="rotate(-90 280 280)"
              style={{filter: 'drop-shadow(0 0 14px rgba(248,220,210,0.35))'}}
            />
          </svg>
          <div style={{...abs({left: 0, right: 0, top: 840, textAlign: 'center'}), ...serif(128, 700)}}>{val}%</div>
          {s.label && <div style={{...abs({left: 0, right: 0, top: 1215, textAlign: 'center'}), ...mono(20, {letterSpacing: '0.45em'})}}>{s.label}</div>}
        </div>
      );
    }

    case 'imageCard':
      return (
        <div style={{...abs({left: 194, top: 655, width: 692, height: 685}), ...anim}}>
          <div style={{width: '100%', height: '100%', borderRadius: 18, overflow: 'hidden', boxShadow: `0 0 0 5px ${COLOR.blush}, 0 30px 80px rgba(0,0,0,0.6)`, position: 'relative'}}>
            <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + 0.04 * clamp01(local / 4)})`}} />
            {s.caption && (
              <div style={{...abs({left: 0, right: 0, bottom: 0, padding: '120px 40px 46px', textAlign: 'center', background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 100%)'}), ...serif(46, 700, {lineHeight: 1.15})}}>
                {s.caption}
              </div>
            )}
          </div>
        </div>
      );

    case 'grid':
      return (
        <div style={{...abs({inset: 0}), ...anim}}>
          {s.title && <div style={{...abs({left: 0, right: 0, top: 470, textAlign: 'center'}), ...serif(48, 700)}}>{s.title}</div>}
          <div style={abs({left: 88, right: 88, top: 615, height: 2, background: COLOR.hairline})} />
          {s.items.map((it, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            return (
              <div key={i} style={{...abs({left: col ? 590 : 110, top: 690 + row * 262}), ...reveal(t, it.at ?? s.from + 0.1 + i * 0.15)}}>
                <div style={serif(88, 700)}>{it.big}</div>
                {it.small && <div style={{...mono(19), marginTop: 22}}>{it.small}</div>}
                {col === 0 && <div style={abs({left: -22, width: 470, top: 205, height: 2, background: COLOR.hairline})} />}
              </div>
            );
          })}
        </div>
      );

    case 'versus':
      return (
        <div style={{...abs({inset: 0}), ...anim}}>
          <div style={abs({left: SIZE.safeX, right: SIZE.safeX, top: 455, height: 2, background: COLOR.hairline})} />
          <div style={{...abs({left: SIZE.safeX, top: 530}), ...serif(92, 700, {letterSpacing: '0.13em', color: 'rgba(255,255,255,0.8)'})}}>{s.a}</div>
          <div style={{...abs({left: 0, right: 0, top: 748, textAlign: 'center'}), ...mono(24, {letterSpacing: '0.1em', textTransform: 'none'})}}>{s.vs ?? 'vs'}</div>
          <div style={abs({left: SIZE.safeX, right: SIZE.safeX, top: 818, height: 2, background: COLOR.hairline})} />
          <div style={{...abs({left: SIZE.safeX, top: 890}), ...serif(92, 700, {letterSpacing: '0.13em', color: 'rgba(255,255,255,0.8)'}), ...reveal(t, s.from + 0.6)}}>{s.b}</div>
        </div>
      );

    case 'chart': {
      const p = easeInOut(clamp01((local - 0.2) / 1.3));
      const down = (s.direction ?? 'down') === 'down';
      const path = down ? 'M 100 870 C 420 880, 700 1060, 975 1220' : 'M 100 1220 C 420 1210, 700 1030, 975 870';
      const L = 1000;
      const end = down ? [975, 1220] : [975, 870];
      return (
        <div style={{...abs({inset: 0}), ...anim}}>
          <div style={{...abs({left: 56, top: 650}), ...serif(64, 700)}}>{s.title}</div>
          <svg width={1080} height={1920} style={abs({left: 0, top: 0})}>
            <path d="M 82 810 L 82 1245 L 1080 1245" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
            <path d={path} pathLength={L} fill="none" stroke={COLOR.blush} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${L * p} ${L}`} style={{filter: 'drop-shadow(0 0 10px rgba(248,220,210,0.5))'}} />
            {p > 0.98 && <circle cx={end[0]} cy={end[1]} r={11} fill="#fff" style={{filter: 'drop-shadow(0 0 14px #fff)'}} />}
          </svg>
        </div>
      );
    }
    default:
      return null;
  }
};
