import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Doc file .env (neu co) ma khong can dependency ngoai
function loadDotEnv() {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadDotEnv();

export const ROOT_DIR = rootDir;

export function getApifyToken() {
  const token = process.env.APIFY_API_TOKEN;
  if (!token || token.includes('xxxx')) {
    throw new Error(
      'Khong tim thay APIFY_API_TOKEN.\n' +
        'Hay tao file .env tu .env.example va dien token Apify cua ban.'
    );
  }
  return token;
}
