// Tao bao cao HTML tu ket qua phan tich (file HTML doc lap, CSS nhung san)

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmt(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

function truncate(str, max = 220) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max) + '…' : s;
}

function barRow(label, value, max, color) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return `
    <div class="bar-row">
      <div class="bar-label" title="${esc(label)}">${esc(label)}</div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${pct}%;background:${color}"></div>
      </div>
      <div class="bar-value">${fmt(value)}</div>
    </div>`;
}

export function buildReport({ pageUrl, generatedAt, analysis }) {
  const { summary, posts, bestPost, keywords, needs } = analysis;

  const maxEngagement = Math.max(1, ...posts.map((p) => p.engagement));
  const postBars = posts
    .map((p) =>
      barRow(`Bài #${p.index}`, p.engagement, maxEngagement, 'var(--grad)')
    )
    .join('');

  const maxNeed = Math.max(1, ...needs.map((n) => n.count));
  const needBars = needs.length
    ? needs
        .map((n) => barRow(n.label, n.count, maxNeed, 'var(--accent)'))
        .join('')
    : '<p class="muted">Khong du du lieu van ban de phan tich nhu cau.</p>';

  const maxKw = Math.max(1, ...keywords.map((k) => k.count));
  const keywordTags = keywords.length
    ? keywords
        .map((k) => {
          const scale = 0.85 + (k.count / maxKw) * 0.9;
          return `<span class="tag" style="font-size:${scale.toFixed(2)}rem">${esc(
            k.word
          )} <b>${k.count}</b></span>`;
        })
        .join('')
    : '<p class="muted">Khong tim thay tu khoa noi bat.</p>';

  const postRows = posts
    .map((p) => {
      const link = p.url
        ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Xem bài</a>`
        : '—';
      return `
      <tr>
        <td class="num">#${p.index}</td>
        <td class="post-text">${esc(truncate(p.text)) || '<i>(không có nội dung văn bản)</i>'}</td>
        <td class="num">${fmt(p.likes)}</td>
        <td class="num">${fmt(p.comments)}</td>
        <td class="num">${fmt(p.shares)}</td>
        <td class="num strong">${fmt(p.engagement)}</td>
        <td class="num">${link}</td>
      </tr>`;
    })
    .join('');

  const bestBlock = bestPost
    ? `
    <div class="best">
      <div class="best-badge">★ Bài viết hiệu quả nhất</div>
      <p class="best-text">${esc(truncate(bestPost.text, 320)) || '<i>(không có nội dung văn bản)</i>'}</p>
      <div class="best-stats">
        <span>👍 ${fmt(bestPost.likes)} lượt thích</span>
        <span>💬 ${fmt(bestPost.comments)} bình luận</span>
        <span>🔁 ${fmt(bestPost.shares)} chia sẻ</span>
        <span class="strong">Tổng tương tác: ${fmt(bestPost.engagement)}</span>
      </div>
    </div>`
    : '';

  const recommendations = buildRecommendations(analysis);

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Báo cáo phân tích Facebook Page</title>
<style>
  :root{
    --grad:linear-gradient(90deg,#1877f2,#4dabf7);
    --accent:linear-gradient(90deg,#f76707,#ffa94d);
    --bg:#f0f2f5;--card:#fff;--ink:#1c1e21;--muted:#65676b;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
    background:var(--bg);color:var(--ink);line-height:1.55;padding:24px}
  .wrap{max-width:1040px;margin:0 auto}
  header{background:linear-gradient(135deg,#1877f2,#0a3d91);color:#fff;
    border-radius:16px;padding:32px;box-shadow:0 8px 24px rgba(24,119,242,.25)}
  header h1{font-size:1.7rem;margin-bottom:6px}
  header .sub{opacity:.9;font-size:.95rem;word-break:break-all}
  header .meta{margin-top:14px;font-size:.85rem;opacity:.8}
  section{background:var(--card);border-radius:16px;padding:24px;margin-top:20px;
    box-shadow:0 2px 10px rgba(0,0,0,.06)}
  h2{font-size:1.15rem;margin-bottom:16px;display:flex;align-items:center;gap:8px}
  h2::before{content:"";width:5px;height:20px;background:var(--grad);border-radius:3px}
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px}
  .kpi{background:linear-gradient(135deg,#f8f9ff,#eef3ff);border:1px solid #e3e9f7;
    border-radius:12px;padding:18px;text-align:center}
  .kpi .v{font-size:1.6rem;font-weight:700;color:#1877f2}
  .kpi .l{font-size:.82rem;color:var(--muted);margin-top:4px}
  .bar-row{display:flex;align-items:center;gap:12px;margin:9px 0}
  .bar-label{width:160px;font-size:.86rem;color:var(--muted);
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-shrink:0}
  .bar-track{flex:1;background:#eceef1;border-radius:8px;height:18px;overflow:hidden}
  .bar-fill{height:100%;border-radius:8px;transition:width .4s}
  .bar-value{width:64px;text-align:right;font-size:.85rem;font-weight:600}
  .best{background:linear-gradient(135deg,#fff7ed,#fff0e0);
    border:1px solid #ffd8a8;border-radius:12px;padding:18px}
  .best-badge{display:inline-block;background:#f76707;color:#fff;
    font-size:.78rem;font-weight:600;padding:4px 12px;border-radius:20px}
  .best-text{margin:10px 0;font-size:.95rem}
  .best-stats{display:flex;flex-wrap:wrap;gap:14px;font-size:.88rem;color:var(--muted)}
  .tags{display:flex;flex-wrap:wrap;gap:9px}
  .tag{background:#e7f0ff;color:#1877f2;border-radius:20px;
    padding:5px 13px;font-weight:500}
  .tag b{color:#0a3d91}
  table{width:100%;border-collapse:collapse;font-size:.86rem}
  th,td{padding:9px 10px;text-align:left;border-bottom:1px solid #eceef1}
  th{background:#f6f8fc;color:var(--muted);font-size:.8rem;text-transform:uppercase}
  .num{text-align:right;white-space:nowrap}
  .num.strong{font-weight:700;color:#1877f2}
  td.post-text{max-width:340px}
  a{color:#1877f2}
  .muted{color:var(--muted);font-size:.9rem}
  .recs li{margin:7px 0 7px 18px;font-size:.93rem}
  footer{text-align:center;color:var(--muted);font-size:.8rem;margin:26px 0 6px}
</style>
</head>
<body>
<div class="wrap">

  <header>
    <h1>📊 Báo cáo phân tích Facebook Page</h1>
    <div class="sub">${esc(pageUrl)}</div>
    <div class="meta">Phân tích ${summary.postCount} bài viết gần nhất · Tạo lúc ${esc(generatedAt)}</div>
  </header>

  <section>
    <h2>Tổng quan tương tác</h2>
    <div class="cards">
      <div class="kpi"><div class="v">${fmt(summary.totalEngagement)}</div><div class="l">Tổng tương tác</div></div>
      <div class="kpi"><div class="v">${fmt(summary.totalLikes)}</div><div class="l">Lượt thích</div></div>
      <div class="kpi"><div class="v">${fmt(summary.totalComments)}</div><div class="l">Bình luận</div></div>
      <div class="kpi"><div class="v">${fmt(summary.totalShares)}</div><div class="l">Chia sẻ</div></div>
      <div class="kpi"><div class="v">${fmt(summary.avgEngagement)}</div><div class="l">TB tương tác/bài</div></div>
      <div class="kpi"><div class="v">${fmt(summary.questionCount)}</div><div class="l">Câu hỏi của khách</div></div>
    </div>
  </section>

  <section>
    <h2>Tương tác theo từng bài viết</h2>
    ${postBars}
  </section>

  ${bestBlock ? `<section><h2>Điểm nhấn</h2>${bestBlock}</section>` : ''}

  <section>
    <h2>Nhu cầu khách hàng</h2>
    <p class="muted" style="margin-bottom:14px">Số bài viết / bình luận đề cập tới mỗi nhóm nhu cầu:</p>
    ${needBars}
  </section>

  <section>
    <h2>Từ khóa nổi bật</h2>
    <div class="tags">${keywordTags}</div>
  </section>

  <section>
    <h2>Gợi ý hành động</h2>
    <ul class="recs">${recommendations}</ul>
  </section>

  <section>
    <h2>Chi tiết ${summary.postCount} bài viết</h2>
    <table>
      <thead><tr>
        <th>#</th><th>Nội dung</th><th>Thích</th><th>Bình luận</th>
        <th>Chia sẻ</th><th>Tương tác</th><th>Link</th>
      </tr></thead>
      <tbody>${postRows}</tbody>
    </table>
  </section>

  <footer>Báo cáo được tạo tự động bởi công cụ Facebook Page Analytics · Dữ liệu từ Apify</footer>

</div>
</body>
</html>`;
}

function buildRecommendations(analysis) {
  const { summary, bestPost, needs } = analysis;
  const recs = [];

  if (bestPost && bestPost.text) {
    recs.push(
      `Bài viết #${bestPost.index} đạt tương tác cao nhất (${fmt(
        bestPost.engagement
      )}) — hãy sản xuất thêm nội dung tương tự về chủ đề này.`
    );
  }
  if (summary.avgComments < summary.avgLikes / 10 && summary.avgLikes > 0) {
    recs.push(
      'Tỷ lệ bình luận thấp so với lượt thích — nên thêm câu hỏi mở hoặc kêu gọi hành động để khuyến khích khách bình luận.'
    );
  }
  if (summary.questionCount > 0) {
    recs.push(
      `Có ${summary.questionCount} câu hỏi từ khách — cần phản hồi nhanh để tăng tỷ lệ chuyển đổi.`
    );
  }
  if (needs[0]) {
    recs.push(
      `Nhu cầu nổi bật nhất là "${needs[0].label}" — hãy chuẩn bị sẵn nội dung/kịch bản trả lời cho nhóm này.`
    );
  }
  if (needs.some((n) => n.label.includes('gia'))) {
    recs.push(
      'Khách hàng quan tâm tới giá — cân nhắc công khai bảng giá hoặc khoảng giá để giảm câu hỏi lặp lại.'
    );
  }
  if (summary.avgShares === 0) {
    recs.push(
      'Bài viết hầu như không được chia sẻ — thử thêm nội dung hữu ích, minigame hoặc ưu đãi khuyến khích chia sẻ.'
    );
  }
  if (!recs.length) {
    recs.push('Hiệu suất ổn định — tiếp tục duy trì tần suất đăng bài hiện tại.');
  }
  return recs.map((r) => `<li>${r}</li>`).join('');
}
