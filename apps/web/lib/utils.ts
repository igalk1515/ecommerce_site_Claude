import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format agorot → "₪X.XX" */
export function formatPrice(agorot: number): string {
  return `₪${(agorot / 100).toFixed(2)}`;
}

/** Slugify Hebrew-safe */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u0590-\u05FF-]/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getOrderStatusLabel(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'ממתין לאישור',
    PAID: 'שולם',
    FULFILLED: 'נשלח',
    CANCELED: 'בוטל',
    REFUNDED: 'הוחזר',
  };
  return map[status] ?? status;
}

export function getOrderStatusColor(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PAID: 'bg-green-100 text-green-800',
    FULFILLED: 'bg-blue-100 text-blue-800',
    CANCELED: 'bg-red-100 text-red-800',
    REFUNDED: 'bg-gray-100 text-gray-800',
  };
  return map[status] ?? 'bg-gray-100 text-gray-800';
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('he-IL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
