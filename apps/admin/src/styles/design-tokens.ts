/**
 * SalonX Admin Design Tokens
 * Implementation of shared design system for Next.js/Shadcn UI
 */

// Note: In production, import from @salonx/shared-tokens package
// import { DesignTokens } from '@salonx/shared-tokens';

// For now, define locally to match shared tokens
export const colors = {
  // Primary Brand Colors
  primary: {
    DEFAULT: '#FA8C16',
    50: '#FFF7E6',
    100: '#FFE7BA',
    200: '#FFD591',
    300: '#FFC069',
    400: '#FFA940',
    500: '#FA8C16',
    600: '#D46B08',
    700: '#AD4E00',
    800: '#873800',
    900: '#612500',
    foreground: '#FFFFFF',
  },
  
  // Semantic Colors
  success: {
    DEFAULT: '#52C41A',
    light: '#95DE64',
    dark: '#389E0D',
  },
  
  warning: {
    DEFAULT: '#FAAD14',
    light: '#FFC53D',
    dark: '#D48806',
  },
  
  error: {
    DEFAULT: '#F5222D',
    light: '#FF4D4F',
    dark: '#CF1322',
  },
  
  info: {
    DEFAULT: '#1890FF',
    light: '#40A9FF',
    dark: '#096DD9',
  },
  
  // Neutral Colors
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#E8E8E8',
    300: '#D4D4D4',
    400: '#A3A3A3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
  },
  
  // Background & Surface
  background: '#FFFFFF',
  foreground: '#262626',
  card: '#FFFFFF',
  cardForeground: '#262626',
  popover: '#FFFFFF',
  popoverForeground: '#262626',
  
  // Borders
  border: '#D4D4D4',
  input: '#D4D4D4',
  ring: '#FA8C16',
  
  // Special Purpose
  muted: '#F5F5F5',
  mutedForeground: '#737373',
  accent: '#FFF7E6',
  accentForeground: '#FA8C16',
  destructive: '#F5222D',
  destructiveForeground: '#FFFFFF',
};

export const spacing = {
  0: '0',
  1: '0.25rem',  // 4px
  2: '0.5rem',   // 8px
  3: '0.75rem',  // 12px
  4: '1rem',     // 16px
  5: '1.25rem',  // 20px
  6: '1.5rem',   // 24px
  7: '1.75rem',  // 28px
  8: '2rem',     // 32px
  9: '2.25rem',  // 36px
  10: '2.5rem',  // 40px
  12: '3rem',    // 48px
  14: '3.5rem',  // 56px
  16: '4rem',    // 64px
  20: '5rem',    // 80px
  24: '6rem',    // 96px
};

export const borderRadius = {
  none: '0',
  sm: '0.125rem',   // 2px
  DEFAULT: '0.25rem', // 4px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  full: '9999px',
};

export const fontSize = {
  xs: ['0.75rem', { lineHeight: '1rem' }],      // 12px
  sm: ['0.875rem', { lineHeight: '1.25rem' }],  // 14px
  base: ['1rem', { lineHeight: '1.5rem' }],     // 16px
  lg: ['1.125rem', { lineHeight: '1.75rem' }],  // 18px
  xl: ['1.25rem', { lineHeight: '1.75rem' }],   // 20px
  '2xl': ['1.5rem', { lineHeight: '2rem' }],    // 24px
  '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
  '4xl': ['2.25rem', { lineHeight: '2.5rem' }],  // 36px
};

export const shadows = {
  xs: '0 1px 2px rgba(0, 0, 0, 0.04)',
  sm: '0 1px 3px rgba(0, 0, 0, 0.06)',
  DEFAULT: '0 1px 3px rgba(0, 0, 0, 0.06)',
  md: '0 2px 6px rgba(0, 0, 0, 0.08)',
  lg: '0 4px 12px rgba(0, 0, 0, 0.10)',
  xl: '0 8px 24px rgba(0, 0, 0, 0.12)',
  '2xl': '0 16px 48px rgba(0, 0, 0, 0.14)',
  none: 'none',
};

// CSS Variables for Shadcn UI integration
export const cssVariables = {
  light: {
    // Primary colors
    '--primary': '24 93% 53%', // #FA8C16 in HSL
    '--primary-foreground': '0 0% 100%',
    
    // Secondary colors  
    '--secondary': '0 0% 96.1%',
    '--secondary-foreground': '0 0% 9%',
    
    // Accent colors
    '--accent': '24 93% 95%', // Light orange
    '--accent-foreground': '24 93% 40%',
    
    // Destructive colors
    '--destructive': '357 89% 56%', // #F5222D in HSL
    '--destructive-foreground': '0 0% 100%',
    
    // Neutral colors
    '--background': '0 0% 100%',
    '--foreground': '0 0% 15%',
    '--card': '0 0% 100%',
    '--card-foreground': '0 0% 15%',
    '--popover': '0 0% 100%',
    '--popover-foreground': '0 0% 15%',
    
    // Muted colors
    '--muted': '0 0% 96.1%',
    '--muted-foreground': '0 0% 45.1%',
    
    // Border and input
    '--border': '0 0% 83.1%',
    '--input': '0 0% 83.1%',
    '--ring': '24 93% 53%', // Orange focus ring
    
    // Other
    '--radius': '0.5rem',
  },
  
  dark: {
    // Dark mode values (if needed)
    '--primary': '24 93% 53%',
    '--primary-foreground': '0 0% 100%',
    // ... other dark mode values
  },
};

// Typography configuration for Next.js
export const typography = {
  fontFamily: {
    sans: ['Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Meiryo', 'sans-serif'],
    mono: ['SF Mono', 'Consolas', 'Monaco', 'monospace'],
  },
  
  fontWeight: {
    thin: '100',
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
};

// Japanese formatting utilities
export const japaneseFormatting = {
  formatCustomerName: (family: string, given: string) => 
    `${family} ${given} 様`,
  
  formatDate: (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = ['日', '月', '火', '水', '木', '金', '土'][date.getDay()];
    return `${year}年${month}月${day}日(${weekday})`;
  },
  
  formatCurrency: (amount: number) => 
    `¥${amount.toLocaleString('ja-JP')}`,
  
  formatPhone: (phone: string) => 
    phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3'),
};

// Breakpoints for responsive design
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

// Animation durations
export const animation = {
  fast: '150ms',
  normal: '250ms',
  slow: '350ms',
  
  easing: {
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

export default {
  colors,
  spacing,
  borderRadius,
  fontSize,
  shadows,
  cssVariables,
  typography,
  japaneseFormatting,
  breakpoints,
  animation,
};