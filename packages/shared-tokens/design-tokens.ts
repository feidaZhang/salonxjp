/**
 * SalonX Shared Design Tokens
 * Unified design system tokens for Flutter and Next.js platforms
 * 和モダン (Wa-Modern) Design Philosophy
 */

export const DesignTokens = {
  colors: {
    // Primary Brand Colors - SalonX Orange
    primary: {
      50: '#FFF7E6',
      100: '#FFE7BA',
      200: '#FFD591',
      300: '#FFC069',
      400: '#FFA940',
      500: '#FA8C16', // Main brand orange
      600: '#D46B08',
      700: '#AD4E00',
      800: '#873800',
      900: '#612500',
      DEFAULT: '#FA8C16',
      light: '#FFA940',
      dark: '#D46B08',
    },
    
    // Neutral Colors - Warm Grays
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
    
    // Semantic Colors
    success: {
      DEFAULT: '#52C41A',
      light: '#95DE64',
      dark: '#389E0D',
      50: '#F6FFED',
      100: '#D9F7BE',
      500: '#52C41A',
    },
    
    warning: {
      DEFAULT: '#FAAD14',
      light: '#FFC53D',
      dark: '#D48806',
      50: '#FFFBE6',
      100: '#FFF1B8',
      500: '#FAAD14',
    },
    
    error: {
      DEFAULT: '#F5222D',
      light: '#FF4D4F',
      dark: '#CF1322',
      50: '#FFF1F0',
      100: '#FFCCC7',
      500: '#F5222D',
    },
    
    info: {
      DEFAULT: '#1890FF',
      light: '#40A9FF',
      dark: '#096DD9',
      50: '#E6F7FF',
      100: '#BAE7FF',
      500: '#1890FF',
    },
    
    // Background Colors
    background: {
      DEFAULT: '#FFFFFF',
      secondary: '#FAFAFA',
      tertiary: '#F5F5F5',
    },
    
    // Text Colors
    text: {
      primary: '#262626',
      secondary: '#525252',
      tertiary: '#737373',
      disabled: '#A3A3A3',
      inverse: '#FFFFFF',
    },
    
    // Border Colors
    border: {
      DEFAULT: '#D4D4D4',
      light: '#E8E8E8',
      dark: '#A3A3A3',
    },
    
    // Special Purpose Colors
    booking: {
      direct: '#1890FF',    // 直接予約
      online: '#52C41A',    // オンライン予約
      phone: '#722ED1',     // 電話予約
      walkIn: '#FA8C16',    // ウォークイン
    },
    
    service: {
      cut: '#8B7355',       // カット
      color: '#E17B47',     // カラー
      treatment: '#00A0B0', // トリートメント
      perm: '#CC527A',      // パーマ
      other: '#A8A7A7',     // その他
    },
    
    status: {
      new: '#1890FF',       // 新規
      progress: '#FA8C16',  // 進行中
      complete: '#52C41A',  // 完了
      cancelled: '#8C8C8C', // キャンセル
      error: '#F5222D',     // エラー
    },
    
    // POS Specific
    payment: {
      cash: '#52C41A',      // 現金
      card: '#1890FF',      // カード
      digital: '#722ED1',   // デジタル決済
    },
  },
  
  typography: {
    fontFamily: {
      primary: "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Meiryo', sans-serif",
      mono: "'SF Mono', 'Consolas', 'Monaco', monospace",
    },
    
    fontWeight: {
      thin: 100,
      light: 300,
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      black: 900,
    },
    
    // Font sizes for different platforms
    fontSize: {
      // Tablet sizes (Flutter)
      tablet: {
        displayLarge: '36px',
        displayMedium: '32px',
        displaySmall: '28px',
        headline: '24px',
        titleLarge: '22px',
        titleMedium: '20px',
        titleSmall: '18px',
        bodyLarge: '16px',
        bodyMedium: '14px',
        bodySmall: '12px',
        labelLarge: '14px',
        labelMedium: '12px',
        labelSmall: '11px',
      },
      
      // Web sizes (Next.js)
      web: {
        h1: '36px',
        h2: '32px',
        h3: '28px',
        h4: '24px',
        h5: '20px',
        h6: '18px',
        bodyLarge: '16px',
        body: '14px',
        small: '12px',
        tiny: '11px',
      },
    },
    
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
      loose: 2,
    },
  },
  
  spacing: {
    0: '0',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    7: '28px',
    8: '32px',
    9: '36px',
    10: '40px',
    12: '48px',
    14: '56px',
    16: '64px',
    20: '80px',
    24: '96px',
    28: '112px',
    32: '128px',
    
    // Semantic spacing
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
  },
  
  borderRadius: {
    none: '0',
    xs: '2px',
    sm: '4px',
    md: '6px',
    lg: '8px',
    xl: '12px',
    xxl: '16px',
    full: '9999px',
  },
  
  shadows: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.04)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.06)',
    md: '0 2px 6px rgba(0, 0, 0, 0.08)',
    lg: '0 4px 12px rgba(0, 0, 0, 0.10)',
    xl: '0 8px 24px rgba(0, 0, 0, 0.12)',
    xxl: '0 16px 48px rgba(0, 0, 0, 0.14)',
    
    // Semantic shadows
    card: '0 1px 3px rgba(0, 0, 0, 0.06)',
    cardHover: '0 2px 6px rgba(0, 0, 0, 0.08)',
    dropdown: '0 4px 12px rgba(0, 0, 0, 0.10)',
    modal: '0 16px 48px rgba(0, 0, 0, 0.14)',
  },
  
  animation: {
    duration: {
      instant: '0ms',
      fast: '150ms',
      normal: '250ms',
      slow: '350ms',
      slower: '500ms',
    },
    
    easing: {
      linear: 'linear',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },
  },
  
  breakpoints: {
    mobile: '428px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1440px',
    ultrawide: '1920px',
  },
  
  zIndex: {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
    toast: 1080,
  },
};

// Helper functions for cross-platform usage
export const getColor = (path: string): string => {
  const keys = path.split('.');
  let value: any = DesignTokens.colors;
  
  for (const key of keys) {
    value = value[key];
    if (!value) return '#000000';
  }
  
  return typeof value === 'string' ? value : value.DEFAULT || '#000000';
};

export const getSpacing = (size: keyof typeof DesignTokens.spacing): string => {
  return DesignTokens.spacing[size] || '0';
};

export const getShadow = (type: keyof typeof DesignTokens.shadows): string => {
  return DesignTokens.shadows[type] || 'none';
};

export const getBorderRadius = (size: keyof typeof DesignTokens.borderRadius): string => {
  return DesignTokens.borderRadius[size] || '0';
};

// Japanese formatting utilities
export const JapaneseFormatting = {
  formatCustomerName: (family: string, given: string): string => 
    `${family} ${given} 様`,
  
  formatDate: (date: Date): string => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = ['日', '月', '火', '水', '木', '金', '土'][date.getDay()];
    return `${year}年${month}月${day}日(${weekday})`;
  },
  
  formatTime: (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  },
  
  formatCurrency: (amount: number): string => 
    `¥${amount.toLocaleString('ja-JP')}`,
  
  formatPhone: (phone: string): string => 
    phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3'),
  
  formatPostalCode: (code: string): string =>
    code.replace(/(\d{3})(\d{4})/, '〒$1-$2'),
};

// Status messages in Japanese
export const JapaneseMessages = {
  loading: {
    default: '読み込み中...',
    saving: '保存中...',
    processing: '処理中...',
    connecting: '接続中...',
    syncing: '同期中...',
  },
  
  success: {
    saved: '保存しました',
    deleted: '削除しました',
    updated: '更新しました',
    completed: '完了しました',
  },
  
  error: {
    general: '申し訳ございません、エラーが発生しました',
    network: 'ネットワークエラーが発生しました',
    validation: '入力内容を確認してください',
    notFound: 'データが見つかりません',
  },
  
  validation: {
    required: 'この項目は必須です',
    invalidEmail: 'メールアドレスを確認してください',
    invalidPhone: '電話番号を確認してください',
    tooShort: 'もう少し長く入力してください',
    tooLong: '文字数が多すぎます',
  },
  
  empty: {
    noData: 'データがありません',
    noResults: '検索結果がありません',
    noCustomers: 'お客様が登録されていません',
    noAppointments: '予約がありません',
  },
};

export default DesignTokens;