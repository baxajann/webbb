// ===== FORMAT UTILITIES =====

/**
 * Format date to locale string
 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch { return '—'; }
}

/**
 * Format date with time
 */
export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch { return '—'; }
}

/**
 * Format date for input[type="datetime-local"]
 */
export function toInputDateTime(dateStr?: string | null): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch { return ''; }
}

/**
 * Format date for input[type="date"]
 */
export function toInputDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  } catch { return ''; }
}

/**
 * Check if date is overdue
 */
export function isOverdue(dateStr?: string | null): boolean {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

/**
 * Get days until date (negative = past)
 */
export function daysUntil(dateStr?: string | null): number {
  if (!dateStr) return 0;
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Format phone number
 */
export function formatPhoneNumber(phone?: string): string {
  return phone || '—';
}

/**
 * Format money (UZS)
 */
export function formatMoney(amount?: number | null): string {
  if (!amount && amount !== 0) return '—';
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'UZS',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format number with thousand separators
 */
export function formatNumber(n?: number | null): string {
  if (n === undefined || n === null) return '—';
  return new Intl.NumberFormat('ru-RU').format(n);
}

/**
 * Get relative time string
 */
export function fromNow(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин. назад`;
  if (hours < 24) return `${hours} ч. назад`;
  if (days < 7) return `${days} дн. назад`;
  return formatDate(dateStr);
}

/**
 * Priority label
 */
export function priorityLabel(p: number): string {
  const map: Record<number, string> = { 1: 'Низкий', 2: 'Обычный', 3: 'Средний', 4: 'Высокий', 5: 'Критический' };
  return map[p] || 'Обычный';
}

/**
 * Status label in Russian
 */
export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    available: 'Свободен',
    on_trip: 'В рейсе',
    maintenance: 'На ремонте',
    on_leave: 'В отпуске',
    inactive: 'Неактивен',
    new: 'Новая',
    in_progress: 'В обработке',
    completed: 'Завершена',
    cancelled: 'Отменена',
    scheduled: 'Запланирован',
    en_route: 'В пути',
    arrived: 'Прибыл',
    overdue: 'Просрочена',
  };
  return map[status] || status;
}

/**
 * Get trip duration string
 */
export function tripDuration(departure?: string | null, arrival?: string | null): string {
  if (!departure || !arrival) return '—';
  const diff = new Date(arrival).getTime() - new Date(departure).getTime();
  if (diff <= 0) return '—';
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  if (hours === 0) return `${minutes} мин`;
  if (minutes === 0) return `${hours} ч`;
  return `${hours} ч ${minutes} мин`;
}

/**
 * Combine classnames (minimal cn utility)
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
