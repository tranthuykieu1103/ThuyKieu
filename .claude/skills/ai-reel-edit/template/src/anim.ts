import {Easing, interpolate} from 'remotion';
import {T} from './theme';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

// Hiệu ứng vào/ra chuẩn của mọi card: fade + trượt lên 24px + scale 0.97 -> 1
export const enterExit = (t: number, from: number, to: number) => {
  const pIn = easeOut(clamp01((t - from) / T.enter));
  const pOut = clamp01((to - t) / T.exit);
  return {
    opacity: Math.min(pIn, pOut),
    transform: `translateY(${(1 - pIn) * 24}px) scale(${0.97 + 0.03 * pIn})`,
  };
};

// Một phần tử con xuất hiện tại thời điểm `at` (đồng bộ với lời nói)
export const reveal = (t: number, at: number | undefined, dur = 0.35) => {
  if (at === undefined) return {opacity: 1, transform: 'none'};
  const p = easeOut(clamp01((t - at) / dur));
  return {opacity: p, transform: `translateY(${(1 - p) * 18}px)`};
};

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export {interpolate};
