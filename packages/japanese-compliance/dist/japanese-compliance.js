/**
 * Japanese Cultural Compliance Utilities
 *
 * Single source of truth for all Japanese cultural requirements in SalonXJP.
 * CRITICAL: Zero tolerance for non-compliant terminology.
 *
 * This module provides:
 * - Consolidated Japanese terminology
 * - Formatting utilities for all data types
 * - Cultural compliance validation
 * - Common Japanese data (prefectures, holidays)
 * - Timezone handling for Asia/Tokyo
 */
// =============================================================================
// JAPANESE TERMINOLOGY (MANDATORY COMPLIANCE)
// =============================================================================
export const JAPANESE_TERMS = {
    // Customer terminology (MANDATORY - NO EXCEPTIONS)
    customer: 'お客様',
    customers: 'お客様',
    // Forbidden terms that must never be used (ZERO TOLERANCE)
    forbiddenCustomerTerms: [
        'customer', 'client', 'user', 'users', 'clients', 'customers',
        '顧客', 'ユーザー', 'クライアント'
    ],
    // Business terminology
    business: {
        salon: 'サロン',
        staff: 'スタッフ',
        service: 'サービス',
        appointment: '予約',
        treatment: '施術',
        product: '商品',
        inventory: '在庫',
        sales: '売上',
        report: 'レポート',
        schedule: 'スケジュール',
        checkout: 'お会計',
        reception: '受付'
    },
    // UI text in polite Japanese
    ui: {
        loading: '読み込み中...',
        error: '申し訳ございません、エラーが発生しました',
        success: '正常に完了しました',
        save: '保存',
        cancel: 'キャンセル',
        edit: '編集',
        delete: '削除',
        search: '検索',
        add: '追加',
        back: '戻る',
        next: '次へ',
        previous: '前へ',
        confirm: '確認',
        taxIncluded: '税込',
        taxExcluded: '税抜',
        total: '合計',
        subtotal: '小計',
        discount: '割引',
        payment: 'お支払い',
        receipt: 'レシート',
        today: '本日',
        tomorrow: '明日',
        yesterday: '昨日',
        thisWeek: '今週',
        thisMonth: '今月',
        empty: 'データがありません',
        refresh: '更新',
        close: '閉じる',
        open: '開く',
        required: '必須',
        optional: '任意'
    },
    // Date and time formatting patterns
    dateFormat: 'YYYY年MM月DD日',
    timeFormat: 'HH:mm',
    dateTimeFormat: 'YYYY年MM月DD日 HH:mm',
    shortDateFormat: 'MM/DD',
    longDateFormat: 'YYYY年MM月DD日(ddd)',
    // Currency formatting
    currency: {
        symbol: '¥',
        format: 'ja-JP'
    },
    // Form validation messages
    validation: {
        required: 'この項目は必須です',
        invalidEmail: '正しいメールアドレスを入力してください',
        invalidPhone: '正しい電話番号を入力してください',
        tooShort: '文字数が足りません',
        tooLong: '文字数が多すぎます',
        invalidFormat: '正しい形式で入力してください',
        passwordMismatch: 'パスワードが一致しません'
    }
};
// =============================================================================
// JAPANESE PREFECTURES DATA
// =============================================================================
export const JAPANESE_PREFECTURES = [
    { code: '01', name: '北海道', region: '北海道' },
    { code: '02', name: '青森県', region: '東北' },
    { code: '03', name: '岩手県', region: '東北' },
    { code: '04', name: '宮城県', region: '東北' },
    { code: '05', name: '秋田県', region: '東北' },
    { code: '06', name: '山形県', region: '東北' },
    { code: '07', name: '福島県', region: '東北' },
    { code: '08', name: '茨城県', region: '関東' },
    { code: '09', name: '栃木県', region: '関東' },
    { code: '10', name: '群馬県', region: '関東' },
    { code: '11', name: '埼玉県', region: '関東' },
    { code: '12', name: '千葉県', region: '関東' },
    { code: '13', name: '東京都', region: '関東' },
    { code: '14', name: '神奈川県', region: '関東' },
    { code: '15', name: '新潟県', region: '中部' },
    { code: '16', name: '富山県', region: '中部' },
    { code: '17', name: '石川県', region: '中部' },
    { code: '18', name: '福井県', region: '中部' },
    { code: '19', name: '山梨県', region: '中部' },
    { code: '20', name: '長野県', region: '中部' },
    { code: '21', name: '岐阜県', region: '中部' },
    { code: '22', name: '静岡県', region: '中部' },
    { code: '23', name: '愛知県', region: '中部' },
    { code: '24', name: '三重県', region: '近畿' },
    { code: '25', name: '滋賀県', region: '近畿' },
    { code: '26', name: '京都府', region: '近畿' },
    { code: '27', name: '大阪府', region: '近畿' },
    { code: '28', name: '兵庫県', region: '近畿' },
    { code: '29', name: '奈良県', region: '近畿' },
    { code: '30', name: '和歌山県', region: '近畿' },
    { code: '31', name: '鳥取県', region: '中国' },
    { code: '32', name: '島根県', region: '中国' },
    { code: '33', name: '岡山県', region: '中国' },
    { code: '34', name: '広島県', region: '中国' },
    { code: '35', name: '山口県', region: '中国' },
    { code: '36', name: '徳島県', region: '四国' },
    { code: '37', name: '香川県', region: '四国' },
    { code: '38', name: '愛媛県', region: '四国' },
    { code: '39', name: '高知県', region: '四国' },
    { code: '40', name: '福岡県', region: '九州' },
    { code: '41', name: '佐賀県', region: '九州' },
    { code: '42', name: '長崎県', region: '九州' },
    { code: '43', name: '熊本県', region: '九州' },
    { code: '44', name: '大分県', region: '九州' },
    { code: '45', name: '宮崎県', region: '九州' },
    { code: '46', name: '鹿児島県', region: '九州' },
    { code: '47', name: '沖縄県', region: '沖縄' }
];
// =============================================================================
// JAPANESE NATIONAL HOLIDAYS 2024-2025
// =============================================================================
export const JAPANESE_HOLIDAYS_2024 = [
    { date: '2024-01-01', name: '元日' },
    { date: '2024-01-08', name: '成人の日' },
    { date: '2024-02-11', name: '建国記念の日' },
    { date: '2024-02-12', name: '建国記念の日 振替休日' },
    { date: '2024-02-23', name: '天皇誕生日' },
    { date: '2024-03-20', name: '春分の日' },
    { date: '2024-04-29', name: '昭和の日' },
    { date: '2024-05-03', name: '憲法記念日' },
    { date: '2024-05-04', name: 'みどりの日' },
    { date: '2024-05-05', name: 'こどもの日' },
    { date: '2024-05-06', name: 'こどもの日 振替休日' },
    { date: '2024-07-15', name: '海の日' },
    { date: '2024-08-11', name: '山の日' },
    { date: '2024-08-12', name: '山の日 振替休日' },
    { date: '2024-09-16', name: '敬老の日' },
    { date: '2024-09-22', name: '秋分の日' },
    { date: '2024-09-23', name: '秋分の日 振替休日' },
    { date: '2024-10-14', name: 'スポーツの日' },
    { date: '2024-11-03', name: '文化の日' },
    { date: '2024-11-04', name: '文化の日 振替休日' },
    { date: '2024-11-23', name: '勤労感謝の日' }
];
export const JAPANESE_HOLIDAYS_2025 = [
    { date: '2025-01-01', name: '元日' },
    { date: '2025-01-13', name: '成人の日' },
    { date: '2025-02-11', name: '建国記念の日' },
    { date: '2025-02-23', name: '天皇誕生日' },
    { date: '2025-02-24', name: '天皇誕生日 振替休日' },
    { date: '2025-03-20', name: '春分の日' },
    { date: '2025-04-29', name: '昭和の日' },
    { date: '2025-05-03', name: '憲法記念日' },
    { date: '2025-05-04', name: 'みどりの日' },
    { date: '2025-05-05', name: 'こどもの日' },
    { date: '2025-05-06', name: 'こどもの日 振替休日' },
    { date: '2025-07-21', name: '海の日' },
    { date: '2025-08-11', name: '山の日' },
    { date: '2025-09-15', name: '敬老の日' },
    { date: '2025-09-23', name: '秋分の日' },
    { date: '2025-10-13', name: 'スポーツの日' },
    { date: '2025-11-03', name: '文化の日' },
    { date: '2025-11-23', name: '勤労感謝の日' },
    { date: '2025-11-24', name: '勤労感謝の日 振替休日' }
];
// =============================================================================
// TIMEZONE UTILITIES
// =============================================================================
export const JAPAN_TIMEZONE = 'Asia/Tokyo';
/**
 * Get current date/time in Japan timezone
 */
export function getCurrentJapanTime() {
    return new Date(new Date().toLocaleString('en-US', { timeZone: JAPAN_TIMEZONE }));
}
/**
 * Convert UTC date to Japan timezone
 */
export function toJapanTime(utcDate) {
    return new Date(utcDate.toLocaleString('en-US', { timeZone: JAPAN_TIMEZONE }));
}
/**
 * Format date in Japanese style with timezone consideration
 */
export function formatJapaneseDate(date, includeTime = false) {
    const japanDate = toJapanTime(date);
    const formatter = new Intl.DateTimeFormat('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        ...(includeTime && {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }),
        timeZone: JAPAN_TIMEZONE
    });
    return formatter.format(japanDate);
}
// =============================================================================
// CULTURAL COMPLIANCE VALIDATION
// =============================================================================
/**
 * Validates text for Japanese cultural compliance with zero tolerance
 * @param text - Text to validate
 * @returns Object with validation result and details
 */
export function validateJapaneseCompliance(text) {
    const lowerText = text.toLowerCase();
    const violations = [];
    // Check for forbidden customer terms
    JAPANESE_TERMS.forbiddenCustomerTerms.forEach((term) => {
        if (lowerText.includes(term.toLowerCase())) {
            violations.push(`Forbidden term found: "${term}" - must use "${JAPANESE_TERMS.customer}"`);
        }
    });
    // Check for Marvel character names (professional naming only)
    const marvelTerms = [
        'stark', 'banner', 'thor', 'hulk', 'spider', 'widow', 'hawkeye',
        'fury', 'loki', 'vision', 'antman', 'strange', 'rocket', 'groot',
        'ultron', 'jarvis', 'edith', 'pepper', 'cap', 'rogers', 'wolverine',
        'rhodey', 'daredevil', 'heimdall', 'shuri'
    ];
    marvelTerms.forEach((term) => {
        if (lowerText.includes(term)) {
            violations.push(`Marvel reference found: "${term}" - use professional naming only`);
        }
    });
    const result = {
        isValid: violations.length === 0,
        violations
    };
    if (violations.length > 0) {
        result.message = `Cultural compliance violations: ${violations.join(', ')}`;
    }
    return result;
}
/**
 * Strict validation that throws error for violations (zero tolerance)
 */
export function enforceJapaneseCompliance(text) {
    const result = validateJapaneseCompliance(text);
    if (!result.isValid) {
        throw new Error(`Japanese compliance violation: ${result.message}`);
    }
}
// =============================================================================
// FORMATTING UTILITIES
// =============================================================================
/**
 * Format Japanese phone number
 * Supports formats: 090-1234-5678, 03-1234-5678
 */
export function formatJapanesePhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    // Mobile phone (11 digits: 090-1234-5678)
    if (cleaned.length === 11 && cleaned.startsWith('0')) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
    }
    // Landline (10 digits: 03-1234-5678)
    if (cleaned.length === 10 && cleaned.startsWith('0')) {
        return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    }
    // Return original if doesn't match expected patterns
    return phone;
}
/**
 * Format customer name with honorific (様)
 * CRITICAL: Always use お客様 terminology
 */
export function formatCustomerName(familyName, givenName) {
    return `${familyName} ${givenName} 様`;
}
/**
 * Format display name without honorific (for internal use)
 */
export function formatDisplayName(familyName, givenName) {
    return `${familyName} ${givenName}`;
}
/**
 * Calculate price with Japanese consumption tax (10%)
 * Uses floor to match Japanese tax calculation standards
 */
export function calculateTotalWithTax(basePrice) {
    return Math.floor(basePrice * 1.1);
}
/**
 * Calculate tax amount separately
 */
export function calculateTaxAmount(basePrice) {
    return calculateTotalWithTax(basePrice) - basePrice;
}
/**
 * Format currency in Japanese yen with proper locale
 */
export function formatCurrency(amount) {
    return new Intl.NumberFormat(JAPANESE_TERMS.currency.format, {
        style: 'currency',
        currency: 'JPY',
        minimumFractionDigits: 0
    }).format(amount);
}
/**
 * Format currency without symbol (just number with commas)
 */
export function formatCurrencyNumber(amount) {
    return new Intl.NumberFormat(JAPANESE_TERMS.currency.format).format(amount);
}
/**
 * Format Japanese postal code (XXX-XXXX)
 */
export function formatJapanesePostalCode(postalCode) {
    const cleaned = postalCode.replace(/\D/g, '');
    if (cleaned.length === 7) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    }
    return postalCode;
}
/**
 * Format business hours in Japanese style
 */
export function formatBusinessHours(openTime, closeTime) {
    return `${openTime}〜${closeTime}`;
}
// =============================================================================
// DATE AND TIME UTILITIES
// =============================================================================
/**
 * Format date in various Japanese styles
 */
export function formatJapaneseDateVariants(date) {
    const japanDate = toJapanTime(date);
    return {
        standard: formatJapaneseDate(japanDate), // YYYY年MM月DD日
        withTime: formatJapaneseDate(japanDate, true), // YYYY年MM月DD日 HH:mm
        short: japanDate.toLocaleDateString('ja-JP', {
            month: '2-digit',
            day: '2-digit',
            timeZone: JAPAN_TIMEZONE
        }), // MM/DD
        dayOfWeek: japanDate.toLocaleDateString('ja-JP', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            weekday: 'short',
            timeZone: JAPAN_TIMEZONE
        }), // YYYY年MM月DD日(月)
        time: japanDate.toLocaleTimeString('ja-JP', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: JAPAN_TIMEZONE
        }) // HH:mm
    };
}
/**
 * Check if date is a Japanese national holiday
 */
export function isJapaneseHoliday(date) {
    const dateString = toJapanTime(date).toISOString().split('T')[0];
    const allHolidays = [...JAPANESE_HOLIDAYS_2024, ...JAPANESE_HOLIDAYS_2025];
    return allHolidays.some(holiday => holiday.date === dateString);
}
/**
 * Get Japanese holiday name for a date
 */
export function getJapaneseHolidayName(date) {
    const dateString = toJapanTime(date).toISOString().split('T')[0];
    const allHolidays = [...JAPANESE_HOLIDAYS_2024, ...JAPANESE_HOLIDAYS_2025];
    const holiday = allHolidays.find(holiday => holiday.date === dateString);
    return holiday ? holiday.name : null;
}
// =============================================================================
// ERROR MESSAGE UTILITIES
// =============================================================================
/**
 * Get culturally appropriate error message
 */
export function getErrorMessage(errorType) {
    const errorMessages = {
        'network': 'ネットワークエラーが発生しました。接続を確認してください。',
        'auth': '認証に失敗しました。再度ログインしてください。',
        'validation': '入力内容に誤りがあります。確認してください。',
        'server': 'サーバーエラーが発生しました。しばらく待ってから再試行してください。',
        'timeout': 'タイムアウトしました。再度お試しください。',
        'unknown': JAPANESE_TERMS.ui.error
    };
    return errorMessages[errorType] || errorMessages.unknown || JAPANESE_TERMS.ui.error;
}
/**
 * Get culturally appropriate success message
 */
export function getSuccessMessage(actionType) {
    const successMessages = {
        'save': '保存しました',
        'create': '作成しました',
        'update': '更新しました',
        'delete': '削除しました',
        'send': '送信しました',
        'complete': '完了しました'
    };
    return successMessages[actionType] || JAPANESE_TERMS.ui.success;
}
// =============================================================================
// VALIDATION SCHEMAS (for integration with form validation)
// =============================================================================
/**
 * Common validation patterns for Japanese data
 */
export const JAPANESE_VALIDATION_PATTERNS = {
    phone: /^0\d{1,4}-\d{1,4}-\d{4}$/,
    mobilePhone: /^0[789]0-\d{4}-\d{4}$/,
    postalCode: /^\d{3}-\d{4}$/,
    hiragana: /^[ひらがな\s]+$/,
    katakana: /^[カタカナ\s]+$/,
    kanji: /^[一-龯々〆〤]+$/,
    japaneseText: /^[ひらがなカタカナ一-龯々〆〤a-zA-Z0-9\s\-_.]+$/
};
/**
 * Validate Japanese phone number
 */
export function isValidJapanesePhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return (cleaned.length === 10 || cleaned.length === 11) && cleaned.startsWith('0');
}
/**
 * Validate Japanese postal code
 */
export function isValidJapanesePostalCode(postalCode) {
    return JAPANESE_VALIDATION_PATTERNS.postalCode.test(postalCode);
}
// =============================================================================
// EXPORT ALL UTILITIES
// =============================================================================
export default {
    JAPANESE_TERMS,
    JAPANESE_PREFECTURES,
    JAPANESE_HOLIDAYS_2024,
    JAPANESE_HOLIDAYS_2025,
    JAPAN_TIMEZONE,
    JAPANESE_VALIDATION_PATTERNS,
    // Timezone utilities
    getCurrentJapanTime,
    toJapanTime,
    formatJapaneseDate,
    // Validation utilities
    validateJapaneseCompliance,
    enforceJapaneseCompliance,
    // Formatting utilities
    formatJapanesePhone,
    formatCustomerName,
    formatDisplayName,
    calculateTotalWithTax,
    calculateTaxAmount,
    formatCurrency,
    formatCurrencyNumber,
    formatJapanesePostalCode,
    formatBusinessHours,
    // Date utilities
    formatJapaneseDateVariants,
    isJapaneseHoliday,
    getJapaneseHolidayName,
    // Message utilities
    getErrorMessage,
    getSuccessMessage,
    // Validation utilities
    isValidJapanesePhone,
    isValidJapanesePostalCode
};
