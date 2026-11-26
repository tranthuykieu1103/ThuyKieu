import type {Word} from '../types';
import {COLOR, FONT, SIZE} from '../theme';

// Phụ đề karaoke: chia "trang" 3-5 từ, từ đã đọc = trắng, từ khóa đã đọc = coral, chưa đọc = xám mờ
const MAX_WORDS = 5;
const MAX_CHARS = 24;

type Page = {words: Word[]; start: number; end: number};

export const buildPages = (words: Word[]): Page[] => {
  const pages: Page[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) pages.push({words: cur, start: cur[0].s, end: cur[cur.length - 1].e});
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const chars = cur.map((x) => x.w).join(' ').length + w.w.length + 1;
    if (cur.length && (cur.length >= MAX_WORDS || chars > MAX_CHARS || (prev && w.s - prev.e > 0.35))) flush();
    cur.push(w);
    if (/[.,!?…]$/.test(w.w) && cur.length >= 2) flush();
  });
  flush();
  return pages;
};

export const Captions: React.FC<{words: Word[]; t: number}> = ({words, t}) => {
  const pages = buildPages(words);
  const idx = pages.findIndex((p, i) => t >= p.start - 0.05 && t < (pages[i + 1]?.start ?? p.end + 0.4) - 0.05);
  if (idx < 0) return null;
  const page = pages[idx];
  return (
    <div
      style={{
        position: 'absolute',
        left: SIZE.safeX + 40,
        right: SIZE.safeX + 40,
        top: SIZE.captionY - SIZE.captionFont * 0.7,
        textAlign: 'center',
        fontFamily: FONT.serif,
        fontWeight: 700,
        fontSize: SIZE.captionFont,
        lineHeight: 1.25,
        textShadow: '0 2px 10px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.5)',
      }}
    >
      {page.words.map((w, i) => {
        const spoken = t >= w.s - 0.02;
        const color = spoken ? (w.hl ? COLOR.accent : COLOR.white) : COLOR.textDim;
        return (
          <span key={i} style={{color}}>
            {w.w}
            {i < page.words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </div>
  );
};
