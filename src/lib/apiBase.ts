/**
 * Central API base URL helper for ClearAlert Web.
 * In development, Vite proxies /api -> http://localhost:3001.
 * In production (e.g. https://clearalert.umangraval.me/), set VITE_API_BASE
 * to your deployed Express backend URL.
 */
export function apiUrl(path: string): string {
  const base = String(import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
  return `${base}${path}`;
}
