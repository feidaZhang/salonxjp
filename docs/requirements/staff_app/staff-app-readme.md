# SalonX Staff App - Development Setup

## 🚀 Quick Start

```bash
# Navigate to staff app (separate Next.js application)
cd apps/staff

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run development server
npm run dev

# Open http://localhost:3000
```

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account (shared with main SalonX system)
- Git

## 🏗️ Project Structure

```
staff-app/
├── app/                    # Next.js 14 App Router
│   ├── (auth)/            # Auth pages (login, register)
│   ├── (dashboard)/       # Main app pages
│   │   ├── page.tsx       # Dashboard home
│   │   ├── commission/    # Commission tracking
│   │   ├── reviews/       # Review management
│   │   ├── training/      # Training log
│   │   └── profile/       # Profile settings
│   ├── api/               # API routes
│   │   ├── auth/
│   │   ├── webhooks/
│   │   └── staff/
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── dashboard/        # Dashboard specific
│   └── shared/           # Shared components
├── lib/                   # Utilities
│   ├── supabase/         # Supabase client
│   ├── api/              # API helpers
│   └── utils/            # General utilities
├── public/               # Static assets
│   ├── manifest.json     # PWA manifest
│   └── icons/            # App icons
└── styles/               # Global styles
```

## 🔧 Environment Variables

Create `.env.local` with:

```bash
# Supabase (shared with SalonX system)
NEXT_PUBLIC_SUPABASE_URL=https://[project-ref].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# App Configuration
NEXT_PUBLIC_APP_URL=https://staff.salonx.jp
NEXT_PUBLIC_APP_NAME=SalonX Staff
NEXT_PUBLIC_UI_LANGUAGE=ja

# Webhook Security (for POS integration)
WEBHOOK_SECRET=your-shared-secret-with-pos-tablet

# Japanese Localization
NEXT_PUBLIC_LOCALE=ja-JP
NEXT_PUBLIC_CURRENCY=JPY
NEXT_PUBLIC_TIMEZONE=Asia/Tokyo

# Optional: Monitoring
SENTRY_DSN=https://...@sentry.io/...
```

## 💾 Database Setup

The Staff App extends the existing SalonX database with additional staff-specific tables. **Uses the same users table as the main system for authentication**.

Run migrations:

```bash
# Apply staff app schema extensions
npx supabase migration up

# Or manually apply from staff-app-schema.sql
npx supabase db push staff-app-schema.sql
```

## 🔐 Authentication Setup

**Uses shared Supabase Auth with role differentiation**. Staff authentication flow:
1. Salon owner invites staff from Web Admin
2. Staff receives email with registration link  
3. Staff completes registration with digital agreement
4. Account created in shared users table with role='staff'
5. Access granted to Staff App (Japanese-only interface)

## 📱 PWA Configuration

The app is configured as a Progressive Web App with **view-only offline capabilities** (no offline data modifications in MVP):

### manifest.json
```json
{
  "name": "SalonX Staff",
  "short_name": "SalonX Staff",
  "description": "SalonX スタッフ専用アプリ",
  "lang": "ja",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#FA8C16",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

## 🛠️ Development Commands

```bash
# Development
npm run dev           # Start dev server
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:generate  # Generate Supabase types
npm run db:migrate   # Run migrations
npm run db:seed      # Seed test data

# Testing
npm run test         # Run tests
npm run test:watch   # Watch mode
npm run e2e          # E2E tests

# Linting
npm run lint         # ESLint
npm run format       # Prettier
```

## 🧪 Testing

### Test Data Setup

```bash
# Create test salon and staff
npm run db:seed

# Test accounts created:
# Owner: owner@test.salonx.jp / testpass123
# Staff: staff1@test.salonx.jp / testpass123
# Staff: staff2@test.salonx.jp / testpass123
```

### Testing Webhooks Locally

```bash
# Use ngrok for local webhook testing
ngrok http 3000

# Update webhook URL in POS to:
# https://[ngrok-id].ngrok.io/api/webhooks/pos-update
```

## 🚀 Deployment

### Deploy to Custom Domain (Separate Next.js Application)

**Important**: The Staff App is deployed as a separate Next.js application on a custom domain, not integrated with the main admin portal.

1. Set up custom domain: `staff.salonx.jp`
2. Deploy as standalone Next.js application
3. Configure SSL certificate
4. Set environment variables for production

### Build Settings
```yaml
# deployment.yaml
services:
  - type: web
    name: salonx-staff-app
    env: node
    region: singapore
    plan: starter
    buildCommand: npm install && npm run build
    startCommand: npm run start
    customDomain: staff.salonx.jp
    envVars:
      - key: NODE_ENV
        value: production
      - key: NEXT_PUBLIC_SUPABASE_URL
        sync: false
      - key: NEXT_PUBLIC_SUPABASE_ANON_KEY
        sync: false
      - key: WEBHOOK_SECRET
        sync: false
      - key: NEXT_PUBLIC_UI_LANGUAGE
        value: ja
      - key: NEXT_PUBLIC_LOCALE
        value: ja-JP
```

## 📊 Monitoring

### Error Tracking (Optional)
```javascript
// sentry.client.config.js
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});
```

## 🔧 Troubleshooting

### Common Issues

1. **Supabase connection failed**
   - Check environment variables
   - Verify Supabase project is running
   - Check network/firewall

2. **Build fails on Render**
   - Ensure all dependencies in package.json
   - Check Node version (18+)
   - Verify environment variables

3. **PWA not installing**
   - Must be served over HTTPS
   - Check manifest.json is valid
   - Verify service worker registration

## 📚 Additional Resources

- [Next.js 14 Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [PWA Guide](https://web.dev/progressive-web-apps/)
- [BeautyHub API Docs](../docs/api.md)

## 🤝 Development Workflow

1. Create feature branch: `feature/staff-[feature-name]`
2. Make changes
3. Run tests: `npm run test`
4. Submit PR to `develop`
5. After review, merge to `main`
6. Auto-deploy to Render

## 📞 Support

- Technical issues: Create GitHub issue
- Business questions: Contact Kuraude (CTO)
- Urgent: Check #staff-app Slack channel