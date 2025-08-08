# SalonX Enterprise Security & Audit System

**Complete implementation of enterprise-grade security, audit trails, and admin-only permission system for the SalonX Japanese salon management platform.**

## 🔒 System Overview

This implementation provides a comprehensive security framework with:

- **Zero-trust architecture** with granular permission controls
- **Complete audit trail** for all settings changes with Japanese compliance
- **Admin approval workflow** for critical settings modifications
- **Real-time security monitoring** with threat detection and alerting
- **Multi-layer input validation** with XSS and SQL injection prevention
- **Cultural compliance enforcement** for Japanese business requirements

## 📁 File Structure

```
apps/admin/src/
├── lib/
│   ├── permissions/
│   │   └── settings.ts                    # Permission system & audit logging
│   ├── middleware/
│   │   └── settingsSecurityMiddleware.ts  # API route protection
│   └── security/
│       └── inputValidation.ts             # Input validation & XSS prevention
├── components/
│   └── settings/
│       ├── AuditLogViewer.tsx             # Audit log interface
│       ├── ProtectedSettingsRoute.tsx     # Route protection
│       └── PendingApprovals.tsx           # Approval workflow UI
└── app/api/settings/example/
    └── route.ts                           # Example secure API implementation

supabase/migrations/
└── 00006_audit_trail_system.sql          # Database schema & RLS policies
```

## 🏗️ Architecture Components

### 1. Database Schema (`00006_audit_trail_system.sql`)

**Complete audit trail system with perfect multi-tenant isolation:**

```sql
-- Core tables created:
- settings_audit_logs         # Complete change history
- settings_permissions        # Granular access control matrix  
- pending_settings_changes    # Approval workflow queue
- change_approvals           # Multi-approver tracking
- security_event_logs        # Security monitoring & alerting

-- All tables include:
- Row Level Security (RLS) policies for perfect salon isolation
- Japanese cultural compliance in descriptions and labels
- Comprehensive indexing for performance
- Audit functions for automatic change logging
```

### 2. Permission System (`settings.ts`)

**Granular role-based access control:**

```typescript
// Permission matrix by category
const DEFAULT_PERMISSIONS = {
  basic: {
    readRoles: ['owner', 'manager', 'staff'],
    writeRoles: ['owner', 'manager'],
    approveRoles: ['owner']
  },
  tax: {
    readRoles: ['owner', 'manager'],    // Sensitive financial data
    writeRoles: ['owner'],              // Only owner can modify
    approveRoles: ['owner'],
    requiresApproval: true              // CRITICAL: Always requires approval
  },
  system: {
    readRoles: ['owner'],               // System settings are owner-only
    writeRoles: ['owner'],
    approveRoles: ['owner'],
    requiresApproval: true
  }
}

// Usage in components
const { hasPermission } = useSettingsPermission('tax', 'write')
if (!hasPermission) {
  // User sees access denied message in Japanese
}
```

### 3. Security Middleware (`settingsSecurityMiddleware.ts`)

**Multi-layer API protection:**

```typescript
// Usage in API routes
export const PUT = withWriteSecurity('tax', 'tax_rate', true)(async (
  context: SecurityContext,
  request: NextRequest
) => {
  // Middleware automatically handles:
  // ✅ Authentication validation
  // ✅ Permission checking  
  // ✅ Rate limiting (10 writes/minute)
  // ✅ Input sanitization
  // ✅ XSS prevention
  // ✅ SQL injection prevention
  // ✅ Audit logging
  // ✅ Security event monitoring
  
  // Your business logic here...
})
```

### 4. Input Validation (`inputValidation.ts`)

**Comprehensive Japanese-compliant validation:**

```typescript
// Japanese cultural compliance
const validation = validateInput(customerName, {
  required: true,
  minLength: 1,
  maxLength: 50
}, {
  businessNameCompliance: true  // Enforces お客様 instead of 顧客
})

// Security validation
const securityResult = validateSecurity(userInput)
// Detects: XSS, SQL injection, encoding attacks, suspicious patterns

// Japanese-specific validation
const japaneseResult = validateJapanese(phoneNumber, {
  phoneFormat: 'mobile'  // Validates 090-1234-5678 format
})
```

### 5. UI Components

**Complete admin interface with Japanese compliance:**

```tsx
// Audit Log Viewer
<AuditLogViewer 
  showFilters={true}
  showExport={true}
  autoRefresh={true}
/>

// Protected Settings Route
<ProtectedSettingsRoute 
  category="tax"
  operation="write"
  requiresApproval={true}
>
  <TaxSettingsForm />
</ProtectedSettingsRoute>

// Pending Approvals
<PendingApprovals 
  showNotificationBadge={true}
  autoRefresh={true}
/>
```

## 🛡️ Security Features

### Zero-Trust Architecture

- **No implicit trust** - every request validated
- **Principle of least privilege** - minimal required permissions only
- **Defense in depth** - multiple security layers
- **Fail secure** - denial on any security check failure

### Threat Protection

| Attack Vector | Protection Method |
|---------------|------------------|
| XSS Attacks | Multi-pattern detection + DOMPurify sanitization |
| SQL Injection | Pattern matching + parameterized queries |
| CSRF | Origin validation + token verification |
| Rate Limiting | User + IP based throttling |
| File Upload | Type validation + content scanning |
| Session Hijacking | Secure headers + session validation |

### Japanese Cultural Compliance

- **Terminology enforcement**: Automatic detection of forbidden terms (顧客, customer, client)
- **Required terminology**: Enforcement of お客様 for all customer references
- **Input validation**: Japanese phone numbers (090-1234-5678), postal codes (123-4567)
- **Business compliance**: Tax calculations (8%/10% consumption tax)
- **Error messages**: All security errors in polite Japanese (keigo)

## 📊 Audit Trail Features

### Complete Change History

Every settings change includes:
- **Who**: User ID and name with role
- **What**: Exact before/after values (JSON diff)
- **When**: Precise timestamp with timezone
- **Where**: IP address and user agent
- **Why**: User-provided reason for change
- **How**: Change severity and approval status

### Real-Time Monitoring

```typescript
// Automatic security event logging
await logSecurityEvent(salonId, userId, {
  eventType: 'unauthorized_access',
  severity: 'warning',
  description: '権限のない設定への不正アクセス試行',
  details: {
    category: 'tax',
    operation: 'write',
    userRole: 'staff'
  }
})
```

### Export & Compliance

- **CSV export** with UTF-8 BOM for Excel compatibility
- **Filtering** by date, user, category, severity
- **Search** across all audit fields
- **Retention** policy compliance

## 🔄 Approval Workflow

### Critical Settings Protection

Settings requiring approval:
- **Tax configuration** (affects financial calculations)
- **Payment methods** (business critical)
- **System settings** (operational impact)
- **User permissions** (security impact)

### Approval Process

1. **Change Request**: User submits settings change
2. **Validation**: Security middleware validates input
3. **Queue**: Change placed in pending approval queue
4. **Notification**: Admin receives real-time notification
5. **Review**: Admin reviews change details and impact
6. **Decision**: Approve or reject with reason
7. **Application**: Approved changes applied automatically
8. **Audit**: Complete trail recorded

### Multi-Approver Support

```sql
-- Built-in support for multiple approvers
CREATE TABLE change_approvals (
  pending_change_id UUID,
  approver_id UUID,
  approval_status approval_status,
  comments TEXT
)
```

## 🚨 Security Monitoring

### Real-Time Alerting

Automatic detection and alerting for:
- **Unauthorized access attempts**
- **Suspicious activity patterns**  
- **Security policy violations**
- **System errors and failures**
- **Performance anomalies**

### Security Dashboards

```tsx
// Security Events Tab (Admin Only)
<SecurityEventsTab
  events={securityEvents}
  onResolveEvent={handleResolve}
/>
```

### Incident Response

1. **Detection**: Automated security event detection
2. **Logging**: Complete event details captured
3. **Alerting**: Real-time notifications to admins
4. **Investigation**: Detailed event analysis tools
5. **Resolution**: Incident resolution tracking
6. **Prevention**: Automatic rule updates

## 🎌 Japanese Business Compliance

### Cultural Requirements

- **Customer terminology**: Strict enforcement of お客様
- **Polite language**: All user-facing messages in keigo
- **Date/time format**: Japanese standard (YYYY年MM月DD日)
- **Phone format**: Japanese standard (090-1234-5678)
- **Tax compliance**: 8%/10% consumption tax support

### Validation Examples

```typescript
// Phone number validation
validateJapanese(phone, { phoneFormat: 'mobile' })
// ✅ "090-1234-5678" 
// ❌ "+81-90-1234-5678"

// Business name compliance  
validateSalonData({ name: "Hair Salon 顧客専用" })
// ❌ Error: "顧客"は使用できません。"お客様"を使用してください。

// Tax rate validation
validateFinancialData({ taxRate: 10 })
// ✅ Standard 10% consumption tax
// ⚠️ Warning for non-standard rates
```

## 🔧 Implementation Guide

### 1. Database Setup

```bash
# Apply the audit system schema
supabase migration new audit_trail_system
# Copy content from 00006_audit_trail_system.sql
supabase db push

# Verify RLS policies
supabase db reset --debug
```

### 2. API Route Protection

```typescript
// Protect any settings API route
import { withWriteSecurity } from '@/lib/middleware/settingsSecurityMiddleware'

export const PUT = withWriteSecurity('category', 'settingKey')(async (
  context: SecurityContext,
  request: NextRequest
) => {
  // Your secure handler here
  // All security checks already passed
})
```

### 3. Component Protection

```tsx
// Protect any settings page/component
import { ProtectedSettingsRoute } from '@/components/settings/ProtectedSettingsRoute'

export default function TaxSettings() {
  return (
    <ProtectedSettingsRoute 
      category="tax"
      operation="write"
      requiresApproval={true}
    >
      <TaxConfigurationForm />
    </ProtectedSettingsRoute>
  )
}
```

### 4. Input Validation

```typescript
// Validate any user input
import { validateInput, validateSalonData } from '@/lib/security/inputValidation'

const validation = validateInput(userInput, {
  required: true,
  maxLength: 100,
  sanitize: true
}, {
  businessNameCompliance: true
})

if (!validation.isValid) {
  // Handle validation errors
  showErrors(validation.errors)
}
```

## 📈 Performance Considerations

### Database Optimization

- **Indexes**: Optimized for common query patterns
- **Partitioning**: Audit logs partitioned by salon_id and date
- **Archival**: Automated archival of old audit records
- **Cleanup**: Automatic cleanup of expired security events

### Caching Strategy

- **Permission cache**: 5-minute cache for permission checks
- **User context**: Session-based caching
- **Static data**: CDN caching for UI components
- **Rate limiting**: In-memory store with TTL

### Monitoring Metrics

- **API response times**: <200ms for permission checks
- **Database queries**: <100ms for audit queries
- **Memory usage**: <10MB for rate limiting store
- **Security events**: <1s processing time

## 🧪 Testing Strategy

### Security Testing

```typescript
// Example BSM test scenario
describe('SECURITY-001: Unauthorized Settings Access', () => {
  it('should deny staff access to tax settings', async () => {
    const staffUser = createMockUser({ role: 'staff' })
    const response = await request(app)
      .put('/api/settings/tax')
      .set('Authorization', staffUser.token)
      .send({ taxRate: 15 })
    
    expect(response.status).toBe(403)
    expect(response.body.error).toContain('権限がありません')
  })
})
```

### Audit Testing

```typescript
describe('AUDIT-001: Settings Change Logging', () => {
  it('should log all tax rate changes', async () => {
    await updateTaxRate(10)
    
    const auditLog = await getLatestAuditLog()
    expect(auditLog.setting_category).toBe('tax')
    expect(auditLog.old_value).toBe(8)
    expect(auditLog.new_value).toBe(10)
    expect(auditLog.requires_approval).toBe(true)
  })
})
```

## 🚀 Deployment Checklist

### Pre-Production

- [ ] **Database migrations applied** and tested
- [ ] **RLS policies verified** for perfect tenant isolation  
- [ ] **Permission matrix configured** for all settings categories
- [ ] **Security middleware** applied to all API routes
- [ ] **Input validation** implemented on all forms
- [ ] **Audit logging** functional and tested
- [ ] **Japanese compliance** validated across all interfaces

### Production Security

- [ ] **Environment variables** properly configured
- [ ] **Rate limiting** enabled and tuned
- [ ] **Security headers** configured
- [ ] **Monitoring alerts** set up
- [ ] **Backup strategy** for audit logs
- [ ] **Incident response** procedures documented

### Post-Deployment

- [ ] **Security scan** completed
- [ ] **Penetration testing** performed
- [ ] **Performance monitoring** active
- [ ] **Audit log verification** completed
- [ ] **User acceptance testing** with real salon workflows

## 🔍 Troubleshooting

### Common Issues

| Issue | Symptoms | Solution |
|-------|----------|----------|
| Permission Denied | 権限がありません error | Check user role and permission matrix |
| Audit Log Missing | Changes not logged | Verify RLS policies and user context |
| Rate Limited | 429 responses | Adjust rate limits or check for abuse |
| Japanese Validation | Cultural compliance errors | Update JAPANESE_TERMS configuration |
| Approval Workflow | Changes not requiring approval | Check category settings and approval matrix |

### Debug Commands

```bash
# Check RLS policies
SELECT * FROM pg_policies WHERE tablename LIKE '%audit%';

# Verify user permissions  
SELECT check_settings_permission('salon-id', 'user-id', 'tax', 'write');

# Check audit log entries
SELECT * FROM settings_audit_logs WHERE salon_id = 'salon-id' ORDER BY created_at DESC;

# Review security events
SELECT * FROM security_event_logs WHERE severity = 'critical' AND resolved = false;
```

## 📞 Support & Maintenance

### Regular Maintenance

- **Weekly**: Review security events and resolve incidents
- **Monthly**: Audit permission matrix and update as needed  
- **Quarterly**: Performance review and optimization
- **Annually**: Full security audit and penetration testing

### Contact Information

- **Security Issues**: Report immediately to system administrators
- **Permission Problems**: Check with salon owners for role assignments
- **Technical Support**: Reference this documentation and system logs

---

**This system provides enterprise-grade security with zero tolerance for vulnerabilities while maintaining complete Japanese cultural compliance. All components work together to create a comprehensive security framework that protects sensitive salon data while providing a smooth user experience for legitimate users.**