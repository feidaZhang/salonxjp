# Staff Management Feature Specification
## Multi-role Team Administration System

---

## Overview

The Staff Management system handles team administration, scheduling, performance tracking, and role-based access control. It supports the hierarchical structure common in Japanese salons while promoting team collaboration and individual growth.

---

## User Stories

### As an Owner
- I want to manage all staff accounts and permissions
- I want to track individual and team performance
- I want to set commission structures
- I want to monitor attendance and scheduling

### As a Manager
- I want to coordinate team schedules
- I want to assign appointments fairly
- I want to track staff availability
- I want to manage daily operations

### As a Stylist
- I want to manage my schedule
- I want to see my performance metrics
- I want to request time off
- I want to update my availability

---

## UI Layout

### Staff Grid View
```
┌──────────────────────────────────────────────────────┐
│ 顧客管理     顧客情報を管理します    [+ 新規顧客]      │
├──────────────────────────────────────────────────────┤
│ [Search: ___________]                                │
├──────────────────────────────────────────────────────┤
│ ┌──────────────┬──────────────┬──────────────┐      │
│ │   [Photo]    │   [Photo]    │   [Photo]    │      │
│ │  佐藤 花子    │  山田 太郎    │  田中 恵美    │      │
│ │  担当:田中美容 │  担当:鈴木良子 │  担当:田中美容 │      │
│ │ 📞 090-1234  │ 📞 080-9876  │ 📞 070-5555  │      │
│ │ ✉ hanako@... │ ✉ taro@...   │ ✉ emi@...    │      │
│ │ @hanako_sato │ @taro_yamada │ @emi_tanaka  │      │
│ │              │              │              │      │
│ │  12 来店回数  │  8 来店回数   │  15 来店回数  │      │
│ │  ¥156,000   │  ¥98,000    │  ¥203,000   │      │
│ │              │              │              │      │
│ │  最終来店     │  最終来店     │  最終来店     │      │
│ │  2024-01-15  │  2024-01-10  │  2024-01-08  │      │
│ │              │              │              │      │
│ │ [Records][Book] [Records][Book] [Records][Book] │  │
│ └──────────────┴──────────────┴──────────────┘      │
└──────────────────────────────────────────────────────┘
```

---

## Component Specifications

### 1. Staff Profile

```typescript
interface StaffProfile {
  // Personal Information
  personal: {
    id: string;
    employeeNumber: string;
    name: string;
    nameKana: string;
    photo?: string;
    birthday?: Date;
    gender?: Gender;
    joinDate: Date;
    yearsOfExperience: number;
  };
  
  // Contact Information
  contact: {
    phone: string;
    email: string;
    lineId?: string;
    emergencyContact: Contact;
    address?: Address;
  };
  
  // Employment Details
  employment: {
    role: UserRole;
    position: StaffPosition;
    department?: string;
    employmentType: EmploymentType;
    workingHours: WorkingHours;
    salary?: SalaryStructure;    // Owner only
    commission?: CommissionRate;  // Owner only
  };
  
  // Skills & Certifications
  skills: {
    specialties: Specialty[];
    certifications: Certification[];
    languages: Language[];
    trainingCompleted: Training[];
  };
  
  // Performance Metrics
  performance: {
    currentMonth: PerformanceMetrics;
    lastMonth: PerformanceMetrics;
    yearToDate: PerformanceMetrics;
    customerSatisfaction: number;  // 1-5 rating
    repeatClientRate: number;      // Percentage
  };
}

enum UserRole {
  OWNER = 'owner',           // オーナー
  MANAGER = 'manager',       // マネージャー
  SENIOR_STYLIST = 'senior', // シニアスタイリスト
  STYLIST = 'stylist',       // スタイリスト
  JUNIOR = 'junior',         // ジュニアスタイリスト
  ASSISTANT = 'assistant',   // アシスタント
  RECEPTIONIST = 'reception' // 受付
}

enum EmploymentType {
  FULL_TIME = 'full_time',   // 正社員
  PART_TIME = 'part_time',   // パート
  CONTRACT = 'contract',     // 契約社員
  INTERN = 'intern'          // インターン
}

interface PerformanceMetrics {
  revenue: number;
  appointments: number;
  newClients: number;
  productSales: number;
  averageTicket: number;
  utilization: number;        // Percentage
}
```

### 2. Schedule Management

```typescript
interface StaffSchedule {
  staffId: string;
  scheduleType: ScheduleType;
  
  // Regular Schedule
  regularHours: {
    monday?: TimeRange;
    tuesday?: TimeRange;
    wednesday?: TimeRange;
    thursday?: TimeRange;
    friday?: TimeRange;
    saturday?: TimeRange;
    sunday?: TimeRange;
  };
  
  // Breaks
  breaks: {
    lunch: TimeRange;         // Typically 12:00-13:00
    other?: TimeRange[];
  };
  
  // Special Dates
  specialDates: SpecialDate[];
  
  // Time Off
  timeOff: TimeOffRequest[];
}

enum ScheduleType {
  FIXED = 'fixed',           // 固定シフト
  FLEXIBLE = 'flexible',     // フレックス
  SHIFT = 'shift'           // シフト制
}

interface TimeOffRequest {
  id: string;
  staffId: string;
  type: TimeOffType;
  startDate: Date;
  endDate: Date;
  reason?: string;
  status: ApprovalStatus;
  approvedBy?: Staff;
  coverageStaff?: Staff;
}

enum TimeOffType {
  PAID_LEAVE = 'paid_leave',      // 有給休暇
  SICK_LEAVE = 'sick_leave',      // 病欠
  PERSONAL = 'personal',          // 私用
  TRAINING = 'training',          // 研修
  HOLIDAY = 'holiday'             // 祝日
}
```

### 3. Role-Based Access Control (RBAC)

```typescript
interface RolePermissions {
  owner: {
    // Full system access
    all: true;
  };
  
  manager: {
    // Team management
    staff: {
      view: true;
      edit: true;
      create: false;
      delete: false;
      salary: false;
    };
    reports: {
      team: true;
      financial: true;
      individual: true;
    };
    schedule: {
      view: true;
      edit: true;
      approve: true;
    };
    pos: {
      process: true;
      void: true;
      discount: { max: 20 };
    };
  };
  
  stylist: {
    // Individual access
    staff: {
      view: 'own',
      edit: 'own_profile',
    };
    reports: {
      own: true;
    };
    schedule: {
      view: true;
      request: true;
    };
    pos: {
      process: true;
      void: false;
      discount: { max: 10 };
    };
  };
}

interface AccessControl {
  checkPermission(user: User, resource: string, action: string): boolean;
  getAccessibleData<T>(user: User, data: T[]): T[];
  auditAccess(user: User, resource: string, action: string): void;
}
```

### 4. Performance Dashboard

```typescript
interface StaffPerformanceView {
  // Individual Metrics
  individual: {
    dailySales: ChartData;
    weeklyTrend: ChartData;
    monthlyTarget: TargetProgress;
    serviceBreakdown: PieChart;
    topServices: Service[];
    topProducts: Product[];
  };
  
  // Comparative Metrics
  comparison: {
    vsLastMonth: Comparison;
    vsTeamAverage: Comparison;
    ranking: TeamRanking;
  };
  
  // Customer Metrics
  customers: {
    totalActive: number;
    newThisMonth: number;
    repeatRate: number;
    satisfaction: number;
    reviews: Review[];
  };
}

interface TargetProgress {
  target: number;
  current: number;
  percentage: number;
  daysRemaining: number;
  projectedEnd: number;
  status: 'on_track' | 'behind' | 'ahead';
}
```

### 5. Commission & Compensation

```typescript
interface CompensationStructure {
  base: {
    type: 'salary' | 'hourly';
    amount: number;
    frequency: PayFrequency;
  };
  
  commission: {
    services: CommissionTier[];
    products: CommissionTier[];
    bonuses: BonusStructure[];
  };
  
  deductions: {
    tax: TaxDeduction;
    insurance: Insurance[];
    other?: Deduction[];
  };
  
  payment: {
    method: PaymentMethod;
    bankAccount?: BankAccount;
    payDay: number;         // Day of month
  };
}

interface CommissionTier {
  threshold: number;        // Revenue threshold
  rate: number;            // Percentage
  category?: string;       // Service/Product category
}

interface BonusStructure {
  type: BonusType;
  condition: string;
  amount: number;
  frequency: BonusFrequency;
}

enum BonusType {
  PERFORMANCE = 'performance',
  RETENTION = 'retention',
  REFERRAL = 'referral',
  HOLIDAY = 'holiday',
  YEAR_END = 'year_end'
}
```

### 6. Training & Development

```typescript
interface StaffDevelopment {
  // Training Records
  training: {
    completed: TrainingRecord[];
    inProgress: TrainingRecord[];
    required: TrainingRecord[];
    recommended: TrainingRecord[];
  };
  
  // Skill Assessment
  skills: {
    technical: SkillAssessment[];
    customer: SkillAssessment[];
    sales: SkillAssessment[];
    leadership?: SkillAssessment[];
  };
  
  // Career Path
  career: {
    currentLevel: CareerLevel;
    nextLevel: CareerLevel;
    requirements: Requirement[];
    timeline?: Date;
  };
  
  // Goals
  goals: {
    current: Goal[];
    completed: Goal[];
    performance: PerformanceGoal[];
  };
}

interface TrainingRecord {
  id: string;
  name: string;
  category: TrainingCategory;
  provider: string;
  completedDate?: Date;
  expiryDate?: Date;
  certificate?: string;
  score?: number;
}

enum TrainingCategory {
  TECHNICAL = 'technical',
  SAFETY = 'safety',
  CUSTOMER_SERVICE = 'customer',
  PRODUCT = 'product',
  MANAGEMENT = 'management'
}
```

---

## Staff Operations

### 1. Onboarding Process

```typescript
interface OnboardingWorkflow {
  steps: OnboardingStep[];
  currentStep: number;
  completedSteps: number[];
  assignedMentor?: Staff;
  startDate: Date;
  targetCompletion: Date;
}

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  type: StepType;
  required: boolean;
  materials?: Resource[];
  verification?: Verification;
  completed: boolean;
  completedDate?: Date;
}

enum StepType {
  DOCUMENT = 'document',      // 書類提出
  TRAINING = 'training',      // 研修
  SYSTEM = 'system',         // システム設定
  INTRODUCTION = 'intro',    // 紹介
  PRACTICE = 'practice'      // 実習
}
```

### 2. Daily Operations

```typescript
interface DailyStaffOperations {
  // Attendance
  attendance: {
    checkIn(staffId: string): void;
    checkOut(staffId: string): void;
    break(staffId: string, type: BreakType): void;
    status(staffId: string): AttendanceStatus;
  };
  
  // Task Assignment
  tasks: {
    assign(task: Task, staffId: string): void;
    complete(taskId: string): void;
    reassign(taskId: string, newStaffId: string): void;
  };
  
  // Communication
  communication: {
    announcement(message: string, target: Staff[]): void;
    notification(staffId: string, message: string): void;
    meeting(schedule: Meeting): void;
  };
}

interface AttendanceRecord {
  date: Date;
  checkIn?: DateTime;
  checkOut?: DateTime;
  breaks: Break[];
  totalHours: number;
  overtime?: number;
  status: AttendanceStatus;
  notes?: string;
}

enum AttendanceStatus {
  PRESENT = 'present',
  LATE = 'late',
  ABSENT = 'absent',
  LEAVE = 'leave',
  HOLIDAY = 'holiday'
}
```

### 3. Performance Reviews

```typescript
interface PerformanceReview {
  reviewId: string;
  staffId: string;
  reviewPeriod: DateRange;
  reviewDate: Date;
  reviewer: Staff;
  
  // Evaluation Categories
  evaluation: {
    technical: Rating;
    customer: Rating;
    teamwork: Rating;
    punctuality: Rating;
    sales: Rating;
    overall: Rating;
  };
  
  // Feedback
  strengths: string[];
  improvements: string[];
  goals: Goal[];
  comments: string;
  
  // Actions
  recommendations: {
    promotion?: boolean;
    salaryIncrease?: number;
    bonus?: number;
    training?: string[];
  };
  
  // Acknowledgment
  staffAcknowledged: boolean;
  staffComments?: string;
  signedDate?: Date;
}

interface Rating {
  score: number;           // 1-5
  comments: string;
  examples?: string[];
}
```

---

## Business Rules

### Scheduling Rules
1. Minimum 2 staff during operating hours
2. Manager/senior required per shift
3. Maximum 8 hours per day (labor law)
4. Minimum 11 hours between shifts
5. 2 days off per week required

### Commission Rules
1. Calculate after service completion
2. Product commission on payment received
3. Tiered rates based on monthly total
4. New client bonus (first visit)
5. Retail incentive for high-margin products

### Authority Levels
- **Owner**: All operations, salary access
- **Manager**: Team operations, no salary
- **Senior**: Junior mentoring, schedule input
- **Stylist**: Own data only
- **Assistant**: Limited access

---

## Reporting

### Staff Reports

```typescript
interface StaffReports {
  // Individual Reports
  individual: {
    performanceSummary(staffId: string, period: DateRange): Report;
    commissionStatement(staffId: string, month: Month): Report;
    attendanceRecord(staffId: string, period: DateRange): Report;
    clientList(staffId: string): Report;
  };
  
  // Team Reports
  team: {
    utilization(period: DateRange): Report;
    performance(period: DateRange): Report;
    scheduling(week: Week): Report;
    training(quarter: Quarter): Report;
  };
  
  // Payroll Reports
  payroll: {
    summary(payPeriod: PayPeriod): Report;
    deductions(payPeriod: PayPeriod): Report;
    commissions(month: Month): Report;
    yearEnd(): Report;
  };
}
```

---

## Integration Points

### Calendar Integration
- Show staff availability
- Block time for breaks
- Display time-off
- Appointment assignment

### POS Integration
- Track sales by staff
- Calculate commissions
- Attribute services
- Performance metrics

### CRM Integration
- Staff-client relationships
- Preferred stylist tracking
- Service history by staff
- Client satisfaction

---

## Security & Privacy

### Data Access Control
```typescript
interface StaffDataSecurity {
  // Sensitive Data
  sensitive: {
    salary: ['owner'];
    bankAccount: ['owner', 'self'];
    address: ['owner', 'manager', 'self'];
    emergency: ['owner', 'manager'];
    performance: ['owner', 'manager', 'self'];
  };
  
  // Audit Requirements
  audit: {
    logAccess: true;
    logModifications: true;
    retentionPeriod: '7 years';
  };
  
  // Privacy
  privacy: {
    anonymizeReports: boolean;
    consentRequired: string[];
    rightToDelete: boolean;
  };
}
```

---

## Testing Requirements

### Functional Tests
- Role-based access control
- Schedule conflict detection
- Commission calculations
- Performance metrics
- Time-off approval workflow

### Security Tests
- Permission enforcement
- Data isolation
- Audit trail completeness
- Sensitive data protection

### Performance Tests
- Load 50+ staff profiles
- Calculate complex commissions
- Generate monthly reports
- Real-time attendance tracking

---

## Future Enhancements

### Version 1.1
- Mobile app for staff
- Automated scheduling
- Performance predictions
- Training recommendations
- Peer recognition system

### Version 2.0
- AI-powered scheduling
- Predictive analytics
- Career path planning
- 360-degree reviews
- Gamification elements