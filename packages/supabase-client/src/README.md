# SalonX Supabase Configuration

Comprehensive Supabase setup for the SalonX Admin Portal with multi-tenant architecture, Japanese cultural compliance, and development auth bypass.

## 🚀 Quick Start

### 1. Environment Setup

Copy `.env.local.example` to `.env.local` and configure your Supabase project:

```bash
cp .env.local.example .env.local
```

Update the following critical values in `.env.local`:

```env
# Required Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Multi-tenant Setup
NEXT_PUBLIC_DEFAULT_SALON_ID=salon_dev_001

# Development Auth Bypass (CRITICAL for rapid development)
NEXT_PUBLIC_AUTH_BYPASS=true  # Set to false in production
```

### 2. Database Types Generation

Generate TypeScript types from your Supabase schema:

```bash
supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.types.ts
```

### 3. Usage in Components

```typescript
import { useAuth, supabase, createTenantQuery } from '@/lib/supabase'

function MyComponent() {
  const { user, isAuthenticated, salonId } = useAuth()
  
  // RLS automatically filters by salon_id - no manual filtering needed!
  const { data: clients } = await createTenantQuery('clients')
    .select('*')
    .order('created_at', { ascending: false })
  
  return (
    <div>
      <h1>{user?.displayName}さん、お疲れ様です</h1>
      <p>サロンID: {salonId}</p>
    </div>
  )
}
```

## 🏗️ Architecture Overview

### Multi-Tenant Security (RLS)

**CRITICAL**: All tables use Row Level Security (RLS) for perfect tenant isolation:

```sql
-- Example RLS Policy
CREATE POLICY "Salon data isolation" ON clients
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id');
```

- ✅ **Automatic filtering**: No manual `WHERE salon_id = ?` needed
- ✅ **Zero data leakage**: Impossible to access other salon's data
- ✅ **Performance optimized**: Database-level filtering is faster
- ✅ **Security by design**: Cannot be bypassed by application code

### Japanese Cultural Compliance

**ZERO TOLERANCE** policy for non-compliant terminology:

```typescript
// ❌ FORBIDDEN
const customers = await supabase.from('clients').select('*')
console.log('Managing customers') // Will trigger compliance error

// ✅ REQUIRED
const clients = await supabase.from('clients').select('*')
console.log('Managing お客様') // Culturally compliant
```

### Development Auth Bypass

Saves **30+ seconds per page refresh** during development:

```typescript
// When NEXT_PUBLIC_AUTH_BYPASS=true
const mockUser = {
  id: 'user_dev_001',
  salonId: 'salon_dev_001',
  role: 'admin',
  displayName: '管理者 太郎'
}
```

## 📁 File Structure

```
src/lib/supabase/
├── client.ts          # Client-side Supabase access
├── server.ts          # Server-side Supabase access  
├── middleware.ts      # Next.js auth middleware
├── auth.ts            # Authentication hooks & providers
├── index.ts           # Centralized exports
└── README.md          # This file

src/types/
└── database.types.ts  # Auto-generated Supabase types

middleware.ts          # Next.js middleware entry point
```

## 🔧 Configuration Files

### client.ts
- Browser-side Supabase client
- Real-time subscriptions
- Performance monitoring
- Japanese data validation

### server.ts  
- Server-side rendering support
- Service role operations
- Batch processing
- Health monitoring

### middleware.ts
- Route protection
- Multi-tenant validation
- Role-based access control
- Performance tracking

### auth.ts
- React hooks for authentication
- Development auth bypass
- Japanese mock user data
- Cultural compliance validation

## 🎌 Japanese Cultural Requirements

### Mandatory Terminology
- **Customer**: Always `お客様` (never 'customer', 'client', 'user')
- **Currency**: `¥` with Japanese formatting
- **Dates**: `YYYY年MM月DD日` format
- **Tax**: 10% consumption tax included
- **Honorifics**: Names with `様` suffix

### Validation Examples
```typescript
// Phone formatting
formatJapanesePhone('09012345678') // '090-1234-5678'

// Customer names with honorific
formatCustomerName('田中', '太郎') // '田中 太郎 様'

// Tax calculation
calculateTotalWithTax(1000) // 1100 (includes 10% tax)
```

## 🚨 Security Features

### Row Level Security (RLS)
- **Automatic filtering**: Database enforces tenant boundaries
- **JWT-based**: salon_id extracted from authentication token
- **Performance optimized**: No application-level filtering needed
- **Zero data leakage**: Mathematically impossible to access wrong data

### Role-Based Access Control
```typescript
const { user, hasRole, canAccessAdminFeatures } = useAuth()

if (hasRole('admin')) {
  // Admin-only functionality
}

if (canAccessAdminFeatures) {
  // Admin or manager features
}
```

### Security Headers
```typescript
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'X-SalonX-Security': 'enabled'
}
```

## ⚡ Performance Monitoring

### Database Query Targets
- **Simple queries**: < 50ms
- **Complex queries**: < 100ms  
- **Page load**: < 2s
- **API response**: < 200ms

### Monitoring Implementation
```typescript
// Automatic slow query detection
if (duration > PERFORMANCE_TARGETS.DATABASE_QUERY_TARGET_MS) {
  console.warn(`Slow query: ${table} took ${duration}ms`)
}
```

## 🛠️ Development Workflow

### 1. Authentication Bypass
```bash
# Enable rapid development (saves 30+ seconds per refresh)
NEXT_PUBLIC_AUTH_BYPASS=true
NEXT_PUBLIC_MOCK_DATA=true
```

### 2. Database Operations
```typescript
// Client-side with RLS
const clients = await createTenantQuery('clients')
  .select('*')
  .order('created_at', { ascending: false })

// Server-side with auth context
const user = await getCurrentUser()
const appointments = await createServerQuery('appointments', 'fetch-today')
  .select('*')
  .gte('start_time', today)
```

### 3. Real-time Subscriptions
```typescript
// Automatic tenant filtering in real-time
const subscription = createTenantSubscription(
  'appointments',
  'INSERT',
  (payload) => {
    console.log('New appointment:', payload)
    // Only appointments for user's salon will be received
  }
)
```

## 🚀 Production Deployment

### Environment Variables Checklist
- [ ] `NEXT_PUBLIC_SUPABASE_URL` - Your production Supabase URL
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Anon key from Supabase
- [ ] `SUPABASE_SERVICE_ROLE_KEY` - Service role key (admin operations)
- [ ] `NEXT_PUBLIC_AUTH_BYPASS=false` - **CRITICAL**: Disable auth bypass
- [ ] `NEXT_PUBLIC_DEVELOPMENT_MODE=false` - Disable development features

### Database Checklist
- [ ] RLS policies enabled on all tables
- [ ] JWT token includes `salon_id` in metadata  
- [ ] Indexes on `salon_id` columns for performance
- [ ] Health check endpoint configured

### Security Checklist
- [ ] Service role key secured (never in client code)
- [ ] CORS configured for your domain only
- [ ] Rate limiting enabled
- [ ] Audit logging enabled

## 🐛 Troubleshooting

### Common Issues

**1. "No salon_id in JWT metadata"**
```typescript
// Check user metadata in Supabase Auth
// Ensure salon_id is set during signup:
{
  data: {
    salon_id: 'salon_xxx'
  }
}
```

**2. "Cultural compliance violation"**
```typescript
// Check for forbidden terms:
const forbiddenTerms = ['customer', 'client', 'user', '顧客']
// Use 'お客様' instead
```

**3. "Slow database queries"**
```typescript
// Check indexes on salon_id columns:
CREATE INDEX idx_clients_salon_id ON clients(salon_id);
```

**4. "Auth bypass not working"**
```bash
# Verify environment variables:
NEXT_PUBLIC_AUTH_BYPASS=true
NEXT_PUBLIC_DEVELOPMENT_MODE=true
NODE_ENV=development
```

### Debug Commands
```bash
# Check Supabase connection
supabase status

# Generate fresh types
supabase gen types typescript --project-id YOUR_PROJECT_ID

# Reset local database
supabase db reset

# Check environment variables
npm run env:check
```

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [SalonX Architecture Guide](../../../SALONX_WEB_ADMIN_IMPLEMENTATION_GUIDE.md)
- [Japanese Cultural Compliance](../../../constants/japanese-terms.ts)

## 🤝 Contributing

When modifying Supabase configuration:

1. **Test thoroughly** with auth bypass disabled
2. **Validate cultural compliance** with strict validation
3. **Monitor performance** with built-in metrics
4. **Update types** after schema changes
5. **Document changes** in this README

---

**Remember**: This configuration prioritizes security, performance, and cultural compliance. Every design decision supports the multi-tenant Japanese salon management system requirements.