import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns';

export function formatDate(date: string | Date, pattern = 'dd MMM yyyy, HH:mm'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? format(d, pattern) : '—';
}

export function formatRelative(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : '—';
}

export function toISOStart(date: string): string {
  return new Date(date + 'T00:00:00').toISOString();
}

export function toISOEnd(date: string): string {
  return new Date(date + 'T23:59:59').toISOString();
}
