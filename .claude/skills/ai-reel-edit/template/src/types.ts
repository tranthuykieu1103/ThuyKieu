export type Word = {w: string; s: number; e: number; hl?: boolean};

export type PipPos = 'tl' | 'tr';
// Cách hiển thị A-roll (cảnh quay người nói) trong từng scene
export type ArollMode = 'full' | 'dim' | 'pip-tl' | 'pip-tr' | 'hidden';

type Base = {from: number; to: number};

export type Scene = Base &
  (
    | {type: 'title'; lines: {text: string; italic?: boolean; at?: number}[]}
    | {type: 'quote'; text: string}
    | {type: 'bigText'; text: string}
    | {type: 'keyword'; tag: string; sub?: string}
    | {type: 'steps'; title: string; items: {meta?: string; text: string; at?: number}[]}
    | {type: 'cta'; title: string; sub?: string}
    | {type: 'flow'; boxes: {text: string; at?: number}[]; bg?: string}
    | {type: 'ring'; value: number; label?: string; countSec?: number; pip?: PipPos; bg?: string}
    | {type: 'imageCard'; src: string; caption?: string; pip?: PipPos; bg?: string}
    | {type: 'grid'; title?: string; items: {big: string; small?: string; at?: number}[]; bg?: string}
    | {type: 'versus'; a: string; b: string; vs?: string; bg?: string}
    | {type: 'chart'; title: string; direction?: 'up' | 'down'; pip?: PipPos; bg?: string}
    | {type: 'zoomFull'}
  );

export type Edit = {
  fps: number;
  durationSec: number;
  aroll: string; // file trong public/
  hookBadge?: {text: string; from: number; to: number};
  zooms?: {from: number; to: number; scale?: number}[];
  sfx?: {src: string; at: number; volume?: number}[];
  music?: {src: string; volume?: number};
  words: Word[];
  scenes: Scene[];
};
