/** The phone's own date as yyyy-MM-dd. The API uses it so a streak follows the person's day, not the server's. */
export function localDate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocalDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** The day after (or before, with a negative n) a yyyy-MM-dd date. */
export function addDays(s: string, n: number): string {
  const d = parseLocalDate(s);
  d.setDate(d.getDate() + n);
  return localDate(d);
}

export function longDate(s: string): string {
  return parseLocalDate(s).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

export function shortDate(s: string): string {
  return parseLocalDate(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function weekdayLetter(s: string): string {
  return parseLocalDate(s).toLocaleDateString(undefined, { weekday: 'narrow' });
}

/** "Today", "Yesterday", "3 days ago", or a date. */
export function relative(iso: string): string {
  const then = new Date(iso);
  const days = Math.round((startOfDay(new Date()).getTime() - startOfDay(then).getTime()) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return then.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: then.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function greeting(name?: string | null): string {
  const h = new Date().getHours();
  const part = h < 5 ? 'Peace to you' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const first = name?.trim().split(/\s+/)[0];
  return first && first !== 'Friend' ? `${part}, ${first}` : part;
}

/** "just now", "5 minutes ago", "3 hours ago", "yesterday", "4 days ago", or a date: for when something was posted. */
export function ago(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  if (minutes < 24 * 60) {
    const h = Math.floor(minutes / 60);
    return `${h} ${h === 1 ? 'hour' : 'hours'} ago`;
  }
  const r = relative(iso);
  return r === 'Yesterday' || r.endsWith('ago') ? r.toLowerCase() : r;
}
