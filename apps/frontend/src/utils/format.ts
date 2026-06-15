import dayjs from 'dayjs';

export function formatDateTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-';
}

export function formatDuration(durationMs?: number) {
  if (!durationMs) return '-';
  return `${Math.round(durationMs / 1000)}s`;
}
