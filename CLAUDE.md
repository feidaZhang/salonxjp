# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 🏗️ Project Overview

SalonXJP is a comprehensive Japanese salon management system with **Supabase-first architecture** consisting of:

- **Tablet App**: Flutter 3.16+ POS system for iPad
- **Web Admin**: Next.js 14 admin portal with Shadcn UI
- **Staff App**: Next.js 14 PWA for staff commission & performance tracking
- **Database**: Supabase PostgreSQL with Row Level Security (RLS)
- **Architecture**: Backend-as-a-Service (BaaS) with event-driven real-time sync
- **Deployment**: Render (admin), Custom domain (staff), App Store (tablet), Supabase Cloud (backend)

## 📚 Essential Documentation

Before implementing any features, review these key documents:

### Primary Architecture & Strategy

- `Requirements/salonx-tab.md` - Technical Architecture Blueprint (TAB) with complete system design
- `Requirements/salonx-bsm.md` - Behavioral Specification Matrix with 156 test scenarios
- `Requirements/salonx-supabase-guide.md` - Complete Supabase implementation with RLS policies
- `SALONX_TABLET_POS_REBUILD_GUIDE.md` - Complete rebuild strategy with anti-patterns
- `SALONX_SIMPLICITY_GUIDE.md` - Critical over-engineering lessons and right-sizing principles

### Implementation Guides

- `SALONX_WEB_ADMIN_IMPLEMENTATION_GUIDE.md` - Step-by-step admin portal implementation
- `SALONX_TABLET_POS_REBUILD_GUIDE.md` - Complete tablet app rebuild with anti-patterns
- `SALONX_SHARED_TYPES_IMPLEMENTATION.md` - Clean 3-layer type system (no over-engineering)
- `SALONX_REBUILD_LEARNINGS_COMPREHENSIVE.md` - Ultimate distillation from 1,000+ file analysis
- `SALONX_TESTING_STRATEGY.md` - BSM-driven testing with 156 scenarios
- `Requirements/salonx-component-guide.md` - UI component patterns for both platforms
- `Requirements/salonx-mvp-spec.md` - Full MVP specification with database schema

## 🚨 Critical Anti-Patterns to Avoid

Based on comprehensive analysis of previous implementation failures:

### 1. Over-Engineering (11+ Abstraction Layers)

**Problem**: Previous implementation had excessive complexity in shared types system

```typescript
// ❌ AVOID: 11-layer type system complexity
// Multiple unnecessary abstraction layers creating maintenance debt

// ✅ SOLUTION: Simplified 3-layer architecture
// 1. Database Types (Supabase schema mapping)
// 2. Business Logic Types (core operations)
// 3. UI Component Types (forms and views)
```

### 2. Demo/Test Code in Production

```typescript
// ❌ AVOID: Demo components in production src/
// Interactive demos, test components, performance monitors in main codebase

// ✅ SOLUTION: Keep demos in separate demo/ folders, never in src/
// Maintain clean separation between production and demonstration code
```

### 3. Hardcoded Development Bypasses

```typescript
// ❌ AVOID: Hardcoded production bypasses
const DEMO_MODE = true; // Security vulnerability
const DISABLE_AUTH = true; // Production security risk

// ✅ SOLUTION: Environment-based configuration only
const isDevelopment = __DEV__;
const authBypass = process.env.NEXT_PUBLIC_AUTH_BYPASS === "true";
if (isDevelopment && authBypass) {
  /* safe mock user */
}
```

## 🎌 Japanese Cultural Requirements

### Mandatory Terminology

- Always use `お客様` (not 顧客, customer, client)
- Error messages in polite keigo: `申し訳ございません`
- Loading states: `読み込み中...`
- Date format: `YYYY年MM月DD日`
- Currency: `¥` with comma separators
- Name order: Family name first

### Validation Requirements

```typescript
// Phone format: XXX-XXXX-XXXX
expect(formatJapanesePhone("09012345678")).toBe("090-1234-5678");

// Customer names with honorific
expect(formatCustomerName("田中", "太郎")).toBe("田中 太郎 様");

// Tax calculation (10% consumption tax)
expect(calculatePrice(1000)).toBe(1100); // 1000 + 10% tax
```

### Cross-AI Cultural Compliance (Ultra-Compressed)

```yaml
# Set: export GOOGLE_CLOUD_PROJECT="gen-lang-client-0738505807"
cultural_commands:
  terminology: "/forbidden-terms-scan # お客様 only, zero tolerance"
  keigo: "/keigo-level-check [text] # 申し訳ございません required"
  format: "/currency-format-check # ¥1,000 + YYYY年MM月DD日"
  audit: "/cultural-audit # @apps/ Full compliance scan"
gates: "100% pass required from both Claude + Gemini"
```

## 🏗️ Architecture Principles

### Supabase-First Architecture (from TAB)

- **Backend-as-a-Service**: Use Supabase features instead of building custom solutions
- **Event-driven**: Real-time sync via Supabase Realtime subscriptions
- **Offline-first**: Tablet app handles intermittent connectivity gracefully
- **Security by default**: Row Level Security on all tables, JWT-based auth

### Multi-Tenant Database Design

```sql
-- Perfect tenant isolation via RLS
CREATE POLICY "Salon data isolation" ON clients
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id');

-- JWT automatically includes salon_id from user profile
-- No manual filtering needed in queries
```

### Performance Targets (from TAB)

- **Tablet**: Cold start <3s, navigation <100ms, data sync <500ms
- **Web Admin**: Page load <2s, API response <200ms, reports <5s
- **Database**: Simple queries <50ms, complex queries <200ms

### Multi-Tenant Analysis (Ultra-Compressed)

```yaml
# Gemini's 1M token advantage for complete codebase analysis
multi_tenant_commands:
  isolation: "/tenant-isolation-complete # Full system audit"
  security: "/multi-tenant-security-scan # Zero cross-tenant access"
  performance: "/rls-performance-analysis # @supabase/ <100ms queries"
  scalability: "/scalability-stress-test # 1K-100K salon simulation"
critical: "Perfect salon_id isolation via RLS - no manual filtering needed"
```

### State Management Architecture

```typescript
// Simplified 3-layer approach:
1. React Query - Server state with 5min cache, optimistic updates
2. React Context - Auth state only (salon_id, user role)
3. Local state - UI interactions and form state

// NO Redux/Zustand complexity needed
```

### Real-time Sync Strategy (from BSM)

```typescript
// Supabase channels with automatic RLS filtering
const channel = supabase.channel(`appointments:${salonId}`).on(
  "postgres_changes",
  {
    event: "*",
    table: "appointments",
    // RLS automatically filters to user's salon
  },
  handler,
);
```

## 🧪 Testing Strategy (BSM-Driven)

### Behavioral Specification Matrix (BSM)

The project uses a comprehensive BSM with **156 test scenarios** covering:

- **AUTH**: Login, session management, biometric auth (AUTH-001 to AUTH-004)
- **APPT**: Appointments, conflicts, walk-ins (APPT-001 to APPT-006)
- **CLIENT**: Search, registration, photos (CLIENT-001 to CLIENT-006)
- **INV**: Inventory, stock alerts, deduction (INV-001 to INV-006)
- **POS**: Cash transactions, reconciliation (POS-001 to POS-006)
- **SYNC**: Real-time updates, offline queue (SYNC-001 to SYNC-004)
- **EDGE**: Concurrency, data limits, large transactions (EDGE-001 to EDGE-006)

### Test Priority Framework

```typescript
// Test YOUR business logic, not framework features
describe("Business Logic Tests", () => {
  // P0: Critical functionality
  it("should calculate 10% consumption tax correctly", () => {
    expect(calculateTotalWithTax(1000)).toBe(1100);
  });

  // P0: Japanese compliance
  it("should format customer names with honorific", () => {
    expect(formatCustomerName("田中", "太郎")).toBe("田中 太郎 様");
  });

  // P0: Multi-tenant isolation (trust RLS, test business rules)
  it("should query without manual salon_id filtering", () => {
    // RLS handles isolation automatically
    const query = { from: "clients", select: "*" };
    expect(query).not.toHaveProperty("where.salon_id");
  });
});
```

### Coverage Targets

- **Unit tests**: 90% (business logic only)
- **Integration**: Critical user paths from BSM
- **E2E**: 20 key scenarios (Playwright)
- **Japanese compliance**: 100% (zero tolerance)

# BSM: 156 scenarios guide all development - Gemini's 1M token advantage

### BSM Commands (Ultra-Compressed)

```yaml
# All commands use: GOOGLE_CLOUD_PROJECT="gen-lang-client-0738505807" gemini -p
bsm_cmds:
  {
    analysis: "/bsm-complete-analysis # @bsm.md All 156 scenarios",
    auth: "/bsm-auth-deep-dive # AUTH-001 to AUTH-004",
    appt: "/bsm-appt-deep-dive # APPT-001 to APPT-006",
    edge: "/bsm-edge-deep-dive # EDGE-001 to EDGE-006",
  }
gate: "100% pass from Claude + Gemini required"
```

## 🚀 Development Workflow

### Before Starting Any Feature

1. **Read relevant guides** from documentation above
2. **Check for existing patterns** in component guide
3. **Verify Japanese compliance** requirements
4. **Use TypeScript strictly** (no `any` types)

### Sprint Structure (From Rebuild Guide)

- Sprint 0: Foundation (1 week)
- Sprint 1: Auth & Multi-tenancy (1 week)
- Sprint 2: Dashboard & Navigation (1 week)
- Sprint 3: POS Core (2 weeks) - Cash-only MVP
- Sprint 4: Appointments (2 weeks)
- Sprint 5: Client Management (1 week)
- Sprint 6: Polish & Production (1 week)
- Phase 2: Adyen Payment Integration (Q2 2025)

### Performance Targets

- App launch: < 2 seconds
- Screen transitions: < 300ms
- Data loading: < 500ms
- Search results: < 200ms

## 📥 Data Migration & Import (MVP Feature)

### CSV/Excel Import System
**Location**: Web Admin Portal → System Configuration → Data Import

#### Supported Import Types:
```typescript
// Customer Import Template (UTF-8 CSV)
interface CustomerImport {
  姓: string;           // Family name
  名: string;           // Given name
  フリガナ姓: string;    // Family name kana
  フリガナ名: string;    // Given name kana
  電話番号: string;      // Phone (090-1234-5678)
  メール?: string;       // Email (optional)
  生年月日?: string;     // Birthday (YYYY-MM-DD)
  備考?: string;         // Notes
}

// Staff Import Template
interface StaffImport {
  姓: string;
  名: string;
  メール: string;
  役職: 'オーナー' | 'マネージャー' | 'スタイリスト';
  歩合率: number;        // Commission rate %
  開始日: string;        // Start date
}

// Service Import Template
interface ServiceImport {
  カテゴリー: string;    // Category
  サービス名: string;    // Service name
  所要時間: number;      // Duration (minutes)
  価格: number;          // Price (excluding tax)
  説明?: string;         // Description
}

// Product Import Template
interface ProductImport {
  カテゴリー: string;    // Category
  商品名: string;        // Product name
  SKU?: string;          // Stock keeping unit
  在庫数: number;        // Current stock
  価格: number;          // Price (excluding tax)
  再注文点?: number;     // Reorder point
}
```

#### Import Features:
- **Template Download**: Pre-formatted CSV templates with Japanese headers
- **Validation**: Real-time validation with Japanese error messages
- **Progress Tracking**: Visual progress for large imports
- **Error Reporting**: Line-by-line error details
- **Rollback**: Automatic rollback on critical errors
- **History**: Import audit log for compliance

## 🔄 Offline Sync & Conflict Resolution

### Conflict Resolution Strategy: Last-Write-Wins
```typescript
// Offline queue implementation
interface OfflineOperation {
  id: string;
  timestamp: Date;
  operation: 'CREATE' | 'UPDATE' | 'DELETE';
  table: string;
  data: any;
  retryCount: number;
}

// Conflict resolution
const resolveConflict = (local: any, remote: any): any => {
  // Last-write-wins strategy (MVP)
  return local.updatedAt > remote.updatedAt ? local : remote;
  
  // Future: More sophisticated resolution
  // - Appointment conflicts: Merge or prompt user
  // - Inventory: Sum changes
  // - Customer data: Merge non-conflicting fields
};

// Sync notification
const notifyConflict = (conflict: ConflictInfo) => {
  toast.warning(`データが更新されました: ${conflict.table}`);
};
```

### Offline Capabilities:
- **Full offline mode**: Core POS functions work without internet
- **Queue management**: Operations stored in SQLite (Drift)
- **Auto-sync**: Automatic sync when connection restored
- **Conflict notification**: Users notified of sync conflicts
- **Manual resolution**: Admin can review conflicts in Web Admin

## 🛠️ Development Commands

### Local Development Setup

```bash
# Prerequisites
node --version  # v18+ required
pnpm --version  # v8+ required
supabase --version  # Latest CLI

# Initialize project
supabase init && supabase start
pnpm install
```

### Common Development Commands

```bash
# Development servers
flutter run         # Start Flutter (tablet)
pnpm dev:admin      # Start Next.js (admin portal)
pnpm dev:staff      # Start Next.js (staff app)
pnpm dev:db         # Start local Supabase

# Testing (BSM-driven)
pnpm test           # Unit tests (business logic)
pnpm test:watch     # Watch mode for TDD
pnpm test:e2e       # E2E tests (156 BSM scenarios)
pnpm test:cultural  # Japanese compliance validation

# Database operations
supabase migration new <name>    # Create migration
supabase db push                 # Apply migrations
supabase db reset               # Reset to clean state
supabase gen types typescript   # Generate TypeScript types

# Code quality
pnpm lint           # ESLint + cultural compliance check
pnpm type-check     # TypeScript strict validation
pnpm format         # Prettier formatting

# Build & Deploy
pnpm build:admin    # Next.js production build
pnpm build:staff    # Next.js staff app build
flutter build ios   # Flutter iOS build
flutter build apk   # Flutter Android build
pnpm deploy:admin   # Deploy to Render
pnpm deploy:staff   # Deploy staff app to custom domain
```

### Development Workflow (TDD with Cultural Compliance)

```bash
# Feature development cycle using learnings
git checkout -b feature/client-management

# 1. Start with Japanese compliance tests (CRITICAL)
pnpm test:cultural  # Validate terminology before coding

# 2. Write BSM scenario tests first
pnpm test:watch     # TDD cycle for 156 BSM scenarios

# 3. Implement feature with 3-layer types
# Use shared-types package, avoid over-engineering

# 4. Validate against anti-patterns
pnpm lint:naming    # Check for professional naming conventions
pnpm lint:complexity # Ensure < 5 custom hooks, avoid over-engineering

# 5. Commit with professional naming
git commit -m "feat: Add client search with Japanese formatting"
```

### Gemini Commands (Ultra-Compressed)

```bash
# Set: export GOOGLE_CLOUD_PROJECT="gen-lang-client-0738505807"
/salon-analysis      # @Requirements/ Complete architecture analysis
/cultural-audit      # @apps/ Japanese compliance (お客様, keigo)
/rls-policy-review   # @supabase/ MT isolation audit
/security-comprehensive # @. Data isolation & vulnerability scan
/performance-deep-dive  # @apps/ <3s tablet, <2s admin targets
```

### Tablet-Specific Development Commands

```bash
# Flutter commands for tablet
flutter run -d ipad          # Run on iPad simulator
flutter run -d chrome        # Run in Chrome for web testing
flutter build ios --release  # Build for TestFlight
flutter doctor               # Check setup health

# Flutter debugging
flutter inspect              # Widget inspector
flutter analyze              # Static analysis
flutter test                 # Run unit tests

# Performance testing
flutter test --coverage      # Test coverage report
flutter drive                # Integration tests
```

## 🤖 Specialized Agents for SalonXJP

### SalonXJP Agents (Ultra-Compressed)

```yaml
agents:
  flutter_dev: "Flutter tablet, 60fps, iPad POS"
  flutter_pos: "Flutter POS specialist, payment flows"
  flutter_riverpod: "State management with Riverpod"
  frontend: "Next.js admin, Japanese i18n, Lighthouse >90"
  backend: "Supabase RLS, <100ms queries, salon_id isolation"
  saas_arch: "MT boundaries, data segregation"
  sys_arch: "Anti-patterns, elegant solutions, future-proof"
  security: "Zero-trust audit, vulnerability assessment"
  code_review: "Quality enforcement, naming conventions"
  qa: "BSM 156 scenarios, >90% coverage"
  performance: "Tablet <3s, admin <2s, 60fps optimization"
context: "Perfect salon_id isolation + Japanese compliance + BSM-driven"
```

### Agent Activation Matrix

```yaml
project_phase:
  foundation:
    primary: [system-architecture-specialist, saas-platform-architect]
    secondary: [backend-infrastructure-specialist, security-analysis-specialist]

  core_development:
    tablet: [flutter-pos-specialist, flutter-riverpod-specialist, performance-optimization-specialist]
    admin: [frontend-development-specialist, backend-infrastructure-specialist]

  quality_assurance:
    primary: [quality-assurance-specialist, code-review-specialist]
    security: [security-analysis-specialist]

  optimization:
    primary: [performance-optimization-specialist]
    architecture: [system-architecture-specialist]

common_combinations:
  tablet_feature: [flutter-pos-specialist, flutter-supabase-integrator, performance-optimization-specialist]
  admin_feature:
    [frontend-development-specialist, backend-infrastructure-specialist]
  security_review: [security-analysis-specialist, code-review-specialist]
  full_feature: [saas-platform-architect, quality-assurance-specialist]
```

# Context: MT salon system + Japanese compliance + BSM 156 scenarios

## 🪝 Claude Code Hooks System (Single Quality System)

### Real-Time Quality Enforcement

**SalonXJP uses Claude Code hooks as the primary quality enforcement system** - no Git hooks needed. This provides superior AI-assisted development workflow with immediate validation.

#### Pre-Tool Hooks (Before Write/Edit)

- **typescript-validator.js** - Blocks `any` types with zero tolerance
- **cultural-compliance.js** - Enforces Japanese お客様 terminology
- **naming-validator.js** - Prevents fictional character references
- **eslint-enforcer.sh** - Validates ESLint standards
- **flutter-validator.sh** - Ensures Flutter/Dart compatibility

#### Post-Tool Hooks (After Write/Edit)

- **auto-formatter.sh** - Applies consistent code formatting

### Configuration

Located in `.claude/settings.json` with comprehensive quality gates:

- **Timeout settings** for each hook (30-60 seconds)
- **Tool matchers** for Write, Edit, MultiEdit operations
- **Zero-tolerance enforcement** for violations

### Why Claude Code Hooks Over Git Hooks

✅ **Real-time validation** during development (not post-facto)
✅ **Immediate feedback** before code is written
✅ **AI workflow integration** vs command-line interruption
✅ **Prevents bad code creation** vs fixing after creation
✅ **No commit delays** - validation happens during editing

**Documentation**: See `HOOK_MANAGEMENT_STRATEGY.md` for complete hook system details.

## 🔍 Architecture Patterns & File Organization

### Architecture (Ultra-Compressed)

```yaml
# 3-Layer Types (NO 11+ layer over-engineering)
types: ["Database (Supabase)", "Business (camelCase)", "UI (forms)"]

# Structure: apps/{tablet,admin} + packages/shared-types + supabase/
patterns:
  rls: "Automatic salon_id filtering - no manual queries needed"
  real_time: "Supabase channels with RLS scoping"
  shared_tokens: "@salonx/ui-theme for cross-platform consistency"
  japanese: "snake_case → camelCase + 様 honorifics"
```

## 💰 Commission Management System

### Architecture Overview
The commission system spans three applications with clear separation of concerns:

```yaml
commission_architecture:
  pos_tablet:
    role: "Recording Only"
    features:
      - Silent commission recording at checkout
      - Staff assignment requirement
      - Webhook triggers after payment
      - Automatic refund reversal
    visibility: "No commission data shown to staff"
  
  web_admin:
    role: "Configuration & Approval"
    features:
      - Role-based rate configuration (Owner only)
      - Performance tier setup
      - Monthly approval workflow
      - Payroll export
      - Manual adjustments
    access: "Owner configures, views all commissions"
  
  staff_app:
    role: "View Only"
    features:
      - Real-time commission display (after approval)
      - Personal commission (staff)
      - Team commission (managers)
      - Monthly summaries
    access: "Staff see own, managers see team"
```

### Commission Structure (Configurable in Web Admin)

```typescript
// Base Rates by Role
const baseRates = {
  junior_stylist: 25,    // 25%
  stylist: 30,          // 30%
  senior_stylist: 35,   // 35%
  manager: 40          // 40%
};

// Performance Tiers (Monthly Sales)
const performanceTiers = {
  bronze: { min: 300000, max: 499999, bonus: 2 },   // +2%
  silver: { min: 500000, max: 799999, bonus: 5 },   // +5%
  gold: { min: 800000, max: 999999, bonus: 8 },     // +8%
  platinum: { min: 1000000, bonus: 10 }             // +10%
};

// Products: Flat 10% (configurable)
// Calculation: On final price after discounts
// Tips/Nomination fees: 100% to staff (not commissioned)
```

### Key Business Rules

1. **Primary staff gets full commission** (no splits in MVP)
2. **Commission calculated on final price** (after discounts)
3. **Owner approval required** for monthly finalization
4. **Automatic refund reversal** creates negative entries
5. **Real-time recording, hourly aggregation** (hybrid model)

### Testing Requirements
See `/docs/requirements/COMMISSION_TEST_MATRIX.md` for 40+ test scenarios covering:
- Core calculations (COMM-001 to COMM-006)
- Configuration (CONFIG-001 to CONFIG-006)
- Approval workflow (APPROVAL-001 to APPROVAL-006)
- Refunds (REFUND-001 to REFUND-006)
- Access control (ACCESS-001 to ACCESS-006)

### Implementation Guide
See `/docs/requirements/COMMISSION_UNIFIED_SPEC.md` for complete technical specification.

## 🎯 Success Criteria

### Technical

- Zero TypeScript errors
- 80%+ test coverage
- < 2s load times
- Proper RLS isolation
- 100% commission calculation accuracy

### Business

- Complete salon workflow support
- Staff can process appointments end-to-end
- Accurate inventory tracking
- Japanese cultural compliance
- Transparent commission tracking

### Quality

- Professional naming (no Marvel references)
- Simple architecture (avoid over-engineering)
- Comprehensive error handling
- Responsive tablet-optimized UI
- Real-time commission updates

## 🚨 Pre-Commit Checklist (Zero Tolerance)

### Code Quality Gates

- [ ] **Professional naming conventions** followed throughout codebase _(use code-review-specialist)_
- [ ] **Japanese terminology compliance** - all customer references use `お客様` _(validate with cultural tests)_
- [ ] **TypeScript strict mode** passing with zero `any` types _(use code-review-specialist)_
- [ ] **Cultural validation** tests passing (100% requirement)
- [ ] **Performance benchmarks** met (see TAB targets) _(use performance-optimization-specialist)_
- [ ] **Security**: RLS policies working, no hardcoded secrets _(use security-analysis-specialist)_

### BSM Compliance

- [ ] **Relevant BSM scenarios** covered in tests _(use quality-assurance-specialist)_
- [ ] **Business logic** tested (not framework features) _(validate with BSM scenarios)_
- [ ] **Edge cases** from BSM addressed _(use quality-assurance-specialist)_
- [ ] **Real-time features** tested for multi-user scenarios _(use backend-infrastructure-specialist)_

### Architecture Compliance

- [ ] **MT isolation** verified (RLS working) _(use saas-platform-architect + security-analysis-specialist)_
- [ ] **Supabase-first** approach used (no custom backend) _(use backend-infrastructure-specialist)_
- [ ] **Performance targets** met from TAB _(use performance-optimization-specialist)_
- [ ] **Simplicity principle** followed (no over-engineering) _(use system-architecture-specialist)_

### Deployment Readiness

- [ ] **Environment variables** properly configured
- [ ] **Database migrations** applied and tested
- [ ] **Health checks** passing
- [ ] **Error handling** with proper Japanese messages

## 💎 Key Patterns Worth Preserving (from Comprehensive Learnings)

### 1. Japanese Cultural Compliance System (EXCELLENT - Keep)

```typescript
// Consolidated cultural compliance in one place
export const JAPANESE_TERMS = {
  customer: "お客様",
  forbiddenCustomerTerms: ["顧客", "customer", "user", "client"],
  taxIncluded: "税込",
  genericError: "申し訳ございません、エラーが発生しました",
  loading: "読み込み中...",
} as const;

// Validation with zero tolerance
export function validateJapaneseCompliance(text: string): boolean {
  return !JAPANESE_TERMS.forbiddenCustomerTerms.some((term) =>
    text.includes(term),
  );
}
```

### 2. Multi-Tenant RLS Pattern (EXCELLENT - Keep)

```typescript
// Queries automatically filtered by RLS - no manual salon_id needed
const getClients = async () => {
  const { data } = await supabase.from("clients").select("*");
  // RLS automatically filters to user's salon

  return data.map(toBusinessClient); // Transform to camelCase
};
```

### 3. Development Auth Bypass (SMART - Keep)

```typescript
// Saves 30+ seconds per refresh during development
if (
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_AUTH_BYPASS === "true"
) {
  return MOCK_USER_PROFILE; // Consistent test data
}
```

### 4. Optimistic UI Updates (ADVANCED - Keep)

```typescript
// From learnings - perfect pattern for salon workflows
const mutation = useMutation({
  mutationFn: updateClient,
  onMutate: async (newData) => {
    await queryClient.cancelQueries(["clients"]);
    const previous = queryClient.getQueryData(["clients"]);
    queryClient.setQueryData(["clients"], (old) =>
      old.map((c) => (c.id === newData.id ? newData : c)),
    );
    return { previous };
  },
  onError: (err, newData, context) => {
    queryClient.setQueryData(["clients"], context.previous);
    toast.error("申し訳ございません、更新に失敗しました");
  },
});
```

## 💡 Development Philosophy

**"Build for a salon, not for NASA"** - Based on comprehensive analysis of 1,000+ files, the original system suffered from over-engineering. Keep solutions simple and focused on real Japanese salon workflows.

### Core Principles from Learnings:

1. **Professional naming conventions** - Clear, business-focused terminology throughout
2. **3-layer type system** - Not 11+ abstraction layers that create maintenance debt
3. **BSM-driven development** - 156 test scenarios guide all feature development
4. **Cultural compliance first** - Japanese terminology with zero tolerance (お客様, 税込)
5. **Multi-tenant security** - RLS handles isolation automatically, no manual filtering
6. **Performance targets** - Tablet <3s cold start, Admin <2s page load, Database <100ms
7. **Agent-driven development** - Use specialized agents for complex tasks

## 🚀 Quick Reference: Common Agent Workflows

### Development Phase Workflows

```bash
# Starting a new tablet feature
/agent flutter-pos-specialist "Implement client search with Japanese text input"
/agent flutter-riverpod-specialist "Design state management for search"
/agent performance-optimization-specialist "Ensure 60fps scrolling performance"

# Starting a new admin feature
/agent frontend-development-specialist "Build appointment dashboard with cultural compliance"
/agent backend-infrastructure-specialist "Design efficient queries with RLS policies"

# Starting a new staff app feature
/agent frontend-development-specialist "Implement commission dashboard with Japanese-only UI"
/agent backend-infrastructure-specialist "Design webhook endpoints for real-time updates"

# Architecture review
/agent system-architecture-specialist "Review overall design for anti-patterns"
/agent saas-platform-architect "Validate multi-tenant isolation strategy"

# Code quality check
/agent code-review-specialist "Review code quality and cultural compliance"
/agent quality-assurance-specialist "Design test cases for BSM scenarios"

# Performance optimization
/agent performance-optimization-specialist "Optimize database queries <100ms"
/agent mobile-app-developer "Improve tablet startup time to <3s"

# Security audit
/agent security-analysis-specialist "Audit RLS policies for data isolation"
/agent backend-infrastructure-specialist "Review Supabase security configuration"
```

### Agent Combinations for Complex Tasks

```bash
# Complete feature implementation
1. /agent system-architecture-specialist "Design feature architecture"
2. /agent flutter-pos-specialist OR frontend-development-specialist "Implement UI"
3. /agent backend-infrastructure-specialist "Implement backend logic"
4. /agent quality-assurance-specialist "Create comprehensive tests"
5. /agent performance-optimization-specialist "Optimize performance"
6. /agent code-review-specialist "Final quality review"

# Security-critical features (payments, auth)
1. /agent security-analysis-specialist "Threat model analysis"
2. /agent saas-platform-architect "Multi-tenant security design"
3. /agent backend-infrastructure-specialist "Secure implementation"
4. /agent security-analysis-specialist "Security validation"

# Performance-critical features (real-time sync)
1. /agent performance-optimization-specialist "Performance requirements analysis"
2. /agent backend-infrastructure-specialist "Efficient data sync design"
3. /agent flutter-pos-specialist "Optimized Flutter implementation"
4. /agent performance-optimization-specialist "Performance validation"
```
