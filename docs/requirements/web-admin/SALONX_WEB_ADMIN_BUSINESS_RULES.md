# SalonX Web Admin Business Rules
## Version 1.0 - January 2025

---

## Japanese Business Context

### Cultural Business Practices

#### Customer Terminology
```typescript
// CRITICAL: Customer reference rules
const CUSTOMER_TERMS = {
  // Required Terms
  correct: {
    japanese: 'お客様',
    romaji: 'okyakusama',
    english: 'honored customer'
  },
  
  // Forbidden Terms (Zero Tolerance)
  forbidden: [
    '顧客',     // kogaku - too formal/corporate
    'クライアント', // client - Western term
    'ユーザー',   // user - too technical
    'カスタマー',  // customer - too casual
    '客',       // kyaku - impolite without honorific
  ],
  
  // Context-specific usage
  usage: {
    addressing: 'お客様',              // Direct address
    referring: 'お客様',               // Third person reference
    possessive: 'お客様の',            // Customer's
    plural: 'お客様',                  // Same for plural
    withName: '{lastName} {firstName} 様'  // With name
  }
};
```

#### Staff Honorifics
```typescript
const STAFF_HONORIFICS = {
  // Internal references (within salon)
  internal: {
    toStaff: 'さん',        // Standard polite
    toManager: 'さん',      // Same level of respect
    toOwner: 'オーナー',     // Title only
  },
  
  // Customer-facing references
  external: {
    introducingStaff: '担当の{name}',  // Our staff {name}
    referringToStaff: '{name}スタイリスト', // Stylist {name}
  },
  
  // Written communication
  written: {
    emailSignature: '{name}',  // No honorific for self
    customerEmail: '{name}が担当させていただきます', // Humble form
  }
};
```

### Japanese Date & Time Formatting

```typescript
interface DateTimeRules {
  // Date Formats
  dateFormats: {
    full: 'YYYY年MM月DD日（曜日）';    // 2025年1月27日（月）
    short: 'MM月DD日';                // 1月27日
    numeric: 'YYYY/MM/DD';           // 2025/01/27
    fiscal: 'YYYY年度';               // 2025年度 (April-March)
  };
  
  // Time Formats
  timeFormats: {
    standard: 'HH:mm';               // 14:30 (24-hour)
    withPeriod: '午後2時30分';        // Afternoon 2:30
    duration: 'X時間Y分';             // X hours Y minutes
  };
  
  // Special Periods
  specialPeriods: {
    goldenWeek: 'ゴールデンウィーク';   // Late April - Early May
    obon: 'お盆';                     // Mid-August
    newYear: '年末年始';               // Dec 29 - Jan 3
  };
}

// Implementation
function formatJapaneseDate(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dayOfWeek = ['日', '月', '火', '水', '木', '金', '土'][date.getDay()];
  
  return `${year}年${month}月${day}日（${dayOfWeek}）`;
}
```

### Currency & Number Formatting

```typescript
interface CurrencyRules {
  // Currency Display
  format: {
    symbol: '¥';
    position: 'prefix';           // ¥1,234
    thousandsSeparator: ',';      // 1,234,567
    decimalPlaces: 0;            // No decimals for JPY
    
    // Special formatting
    taxIncluded: '¥{amount}（税込）';  // ¥1,100（税込）
    taxExcluded: '¥{amount}（税抜）';  // ¥1,000（税抜）
  };
  
  // Number Formatting
  numbers: {
    phone: 'XXX-XXXX-XXXX';      // 090-1234-5678
    postalCode: 'XXX-XXXX';      // 150-0001
    businessNumber: 'T-XXXXXXXXXXXXX'; // T + 13 digits
  };
}

// Implementation
function formatCurrency(amount: number, includeTax: boolean = true): string {
  const formatted = amount.toLocaleString('ja-JP');
  return includeTax ? `¥${formatted}（税込）` : `¥${formatted}`;
}
```

---

## Financial Business Rules

### Tax Calculations

```typescript
interface TaxRules {
  // Japanese Consumption Tax
  consumptionTax: {
    standard: 0.10,              // 10% standard rate
    reduced: 0.08,               // 8% for certain items (not applicable to salons)
    effectiveDate: '2019-10-01',
  };
  
  // Tax Calculation Methods
  calculation: {
    // Method 1: Tax-included pricing (内税)
    taxIncluded: {
      getNetAmount: (gross: number) => Math.floor(gross / 1.10),
      getTaxAmount: (gross: number) => gross - Math.floor(gross / 1.10),
    },
    
    // Method 2: Tax-excluded pricing (外税)
    taxExcluded: {
      getGrossAmount: (net: number) => Math.floor(net * 1.10),
      getTaxAmount: (net: number) => Math.floor(net * 0.10),
    },
    
    // Rounding rules
    rounding: 'floor', // Always round down for JPY
  };
}

// Implementation
class TaxCalculator {
  private readonly TAX_RATE = 0.10;
  
  calculateWithTax(amount: number): TaxCalculation {
    const tax = Math.floor(amount * this.TAX_RATE);
    const total = amount + tax;
    
    return {
      subtotal: amount,
      tax: tax,
      total: total,
      rate: this.TAX_RATE
    };
  }
  
  extractTax(totalWithTax: number): TaxCalculation {
    const subtotal = Math.floor(totalWithTax / (1 + this.TAX_RATE));
    const tax = totalWithTax - subtotal;
    
    return {
      subtotal: subtotal,
      tax: tax,
      total: totalWithTax,
      rate: this.TAX_RATE
    };
  }
}
```

### Receipt Requirements

```typescript
interface ReceiptRules {
  // Required Information
  required: {
    shopName: string;            // 店舗名
    address: string;             // 住所
    phone: string;               // 電話番号
    date: string;                // 日付
    receiptNumber: string;       // レシート番号
    
    // Transaction details
    items: {
      name: string;             // 品目
      quantity: number;         // 数量
      unitPrice: number;        // 単価
      amount: number;           // 金額
    }[];
    
    // Totals
    subtotal: number;           // 小計
    tax: number;                // 消費税
    total: number;              // 合計
    
    // Payment
    received: number;           // お預かり
    change: number;             // お釣り
  };
  
  // Optional Information
  optional: {
    staffName?: string;         // 担当者
    customerName?: string;      // Only if requested
    businessNumber?: string;    // 事業者番号
    notes?: string;            // 備考
  };
  
  // Format Rules
  format: {
    numberWidth: 8,            // Fixed width for amounts
    dateFormat: 'YYYY年MM月DD日 HH:mm',
    numberFormat: '¥#,###',
  };
}
```

### Fiscal Year & Reporting

```typescript
interface FiscalRules {
  // Japanese Fiscal Year
  fiscalYear: {
    start: { month: 4, day: 1 },    // April 1st
    end: { month: 3, day: 31 },     // March 31st
    
    getCurrentFiscalYear: (date: Date) => {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      return month >= 4 ? year : year - 1;
    }
  };
  
  // Reporting Periods
  reportingPeriods: {
    monthly: 'Monthly financial closing on last day',
    quarterly: [
      'Q1: April - June',
      'Q2: July - September',
      'Q3: October - December',
      'Q4: January - March'
    ],
    annual: 'Annual report due by May 31st'
  };
  
  // Tax Filing
  taxFiling: {
    consumptionTax: 'Quarterly or monthly depending on revenue',
    incomeTax: 'Annual filing by March 15th',
    localTax: 'Varies by prefecture'
  };
}
```

---

## Staff Management Rules

### Commission Calculations

```typescript
interface CommissionRules {
  // Commission Structure
  structure: {
    // Service-based commission
    services: {
      junior: 0.30,        // 30% for junior stylists
      senior: 0.35,        // 35% for senior stylists
      specialist: 0.40,    // 40% for specialists
    },
    
    // Product sales commission
    products: {
      standard: 0.10,      // 10% on retail products
      professional: 0.15,  // 15% on professional products
    },
    
    // Performance bonuses
    bonuses: {
      newCustomer: 1000,   // ¥1,000 per new customer
      targetAchievement: {
        '100%': 0.05,      // 5% bonus at 100% of target
        '120%': 0.10,      // 10% bonus at 120% of target
        '150%': 0.15,      // 15% bonus at 150% of target
      },
      customerRetention: {
        '80%': 500,        // ¥500 bonus for 80% retention
        '90%': 1000,       // ¥1,000 bonus for 90% retention
      }
    }
  };
  
  // Calculation Method
  calculation: {
    // Base commission
    base: (revenue: number, rate: number) => Math.floor(revenue * rate),
    
    // With deductions
    withDeductions: (base: number, deductions: Deduction[]) => {
      return deductions.reduce((amount, d) => amount - d.amount, base);
    },
    
    // Payment timing
    paymentSchedule: 'Monthly on 25th',
    cutoffDate: 'Last day of month',
  };
}

// Implementation
class CommissionCalculator {
  calculate(staff: Staff, period: Period): CommissionResult {
    const serviceRevenue = this.getServiceRevenue(staff, period);
    const productRevenue = this.getProductRevenue(staff, period);
    
    const serviceCommission = Math.floor(serviceRevenue * this.getServiceRate(staff));
    const productCommission = Math.floor(productRevenue * this.getProductRate());
    
    const bonuses = this.calculateBonuses(staff, period);
    const deductions = this.getDeductions(staff, period);
    
    const gross = serviceCommission + productCommission + bonuses;
    const net = gross - deductions;
    
    return {
      gross,
      net,
      breakdown: {
        service: serviceCommission,
        product: productCommission,
        bonuses,
        deductions
      }
    };
  }
}
```

### Scheduling Rules

```typescript
interface SchedulingRules {
  // Working Hours
  workingHours: {
    standard: {
      fullTime: 40,        // Hours per week
      partTime: 30,        // Maximum for part-time
    },
    overtime: {
      threshold: 8,        // Hours per day
      rate: 1.25,         // 125% for overtime
      lateNight: 1.50,    // 150% for 22:00-05:00
    }
  };
  
  // Break Requirements
  breaks: {
    required: [
      { minHours: 6, breakMinutes: 45 },   // 45 min for 6+ hours
      { minHours: 8, breakMinutes: 60 },   // 60 min for 8+ hours
    ],
    timing: 'Must be taken between 12:00-14:00 if possible'
  };
  
  // Shift Patterns
  shiftPatterns: {
    early: { start: '09:00', end: '18:00' },
    middle: { start: '10:00', end: '19:00' },
    late: { start: '11:00', end: '20:00' },
  };
  
  // Time Off Rules
  timeOff: {
    paidLeave: {
      initial: 10,         // Days after 6 months
      increment: 1,        // Additional day per year
      maximum: 20,         // Maximum accumulation
      expiry: 2,          // Years until expiration
    },
    holidays: 'National holidays plus salon-specific days'
  };
}
```

### Performance Metrics

```typescript
interface PerformanceRules {
  // KPI Definitions
  kpis: {
    // Revenue metrics
    revenue: {
      target: 'Monthly target set by owner',
      calculation: 'Sum of all services and products',
      weight: 0.40  // 40% of overall score
    },
    
    // Customer metrics
    customers: {
      retention: {
        calculation: 'Returning customers / Total customers',
        target: 0.80,  // 80% retention
        weight: 0.20   // 20% of overall score
      },
      satisfaction: {
        calculation: 'Average rating from feedback',
        target: 4.5,   // Out of 5
        weight: 0.20   // 20% of overall score
      },
      newAcquisition: {
        calculation: 'New customers brought in',
        target: 5,     // Per month
        weight: 0.10   // 10% of overall score
      }
    },
    
    // Operational metrics
    operational: {
      punctuality: {
        calculation: 'On-time arrivals / Total days',
        target: 0.95,  // 95% on-time
        weight: 0.05   // 5% of overall score
      },
      utilization: {
        calculation: 'Booked hours / Available hours',
        target: 0.75,  // 75% utilization
        weight: 0.05   // 5% of overall score
      }
    }
  };
  
  // Performance Review
  review: {
    frequency: 'Quarterly',
    ratingScale: [
      { score: 90, rating: 'Exceptional' },
      { score: 80, rating: 'Exceeds Expectations' },
      { score: 70, rating: 'Meets Expectations' },
      { score: 60, rating: 'Needs Improvement' },
      { score: 0, rating: 'Unsatisfactory' }
    ]
  };
}
```

---

## Customer Management Rules

### Customer Categories

```typescript
interface CustomerCategoryRules {
  // Automatic categorization
  categories: {
    new: {
      criteria: 'First visit',
      duration: '3 months from first visit',
      perks: 'New customer discount available'
    },
    regular: {
      criteria: 'Visit at least once every 2 months',
      minVisits: 3,
      perks: 'Priority booking'
    },
    vip: {
      criteria: 'Monthly visits OR annual spend > ¥200,000',
      minVisits: 12,
      perks: 'Exclusive offers, priority booking, birthday gift'
    },
    dormant: {
      criteria: 'No visit in last 3 months',
      action: 'Send re-engagement campaign'
    },
    lost: {
      criteria: 'No visit in last 6 months',
      action: 'Win-back campaign'
    }
  };
  
  // Transition rules
  transitions: {
    upgrade: 'Automatic based on criteria',
    downgrade: 'After period of inactivity',
    manual: 'Owner can override category'
  };
}
```

### Privacy & Data Handling (APPI Compliance)

```typescript
interface PrivacyRules {
  // Personal Information Protection Act (個人情報保護法)
  appiCompliance: {
    // Data collection
    collection: {
      consent: 'Explicit consent required',
      purpose: 'Must specify use purpose',
      minimization: 'Collect only necessary data'
    },
    
    // Data usage
    usage: {
      limitation: 'Use only for stated purpose',
      sharing: 'No third-party sharing without consent',
      marketing: 'Opt-in required for marketing'
    },
    
    // Data rights
    rights: {
      access: 'Customers can request their data',
      correction: 'Right to correct inaccurate data',
      deletion: 'Right to erasure under conditions',
      portability: 'Export data in standard format'
    },
    
    // Data security
    security: {
      encryption: 'Sensitive data must be encrypted',
      access: 'Role-based access control',
      audit: 'Log all data access',
      breach: 'Notify within 72 hours'
    },
    
    // Retention
    retention: {
      transactional: '7 years for tax purposes',
      marketing: '2 years from last interaction',
      photos: 'Until customer requests deletion'
    }
  };
}

// Implementation
class PrivacyManager {
  async handleDataRequest(customerId: string, type: DataRequestType) {
    // Log the request
    await this.auditLog.record({
      action: 'DATA_REQUEST',
      type: type,
      customerId: customerId,
      timestamp: new Date(),
      ipAddress: this.getIpAddress()
    });
    
    switch (type) {
      case 'ACCESS':
        return this.exportCustomerData(customerId);
      case 'CORRECTION':
        return this.enableDataCorrection(customerId);
      case 'DELETION':
        return this.processDataDeletion(customerId);
      case 'PORTABILITY':
        return this.exportPortableData(customerId);
    }
  }
}
```

### Customer Communication

```typescript
interface CommunicationRules {
  // Channel preferences
  channels: {
    phone: {
      hours: '10:00-19:00',
      purposes: ['booking', 'urgent']
    },
    email: {
      responseTime: '24 hours',
      purposes: ['confirmation', 'marketing', 'feedback']
    },
    line: {
      businessAccount: true,
      autoReply: 'Outside business hours',
      purposes: ['booking', 'questions', 'promotions']
    },
    sms: {
      limited: true,
      purposes: ['reminders', 'urgent']
    }
  };
  
  // Message templates
  templates: {
    // Appointment reminders
    reminder: {
      timing: '24 hours before',
      content: `
        {customerName}様
        
        明日のご予約のお知らせです。
        
        日時：{date} {time}
        メニュー：{services}
        担当：{staffName}
        
        ご来店お待ちしております。
        
        {salonName}
      `
    },
    
    // Thank you message
    thankYou: {
      timing: 'Same day after visit',
      content: `
        {customerName}様
        
        本日はご来店いただき、誠にありがとうございました。
        またのご来店を心よりお待ちしております。
        
        {salonName}
      `
    }
  };
}
```

---

## Appointment & Booking Rules

### Booking Policies

```typescript
interface BookingRules {
  // Advance booking
  advance: {
    maximum: 30,           // Days in advance
    minimum: 4,           // Hours notice required
    
    // Different rules by customer type
    byCustomerType: {
      new: { maxDays: 14, minHours: 24 },
      regular: { maxDays: 30, minHours: 4 },
      vip: { maxDays: 60, minHours: 2 }
    }
  };
  
  // Cancellation policy
  cancellation: {
    free: {
      window: 24,         // Hours before appointment
      method: 'Any method'
    },
    late: {
      window: 4,          // Hours before appointment
      fee: 0,            // No fee but logged
      maxPerYear: 3      // Before restrictions
    },
    noShow: {
      fee: 0,            // No fee for first offense
      restriction: 'After 3 no-shows, require prepayment'
    }
  };
  
  // Booking limits
  limits: {
    perCustomer: {
      concurrent: 3,      // Maximum future bookings
      perWeek: 7,       // Maximum per week
    },
    perStaff: {
      concurrent: 8,      // Maximum per day
      bufferTime: 10,    // Minutes between appointments
    }
  };
  
  // Online booking
  online: {
    available: true,
    requiresVerification: true,  // Phone or email
    autoConfirm: false,         // Manual confirmation required
    depositRequired: false      // For new customers
  };
}
```

### Appointment Duration Calculations

```typescript
interface DurationRules {
  // Service timing components
  components: {
    consultation: 10,      // Initial consultation
    preparation: 5,       // Setup time
    processing: 0,        // Actual service time (varies)
    development: 0,       // Waiting time (for chemical services)
    finishing: 10,        // Final styling
    cleanup: 10,         // Between appointments
  };
  
  // Service-specific durations
  services: {
    // Cut services
    cut: {
      mens: { processing: 30, total: 45 },
      womens: { processing: 45, total: 60 },
      kids: { processing: 20, total: 30 }
    },
    
    // Color services
    color: {
      full: { processing: 60, development: 30, total: 120 },
      roots: { processing: 30, development: 30, total: 90 },
      highlights: { processing: 90, development: 30, total: 150 }
    },
    
    // Perm services
    perm: {
      standard: { processing: 60, development: 30, total: 120 },
      digital: { processing: 90, development: 45, total: 180 }
    },
    
    // Treatment services
    treatment: {
      quick: { processing: 15, total: 30 },
      intensive: { processing: 30, development: 15, total: 60 }
    }
  };
  
  // Combination rules
  combinations: {
    // When multiple services are booked
    optimization: 'Overlap development times when possible',
    
    // Common combinations
    presets: [
      {
        services: ['cut', 'color'],
        optimizedDuration: 150,  // vs 180 if separate
      },
      {
        services: ['cut', 'perm'],
        optimizedDuration: 150,  // vs 165 if separate
      }
    ]
  };
}
```

---

## Inventory Management Rules

### Stock Management

```typescript
interface InventoryRules {
  // Stock levels
  levels: {
    minimum: 'Set per product based on usage',
    maximum: 'Based on storage capacity and expiry',
    reorder: 'When stock reaches minimum + buffer',
    
    // Automatic calculations
    calculations: {
      minimum: (weeklyUsage: number) => weeklyUsage * 2,
      reorder: (minimum: number) => minimum * 1.5,
      maximum: (reorder: number) => reorder * 3
    }
  };
  
  // Stock valuation
  valuation: {
    method: 'FIFO',  // First In, First Out
    currency: 'JPY',
    includeTax: false  // Store prices without tax
  };
  
  // Expiry management
  expiry: {
    warningDays: 90,   // Alert 90 days before expiry
    categories: {
      chemicals: { shelfLife: 365, openLife: 180 },
      cosmetics: { shelfLife: 1095, openLife: 365 },
      tools: { shelfLife: null, maintenanceDays: 90 }
    }
  };
  
  // Movement tracking
  movements: {
    types: [
      'purchase',      // Stock received
      'sale',         // Used in service or sold
      'adjustment',   // Manual count correction
      'damage',       // Damaged goods
      'expiry',       // Expired products
      'return'        // Returned to supplier
    ],
    
    approval: {
      adjustment: 'Requires manager approval if > 10% variance',
      damage: 'Requires photo and reason',
      return: 'Requires supplier confirmation'
    }
  };
}
```

### Product Usage Tracking

```typescript
interface UsageRules {
  // Automatic deduction
  deduction: {
    // Service-based usage
    serviceUsage: {
      color: {
        short: { amount: 60, unit: 'ml' },
        medium: { amount: 90, unit: 'ml' },
        long: { amount: 120, unit: 'ml' }
      },
      perm: {
        solution1: { amount: 100, unit: 'ml' },
        solution2: { amount: 100, unit: 'ml' }
      },
      treatment: {
        standard: { amount: 30, unit: 'ml' }
      }
    },
    
    // Deduction timing
    timing: 'On service completion',
    
    // Bulk products
    bulkProducts: {
      tracking: 'Convert to smaller units',
      example: '1L bottle = 1000ml for tracking'
    }
  };
  
  // Waste tracking
  waste: {
    acceptable: 0.05,  // 5% waste is acceptable
    reporting: 'Monthly waste report',
    investigation: 'Required if > 10% waste'
  };
}
```

---

## Promotion & Campaign Rules

### Discount Rules

```typescript
interface DiscountRules {
  // Discount types
  types: {
    percentage: {
      min: 5,         // Minimum 5%
      max: 50,        // Maximum 50%
      increment: 5    // In 5% increments
    },
    fixed: {
      min: 100,       // Minimum ¥100
      max: 10000,     // Maximum ¥10,000
      increment: 100  // In ¥100 increments
    }
  };
  
  // Application rules
  application: {
    stacking: false,    // Cannot combine discounts
    priority: [
      'campaign',      // Campaign discounts first
      'membership',    // Then membership discounts
      'coupon'        // Finally coupon discounts
    ],
    
    restrictions: {
      newCustomer: 'First visit only',
      services: 'Exclude certain premium services',
      products: 'Exclude professional products',
      minimum: 'May require minimum purchase'
    }
  };
  
  // Campaign rules
  campaigns: {
    duration: {
      minimum: 7,      // Days
      maximum: 90      // Days
    },
    
    types: [
      {
        name: 'Seasonal',
        example: 'Summer campaign',
        typical: '20% off color services'
      },
      {
        name: 'Birthday',
        window: '± 2 weeks from birthday',
        typical: '30% off any service'
      },
      {
        name: 'Referral',
        reward: 'Both referrer and referee get discount',
        typical: '¥1,000 off'
      },
      {
        name: 'Package',
        description: 'Bundle services',
        typical: 'Cut + Color for special price'
      }
    ]
  };
}
```

### Loyalty Program Rules

```typescript
interface LoyaltyRules {
  // Point system
  points: {
    earning: {
      rate: 0.01,        // 1 point per ¥100 spent
      multipliers: {
        birthday: 2,     // Double points on birthday month
        vip: 1.5,       // VIP customers earn 50% more
      },
      exclusions: ['discounted services', 'sale items']
    },
    
    redemption: {
      rate: 1,          // 1 point = ¥1
      minimum: 500,     // Minimum 500 points to redeem
      maximum: 10000,   // Maximum 10,000 points per transaction
      expiry: 365       // Points expire after 1 year
    }
  };
  
  // Membership tiers
  tiers: {
    bronze: {
      requirement: 'Default',
      benefits: ['Earn points', 'Birthday discount']
    },
    silver: {
      requirement: '¥50,000 annual spend',
      benefits: ['1.2x points', '10% birthday discount', 'Priority booking']
    },
    gold: {
      requirement: '¥100,000 annual spend',
      benefits: ['1.5x points', '20% birthday discount', 'VIP events']
    },
    platinum: {
      requirement: '¥200,000 annual spend',
      benefits: ['2x points', '30% birthday discount', 'Exclusive services']
    }
  };
}
```

---

## Reporting & Analytics Rules

### Financial Reporting

```typescript
interface ReportingRules {
  // Report types
  reports: {
    daily: {
      generation: 'Automatic at day end',
      contents: ['Sales', 'Services', 'Products', 'Staff performance'],
      distribution: 'Owner email'
    },
    
    monthly: {
      generation: 'First day of month',
      contents: [
        'P&L statement',
        'Cash flow',
        'Staff commissions',
        'Inventory valuation',
        'Customer metrics'
      ],
      retention: '7 years'
    },
    
    annual: {
      generation: 'April 1st (fiscal year)',
      contents: [
        'Annual P&L',
        'Balance sheet',
        'Tax summary',
        'Growth analysis'
      ],
      audit: 'Required for tax filing'
    }
  };
  
  // Calculations
  calculations: {
    revenue: 'Sum of all transactions including tax',
    costs: {
      products: 'Cost price of products used/sold',
      staff: 'Salaries + commissions + benefits',
      overhead: 'Rent + utilities + supplies',
      marketing: 'Advertising + promotions'
    },
    profit: {
      gross: 'Revenue - Direct costs',
      operating: 'Gross profit - Operating expenses',
      net: 'Operating profit - Tax'
    }
  };
  
  // KPIs
  kpis: {
    financial: [
      'Revenue growth rate',
      'Profit margin',
      'Average transaction value',
      'Revenue per staff'
    ],
    operational: [
      'Utilization rate',
      'Customer retention',
      'Service efficiency',
      'Inventory turnover'
    ],
    customer: [
      'Acquisition cost',
      'Lifetime value',
      'Satisfaction score',
      'Referral rate'
    ]
  };
}
```

### Data Export Rules

```typescript
interface ExportRules {
  // Formats
  formats: {
    reports: ['PDF', 'Excel', 'CSV'],
    data: ['JSON', 'CSV'],
    documents: ['PDF']
  };
  
  // Compliance exports
  compliance: {
    tax: {
      format: 'CSV for tax software import',
      fields: 'JCT compliant format',
      period: 'Monthly or quarterly'
    },
    
    audit: {
      format: 'PDF with digital signature',
      contents: 'Complete transaction log',
      retention: '7 years minimum'
    },
    
    customer: {
      format: 'JSON or CSV',
      scope: 'All data for requesting customer',
      timeline: 'Within 30 days of request'
    }
  };
  
  // Security
  security: {
    encryption: 'Required for sensitive data',
    password: 'Optional PDF password protection',
    expiry: 'Download links expire after 24 hours',
    audit: 'Log all exports with user and timestamp'
  };
}
```

---

## System Configuration Rules

### Business Hours Configuration

```typescript
interface BusinessHoursRules {
  // Standard configuration
  standard: {
    // Regular hours
    regular: {
      weekdays: { open: '10:00', close: '20:00' },
      saturday: { open: '10:00', close: '20:00' },
      sunday: { open: '10:00', close: '19:00' }
    },
    
    // Special hours
    special: {
      lastOrderTime: 60,  // Minutes before closing
      lastEntryTime: 90,  // Minutes before closing for new customers
    }
  };
  
  // Holiday handling
  holidays: {
    // National holidays
    national: [
      '元日', '成人の日', '建国記念の日', '天皇誕生日',
      '春分の日', '昭和の日', '憲法記念日', 'みどりの日',
      'こどもの日', '海の日', '山の日', '敬老の日',
      '秋分の日', 'スポーツの日', '文化の日', '勤労感謝の日'
    ],
    
    // Salon-specific
    custom: {
      regular: 'Second and third Tuesday each month',
      special: 'Year-end/New Year, Obon, Golden Week'
    }
  };
}
```

### Notification Rules

```typescript
interface NotificationRules {
  // Triggers
  triggers: {
    appointments: {
      reminder: { timing: '-24h', channel: 'email' },
      confirmation: { timing: 'immediate', channel: 'email' },
      cancellation: { timing: 'immediate', channel: 'email' }
    },
    
    inventory: {
      lowStock: { threshold: 'minimum', channel: 'dashboard' },
      expiry: { timing: '-90d', channel: 'email' }
    },
    
    staff: {
      scheduleChange: { timing: 'immediate', channel: 'app' },
      performanceReport: { timing: 'monthly', channel: 'email' }
    },
    
    system: {
      error: { severity: 'critical', channel: 'email+sms' },
      backup: { status: 'complete', channel: 'dashboard' }
    }
  };
  
  // Delivery rules
  delivery: {
    batching: 'Group non-urgent notifications',
    quiet: { start: '22:00', end: '08:00' },
    retry: { attempts: 3, interval: 300 }, // seconds
    fallback: 'If primary fails, use secondary channel'
  };
}
```