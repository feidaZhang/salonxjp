import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function _cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format date and time in Japanese format
 * @param date - Date to format
 * @returns Formatted Japanese date time string
 */
export function _formatJapaneseDateTime(date: Date): string {
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}
