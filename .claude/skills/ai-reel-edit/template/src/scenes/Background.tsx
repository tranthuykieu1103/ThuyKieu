import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
import {COLOR} from '../theme';

// Nền cho scene B-roll: stock footage/ảnh tối đi ~65% + gradient; không có file -> gradient tối
export const Background: React.FC<{bg?: string; warm?: boolean; opacity: number}> = ({bg, warm, opacity}) => {
  const isVideo = bg && /\.(mp4|mov|webm)$/i.test(bg);
  const fallback = warm
    ? `radial-gradient(circle at 28% 38%, #3b1c18 0%, ${COLOR.bgWarm} 62%, #0b0809 100%)`
    : `linear-gradient(180deg, #0d1018 0%, ${COLOR.bgDark} 55%, #141018 100%)`;
  return (
    <AbsoluteFill style={{opacity, background: fallback}}>
      {bg && (
        <AbsoluteFill style={{filter: 'brightness(0.36) saturate(0.85)'}}>
          {isVideo ? (
            <OffthreadVideo src={staticFile(bg)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : (
            <Img src={staticFile(bg)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          )}
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.45) 100%)'}}
      />
    </AbsoluteFill>
  );
};
