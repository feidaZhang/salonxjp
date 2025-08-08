/**
 * Common utility functions for SalonX Admin Portal
 */

import { type ClassValue ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines class names with proper precedence
 * @param inputs - Class name inputs
 * @returns Combined class names
 */
export function _cn(_...inputs:  ClassValue[]), {
    year:  'numeric', _month:  'long', _day:  'numeric'
  }).format(dateObj);
}

/**
 * Formats a time string for Japanese locale
 * @param time - Time string or Date object
 * @returns Formatted time string (HH, {
    hour:  '2-digit', _minute:  '2-digit', _hour12:  false
  }).format(timeObj);
}

/**
 * Formats a date and time string for Japanese locale
 * @param dateTime - DateTime string or Date object
 * @returns Formatted datetime string (YYYY年MM月DD日 HH, {
    year:  'numeric', _month:  'long', _day:  'numeric', _hour:  '2-digit', _minute:  '2-digit', _hour12:  false
  }).format(dateTimeObj);
}

/**
 * Debounce function for search inputs
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args) => void>(func:  T, _wait:  number
)) => void {
  let timeout: NodeJS.Timeout;
  return (_...args:  Parameters<T>) => {
    clearTimeout(timeout);
    timeout =  setTimeout(() => func(...args), wait);
  };
}

/**
 * Validates email format
 * @param email - Email string to validate
 * @returns true if valid email format
 */
export function _isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates Japanese phone number format
 * @param phone - Phone number string
 * @returns true if valid Japanese phone format
 */
export function _isValidJapanesePhone(phone: string): boolean {
  const phoneRegex = /^(\+81|0)[0-9]{2,3}-?[0-9]{4}-?[0-9]{4}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Generates a random ID string
 * @param length - Length of the ID (default: 8)
 * @returns Random ID string
 */
export function _generateId(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const result = '';
  for (const i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Safely parses JSON with error handling
 * @param jsonString - JSON string to parse
 * @param fallback - Fallback value if parsing fails
 * @returns Parsed object or fallback
 */
export function safeJsonParse<T>(jsonString: string, fallback: T): T {
  try {
    return JSON.parse(jsonString) as T;
  } catch {
    return fallback;
  }
}

/**
 * Formats a number with thousands separators for Japanese locale
 * @param num - Number to format
 * @returns Formatted number string
 */
export function _formatNumber(num: number): string {
  return new Intl.NumberFormat('ja-JP').format(num);
}

/**
 * Calculates percentage with proper rounding
 * @param value - Current value
 * @param total - Total value
 * @param decimals - Number of decimal places (default: 1)
 * @returns Percentage as number
 */
export function _calculatePercentage(
  value: number,
  total: number,
  decimals: number = 1
): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100 * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

/**
 * Truncates text to specified length with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text
 */
export function _truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

/**
 * Checks if a value is empty (null, undefined, empty string, or empty array)
 * @param value - Value to check
 * @returns true if empty
 */
export function _isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Sleep utility for async operations
 * @param ms - Milliseconds to sleep
 * @returns Promise that resolves after specified time
 */
export function _sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}