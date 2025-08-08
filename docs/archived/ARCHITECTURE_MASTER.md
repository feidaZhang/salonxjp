# SalonX Architecture Master Document
**The Single Source of Truth for All Architectural Decisions**

---

## 📋 Document Overview

```yaml
document:
  type: "Architecture Master Document"
  version: "1.0.0"
  status: "AUTHORITATIVE"
  created_date: "2025-08-06"
  architects: ["System Architecture Specialist", "Strategic Project Coordinator"]
  consolidates:
    - "Requirements/salonx-tab.md"
    - "SALONX_REBUILD_LEARNINGS_COMPREHENSIVE.md"
    - "SALONX_SIMPLICITY_GUIDE.md"
    - "SALONX_TABLET_POS_REBUILD_GUIDE.md"
  supersedes: "All scattered architectural documents"
```

---

## 1. ARCHITECTURAL VISION & PRINCIPLES

### 1.1 Design Philosophy

SalonX embraces a **Supabase-first, simplicity-driven architecture** that prioritizes:
- **Real-world usability** over technical sophistication
- **Cultural authenticity** with Japanese business practices
- **Multi-tenant security** enforced at the database layer
- **Right-sized solutions** avoiding over-engineering

### 1.2 Core Architectural Principles

#### Foundational Principles
1. **Supabase-Native**: Leverage platform features instead of building custom solutions
2. **Multi-Tenant First**: Perfect data isolation via Row Level Security (RLS)
3. **Japanese-First**: Cultural compliance is non-negotiable, built into system design
4. **Simplicity Over Complexity**: Build for salons, not NASA
5. **Professional Standards**: Zero tolerance for unprofessional naming patterns

#### Technical Principles
6. **Type Safety**: 100% TypeScript with zero `any` types
7. **Real-Time Sync**: Changes propagate immediately across all devices
8. **Offline-First**: Tablet operations continue during connectivity issues
9. **Performance by Default**: Optimize for tablet hardware constraints
10. **Security by Design**: RLS policies, JWT validation, input sanitization

### 1.3 Architecture Decision Framework

```
Is it needed for core salon workflow?
├─ No → Don't build it
└─ Yes → Can Supabase handle it?
    ├─ Yes → Use platform feature
    └─ No → Can it be done in <100 lines?
        ├─ Yes → Build it simple
        └─ No → Rethink the requirement
```

---

## 2. SYSTEM OVERVIEW

### 2.1 High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        TABLET[React Native Tablet App]
        ADMIN[Next.js 14 Web Admin]
    end
    
    subgraph "Supabase Cloud"
        AUTH[Supabase Auth + JWT Claims]
        DB[(PostgreSQL + RLS)]
        STORAGE[Client Photos Storage]
        REALTIME[Real-time Subscriptions]
        EDGE[Edge Functions]
    end
    
    subgraph "External Services"
        RENDER[Render Hosting]
        SENTRY[Error Tracking]
    end
    
    TABLET --> AUTH
    TABLET --> DB
    TABLET --> STORAGE
    TABLET --> REALTIME
    
    ADMIN --> AUTH
    ADMIN --> DB
    ADMIN --> REALTIME
    ADMIN --> EDGE
    
    EDGE --> DB
    ADMIN --> RENDER
    TABLET --> SENTRY
    ADMIN --> SENTRY
```

### 2.2 Technology Stack Decisions

#### Frontend Technologies
```yaml
tablet_app:
  framework: "React Native 0.73"
  ui_library: "React Native Paper"
  navigation: "React Navigation v6 (Drawer)"
  state: "Zustand + React Query"
  rationale: "Tablet-optimized, Material Design, proven stability"

web_admin:
  framework: "Next.js 14 App Router"
  ui_library: "shadcn/ui + Tailwind CSS"
  state: "React Query + React Context"
  rationale: "Modern React patterns, excellent TypeScript support"
```

#### Backend & Infrastructure
```yaml
database:
  service: "Supabase PostgreSQL 15"
  features: ["Row Level Security", "Real-time subscriptions", "Edge Functions"]
  rationale: "Complete backend-as-a-service, eliminates custom backend complexity"

deployment:
  tablet: "App Store Distribution"
  admin: "Render Static Hosting"
  database: "Supabase Cloud (Tokyo region)"
  rationale: "Simple deployment pipeline, geographic optimization"
```

### 2.3 Component Inventory

#### Essential Applications
```yaml
applications:
  tablet_pos:
    purpose: "Point-of-sale operations for salon staff"
    users: "Salon staff (owners, managers, stylists)"
    devices: "iPad (primary), Android tablets (future)"
    
  web_admin:
    purpose: "Salon management and reporting dashboard"
    users: "Salon owners and managers"
    devices: "Desktop browsers, tablets"
    
  database:
    purpose: "Multi-tenant data storage with perfect isolation"
    scaling: "10,000 clients per salon, 100 appointments/day"
    regions: "Asia/Tokyo timezone, Japanese locale"
```

---

## 3. CORE ARCHITECTURAL PATTERNS

### 3.1 Multi-Tenant Architecture (EXCELLENT - Preserve)

#### Perfect Tenant Isolation Pattern
```sql
-- Every table includes salon_id for perfect data isolation
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  family_name TEXT NOT NULL,
  given_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- RLS policies enforce perfect isolation at database level
CREATE POLICY "Salon data isolation" ON clients
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id');
```

#### JWT Claims Architecture
```typescript
// User's JWT automatically contains salon_id
interface JWTClaims {
  sub: string;         // User ID
  email: string;       // Staff email
  salon_id: string;    // Critical for RLS enforcement
  role: 'owner' | 'manager' | 'staff';
  permissions: string[];
}

// Supabase automatically injects these into RLS policies
// Zero possibility of cross-salon data access
```

#### Simplified Query Pattern
```typescript
// ✅ Simple and secure - RLS handles isolation automatically
const getClients = async () => {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false });
    
  // Data is automatically filtered to user's salon by RLS
  return data?.map(transformToApp) || [];
};
```

### 3.2 Japanese Cultural Compliance Architecture (EXCELLENT - Preserve)

#### Centralized Cultural Intelligence
```typescript
// Single source of truth for Japanese business terminology
export const JAPANESE_TERMS = {
  // Customer references (ZERO TOLERANCE for violations)
  customer: 'お客様',
  forbiddenCustomerTerms: ['顧客', 'customer', 'user', 'client'] as const,
  
  // Pricing and business
  taxIncluded: '税込',
  currency: '¥',
  
  // UI text
  loading: '読み込み中...',
  saving: '保存中...',
  
  // Error messages (proper keigo)
  genericError: '申し訳ございません、エラーが発生しました',
  validationError: '入力内容をご確認ください',
  networkError: '接続に問題が発生しました',
  
  // Success messages
  saved: '保存しました',
  updated: '更新しました'
} as const;

// Zero-tolerance validation function
export function validateJapaneseCompliance(text: string): boolean {
  return !JAPANESE_TERMS.forbiddenCustomerTerms.some(
    term => text.toLowerCase().includes(term.toLowerCase())
  );
}
```

#### Cultural Business Logic Integration
```typescript
// Automatic Japanese formatting throughout the system
export const formatCustomerName = (familyName: string, givenName: string) => 
  `${familyName} ${givenName} 様`;

export const formatJapanesePhone = (phone: string) => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 11 ? 
    cleaned.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3') : 
    phone;
};

export const formatPriceWithTax = (amount: number) => 
  `¥${amount.toLocaleString('ja-JP')} (税込)`;
```

### 3.3 Data Transformation Architecture (PRESERVE - Simplified)

#### Clean 3-Layer Type System
```typescript
// Layer 1: Database Types (snake_case - PostgreSQL convention)
interface ClientDB {
  id: string;
  salon_id: string;
  family_name: string;
  given_name: string;
  created_at: string;
}

// Layer 2: Business Logic Types (camelCase - JavaScript convention)
interface ClientBusiness {
  id: string;
  salonId: string;
  familyName: string;
  givenName: string;
  displayName: string;    // Computed field
  formalName: string;     // Japanese お客様 format
  createdAt: Date;        // Parsed date
}

// Layer 3: UI Component Types (forms and views)
interface ClientFormData {
  familyName: string;
  givenName: string;
  phone?: string;
  email?: string;
}

// Bidirectional transformation (KEEP SIMPLE)
export function toBusinessClient(dbClient: ClientDB): ClientBusiness {
  return {
    id: dbClient.id,
    salonId: dbClient.salon_id,
    familyName: dbClient.family_name,
    givenName: dbClient.given_name,
    displayName: `${dbClient.family_name} ${dbClient.given_name}`,
    formalName: formatCustomerName(dbClient.family_name, dbClient.given_name),
    createdAt: new Date(dbClient.created_at)
  };
}
```

### 3.4 Real-Time Sync Architecture (GOOD - Simplify)

#### Supabase-Native Real-Time Pattern
```typescript
// Simple, reliable real-time subscriptions
export function useRealtimeAppointments(salonId: string) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    // Initial load
    loadAppointments(salonId).then(setAppointments);
    
    // Subscribe to changes (RLS automatically filters by salon)
    const channel = supabase
      .channel('appointments')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'appointments',
        filter: `salon_id=eq.${salonId}`
      }, (payload) => {
        handleRealtimeUpdate(payload, setAppointments);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [salonId]);

  return appointments;
}
```

---

## 4. ANTI-PATTERNS TO AVOID (CRITICAL LEARNINGS)

### 4.1 Over-Engineering Hall of Shame

#### ❌ NEVER DO: 11-Layer Type System
```typescript
// Found in original codebase - EXCESSIVE COMPLEXITY
// LAYER 1: DATABASE FOUNDATION TYPES
// LAYER 2: JAPANESE CULTURAL INTELLIGENCE  
// LAYER 3: CROSS-PLATFORM BUSINESS OPERATIONS
// LAYER 4: POS OPERATIONAL RESULT TYPES
// LAYER 5: CROSS-PLATFORM CLIENT TYPES
// LAYER 6: UI ENHANCEMENT TYPES
// LAYER 7: LEGACY COMPATIBILITY ALIASES
// LAYER 8: UTILITY TYPES AND HELPERS
// LAYER 9: TYPE SYSTEM METADATA
// LAYER 10: DEVELOPMENT AND DEBUGGING HELPERS
// LAYER 11: STARK VISION TRANSFORMATION (Marvel naming!)

// ✅ DO INSTEAD: 3-Layer Architecture (described above)
```

#### ❌ NEVER DO: Marvel Character Naming
```typescript
// FORBIDDEN - Found throughout original codebase
const HULK_SMASH_CALCULATION_ENGINE = {};
class UltronOrchestrator extends BaseOrchestrator {}
const quantumNavigationSystem = new QuantumNav();

// ✅ DO INSTEAD: Professional Business Naming
const priceCalculationEngine = {};
class AppointmentOrchestrator extends BaseOrchestrator {}
const navigationService = new NavigationService();
```

#### ❌ NEVER DO: Demo/Test Code in Production
```typescript
// Found in production src/ - UNACCEPTABLE
WolverineHealingDemo.tsx
SpiderWebIntegrationTest.tsx
HulkPerformanceMonitor.tsx

// ✅ DO INSTEAD: Keep demos in examples/ or demo/ folders
examples/
  pos/
    BasicTransactionDemo.tsx
    PaymentFlowDemo.tsx
```

### 4.2 Security Theater Anti-Patterns

#### ❌ NEVER DO: Redundant Security Testing
```typescript
// 587-line security test file - OVER-ENGINEERED
describe('BLACK WIDOW SECURITY - Multi-Tenant Isolation', () => {
  // Mock penetration testing frameworks
  // Session hijacking simulators  
  // SQL injection attempt generators
  // 400+ more lines of testing Supabase's proven features
});

// ✅ DO INSTEAD: Test Business Logic Only
describe('Multi-tenant isolation', () => {
  it('should only return current salon data', async () => {
    const { data } = await supabase.from('clients').select('*');
    expect(data.every(c => c.salonId === userSalonId)).toBe(true);
  });
});
```

### 4.3 Complexity Anti-Patterns

#### ❌ NEVER DO: Multiple State Management Systems
```typescript
// Found in original - CHAOTIC
- Redux for global state
- Context for auth state  
- Zustand for UI state
- React Query for server state
- Local state for forms
- Session storage for temp data
- IndexedDB for offline

// ✅ DO INSTEAD: Simple Stack
1. React Query - Server state (caching, sync)
2. React Context - Auth state only  
3. Local state - UI and forms
```

---

## 5. PERFORMANCE ARCHITECTURE

### 5.1 Performance Targets (TAB Specifications)

```yaml
performance_sla:
  tablet_app:
    cold_start: "<3s"
    navigation: "<100ms" 
    data_sync: "<500ms"
    memory_usage: "<200MB"
    battery_drain: "<5% per hour"
    
  web_admin:
    page_load: "<2s"
    api_response: "<200ms"
    report_generation: "<5s"
    bundle_size: "<500KB gzipped"
    
  database:
    simple_query: "<50ms"
    complex_query: "<200ms"
    bulk_operation: "<30s for 1000 records"
    concurrent_users: "20 per salon"
```

### 5.2 Caching Strategy Architecture

#### Multi-Layer Caching
```yaml
caching_layers:
  tablet_app:
    - layer: "React Query"
      ttl: "5 minutes default"
      invalidation: "On mutation"
      
    - layer: "AsyncStorage" 
      data: "User preferences, offline queue"
      
  web_admin:
    - layer: "Next.js App Router Cache"
      strategy: "Static generation for reports"
      ttl: "1 hour"
      
    - layer: "React Query"
      ttl: "1 minute for live data"
      
  database:
    - layer: "PostgreSQL Query Cache"
      optimization: "Prepared statements, proper indexes"
```

#### Optimized Query Patterns
```sql
-- Proper indexing for multi-tenant performance
CREATE INDEX clients_salon_id_created_at_idx ON clients(salon_id, created_at DESC);
CREATE INDEX appointments_salon_id_date_idx ON appointments(salon_id, appointment_date);
CREATE INDEX transactions_salon_id_date_idx ON transactions(salon_id, created_at DESC);

-- Covering indexes for common queries
CREATE INDEX appointments_salon_staff_date_idx ON appointments(salon_id, staff_id, appointment_date)
  INCLUDE (client_id, service_id, status);
```

### 5.3 React Query Architecture

#### Optimized Configuration
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,        // 5 minutes
      cacheTime: 1000 * 60 * 30,       // 30 minutes
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,      // Prevent unnecessary refetches
      refetchOnMount: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
      onError: (error) => {
        console.error('Mutation error:', error);
        // Show user-friendly Japanese error message
      }
    }
  },
});
```

---

## 6. SECURITY ARCHITECTURE

### 6.1 Multi-Tenant Security Model

#### Perfect Data Isolation
```sql
-- Enable RLS on all tables (MANDATORY)
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Universal salon isolation policy pattern
CREATE POLICY "salon_isolation" ON [table_name]
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id');

-- Staff role-based policies where needed
CREATE POLICY "staff_permissions" ON sensitive_table
  FOR UPDATE USING (
    salon_id = auth.jwt() ->> 'salon_id' AND
    auth.jwt() ->> 'role' IN ('owner', 'manager')
  );
```

#### JWT Claims Function
```sql
-- Automatic salon_id injection into JWT
CREATE OR REPLACE FUNCTION auth.jwt() 
RETURNS jsonb
LANGUAGE sql STABLE
AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::jsonb,
    '{}'::jsonb
  )
$$;

-- Custom claims enrichment
CREATE OR REPLACE FUNCTION public.custom_claims()
RETURNS jsonb
LANGUAGE sql STABLE
AS $$
  SELECT jsonb_build_object(
    'salon_id', profiles.salon_id,
    'role', profiles.role,
    'permissions', profiles.permissions
  )
  FROM profiles
  WHERE profiles.id = auth.uid();
$$;
```

### 6.2 Input Validation Architecture

#### Zod Schema Validation
```typescript
// Comprehensive validation with Japanese error messages
const clientSchema = z.object({
  familyName: z.string()
    .min(1, '姓を入力してください')
    .max(50, '姓は50文字以内で入力してください')
    .refine(validateJapaneseText, '適切な日本語を入力してください'),
    
  givenName: z.string()
    .min(1, '名を入力してください')
    .max(50, '名は50文字以内で入力してください')
    .refine(validateJapaneseText, '適切な日本語を入力してください'),
    
  phone: z.string()
    .optional()
    .refine(val => !val || validateJapanesePhone(val), 
           '正しい電話番号を入力してください'),
           
  email: z.string()
    .optional()
    .refine(val => !val || z.string().email().safeParse(val).success,
           '正しいメールアドレスを入力してください')
});
```

### 6.3 Error Handling Architecture

#### Comprehensive Error Management
```typescript
// Centralized error handling with Japanese messages
class ErrorHandler {
  static handle(error: unknown, context: string): string {
    console.error(`Error in ${context}:`, error);
    
    // Send to error tracking
    ErrorTracking.captureException(error, { context });
    
    // Return appropriate Japanese message
    if (error instanceof NetworkError) {
      return '接続に問題が発生しました。恐れ入りますが、しばらくお待ちください';
    } else if (error instanceof ValidationError) {
      return '入力内容をご確認ください';
    } else if (error instanceof AuthError) {
      return 'ログインが必要です';
    } else {
      return '申し訳ございません、エラーが発生しました';
    }
  }
}
```

---

## 7. CULTURAL ARCHITECTURE (JAPANESE COMPLIANCE)

### 7.1 Terminology Enforcement Architecture

#### Zero-Tolerance Validation System
```typescript
// Automated cultural compliance checking
export class JapaneseComplianceValidator {
  private static readonly FORBIDDEN_TERMS = [
    '顧客', 'customer', 'user', 'client'
  ] as const;
  
  private static readonly REQUIRED_TERMS = {
    customer: 'お客様',
    taxIncluded: '税込',
    apology: '申し訳ございません'
  } as const;
  
  static validateText(text: string): ValidationResult {
    const violations = this.FORBIDDEN_TERMS.filter(
      term => text.toLowerCase().includes(term.toLowerCase())
    );
    
    return {
      isValid: violations.length === 0,
      violations,
      suggestedFixes: violations.map(term => ({
        from: term,
        to: this.getCorrectTerm(term)
      }))
    };
  }
  
  static validateUI(componentCode: string): ComplianceReport {
    // Scan component code for cultural compliance
    // Used in development hooks and CI/CD pipeline
  }
}
```

### 7.2 Localization Architecture

#### Comprehensive Japanese Formatting
```typescript
// Cultural formatting utilities
export const JapaneseFormatting = {
  // Date formatting: YYYY年MM月DD日
  formatDate: (date: Date) => 
    new Intl.DateTimeFormat('ja-JP', {
      year: 'numeric',
      month: 'long', 
      day: 'numeric',
      era: 'short'
    }).format(date),
  
  // Time formatting: HH:mm (24-hour)
  formatTime: (date: Date) =>
    new Intl.DateTimeFormat('ja-JP', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(date),
  
  // Currency formatting: ¥X,XXX (税込)
  formatPrice: (amount: number, includeTax = true) => {
    const formatted = new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY'
    }).format(amount);
    
    return includeTax ? `${formatted} (税込)` : formatted;
  },
  
  // Phone formatting: XXX-XXXX-XXXX
  formatPhone: (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return cleaned.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
    }
    return phone;
  }
};
```

### 7.3 Cultural Business Logic Integration

#### Built-in Japanese Business Rules
```typescript
// Business logic respects Japanese customs
export const JapaneseBusinessLogic = {
  // Tax calculation (10% consumption tax)
  calculateTotalWithTax: (subtotal: number) => 
    Math.round(subtotal * 1.1),
  
  // Name ordering (family name first)
  formatFullName: (familyName: string, givenName: string) =>
    `${familyName} ${givenName}`,
  
  // Customer honorific (always use 様)
  formatCustomerName: (familyName: string, givenName: string) =>
    `${familyName} ${givenName} 様`,
  
  // Business hours validation (Japanese work patterns)
  validateBusinessHours: (openTime: string, closeTime: string) => {
    // Japanese business typically 9:00-20:00
    const open = parseTime(openTime);
    const close = parseTime(closeTime);
    
    return {
      isValid: open >= 6 && close <= 23 && (close - open) >= 4,
      suggestion: open < 9 || close > 20 ? 
        '一般的な営業時間は9:00-20:00です' : null
    };
  }
};
```

---

## 8. DEPLOYMENT ARCHITECTURE

### 8.1 Environment Strategy

#### Multi-Environment Configuration
```yaml
environments:
  development:
    database: "Local Supabase"
    auth_bypass: "true"
    logging_level: "debug"
    japanese_validation: "strict"
    
  staging:
    database: "Supabase Staging"
    auth_bypass: "false"
    logging_level: "info"
    japanese_validation: "strict"
    
  production:
    database: "Supabase Production (Tokyo)"
    auth_bypass: "false"
    logging_level: "error"
    japanese_validation: "strict"
    monitoring: "enabled"
```

### 8.2 CI/CD Pipeline Architecture

#### Quality Gates
```yaml
pipeline_stages:
  code_quality:
    - "TypeScript strict compilation"
    - "ESLint with custom Japanese rules"
    - "Prettier formatting"
    - "Professional naming validation"
    
  cultural_compliance:
    - "Japanese terminology validation"
    - "Keigo politeness checking"
    - "Date/currency format validation"
    - "Zero tolerance for forbidden terms"
    
  testing:
    - "Unit tests (80%+ coverage)"
    - "Integration tests (key workflows)"  
    - "Multi-tenant isolation tests"
    - "Performance benchmark tests"
    
  security:
    - "RLS policy validation"
    - "JWT security audit"
    - "Input validation testing"
    - "Dependency vulnerability scan"
    
  deployment:
    - "Database migration validation"
    - "Environment configuration check"
    - "Performance monitoring setup"
    - "Error tracking configuration"
```

### 8.3 Monitoring & Observability

#### Comprehensive Monitoring Stack
```typescript
// Production monitoring configuration
export const MonitoringConfig = {
  errorTracking: {
    service: 'Sentry',
    environment: process.env.NODE_ENV,
    beforeSend: (event) => {
      // Remove sensitive data
      // Add Japanese context
      return sanitizeErrorEvent(event);
    }
  },
  
  performance: {
    metrics: [
      'app_launch_time',
      'screen_transition_time', 
      'api_response_time',
      'database_query_time'
    ],
    thresholds: {
      app_launch_time: 3000,
      screen_transition_time: 300,
      api_response_time: 500
    }
  },
  
  business: {
    events: [
      'appointment_created',
      'transaction_completed',
      'client_registered',
      'staff_login'
    ],
    japanese_context: true
  }
};
```

---

## 9. FUTURE EVOLUTION STRATEGY

### 9.1 Scalability Architecture

#### Growth Planning
```yaml
scaling_targets:
  current_mvp:
    salons: "10-50"
    clients_per_salon: "1,000"
    appointments_per_day: "100"
    
  year_1:
    salons: "500"  
    clients_per_salon: "5,000"
    appointments_per_day: "500"
    
  year_3:
    salons: "5,000"
    clients_per_salon: "10,000" 
    appointments_per_day: "1,000"
```

#### Technical Scaling Plan
```typescript
// Database scaling strategy
interface ScalingStrategy {
  // Vertical scaling (increase instance size)
  database_tier: 'Pro' | 'Team' | 'Enterprise';
  
  // Horizontal scaling (read replicas)  
  read_replicas: number;
  
  // Caching layer
  redis_cache: boolean;
  
  // CDN for static assets
  cdn_enabled: boolean;
  
  // Edge functions for computation
  edge_compute: string[];
}
```

### 9.2 Feature Evolution Roadmap

#### Phase 2 Extensions (Post-MVP)
```yaml
phase_2_features:
  payment_integration:
    - "Credit card processing (Adyen)"
    - "QR code payments"
    - "Split payments"
    
  advanced_scheduling:
    - "Recurring appointments"
    - "Waitlist management"
    - "Online booking portal"
    
  inventory_management:
    - "Automatic reorder points"
    - "Supplier integration"  
    - "Barcode scanning"
    
  analytics_reporting:
    - "Predictive analytics"
    - "Staff performance insights"
    - "Customer retention analysis"
```

### 9.3 Architectural Evolution Guidelines

#### Maintaining Simplicity
1. **New features must pass simplicity test**: Can be explained to salon owner in 30 seconds
2. **No breaking changes to core patterns**: Multi-tenant RLS, Japanese compliance, 3-layer types
3. **Performance budget enforcement**: New features cannot degrade existing performance targets
4. **Cultural compliance expansion**: New features must maintain Japanese-first approach

#### Technical Debt Management
```typescript
// Continuous architectural health monitoring
interface ArchitecturalHealth {
  type_safety: 100;           // Zero `any` types
  test_coverage: number;      // Minimum 80%
  cultural_compliance: 100;   // Zero violations
  performance_score: number;  // Lighthouse/custom metrics
  complexity_score: number;   // Cyclomatic complexity
  documentation_coverage: number;
}
```

---

## 10. IMPLEMENTATION GUIDELINES

### 10.1 Development Workflow

#### Sprint Planning Framework
```yaml
sprint_structure:
  sprint_0: "Foundation (1 week)"
    - "Environment setup"
    - "TypeScript configuration"
    - "Cultural compliance setup"
    
  sprint_1: "Multi-tenancy (1 week)"
    - "Authentication with JWT claims"
    - "RLS policy implementation"
    - "Tenant isolation testing"
    
  sprint_2: "Core UI (1 week)"
    - "Navigation structure"
    - "Japanese UI components"
    - "Responsive tablet layout"
    
  sprint_3_4: "POS Core (2 weeks)"
    - "Transaction processing"
    - "Tax calculation"
    - "Receipt generation"
    
  sprint_5_6: "Appointments (2 weeks)"
    - "Calendar implementation" 
    - "Real-time synchronization"
    - "Conflict management"
    
  sprint_7: "Client Management (1 week)"
    - "Client search/registration"
    - "Photo upload integration"
    - "Visit history"
    
  sprint_8: "Polish & Production (1 week)"
    - "Performance optimization"
    - "Security audit"
    - "Production deployment"
```

### 10.2 Code Quality Standards

#### Mandatory Standards
```typescript
// TypeScript strict configuration (MANDATORY)
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true
  }
}

// ESLint rules for Japanese compliance
{
  "rules": {
    "salonx/no-forbidden-terms": "error",        // Block 顧客, customer, etc.
    "salonx/require-customer-honorific": "error", // Enforce お客様
    "salonx/japanese-currency-format": "error",   // Enforce ¥X,XXX (税込)
    "salonx/no-marvel-naming": "error",          // Block Marvel character names
    "salonx/proper-keigo-errors": "error"        // Require polite error messages
  }
}
```

### 10.3 Testing Strategy

#### Test Categories
```typescript
// 1. Cultural Compliance Tests (Zero Tolerance)
describe('Japanese Cultural Compliance', () => {
  it('should use お客様 for all customer references', () => {
    const customerText = getCustomerDisplayText('田中', '太郎');
    expect(customerText).toContain('お客様');
    expect(customerText).not.toMatch(/顧客|customer|user|client/i);
  });
});

// 2. Multi-Tenant Isolation Tests
describe('Data Isolation', () => {
  it('should enforce perfect salon boundaries', async () => {
    const clients = await getClients();
    expect(clients.every(c => c.salonId === currentUser.salonId)).toBe(true);
  });
});

// 3. Business Logic Tests
describe('Business Logic', () => {
  it('should calculate 10% consumption tax correctly', () => {
    expect(calculateTotalWithTax(1000)).toBe(1100);
    expect(calculateTotalWithTax(500)).toBe(550);
  });
});
```

---

## 11. SUCCESS METRICS & KPIs

### 11.1 Technical Success Metrics

```yaml
architecture_kpis:
  performance:
    tablet_launch_time: "<3 seconds"
    api_response_time: "<200ms p95"
    database_query_time: "<50ms simple, <200ms complex"
    screen_transition_time: "<300ms"
    
  reliability:
    uptime_target: "99.9%"
    error_rate: "<0.1%"
    crash_rate: "<0.01%"
    data_consistency: "100%"
    
  scalability:
    concurrent_users: "20 per salon"
    data_throughput: "1000 transactions/hour per salon"
    multi_tenant_isolation: "100% (zero data leakage)"
    
  quality:
    type_coverage: "100% (zero any types)"
    test_coverage: ">80%"
    cultural_compliance: "100% (zero violations)"
    code_complexity: "<10 cyclomatic complexity"
```

### 11.2 Business Success Metrics

```yaml
user_adoption:
  staff_onboarding_time: "<30 minutes"
  daily_active_usage: ">4 hours per staff"
  feature_adoption_rate: ">90% for core features"
  user_satisfaction: ">4.5/5 rating"
  
business_impact:
  salon_operational_efficiency: "+25%"
  transaction_processing_speed: "+50%"
  inventory_accuracy: ">95%"
  appointment_conflicts: "<1%"
  
cultural_compliance:
  japanese_terminology_accuracy: "100%"
  business_etiquette_compliance: "100%"
  tax_calculation_accuracy: "100%"
  customer_satisfaction: ">4.8/5"
```

---

## 12. CONCLUSION & ARCHITECTURAL COMMITMENTS

### 12.1 Architectural Commitments

This Architecture Master Document represents a **binding contract** for all SalonX development:

1. **Simplicity Over Complexity**: Every architectural decision must pass the "salon owner understanding test"
2. **Japanese-First Design**: Cultural compliance is non-negotiable and built into the system's core
3. **Multi-Tenant Security**: Perfect data isolation via RLS is mandatory for all new features
4. **Professional Standards**: Zero tolerance for unprofessional naming or demo code in production
5. **Performance by Default**: All new features must meet established performance targets

### 12.2 Evolution Governance

#### Change Management Process
1. **Proposed changes** must align with core principles
2. **Cultural impact assessment** required for customer-facing changes
3. **Performance impact testing** mandatory for new features
4. **Security review** required for data access changes
5. **Simplicity validation** - can change be explained in <100 words?

#### Architectural Review Board
- **System Architecture Specialist**: Overall system design decisions
- **Cultural Compliance Officer**: Japanese business requirements  
- **Performance Specialist**: Performance and scalability impact
- **Security Specialist**: Multi-tenant security and data protection

### 12.3 Final Architectural Philosophy

> **"Build for a salon, not for NASA."**
> 
> SalonX exists to help salon owners and staff provide excellent customer service to their valued **お客様**. Every line of code, every architectural decision, and every feature must serve this fundamental purpose.
> 
> We choose simplicity over sophistication, cultural authenticity over generic solutions, and proven patterns over experimental architectures.
> 
> This is not just a technology platform - it is a **respectful integration into Japanese business culture**.

---

**Document Status**: AUTHORITATIVE  
**Next Review**: Quarterly or upon major feature additions  
**Maintained By**: System Architecture Specialist Team  
**Last Updated**: 2025-08-06

---

*This document consolidates and supersedes all previous architectural documentation. Any conflicts should be resolved in favor of the patterns described herein.*