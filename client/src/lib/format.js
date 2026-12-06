export const money = (v) => (v === 0 ? 'Free' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v));

export const compact = (n) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);

export const number = (n) => new Intl.NumberFormat('en-US').format(n || 0);

export function duration(min) {
  if (!min) return '0m';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${m ? `${m}m` : ''}`.trim() : `${m}m`;
}

const toDate = (s) => new Date(s.includes('T') ? s : `${s.replace(' ', 'T')}Z`);

export function date(s) {
  if (!s) return '';
  return toDate(s).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function ago(s) {
  if (!s) return '';
  const diff = (Date.now() - toDate(s).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`;
  return date(s);
}

export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export const levelFor = (xp) => {
  const level = Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
  const floor = (level - 1) ** 2 * 50;
  const ceil = level ** 2 * 50;
  return { level, progress: Math.round(((xp - floor) / (ceil - floor)) * 100), toNext: ceil - xp };
};
