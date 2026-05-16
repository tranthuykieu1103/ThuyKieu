// Tu dung (stopwords) tieng Viet + tieng Anh - loai bo khi dem tu khoa
const STOPWORDS = new Set(
  (
    'la cua va co khong cho den voi mot cac nhung nay do duoc tai vi nen ' +
    'thi ma ra vao len xuong rat qua cung se da dang con ai gi sao the ' +
    'minh ban toi em chi anh oi nhe nha a o u i e khi nhu hay tu ve theo ' +
    'the a an and or the to of in on for is are be this that it you we ' +
    'http https www com facebook fb post bai viet trang page'
  ).split(/\s+/)
);

// Cac nhom nhu cau khach hang + tu khoa nhan dien
const NEED_BUCKETS = [
  { key: 'gia', label: 'Hoi gia / bao gia', keywords: ['gia', 'bao nhieu', 'nhieu tien', 'gia bao', 'bao gia', 'price'] },
  { key: 'order', label: 'Dat hang / mua', keywords: ['dat hang', 'dat mua', 'order', 'mua', 'chot don', 'chot', 'lay'] },
  { key: 'ship', label: 'Van chuyen / giao hang', keywords: ['ship', 'giao hang', 'van chuyen', 'freeship', 'phi ship', 'cod'] },
  { key: 'tuvan', label: 'Tu van san pham', keywords: ['tu van', 'size', 'mau', 'chat lieu', 'con hang', 'het hang', 'mau sac'] },
  { key: 'khuyenmai', label: 'Khuyen mai / uu dai', keywords: ['sale', 'giam gia', 'khuyen mai', 'uu dai', 'voucher', 'qua tang'] },
  { key: 'lienhe', label: 'Lien he / inbox', keywords: ['inbox', 'ib', 'nhan tin', 'lien he', 'hotline', 'sdt', 'so dien thoai', 'zalo'] },
];

// Bo dau tieng Viet de so khop tu khoa de hon
function removeDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function toNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const n = parseInt(value.replace(/[^\d]/g, ''), 10);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

// Chuan hoa 1 post tu nhieu kieu field khac nhau cua Apify
function normalizePost(raw, index) {
  const text =
    raw.text || raw.message || raw.postText || raw.caption || raw.content || '';
  const likes = toNumber(
    raw.likes ?? raw.likesCount ?? raw.reactionsCount ?? raw.reactions
  );
  const comments = toNumber(raw.comments ?? raw.commentsCount);
  const shares = toNumber(raw.shares ?? raw.sharesCount);
  const time = raw.time || raw.timestamp || raw.date || raw.publishedTime || null;

  const rawComments = Array.isArray(raw.topComments)
    ? raw.topComments
    : Array.isArray(raw.comments)
      ? raw.comments
      : [];
  const commentTexts = rawComments
    .map((c) => (typeof c === 'string' ? c : c.text || c.message || ''))
    .filter(Boolean);

  return {
    index: index + 1,
    text: String(text).trim(),
    likes,
    comments,
    shares,
    engagement: likes + comments + shares,
    time,
    url: raw.url || raw.postUrl || raw.link || '',
    commentTexts,
  };
}

function extractKeywords(texts, topN = 15) {
  const freq = new Map();
  for (const text of texts) {
    const words = removeDiacritics(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w) && !/^\d+$/.test(w));
    for (const w of words) {
      freq.set(w, (freq.get(w) || 0) + 1);
    }
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([word, count]) => ({ word, count }));
}

function analyzeNeeds(allTexts) {
  const joined = allTexts.map((t) => removeDiacritics(t).toLowerCase());
  return NEED_BUCKETS.map((bucket) => {
    let count = 0;
    for (const text of joined) {
      for (const kw of bucket.keywords) {
        if (text.includes(kw)) {
          count += 1;
          break;
        }
      }
    }
    return { label: bucket.label, count };
  })
    .filter((b) => b.count > 0)
    .sort((a, b) => b.count - a.count);
}

export function analyze(rawPosts) {
  const posts = rawPosts.map(normalizePost);
  const count = posts.length || 1;

  const totalLikes = posts.reduce((s, p) => s + p.likes, 0);
  const totalComments = posts.reduce((s, p) => s + p.comments, 0);
  const totalShares = posts.reduce((s, p) => s + p.shares, 0);
  const totalEngagement = totalLikes + totalComments + totalShares;

  const sortedByEngagement = [...posts].sort(
    (a, b) => b.engagement - a.engagement
  );
  const bestPost = sortedByEngagement[0] || null;
  const worstPost = sortedByEngagement[sortedByEngagement.length - 1] || null;

  // Tat ca van ban (post + comment) dung de phan tich nhu cau
  const allTexts = [];
  for (const p of posts) {
    if (p.text) allTexts.push(p.text);
    allTexts.push(...p.commentTexts);
  }

  // Dem cau hoi (dau ? cho thay khach dang thac mac/can tu van)
  const questionCount = allTexts.filter((t) => t.includes('?')).length;

  return {
    posts,
    summary: {
      postCount: posts.length,
      totalLikes,
      totalComments,
      totalShares,
      totalEngagement,
      avgLikes: Math.round(totalLikes / count),
      avgComments: Math.round(totalComments / count),
      avgShares: Math.round(totalShares / count),
      avgEngagement: Math.round(totalEngagement / count),
      questionCount,
    },
    bestPost,
    worstPost,
    keywords: extractKeywords(allTexts),
    needs: analyzeNeeds(allTexts),
  };
}
