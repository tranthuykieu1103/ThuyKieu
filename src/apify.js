import { getApifyToken } from './config.js';

const APIFY_BASE = 'https://api.apify.com/v2';
// Actor chinh thuc cua Apify de scrape bai viet Facebook page
const FACEBOOK_POSTS_ACTOR = 'apify~facebook-posts-scraper';

// Chuan hoa input thanh URL Facebook hop le
export function normalizePageUrl(input) {
  const value = String(input || '').trim();
  if (!value) throw new Error('Vui long nhap ten hoac URL cua Facebook page.');
  if (/^https?:\/\//i.test(value)) return value;
  // Cho phep nhap "@page" hoac "page"
  const slug = value.replace(/^@/, '');
  return `https://www.facebook.com/${slug}`;
}

// Goi Apify actor va doi ket qua (run-sync) - tra ve mang post
export async function fetchFacebookPosts(pageUrl, limit = 10) {
  const token = getApifyToken();
  const url =
    `${APIFY_BASE}/acts/${FACEBOOK_POSTS_ACTOR}/run-sync-get-dataset-items` +
    `?token=${encodeURIComponent(token)}`;

  const input = {
    startUrls: [{ url: pageUrl }],
    resultsLimit: limit,
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `Apify tra ve loi ${response.status} ${response.statusText}. ${detail.slice(0, 300)}`
    );
  }

  const items = await response.json();
  if (!Array.isArray(items)) {
    throw new Error('Du lieu tra ve tu Apify khong hop le.');
  }
  return items.slice(0, limit);
}
