# Japanese Compliance & Localization Guide
## Cultural, Legal, and Linguistic Requirements

---

## Overview

This document defines the comprehensive Japanese localization requirements for SalonX, ensuring cultural appropriateness, legal compliance, and optimal user experience for Japanese beauty salons. All text, formatting, and business logic must strictly adhere to these standards.

---

## Language & Terminology Standards

### Customer References (Critical)

```typescript
// MANDATORY - Zero Tolerance Policy
const CUSTOMER_TERMS = {
  correct: 'お客様',           // ONLY acceptable term
  forbidden: [
    '顧客',                   // Never use
    'カスタマー',              // Never use  
    'クライアント',            // Never use
    'ユーザー',               // Never use
    'customer',              // Never use in UI
    'client',                // Never use in UI
    'user'                   // Never use in UI
  ]
};

// Validation function
function validateCustomerTerminology(text: string): boolean {
  return !CUSTOMER_TERMS.forbidden.some(term => 
    text.includes(term)
  );
}
```

### Polite Language (Keigo) Requirements

#### Error Messages
```typescript
const ERROR_MESSAGES = {
  // Always use humble form (謙譲語)
  general: '申し訳ございません、エラーが発生しました',
  network: '申し訳ございません、通信エラーが発生しました',
  validation: '恐れ入りますが、入力内容をご確認ください',
  permission: '申し訳ございません、権限がありません',
  notFound: '申し訳ございません、データが見つかりませんでした',
  
  // Never use casual forms
  forbidden: [
    'エラー',              // Too direct
    'できません',          // Too casual
    'ダメです',           // Too casual
    '失敗しました'         // Too direct
  ]
};
```

#### Success Messages
```typescript
const SUCCESS_MESSAGES = {
  saved: '保存いたしました',
  completed: '完了いたしました',
  sent: '送信いたしました',
  updated: '更新いたしました',
  deleted: '削除いたしました',
  registered: '登録いたしました'
};
```

### Staff & Business Terms

```typescript
const BUSINESS_TERMS = {
  // Staff roles
  owner: 'オーナー',
  manager: 'マネージャー',
  stylist: 'スタイリスト',
  senior_stylist: 'シニアスタイリスト',
  junior_stylist: 'ジュニアスタイリスト',
  assistant: 'アシスタント',
  receptionist: '受付',
  
  // Services
  cut: 'カット',
  color: 'カラー',
  perm: 'パーマ',
  treatment: 'トリートメント',
  shampoo: 'シャンプー',
  styling: 'スタイリング',
  
  // Business operations
  appointment: '予約',
  walkin: 'ウォークイン',
  sales: '売上',
  revenue: '収益',
  commission: '歩合',
  inventory: '在庫',
  report: 'レポート'
};
```

---

## Date & Time Formatting

### Date Format Standards

```typescript
class JapaneseDateFormatter {
  // Standard format: YYYY年MM月DD日
  static formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}年${month}月${day}日`;
  }
  
  // With day of week: YYYY年MM月DD日(曜)
  static formatDateWithDay(date: Date): string {
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    const dayOfWeek = days[date.getDay()];
    return `${this.formatDate(date)}(${dayOfWeek})`;
  }
  
  // Japanese era support (optional)
  static formatWithEra(date: Date): string {
    // 令和6年 (2024)
    const reiwaYear = date.getFullYear() - 2018;
    return `令和${reiwaYear}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  
  // Relative dates
  static formatRelative(date: Date): string {
    const today = new Date();
    const diffDays = Math.floor((date - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return '今日';
    if (diffDays === 1) return '明日';
    if (diffDays === -1) return '昨日';
    if (diffDays > 0 && diffDays <= 7) return `${diffDays}日後`;
    if (diffDays < 0 && diffDays >= -7) return `${Math.abs(diffDays)}日前`;
    
    return this.formatDate(date);
  }
}
```

### Time Format Standards

```typescript
class JapaneseTimeFormatter {
  // 24-hour format is standard
  static format24Hour(date: Date): string {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }
  
  // 12-hour format with Japanese AM/PM
  static format12Hour(date: Date): string {
    const hours = date.getHours();
    const period = hours < 12 ? '午前' : '午後';
    const displayHours = hours % 12 || 12;
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${period}${displayHours}:${minutes}`;
  }
  
  // Duration format
  static formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0 && mins > 0) {
      return `${hours}時間${mins}分`;
    } else if (hours > 0) {
      return `${hours}時間`;
    } else {
      return `${mins}分`;
    }
  }
}
```

---

## Currency & Number Formatting

### Currency Standards

```typescript
class JapaneseCurrencyFormatter {
  // Always use ¥ symbol with comma separators
  static formatCurrency(amount: number): string {
    return `¥${amount.toLocaleString('ja-JP')}`;
  }
  
  // With tax indication
  static formatWithTax(amount: number, taxRate: number = 0.10): string {
    const tax = Math.floor(amount * taxRate);
    const total = amount + tax;
    return {
      subtotal: `¥${amount.toLocaleString('ja-JP')}`,
      tax: `¥${tax.toLocaleString('ja-JP')}`,
      total: `¥${total.toLocaleString('ja-JP')} (税込)`
    };
  }
  
  // Change calculation display
  static formatChange(total: number, received: number): string {
    const change = received - total;
    return {
      total: `合計: ¥${total.toLocaleString('ja-JP')}`,
      received: `お預かり: ¥${received.toLocaleString('ja-JP')}`,
      change: `お釣り: ¥${change.toLocaleString('ja-JP')}`
    };
  }
}
```

### Number Formatting

```typescript
class JapaneseNumberFormatter {
  // Phone numbers: XXX-XXXX-XXXX
  static formatPhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `${cleaned.slice(0,3)}-${cleaned.slice(3,7)}-${cleaned.slice(7)}`;
    }
    if (cleaned.length === 10) {
      return `${cleaned.slice(0,3)}-${cleaned.slice(3,6)}-${cleaned.slice(6)}`;
    }
    return phone;
  }
  
  // Postal codes: XXX-XXXX
  static formatPostalCode(code: string): string {
    const cleaned = code.replace(/\D/g, '');
    if (cleaned.length === 7) {
      return `${cleaned.slice(0,3)}-${cleaned.slice(3)}`;
    }
    return code;
  }
  
  // Large numbers with kanji
  static formatLargeNumber(num: number): string {
    if (num >= 100000000) {
      return `${Math.floor(num / 100000000)}億${num % 100000000 > 0 ? Math.floor((num % 100000000) / 10000) + '万' : ''}`;
    }
    if (num >= 10000) {
      return `${Math.floor(num / 10000)}万${num % 10000 > 0 ? num % 10000 : ''}`;
    }
    return num.toLocaleString('ja-JP');
  }
}
```

---

## Name Handling

### Japanese Name Format

```typescript
interface JapaneseName {
  familyName: string;      // 姓 (sei)
  givenName: string;       // 名 (mei)
  familyNameKana: string;  // セイ
  givenNameKana: string;   // メイ
}

class JapaneseNameFormatter {
  // Always family name first
  static formatFullName(name: JapaneseName): string {
    return `${name.familyName} ${name.givenName}`;
  }
  
  // With honorific for customers
  static formatCustomerName(name: JapaneseName): string {
    return `${name.familyName} ${name.givenName} 様`;
  }
  
  // Katakana reading
  static formatKanaName(name: JapaneseName): string {
    return `${name.familyNameKana} ${name.givenNameKana}`;
  }
  
  // Staff display (no honorific)
  static formatStaffName(name: JapaneseName): string {
    return `${name.familyName} ${name.givenName}`;
  }
}
```

---

## Input Validation

### Japanese Text Validation

```typescript
class JapaneseInputValidator {
  // Katakana only (for name readings)
  static isValidKatakana(text: string): boolean {
    return /^[ァ-ヶー\s]+$/.test(text);
  }
  
  // Hiragana only
  static isValidHiragana(text: string): boolean {
    return /^[ぁ-ん\s]+$/.test(text);
  }
  
  // Japanese characters (kanji, hiragana, katakana)
  static isValidJapanese(text: string): boolean {
    return /^[一-龯ぁ-んァ-ヶー\s]+$/.test(text);
  }
  
  // Email (allow Japanese domains)
  static isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  
  // Phone validation
  static isValidPhone(phone: string): boolean {
    const cleaned = phone.replace(/[-\s]/g, '');
    return /^(0[0-9]{9,10})$/.test(cleaned);
  }
}
```

---

## Business Etiquette & Cultural Considerations

### Appointment Booking Rules

```typescript
const APPOINTMENT_ETIQUETTE = {
  // Buffer time for preparation
  preparationTime: 15,  // minutes before appointment
  
  // Cancellation policy
  cancellation: {
    freeWindow: 24,     // hours - free cancellation
    lateWindow: 6,      // hours - late cancellation fee
    noShowPenalty: true
  },
  
  // Booking windows
  advance: {
    maximum: 90,        // days in advance
    minimum: 1          // hours before
  },
  
  // Peak time considerations
  peakHours: {
    weekday: [18, 19, 20],    // After work
    weekend: [10, 11, 14, 15]  // Weekend busy times
  }
};
```

### Receipt Requirements

```typescript
const RECEIPT_FORMAT = {
  // Required elements
  header: {
    shopName: true,
    address: true,
    phone: true,
    date: true,
    receiptNumber: true
  },
  
  // Item display
  items: {
    showTaxExclusive: false,  // Japanese standard is tax-inclusive
    showTaxRate: true,        // 10% consumption tax
    groupByCategory: true,
    showDiscounts: true       // Display discount details
  },
  
  // Discount display format
  discounts: {
    showOriginalPrice: true,
    showDiscountAmount: true,
    showPercentage: true,
    format: '¥{original} → ¥{final} ({percentage}割引)'
  },
  
  // Footer messages
  footer: {
    thankYou: 'ありがとうございました',
    visitAgain: 'またのご来店をお待ちしております',
    pointsEarned: 'ポイント獲得: {points}P'
  }
};
```

### Discount Terminology

```typescript
const DISCOUNT_TERMS = {
  // General discount terms
  discount: '割引',
  discountPrice: '割引価格',
  originalPrice: '通常価格',
  discountAmount: '割引額',
  afterDiscount: '割引後',
  
  // Discount types
  percentageDiscount: 'パーセント割引',
  fixedDiscount: '値引き',
  coupon: 'クーポン',
  campaign: 'キャンペーン',
  
  // Common discount names
  studentDiscount: '学割',        // 学生割引
  seniorDiscount: 'シニア割',     // 高齢者割引
  memberDiscount: '会員割引',
  firstTimeDiscount: '初回割引',
  weekdayDiscount: '平日割',
  weekendDiscount: '週末割',
  rainyDayDiscount: '雨の日割引',
  birthdayDiscount: '誕生日割引',
  
  // Receipt display
  subtotal: '小計',
  discountTotal: '割引合計',
  taxExcluded: '税抜',
  tax: '消費税',
  total: '合計',
  
  // Actions
  applyDiscount: '割引を適用',
  removeDiscount: '割引を削除',
  editDiscount: '割引を編集'
};

// Discount display formatting
class DiscountFormatter {
  // Format percentage discount
  static formatPercentage(percentage: number): string {
    return `${percentage}%割引`;
  }
  
  // Format fixed amount discount
  static formatFixed(amount: number): string {
    return `¥${amount.toLocaleString('ja-JP')}引き`;
  }
  
  // Format discount line on receipt
  static formatReceiptLine(
    originalPrice: number,
    discountType: 'percentage' | 'fixed',
    discountValue: number,
    finalPrice: number
  ): string {
    const discount = discountType === 'percentage' 
      ? `${discountValue}%` 
      : `¥${discountValue.toLocaleString('ja-JP')}`;
    
    return `¥${originalPrice.toLocaleString('ja-JP')} → ` +
           `¥${finalPrice.toLocaleString('ja-JP')} ` +
           `(${discount}割引)`;
  }
}
```

---

## Legal Compliance

### APPI (個人情報保護法) Compliance

```typescript
interface PrivacyCompliance {
  // Required consent items
  consent: {
    dataCollection: boolean;
    marketing: boolean;
    photoUsage: boolean;
    thirdPartySharing: boolean;
  };
  
  // Data retention
  retention: {
    customerData: '5年間',     // 5 years
    transactionData: '7年間',  // 7 years (tax law)
    photos: '3年間'            // 3 years
  };
  
  // Customer rights
  rights: {
    access: true;          // 開示請求
    correction: true;      // 訂正請求
    deletion: true;        // 削除請求
    portability: true;     // データポータビリティ
  };
}
```

### Tax Compliance

```typescript
const TAX_REQUIREMENTS = {
  // Consumption tax
  standardRate: 0.10,      // 10% standard rate
  reducedRate: 0.08,       // 8% for some items
  
  // Invoice requirements (インボイス制度)
  invoice: {
    registrationNumber: true,
    itemizedTax: true,
    taxExclusiveAmount: true,
    taxAmount: true,
    taxInclusiveAmount: true
  },
  
  // Record keeping
  records: {
    retention: 7,         // years
    format: 'electronic',
    backup: 'required'
  }
};
```

---

## UI Text Standards

### Button Labels

```typescript
const BUTTON_LABELS = {
  // Actions
  save: '保存',
  cancel: 'キャンセル',
  delete: '削除',
  edit: '編集',
  add: '追加',
  search: '検索',
  filter: '絞り込み',
  sort: '並び替え',
  
  // Navigation
  back: '戻る',
  next: '次へ',
  previous: '前へ',
  close: '閉じる',
  
  // Confirmation
  confirm: '確認',
  yes: 'はい',
  no: 'いいえ',
  ok: 'OK'
};
```

### Status Labels

```typescript
const STATUS_LABELS = {
  // Appointment status
  confirmed: '確定',
  pending: '保留中',
  completed: '完了',
  cancelled: 'キャンセル',
  noShow: '無断欠席',
  
  // Payment status
  paid: '支払済',
  unpaid: '未払い',
  partial: '一部支払済',
  refunded: '返金済',
  
  // General status
  active: '有効',
  inactive: '無効',
  expired: '期限切れ',
  draft: '下書き'
};
```

### Placeholder Text

```typescript
const PLACEHOLDERS = {
  search: '検索...',
  name: '山田 太郎',
  nameKana: 'ヤマダ タロウ',
  phone: '090-1234-5678',
  email: 'example@example.com',
  postalCode: '150-0001',
  address: '東京都渋谷区...',
  notes: 'メモを入力...',
  amount: '金額を入力'
};
```

---

## Error Message Guidelines

### Error Message Structure

```typescript
class JapaneseErrorMessage {
  static format(error: ErrorType): string {
    const prefix = '申し訳ございません。';
    const suffix = 'お手数ですが、再度お試しください。';
    
    const messages = {
      [ErrorType.NETWORK]: `${prefix}通信エラーが発生しました。${suffix}`,
      [ErrorType.VALIDATION]: '恐れ入りますが、入力内容をご確認ください。',
      [ErrorType.PERMISSION]: `${prefix}この操作を行う権限がありません。`,
      [ErrorType.NOT_FOUND]: `${prefix}お探しのデータが見つかりませんでした。`,
      [ErrorType.CONFLICT]: `${prefix}他の予約と重複しています。`,
      [ErrorType.SERVER]: `${prefix}サーバーエラーが発生しました。${suffix}`,
      [ErrorType.TIMEOUT]: `${prefix}タイムアウトしました。${suffix}`
    };
    
    return messages[error] || `${prefix}エラーが発生しました。${suffix}`;
  }
}
```

---

## Testing Requirements

### Localization Testing Checklist

```typescript
interface LocalizationTests {
  terminology: {
    customerTerms: 'お客様 only',
    noForbiddenTerms: true,
    politeLanguage: true
  };
  
  formatting: {
    dates: 'YYYY年MM月DD日',
    times: '24-hour format',
    currency: '¥ with commas',
    phones: 'XXX-XXXX-XXXX'
  };
  
  input: {
    acceptsKanji: true,
    acceptsKana: true,
    validatesPostalCode: true,
    validatesPhone: true
  };
  
  display: {
    noEnglishInUI: true,
    properHonorificUse: true,
    correctStatusLabels: true
  };
}
```

### Automated Validation

```typescript
class JapaneseComplianceValidator {
  static validateAll(app: Application): ValidationReport {
    const results = {
      terminology: this.checkTerminology(app),
      formatting: this.checkFormatting(app),
      politeness: this.checkPoliteness(app),
      legal: this.checkLegalCompliance(app)
    };
    
    return {
      passed: Object.values(results).every(r => r.passed),
      results,
      timestamp: new Date()
    };
  }
  
  private static checkTerminology(app: Application): TestResult {
    // Scan all UI text for forbidden terms
    const forbidden = ['顧客', 'customer', 'client', 'user'];
    // Implementation...
  }
  
  private static checkFormatting(app: Application): TestResult {
    // Verify all dates, times, currency formatting
    // Implementation...
  }
  
  private static checkPoliteness(app: Application): TestResult {
    // Ensure all messages use appropriate keigo
    // Implementation...
  }
  
  private static checkLegalCompliance(app: Application): TestResult {
    // Verify APPI compliance, tax calculations
    // Implementation...
  }
}
```

---

## Implementation Checklist

### Pre-Launch Requirements

- [ ] All customer references use お客様
- [ ] No English text in production UI
- [ ] Dates formatted as YYYY年MM月DD日
- [ ] Currency shows ¥ with commas
- [ ] Phone numbers formatted XXX-XXXX-XXXX
- [ ] Error messages use keigo (polite language)
- [ ] Names display family name first
- [ ] 10% consumption tax calculated correctly
- [ ] Receipt format follows Japanese standards
- [ ] APPI consent collection implemented
- [ ] All text validated by native speaker
- [ ] Cultural etiquette rules enforced
- [ ] Timezone set to JST (UTC+9)
- [ ] Character encoding supports Japanese (UTF-8)
- [ ] Font family supports Japanese characters

### Testing Verification

- [ ] Terminology compliance: 100%
- [ ] Format compliance: 100%
- [ ] Keigo usage: 100%
- [ ] Legal compliance: 100%
- [ ] Native speaker review: Complete
- [ ] Cross-device Japanese display: Verified
- [ ] Input method editor (IME) support: Tested
- [ ] Right-to-left text handling: N/A for Japanese

---

## Support Resources

### Japanese Language Support
- Technical documentation in Japanese
- User manual in Japanese
- Support tickets in Japanese
- Error codes with Japanese descriptions

### Cultural Training
- Staff guide to Japanese salon culture
- Customer service etiquette
- Business card exchange protocol
- Seasonal considerations (お正月, ゴールデンウィーク)

---

## Maintenance & Updates

### Regular Reviews
- Quarterly terminology review
- Annual legal compliance audit
- Seasonal greeting updates
- Tax rate change preparations

### Version Control
- Maintain Japanese language changelog
- Document cultural adaptations
- Track compliance updates
- Monitor regulation changes