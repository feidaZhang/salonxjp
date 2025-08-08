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
export declare const JAPANESE_TERMS: {
    readonly customer: "お客様";
    readonly customers: "お客様";
    readonly forbiddenCustomerTerms: readonly ["customer", "client", "user", "users", "clients", "customers", "顧客", "ユーザー", "クライアント"];
    readonly business: {
        readonly salon: "サロン";
        readonly staff: "スタッフ";
        readonly service: "サービス";
        readonly appointment: "予約";
        readonly treatment: "施術";
        readonly product: "商品";
        readonly inventory: "在庫";
        readonly sales: "売上";
        readonly report: "レポート";
        readonly schedule: "スケジュール";
        readonly checkout: "お会計";
        readonly reception: "受付";
    };
    readonly ui: {
        readonly loading: "読み込み中...";
        readonly error: "申し訳ございません、エラーが発生しました";
        readonly success: "正常に完了しました";
        readonly save: "保存";
        readonly cancel: "キャンセル";
        readonly edit: "編集";
        readonly delete: "削除";
        readonly search: "検索";
        readonly add: "追加";
        readonly back: "戻る";
        readonly next: "次へ";
        readonly previous: "前へ";
        readonly confirm: "確認";
        readonly taxIncluded: "税込";
        readonly taxExcluded: "税抜";
        readonly total: "合計";
        readonly subtotal: "小計";
        readonly discount: "割引";
        readonly payment: "お支払い";
        readonly receipt: "レシート";
        readonly today: "本日";
        readonly tomorrow: "明日";
        readonly yesterday: "昨日";
        readonly thisWeek: "今週";
        readonly thisMonth: "今月";
        readonly empty: "データがありません";
        readonly refresh: "更新";
        readonly close: "閉じる";
        readonly open: "開く";
        readonly required: "必須";
        readonly optional: "任意";
    };
    readonly dateFormat: "YYYY年MM月DD日";
    readonly timeFormat: "HH:mm";
    readonly dateTimeFormat: "YYYY年MM月DD日 HH:mm";
    readonly shortDateFormat: "MM/DD";
    readonly longDateFormat: "YYYY年MM月DD日(ddd)";
    readonly currency: {
        readonly symbol: "¥";
        readonly format: "ja-JP";
    };
    readonly validation: {
        readonly required: "この項目は必須です";
        readonly invalidEmail: "正しいメールアドレスを入力してください";
        readonly invalidPhone: "正しい電話番号を入力してください";
        readonly tooShort: "文字数が足りません";
        readonly tooLong: "文字数が多すぎます";
        readonly invalidFormat: "正しい形式で入力してください";
        readonly passwordMismatch: "パスワードが一致しません";
    };
};
export declare const JAPANESE_PREFECTURES: readonly [{
    readonly code: "01";
    readonly name: "北海道";
    readonly region: "北海道";
}, {
    readonly code: "02";
    readonly name: "青森県";
    readonly region: "東北";
}, {
    readonly code: "03";
    readonly name: "岩手県";
    readonly region: "東北";
}, {
    readonly code: "04";
    readonly name: "宮城県";
    readonly region: "東北";
}, {
    readonly code: "05";
    readonly name: "秋田県";
    readonly region: "東北";
}, {
    readonly code: "06";
    readonly name: "山形県";
    readonly region: "東北";
}, {
    readonly code: "07";
    readonly name: "福島県";
    readonly region: "東北";
}, {
    readonly code: "08";
    readonly name: "茨城県";
    readonly region: "関東";
}, {
    readonly code: "09";
    readonly name: "栃木県";
    readonly region: "関東";
}, {
    readonly code: "10";
    readonly name: "群馬県";
    readonly region: "関東";
}, {
    readonly code: "11";
    readonly name: "埼玉県";
    readonly region: "関東";
}, {
    readonly code: "12";
    readonly name: "千葉県";
    readonly region: "関東";
}, {
    readonly code: "13";
    readonly name: "東京都";
    readonly region: "関東";
}, {
    readonly code: "14";
    readonly name: "神奈川県";
    readonly region: "関東";
}, {
    readonly code: "15";
    readonly name: "新潟県";
    readonly region: "中部";
}, {
    readonly code: "16";
    readonly name: "富山県";
    readonly region: "中部";
}, {
    readonly code: "17";
    readonly name: "石川県";
    readonly region: "中部";
}, {
    readonly code: "18";
    readonly name: "福井県";
    readonly region: "中部";
}, {
    readonly code: "19";
    readonly name: "山梨県";
    readonly region: "中部";
}, {
    readonly code: "20";
    readonly name: "長野県";
    readonly region: "中部";
}, {
    readonly code: "21";
    readonly name: "岐阜県";
    readonly region: "中部";
}, {
    readonly code: "22";
    readonly name: "静岡県";
    readonly region: "中部";
}, {
    readonly code: "23";
    readonly name: "愛知県";
    readonly region: "中部";
}, {
    readonly code: "24";
    readonly name: "三重県";
    readonly region: "近畿";
}, {
    readonly code: "25";
    readonly name: "滋賀県";
    readonly region: "近畿";
}, {
    readonly code: "26";
    readonly name: "京都府";
    readonly region: "近畿";
}, {
    readonly code: "27";
    readonly name: "大阪府";
    readonly region: "近畿";
}, {
    readonly code: "28";
    readonly name: "兵庫県";
    readonly region: "近畿";
}, {
    readonly code: "29";
    readonly name: "奈良県";
    readonly region: "近畿";
}, {
    readonly code: "30";
    readonly name: "和歌山県";
    readonly region: "近畿";
}, {
    readonly code: "31";
    readonly name: "鳥取県";
    readonly region: "中国";
}, {
    readonly code: "32";
    readonly name: "島根県";
    readonly region: "中国";
}, {
    readonly code: "33";
    readonly name: "岡山県";
    readonly region: "中国";
}, {
    readonly code: "34";
    readonly name: "広島県";
    readonly region: "中国";
}, {
    readonly code: "35";
    readonly name: "山口県";
    readonly region: "中国";
}, {
    readonly code: "36";
    readonly name: "徳島県";
    readonly region: "四国";
}, {
    readonly code: "37";
    readonly name: "香川県";
    readonly region: "四国";
}, {
    readonly code: "38";
    readonly name: "愛媛県";
    readonly region: "四国";
}, {
    readonly code: "39";
    readonly name: "高知県";
    readonly region: "四国";
}, {
    readonly code: "40";
    readonly name: "福岡県";
    readonly region: "九州";
}, {
    readonly code: "41";
    readonly name: "佐賀県";
    readonly region: "九州";
}, {
    readonly code: "42";
    readonly name: "長崎県";
    readonly region: "九州";
}, {
    readonly code: "43";
    readonly name: "熊本県";
    readonly region: "九州";
}, {
    readonly code: "44";
    readonly name: "大分県";
    readonly region: "九州";
}, {
    readonly code: "45";
    readonly name: "宮崎県";
    readonly region: "九州";
}, {
    readonly code: "46";
    readonly name: "鹿児島県";
    readonly region: "九州";
}, {
    readonly code: "47";
    readonly name: "沖縄県";
    readonly region: "沖縄";
}];
export declare const JAPANESE_HOLIDAYS_2024: readonly [{
    readonly date: "2024-01-01";
    readonly name: "元日";
}, {
    readonly date: "2024-01-08";
    readonly name: "成人の日";
}, {
    readonly date: "2024-02-11";
    readonly name: "建国記念の日";
}, {
    readonly date: "2024-02-12";
    readonly name: "建国記念の日 振替休日";
}, {
    readonly date: "2024-02-23";
    readonly name: "天皇誕生日";
}, {
    readonly date: "2024-03-20";
    readonly name: "春分の日";
}, {
    readonly date: "2024-04-29";
    readonly name: "昭和の日";
}, {
    readonly date: "2024-05-03";
    readonly name: "憲法記念日";
}, {
    readonly date: "2024-05-04";
    readonly name: "みどりの日";
}, {
    readonly date: "2024-05-05";
    readonly name: "こどもの日";
}, {
    readonly date: "2024-05-06";
    readonly name: "こどもの日 振替休日";
}, {
    readonly date: "2024-07-15";
    readonly name: "海の日";
}, {
    readonly date: "2024-08-11";
    readonly name: "山の日";
}, {
    readonly date: "2024-08-12";
    readonly name: "山の日 振替休日";
}, {
    readonly date: "2024-09-16";
    readonly name: "敬老の日";
}, {
    readonly date: "2024-09-22";
    readonly name: "秋分の日";
}, {
    readonly date: "2024-09-23";
    readonly name: "秋分の日 振替休日";
}, {
    readonly date: "2024-10-14";
    readonly name: "スポーツの日";
}, {
    readonly date: "2024-11-03";
    readonly name: "文化の日";
}, {
    readonly date: "2024-11-04";
    readonly name: "文化の日 振替休日";
}, {
    readonly date: "2024-11-23";
    readonly name: "勤労感謝の日";
}];
export declare const JAPANESE_HOLIDAYS_2025: readonly [{
    readonly date: "2025-01-01";
    readonly name: "元日";
}, {
    readonly date: "2025-01-13";
    readonly name: "成人の日";
}, {
    readonly date: "2025-02-11";
    readonly name: "建国記念の日";
}, {
    readonly date: "2025-02-23";
    readonly name: "天皇誕生日";
}, {
    readonly date: "2025-02-24";
    readonly name: "天皇誕生日 振替休日";
}, {
    readonly date: "2025-03-20";
    readonly name: "春分の日";
}, {
    readonly date: "2025-04-29";
    readonly name: "昭和の日";
}, {
    readonly date: "2025-05-03";
    readonly name: "憲法記念日";
}, {
    readonly date: "2025-05-04";
    readonly name: "みどりの日";
}, {
    readonly date: "2025-05-05";
    readonly name: "こどもの日";
}, {
    readonly date: "2025-05-06";
    readonly name: "こどもの日 振替休日";
}, {
    readonly date: "2025-07-21";
    readonly name: "海の日";
}, {
    readonly date: "2025-08-11";
    readonly name: "山の日";
}, {
    readonly date: "2025-09-15";
    readonly name: "敬老の日";
}, {
    readonly date: "2025-09-23";
    readonly name: "秋分の日";
}, {
    readonly date: "2025-10-13";
    readonly name: "スポーツの日";
}, {
    readonly date: "2025-11-03";
    readonly name: "文化の日";
}, {
    readonly date: "2025-11-23";
    readonly name: "勤労感謝の日";
}, {
    readonly date: "2025-11-24";
    readonly name: "勤労感謝の日 振替休日";
}];
export declare const JAPAN_TIMEZONE = "Asia/Tokyo";
/**
 * Get current date/time in Japan timezone
 */
export declare function getCurrentJapanTime(): Date;
/**
 * Convert UTC date to Japan timezone
 */
export declare function toJapanTime(utcDate: Date): Date;
/**
 * Format date in Japanese style with timezone consideration
 */
export declare function formatJapaneseDate(date: Date, includeTime?: boolean): string;
/**
 * Validates text for Japanese cultural compliance with zero tolerance
 * @param text - Text to validate
 * @returns Object with validation result and details
 */
export declare function validateJapaneseCompliance(text: string): {
    isValid: boolean;
    violations: string[];
    message?: string;
};
/**
 * Strict validation that throws error for violations (zero tolerance)
 */
export declare function enforceJapaneseCompliance(text: string): void;
/**
 * Format Japanese phone number
 * Supports formats: 090-1234-5678, 03-1234-5678
 */
export declare function formatJapanesePhone(phone: string): string;
/**
 * Format customer name with honorific (様)
 * CRITICAL: Always use お客様 terminology
 */
export declare function formatCustomerName(familyName: string, givenName: string): string;
/**
 * Format display name without honorific (for internal use)
 */
export declare function formatDisplayName(familyName: string, givenName: string): string;
/**
 * Calculate price with Japanese consumption tax (10%)
 * Uses floor to match Japanese tax calculation standards
 */
export declare function calculateTotalWithTax(basePrice: number): number;
/**
 * Calculate tax amount separately
 */
export declare function calculateTaxAmount(basePrice: number): number;
/**
 * Format currency in Japanese yen with proper locale
 */
export declare function formatCurrency(amount: number): string;
/**
 * Format currency without symbol (just number with commas)
 */
export declare function formatCurrencyNumber(amount: number): string;
/**
 * Format Japanese postal code (XXX-XXXX)
 */
export declare function formatJapanesePostalCode(postalCode: string): string;
/**
 * Format business hours in Japanese style
 */
export declare function formatBusinessHours(openTime: string, closeTime: string): string;
/**
 * Format date in various Japanese styles
 */
export declare function formatJapaneseDateVariants(date: Date): {
    standard: string;
    withTime: string;
    short: string;
    dayOfWeek: string;
    time: string;
};
/**
 * Check if date is a Japanese national holiday
 */
export declare function isJapaneseHoliday(date: Date): boolean;
/**
 * Get Japanese holiday name for a date
 */
export declare function getJapaneseHolidayName(date: Date): string | null;
/**
 * Get culturally appropriate error message
 */
export declare function getErrorMessage(errorType: string): string;
/**
 * Get culturally appropriate success message
 */
export declare function getSuccessMessage(actionType: string): string;
/**
 * Common validation patterns for Japanese data
 */
export declare const JAPANESE_VALIDATION_PATTERNS: {
    readonly phone: RegExp;
    readonly mobilePhone: RegExp;
    readonly postalCode: RegExp;
    readonly hiragana: RegExp;
    readonly katakana: RegExp;
    readonly kanji: RegExp;
    readonly japaneseText: RegExp;
};
/**
 * Validate Japanese phone number
 */
export declare function isValidJapanesePhone(phone: string): boolean;
/**
 * Validate Japanese postal code
 */
export declare function isValidJapanesePostalCode(postalCode: string): boolean;
declare const _default: {
    JAPANESE_TERMS: {
        readonly customer: "お客様";
        readonly customers: "お客様";
        readonly forbiddenCustomerTerms: readonly ["customer", "client", "user", "users", "clients", "customers", "顧客", "ユーザー", "クライアント"];
        readonly business: {
            readonly salon: "サロン";
            readonly staff: "スタッフ";
            readonly service: "サービス";
            readonly appointment: "予約";
            readonly treatment: "施術";
            readonly product: "商品";
            readonly inventory: "在庫";
            readonly sales: "売上";
            readonly report: "レポート";
            readonly schedule: "スケジュール";
            readonly checkout: "お会計";
            readonly reception: "受付";
        };
        readonly ui: {
            readonly loading: "読み込み中...";
            readonly error: "申し訳ございません、エラーが発生しました";
            readonly success: "正常に完了しました";
            readonly save: "保存";
            readonly cancel: "キャンセル";
            readonly edit: "編集";
            readonly delete: "削除";
            readonly search: "検索";
            readonly add: "追加";
            readonly back: "戻る";
            readonly next: "次へ";
            readonly previous: "前へ";
            readonly confirm: "確認";
            readonly taxIncluded: "税込";
            readonly taxExcluded: "税抜";
            readonly total: "合計";
            readonly subtotal: "小計";
            readonly discount: "割引";
            readonly payment: "お支払い";
            readonly receipt: "レシート";
            readonly today: "本日";
            readonly tomorrow: "明日";
            readonly yesterday: "昨日";
            readonly thisWeek: "今週";
            readonly thisMonth: "今月";
            readonly empty: "データがありません";
            readonly refresh: "更新";
            readonly close: "閉じる";
            readonly open: "開く";
            readonly required: "必須";
            readonly optional: "任意";
        };
        readonly dateFormat: "YYYY年MM月DD日";
        readonly timeFormat: "HH:mm";
        readonly dateTimeFormat: "YYYY年MM月DD日 HH:mm";
        readonly shortDateFormat: "MM/DD";
        readonly longDateFormat: "YYYY年MM月DD日(ddd)";
        readonly currency: {
            readonly symbol: "¥";
            readonly format: "ja-JP";
        };
        readonly validation: {
            readonly required: "この項目は必須です";
            readonly invalidEmail: "正しいメールアドレスを入力してください";
            readonly invalidPhone: "正しい電話番号を入力してください";
            readonly tooShort: "文字数が足りません";
            readonly tooLong: "文字数が多すぎます";
            readonly invalidFormat: "正しい形式で入力してください";
            readonly passwordMismatch: "パスワードが一致しません";
        };
    };
    JAPANESE_PREFECTURES: readonly [{
        readonly code: "01";
        readonly name: "北海道";
        readonly region: "北海道";
    }, {
        readonly code: "02";
        readonly name: "青森県";
        readonly region: "東北";
    }, {
        readonly code: "03";
        readonly name: "岩手県";
        readonly region: "東北";
    }, {
        readonly code: "04";
        readonly name: "宮城県";
        readonly region: "東北";
    }, {
        readonly code: "05";
        readonly name: "秋田県";
        readonly region: "東北";
    }, {
        readonly code: "06";
        readonly name: "山形県";
        readonly region: "東北";
    }, {
        readonly code: "07";
        readonly name: "福島県";
        readonly region: "東北";
    }, {
        readonly code: "08";
        readonly name: "茨城県";
        readonly region: "関東";
    }, {
        readonly code: "09";
        readonly name: "栃木県";
        readonly region: "関東";
    }, {
        readonly code: "10";
        readonly name: "群馬県";
        readonly region: "関東";
    }, {
        readonly code: "11";
        readonly name: "埼玉県";
        readonly region: "関東";
    }, {
        readonly code: "12";
        readonly name: "千葉県";
        readonly region: "関東";
    }, {
        readonly code: "13";
        readonly name: "東京都";
        readonly region: "関東";
    }, {
        readonly code: "14";
        readonly name: "神奈川県";
        readonly region: "関東";
    }, {
        readonly code: "15";
        readonly name: "新潟県";
        readonly region: "中部";
    }, {
        readonly code: "16";
        readonly name: "富山県";
        readonly region: "中部";
    }, {
        readonly code: "17";
        readonly name: "石川県";
        readonly region: "中部";
    }, {
        readonly code: "18";
        readonly name: "福井県";
        readonly region: "中部";
    }, {
        readonly code: "19";
        readonly name: "山梨県";
        readonly region: "中部";
    }, {
        readonly code: "20";
        readonly name: "長野県";
        readonly region: "中部";
    }, {
        readonly code: "21";
        readonly name: "岐阜県";
        readonly region: "中部";
    }, {
        readonly code: "22";
        readonly name: "静岡県";
        readonly region: "中部";
    }, {
        readonly code: "23";
        readonly name: "愛知県";
        readonly region: "中部";
    }, {
        readonly code: "24";
        readonly name: "三重県";
        readonly region: "近畿";
    }, {
        readonly code: "25";
        readonly name: "滋賀県";
        readonly region: "近畿";
    }, {
        readonly code: "26";
        readonly name: "京都府";
        readonly region: "近畿";
    }, {
        readonly code: "27";
        readonly name: "大阪府";
        readonly region: "近畿";
    }, {
        readonly code: "28";
        readonly name: "兵庫県";
        readonly region: "近畿";
    }, {
        readonly code: "29";
        readonly name: "奈良県";
        readonly region: "近畿";
    }, {
        readonly code: "30";
        readonly name: "和歌山県";
        readonly region: "近畿";
    }, {
        readonly code: "31";
        readonly name: "鳥取県";
        readonly region: "中国";
    }, {
        readonly code: "32";
        readonly name: "島根県";
        readonly region: "中国";
    }, {
        readonly code: "33";
        readonly name: "岡山県";
        readonly region: "中国";
    }, {
        readonly code: "34";
        readonly name: "広島県";
        readonly region: "中国";
    }, {
        readonly code: "35";
        readonly name: "山口県";
        readonly region: "中国";
    }, {
        readonly code: "36";
        readonly name: "徳島県";
        readonly region: "四国";
    }, {
        readonly code: "37";
        readonly name: "香川県";
        readonly region: "四国";
    }, {
        readonly code: "38";
        readonly name: "愛媛県";
        readonly region: "四国";
    }, {
        readonly code: "39";
        readonly name: "高知県";
        readonly region: "四国";
    }, {
        readonly code: "40";
        readonly name: "福岡県";
        readonly region: "九州";
    }, {
        readonly code: "41";
        readonly name: "佐賀県";
        readonly region: "九州";
    }, {
        readonly code: "42";
        readonly name: "長崎県";
        readonly region: "九州";
    }, {
        readonly code: "43";
        readonly name: "熊本県";
        readonly region: "九州";
    }, {
        readonly code: "44";
        readonly name: "大分県";
        readonly region: "九州";
    }, {
        readonly code: "45";
        readonly name: "宮崎県";
        readonly region: "九州";
    }, {
        readonly code: "46";
        readonly name: "鹿児島県";
        readonly region: "九州";
    }, {
        readonly code: "47";
        readonly name: "沖縄県";
        readonly region: "沖縄";
    }];
    JAPANESE_HOLIDAYS_2024: readonly [{
        readonly date: "2024-01-01";
        readonly name: "元日";
    }, {
        readonly date: "2024-01-08";
        readonly name: "成人の日";
    }, {
        readonly date: "2024-02-11";
        readonly name: "建国記念の日";
    }, {
        readonly date: "2024-02-12";
        readonly name: "建国記念の日 振替休日";
    }, {
        readonly date: "2024-02-23";
        readonly name: "天皇誕生日";
    }, {
        readonly date: "2024-03-20";
        readonly name: "春分の日";
    }, {
        readonly date: "2024-04-29";
        readonly name: "昭和の日";
    }, {
        readonly date: "2024-05-03";
        readonly name: "憲法記念日";
    }, {
        readonly date: "2024-05-04";
        readonly name: "みどりの日";
    }, {
        readonly date: "2024-05-05";
        readonly name: "こどもの日";
    }, {
        readonly date: "2024-05-06";
        readonly name: "こどもの日 振替休日";
    }, {
        readonly date: "2024-07-15";
        readonly name: "海の日";
    }, {
        readonly date: "2024-08-11";
        readonly name: "山の日";
    }, {
        readonly date: "2024-08-12";
        readonly name: "山の日 振替休日";
    }, {
        readonly date: "2024-09-16";
        readonly name: "敬老の日";
    }, {
        readonly date: "2024-09-22";
        readonly name: "秋分の日";
    }, {
        readonly date: "2024-09-23";
        readonly name: "秋分の日 振替休日";
    }, {
        readonly date: "2024-10-14";
        readonly name: "スポーツの日";
    }, {
        readonly date: "2024-11-03";
        readonly name: "文化の日";
    }, {
        readonly date: "2024-11-04";
        readonly name: "文化の日 振替休日";
    }, {
        readonly date: "2024-11-23";
        readonly name: "勤労感謝の日";
    }];
    JAPANESE_HOLIDAYS_2025: readonly [{
        readonly date: "2025-01-01";
        readonly name: "元日";
    }, {
        readonly date: "2025-01-13";
        readonly name: "成人の日";
    }, {
        readonly date: "2025-02-11";
        readonly name: "建国記念の日";
    }, {
        readonly date: "2025-02-23";
        readonly name: "天皇誕生日";
    }, {
        readonly date: "2025-02-24";
        readonly name: "天皇誕生日 振替休日";
    }, {
        readonly date: "2025-03-20";
        readonly name: "春分の日";
    }, {
        readonly date: "2025-04-29";
        readonly name: "昭和の日";
    }, {
        readonly date: "2025-05-03";
        readonly name: "憲法記念日";
    }, {
        readonly date: "2025-05-04";
        readonly name: "みどりの日";
    }, {
        readonly date: "2025-05-05";
        readonly name: "こどもの日";
    }, {
        readonly date: "2025-05-06";
        readonly name: "こどもの日 振替休日";
    }, {
        readonly date: "2025-07-21";
        readonly name: "海の日";
    }, {
        readonly date: "2025-08-11";
        readonly name: "山の日";
    }, {
        readonly date: "2025-09-15";
        readonly name: "敬老の日";
    }, {
        readonly date: "2025-09-23";
        readonly name: "秋分の日";
    }, {
        readonly date: "2025-10-13";
        readonly name: "スポーツの日";
    }, {
        readonly date: "2025-11-03";
        readonly name: "文化の日";
    }, {
        readonly date: "2025-11-23";
        readonly name: "勤労感謝の日";
    }, {
        readonly date: "2025-11-24";
        readonly name: "勤労感謝の日 振替休日";
    }];
    JAPAN_TIMEZONE: string;
    JAPANESE_VALIDATION_PATTERNS: {
        readonly phone: RegExp;
        readonly mobilePhone: RegExp;
        readonly postalCode: RegExp;
        readonly hiragana: RegExp;
        readonly katakana: RegExp;
        readonly kanji: RegExp;
        readonly japaneseText: RegExp;
    };
    getCurrentJapanTime: typeof getCurrentJapanTime;
    toJapanTime: typeof toJapanTime;
    formatJapaneseDate: typeof formatJapaneseDate;
    validateJapaneseCompliance: typeof validateJapaneseCompliance;
    enforceJapaneseCompliance: typeof enforceJapaneseCompliance;
    formatJapanesePhone: typeof formatJapanesePhone;
    formatCustomerName: typeof formatCustomerName;
    formatDisplayName: typeof formatDisplayName;
    calculateTotalWithTax: typeof calculateTotalWithTax;
    calculateTaxAmount: typeof calculateTaxAmount;
    formatCurrency: typeof formatCurrency;
    formatCurrencyNumber: typeof formatCurrencyNumber;
    formatJapanesePostalCode: typeof formatJapanesePostalCode;
    formatBusinessHours: typeof formatBusinessHours;
    formatJapaneseDateVariants: typeof formatJapaneseDateVariants;
    isJapaneseHoliday: typeof isJapaneseHoliday;
    getJapaneseHolidayName: typeof getJapaneseHolidayName;
    getErrorMessage: typeof getErrorMessage;
    getSuccessMessage: typeof getSuccessMessage;
    isValidJapanesePhone: typeof isValidJapanesePhone;
    isValidJapanesePostalCode: typeof isValidJapanesePostalCode;
};
export default _default;
//# sourceMappingURL=japanese-compliance.d.ts.map