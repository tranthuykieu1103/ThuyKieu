import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR } from './config.js';
import { fetchFacebookPosts, normalizePageUrl } from './apify.js';
import { analyze } from './analyzer.js';
import { buildReport } from './report.js';
import { getMockPosts } from './mock.js';

function parseArgs(argv) {
  const args = { page: '', limit: 10, mock: false };
  for (const a of argv) {
    if (a === '--mock') args.mock = true;
    else if (a.startsWith('--limit=')) args.limit = parseInt(a.slice(8), 10) || 10;
    else if (!a.startsWith('--')) args.page = a;
  }
  return args;
}

function slugify(str) {
  return String(str)
    .replace(/^https?:\/\/(www\.)?facebook\.com\//i, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 40) || 'page';
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.mock && !args.page) args.page = 'demo-page';

  if (!args.page) {
    console.log(
      'Cong cu phan tich Facebook Page\n\n' +
        'Cach dung:\n' +
        '  node src/index.js <ten-page-hoac-url> [--limit=10]\n' +
        '  node src/index.js --mock            (chay thu voi du lieu mau)\n\n' +
        'Vi du:\n' +
        '  node src/index.js https://www.facebook.com/highlandscoffee\n' +
        '  node src/index.js highlandscoffee --limit=10'
    );
    process.exit(args.mock ? 0 : 1);
  }

  const pageUrl = args.mock
    ? 'https://www.facebook.com/demo-page (DU LIEU MAU)'
    : normalizePageUrl(args.page);

  // ----- Buoc 1: Lay bai viet Facebook -----
  console.log('› Bước 1: Đang lấy bài viết Facebook...');
  let rawPosts;
  if (args.mock) {
    rawPosts = getMockPosts();
  } else {
    rawPosts = await fetchFacebookPosts(pageUrl, args.limit);
  }
  if (!rawPosts.length) {
    console.error('✗ Không lấy được bài viết nào. Kiểm tra lại tên page hoặc token.');
    process.exit(1);
  }
  console.log(`  ✓ Đã lấy ${rawPosts.length} bài viết.`);

  // ----- Buoc 2: Phan tich tuong tac & nhu cau khach hang -----
  console.log('› Bước 2: Đang phân tích tương tác và nhu cầu khách hàng...');
  const analysis = analyze(rawPosts);
  console.log(
    `  ✓ Tổng tương tác: ${analysis.summary.totalEngagement.toLocaleString('vi-VN')} ` +
      `· ${analysis.needs.length} nhóm nhu cầu được nhận diện.`
  );

  // ----- Buoc 3: Xuat bao cao HTML -----
  console.log('› Bước 3: Đang tạo báo cáo HTML...');
  const html = buildReport({
    pageUrl,
    generatedAt: new Date().toLocaleString('vi-VN'),
    analysis,
  });

  const outDir = path.join(ROOT_DIR, 'output');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `bao-cao-${slugify(args.page)}.html`);
  fs.writeFileSync(outFile, html, 'utf8');

  console.log(`  ✓ Báo cáo đã lưu tại: ${outFile}`);
  console.log('\nHoàn tất! Mở file HTML trên trình duyệt để xem báo cáo.');
}

main().catch((err) => {
  console.error('\n✗ Lỗi:', err.message);
  process.exit(1);
});
