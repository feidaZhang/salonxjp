# CRM (Customer Relationship Management) Feature Specification
## Digital Customer Karute System

---

## Overview

The CRM system replaces traditional paper customer cards (カルテ) with a comprehensive digital system. It provides detailed customer profiles, service history, preferences, and photo management, enabling personalized service that exemplifies Japanese omotenashi (hospitality).

---

## User Stories

### As a Stylist
- I want to quickly find customer information during appointments
- I want to see before/after photos from previous visits
- I want to record detailed notes about preferences
- I want to track allergies and sensitivities

### As an Owner/Manager
- I want to analyze customer lifetime value
- I want to identify VIP customers
- I want to track customer retention
- I want to manage customer communications

### As a Receptionist
- I want to search customers quickly by name/phone
- I want to register new customers efficiently
- I want to update contact information
- I want to see upcoming appointments

---

## UI Components

### 1. Customer List View

```
┌──────────────────────────────────────────────────────┐
│ 顧客管理     [Search: _______] [F] [+ 新規顧客]       │
├──────────────────────────────────────────────────────┤
│ [List] [Grid] [Kanban] [Table]        Sort: [Last Visit ▼] │
├──────────────────────────────────────────────────────┤
│ All | Regular | New | VIP | Inactive                   │
├──────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────┐  │
│ │ 👤 佐藤 花子        来店: 12回  最終: 3日前      │  │
│ │ 📱 090-1234-5678   💰 ¥156,000  📧 hanako@...  │  │
│ └─────────────────────────────────────────────────┘  │
│ ┌─────────────────────────────────────────────────┐  │
│ │ 👤 山田 太郎        来店: 8回   最終: 1週間前    │  │
│ │ 📱 080-5678-9012   💰 ¥98,000   📧 yamada@...  │  │
│ └─────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

### View Modes

```typescript
enum ViewMode {
  LIST = 'list',       // Compact rows
  GRID = 'grid',       // Photo cards
  KANBAN = 'kanban',   // Grouped by status
  TABLE = 'table'      // Full data table
}

interface CustomerListItem {
  id: string;
  name: string;
  nameKana: string;
  phone: string;
  email?: string;
  lastVisit: Date;
  totalVisits: number;
  totalSpent: number;
  category: CustomerCategory;
  tags: string[];
  preferredStaff?: string;
  avatar?: string;
}

enum CustomerCategory {
  REGULAR = 'regular',    // 常連
  NEW = 'new',           // 新規
  VIP = 'vip',           // VIP
  INACTIVE = 'inactive',  // 休眠
  BLACKLIST = 'blacklist' // ブラックリスト
}
```

---

## 2. Customer Karute (Digital Card)

### Modal Structure
```
┌────────────────────────────────────────────────────────┐
│ 👤 佐藤 花子 - Digital Karute                    [✕]   │
├────────────────────────────────────────────────────────┤
│ [Overview][Photos][Service History][Notes][Current Session] │
├────────────────────────────────────────────────────────┤
│                      [Active Tab Content]               │
└────────────────────────────────────────────────────────┘
```

### Overview Tab

```typescript
interface CustomerOverview {
  // Personal Information
  personalInfo: {
    id: string;
    nameJp: string;         // 佐藤 花子
    nameKana: string;       // サトウ ハナコ
    nameEn?: string;        // Hanako Sato
    birthday?: Date;
    age?: number;           // Calculated
    gender?: Gender;
    occupation?: string;
  };
  
  // Contact Information
  contactInfo: {
    phone: string;          // 090-1234-5678
    email?: string;
    lineId?: string;        // @hanako_sato
    address?: Address;
    emergencyContact?: Contact;
  };
  
  // Membership Information
  membership: {
    memberSince: Date;
    memberNumber?: string;
    tier?: MemberTier;      // Regular, VIP, Premium
    points?: number;
    expiryDate?: Date;
  };
  
  // Quick Stats
  stats: {
    totalVisits: number;
    totalSpent: number;
    averageSpent: number;
    daysSinceLastVisit: number;
    noShowCount: number;
    cancellationCount: number;
    referralCount: number;
  };
  
  // Preferences & Characteristics
  preferences: {
    hairType: HairType;
    scalpCondition: ScalpCondition;
    hairConcerns: string[];
    stylePreferences: string[];
    colorHistory: ColorHistory[];
    chemicalHistory: ChemicalTreatment[];
  };
  
  // Health & Safety
  healthInfo: {
    allergies: string[];
    sensitivities: string[];
    medications?: string[];
    pregnancyStatus?: boolean;
    specialConsiderations?: string;
  };
  
  // Service Preferences
  servicePrefs: {
    preferredStaff?: string;
    preferredTime?: string;  // Morning, afternoon, evening
    preferredDays?: DayOfWeek[];
    avoidStaff?: string[];
    specialRequests?: string;
  };
}
```

**UI Layout:**
```
┌─────────────────────────────────────────────────────┐
│ Client Information          │  Quick Stats          │
│ Name: 佐藤 花子            │  Total Visits: 12     │
│ Phone: 090-1234-5678       │  Total Spent: ¥156K   │
│ Email: hanako@email.com    │  Avg/Visit: ¥13K     │
│ LINE: @hanako_sato         │  Last Visit: 3 days   │
│ Member Since: 2023-06-15   │                       │
├─────────────────────────────────────────────────────┤
│ Preferences & Allergies                             │
│ Hair Type: Fine, Straight, Color-treated            │
│ Preferred Stylist: 田中 美容                        │
│ Allergies: ⚠️ PPD (染料アレルギー)                  │
│ Notes: Prefers natural colors, sensitive scalp      │
└─────────────────────────────────────────────────────┘
```

### Photos Tab

```typescript
interface PhotoManagement {
  categories: PhotoCategory[];
  photos: CustomerPhoto[];
  comparisons: PhotoComparison[];
}

enum PhotoCategory {
  BEFORE = 'before',
  AFTER = 'after',
  STYLE_REFERENCE = 'reference',
  COLOR_SAMPLE = 'color',
  PROBLEM_AREA = 'problem'
}

interface CustomerPhoto {
  id: string;
  url: string;
  thumbnailUrl: string;
  category: PhotoCategory;
  takenDate: Date;
  serviceId?: string;      // Linked to service
  staffId: string;
  notes?: string;
  tags: string[];
}

interface PhotoComparison {
  beforePhoto: CustomerPhoto;
  afterPhoto: CustomerPhoto;
  serviceDate: Date;
  serviceName: string;
}
```

**UI Features:**
- Grid gallery view
- Before/After comparison slider
- Zoom on tap
- Upload from camera/gallery
- Auto-date stamping
- Privacy blur option

### Service History Tab

```typescript
interface ServiceHistory {
  services: ServiceRecord[];
  totalCount: number;
  totalRevenue: number;
  favoriteServices: Service[];
  lastVisit: ServiceRecord;
}

interface ServiceRecord {
  id: string;
  date: Date;
  services: ServiceDetail[];
  staff: Staff;
  totalAmount: number;
  duration: number;
  products: ProductUsed[];
  techniques: string[];
  result: ServiceResult;
  nextRecommendation?: string;
  photos?: CustomerPhoto[];
}

interface ServiceDetail {
  name: string;
  category: ServiceCategory;
  specifications: {
    color?: ColorSpec;
    perm?: PermSpec;
    treatment?: TreatmentSpec;
    cut?: CutSpec;
  };
  notes: string;
}
```

**Display Format:**
```
┌─────────────────────────────────────────────────────┐
│ 2025-01-15 (2週間前)                               │
│ カット & カラー - 田中 美容 - ¥15,800              │
│ • カット: レイヤーボブ                              │
│ • カラー: 8トーン アッシュブラウン                  │
│ • 使用: イルミナカラー オーシャン                    │
│ [写真を見る] [詳細]                                │
├─────────────────────────────────────────────────────┤
│ 2024-12-20 (1ヶ月前)                               │
│ トリートメント - 鈴木 良子 - ¥8,500                │
│ • トリートメント: ケラスターゼ                      │
│ [写真を見る] [詳細]                                │
└─────────────────────────────────────────────────────┘
```

### Notes Tab

```typescript
interface NotesManagement {
  notes: CustomerNote[];
  categories: NoteCategory[];
  sharedNotes: boolean;
}

interface CustomerNote {
  id: string;
  date: Date;
  author: Staff;
  content: string;          // Markdown supported
  category: NoteCategory;
  isPrivate: boolean;       // Staff only vs shared
  isPinned: boolean;        // Important notes
  attachments?: Attachment[];
  mentions?: Staff[];       // @mentions
}

enum NoteCategory {
  CONSULTATION = 'consultation',
  TREATMENT = 'treatment', 
  FOLLOWUP = 'followup',
  COMPLAINT = 'complaint',
  SPECIAL = 'special'
}
```

**Features:**
- Rich text editor
- Staff attribution
- Chronological order
- Search within notes
- Pin important notes
- Private/shared toggle

### Current Session Tab

```typescript
interface CurrentSession {
  appointment: Appointment;
  checkinTime?: Date;
  services: ServiceProgress[];
  products: ProductUsage[];
  notes: string;
  photos: CustomerPhoto[];
  timer: SessionTimer;
}

interface ServiceProgress {
  service: Service;
  status: ProgressStatus;
  startTime?: Date;
  endTime?: Date;
  staff: Staff;
  notes?: string;
}

enum ProgressStatus {
  WAITING = 'waiting',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  SKIPPED = 'skipped'
}
```

---

## 3. Customer Registration

### New Customer Form

```typescript
interface CustomerRegistration {
  // Required Fields
  required: {
    nameKanji: string;      // 漢字
    nameKana: string;       // カナ
    phone: string;
    consent: boolean;       // Privacy policy
  };
  
  // Optional Fields
  optional: {
    email?: string;
    birthday?: Date;
    gender?: Gender;
    referralSource?: ReferralSource;
    occupation?: string;
    address?: Address;
  };
  
  // Initial Consultation
  consultation: {
    hairType?: HairType;
    scalpCondition?: ScalpCondition;
    concerns?: string[];
    allergies?: string[];
    currentProducts?: string[];
    visitFrequency?: string;
    budget?: BudgetRange;
  };
}

enum ReferralSource {
  WALK_IN = 'walk_in',
  FRIEND = 'friend',
  ONLINE = 'online',
  INSTAGRAM = 'instagram',
  HOTPEPPER = 'hotpepper'
}
```

---

## Search & Filtering

### Search Capabilities

```typescript
interface SearchOptions {
  searchFields: [
    'name',           // 名前
    'nameKana',       // カナ
    'phone',          // 電話番号
    'email',          // メール
    'memberNumber'    // 会員番号
  ];
  
  filters: {
    category?: CustomerCategory[];
    lastVisit?: DateRange;
    visitCount?: NumberRange;
    spentAmount?: NumberRange;
    tags?: string[];
    staff?: string[];
    hasUpcoming?: boolean;
    hasNotes?: boolean;
  };
  
  sorting: {
    field: SortField;
    direction: 'asc' | 'desc';
  };
}

enum SortField {
  NAME = 'name',
  LAST_VISIT = 'lastVisit',
  TOTAL_VISITS = 'totalVisits',
  TOTAL_SPENT = 'totalSpent',
  CREATED_DATE = 'createdDate'
}
```

### Quick Filters
- Recent (過去1週間)
- Birthday this month (今月誕生日)
- High value (VIP)
- Inactive (3ヶ月以上)
- New (初回)

---

## Data Management

### Privacy & Compliance

```typescript
interface PrivacyControls {
  dataRetention: {
    activeCustomer: 'indefinite';
    inactiveCustomer: '5 years';
    photos: '2 years';
    deletedCustomer: '30 days';  // Soft delete
  };
  
  exportFormats: ['CSV', 'PDF', 'JSON'];
  
  anonymization: {
    replacePersonalInfo(): void;
    deletePhotos(): void;
    retainStats: boolean;
  };
  
  consent: {
    marketing: boolean;
    photoUsage: boolean;
    dataSharing: boolean;
    recordedDate: Date;
  };
}
```

### Duplicate Detection

```typescript
interface DuplicateDetection {
  checkDuplicate(customer: Customer): DuplicateMatch[];
  mergeSuggestions(matches: DuplicateMatch[]): MergeOption[];
  mergeCustomers(primary: Customer, secondary: Customer): Customer;
}

interface DuplicateMatch {
  customer: Customer;
  confidence: number;      // 0-100%
  matchedFields: string[];
}
```

---

## Integration Points

### Appointment System
- Quick booking from customer profile
- Service history reference
- Preference auto-fill
- Conflict checking

### POS System
- Purchase history
- Payment preferences
- Loyalty points
- Discount eligibility

### Communication
- SMS reminders
- Email campaigns
- LINE messages (future)
- Birthday greetings

---

## Business Rules

### Customer Categories
- **New**: First visit
- **Regular**: 3+ visits in 6 months
- **VIP**: 12+ visits/year OR ¥200,000+/year
- **Inactive**: No visit in 3 months
- **Lost**: No visit in 6 months

### Data Validation
- Phone: Japanese format (XXX-XXXX-XXXX)
- Email: Valid format with confirmation
- Names: Kanji and Kana required
- Age: Calculate from birthday
- Consent: Required for registration

---

## Performance Requirements

### Search Performance
- Instant search (< 100ms)
- Load 50 customers initially
- Infinite scroll pagination
- Cache recent searches

### Photo Management
- Compress on upload (< 1MB)
- Generate thumbnails
- Lazy load images
- CDN delivery

---

## Security & Privacy

### Access Control
- Owner: All customers
- Manager: All customers (read), own (write)
- Stylist: Assigned customers only
- Receptionist: Basic info only

### Sensitive Data
- Encrypt health information
- Mask phone numbers in logs
- No customer data in analytics
- Audit trail for access

---

## Testing Requirements

### Functional Tests
- Customer CRUD operations
- Search and filtering
- Photo upload/management
- Note creation
- Duplicate detection

### Performance Tests
- Search 10,000+ customers
- Load photos quickly
- Smooth scrolling
- Quick profile opening

### Privacy Tests
- Data export works
- Deletion complete
- Anonymization effective
- Consent tracking

---

## Future Enhancements

### Version 1.1
- AI-powered recommendations
- Automated follow-up
- Social media integration
- Advanced analytics

### Version 2.0
- Facial recognition check-in
- Predictive services
- Virtual consultation
- Multi-location sync