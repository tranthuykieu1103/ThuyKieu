// Design tokens giải mã từ video gốc (đo pixel trên khung 576x1024, quy đổi ra 1080x1920).
// Font đóng gói offline (không cần mạng khi render) — đều hỗ trợ tiếng Việt.
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/400-italic.css';
import '@fontsource/playfair-display/700-italic.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/montserrat/800.css';
import {continueRender, delayRender} from 'remotion';

export const FONT = {
  serif: '"Playfair Display", serif', // chữ chính: tiêu đề, phụ đề, card
  mono: '"JetBrains Mono", monospace', // nhãn nhỏ: "GRAPHIC", "~15 phút", "DO CLAUDE AI TẠO RA"
  badge: 'Montserrat, sans-serif', // badge cam "VIDEO NÀY ĐƯỢC EDIT 100% BẰNG AI"
};

// Chờ font tải xong mới render frame (tránh frame đầu bị font mặc định)
if (typeof document !== 'undefined') {
  const handle = delayRender('Loading fonts', {timeoutInMilliseconds: 20000, retries: 3});
  let done = false;
  const finish = () => {
    if (!done) {
      done = true;
      continueRender(handle);
    }
  };
  setTimeout(finish, 8000); // dự phòng: không bao giờ treo render vì font
  const probe = 'Dùng AI để edit hàng loạt ỹ ặ';
  Promise.all([
    document.fonts.load(`400 50px "Playfair Display"`, probe),
    document.fonts.load(`700 50px "Playfair Display"`, probe),
    document.fonts.load(`italic 400 50px "Playfair Display"`, probe),
    document.fonts.load(`italic 700 50px "Playfair Display"`, probe),
    document.fonts.load(`400 50px "JetBrains Mono"`, probe),
    document.fonts.load(`800 50px Montserrat`, probe),
  ]).finally(finish);
}

export const COLOR = {
  accent: '#F4876F', // coral: thanh trên cùng, từ khóa trong phụ đề
  blush: '#F8DCD2', // hồng kem: chữ nghiêng nhấn, vòng %, đường chart, viền PiP
  white: '#FFFFFF',
  textDim: 'rgba(255,255,255,0.42)', // chữ phụ đề chưa đọc tới
  muted: 'rgba(255,255,255,0.55)', // nhãn mono
  tagBg: 'rgba(160,82,66,0.78)', // nền tag "Code-based" (#804840 sau khi trộn)
  badge: '#F88000', // cam badge hook
  bgDark: '#0F121D',
  bgWarm: '#1A0F10',
  hairline: 'rgba(255,255,255,0.16)',
  boxBg: 'rgba(10,10,14,0.55)',
  boxBorder: 'rgba(255,255,255,0.28)',
};

export const SIZE = {
  W: 1080,
  H: 1920,
  safeX: 66, // lề trái/phải
  captionY: 1485, // tâm dòng phụ đề (~77% chiều cao)
  captionFont: 50,
  pip: {w: 368, h: 460, top: 134, side: 54, radius: 22, border: 5},
};

export const T = {
  // thời lượng animation (giây)
  enter: 0.3,
  exit: 0.2,
  pipMove: 0.5,
  crossfade: 0.3,
};
