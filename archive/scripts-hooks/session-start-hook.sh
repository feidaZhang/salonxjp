#!/bin/bash

# SalonXJP SessionStart Hook - Auto-Context Injection
# This script runs at the start of each Claude Code session
# to automatically inject relevant project context, reducing manual setup time

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${CYAN}🎌 SalonXJP Session Start: Loading Japanese Business Development Context${NC}"

# Build comprehensive context for Claude
CONTEXT=""

# 1. Project Overview Context
CONTEXT+="\n=== SALONXJP PROJECT CONTEXT ===\n"
CONTEXT+="Project: Japanese Salon Management System (Multi-tenant SaaS)\n"
CONTEXT+="Architecture: Supabase-first with React Native (tablet) + Next.js 14 (admin)\n"
CONTEXT+="Cultural Compliance: STRICT Japanese business standards (お客様 terminology)\n"
CONTEXT+="Professional Standards: ZERO tolerance for fictional character references\n"
CONTEXT+="Multi-tenant: Perfect salon_id isolation via RLS policies\n\n"

# 2. Current Git Context
if [ -d ".git" ]; then
    CONTEXT+="=== GIT STATUS ===\n"
    CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "unknown")
    CONTEXT+="Current Branch: $CURRENT_BRANCH\n"
    
    # Recent commits (last 3)
    CONTEXT+="Recent Commits:\n"
    git log --oneline -3 2>/dev/null | while read commit; do
        CONTEXT+="  • $commit\n"
    done
    
    # Working directory status
    if ! git diff --quiet 2>/dev/null; then
        CONTEXT+="⚠️  Working directory has uncommitted changes\n"
    fi
    
    if ! git diff --cached --quiet 2>/dev/null; then
        CONTEXT+="📋 Staged changes ready for commit\n"
    fi
    CONTEXT+="\n"
fi

# 3. Japanese Cultural Compliance Reminders
CONTEXT+="=== JAPANESE CULTURAL COMPLIANCE (CRITICAL) ===\n"
CONTEXT+="✅ REQUIRED Terminology:\n"
CONTEXT+="  • Customer references: お客様 (NEVER customer/client/user in UI)\n"
CONTEXT+="  • Name format: 田中 太郎 様 (family given honorific)\n"
CONTEXT+="  • Currency: ¥1,100 (税込) - tax-inclusive pricing\n"
CONTEXT+="  • Error messages: 申し訳ございません (polite keigo)\n"
CONTEXT+="  • Date format: YYYY年MM月DD日 for Japanese displays\n\n"

CONTEXT+="🚫 FORBIDDEN:\n"
CONTEXT+="  • customer/client/user in display contexts\n"
CONTEXT+="  • Casual error language\n"
CONTEXT+="  • Non-Japanese currency formats in UI\n\n"

# 4. Professional Standards Enforcement
CONTEXT+="=== PROFESSIONAL STANDARDS (ZERO TOLERANCE) ===\n"
CONTEXT+="🚨 CRITICAL VIOLATIONS (Auto-blocked by hooks):\n"
CONTEXT+="  • Marvel/fictional character references (stark, hulk, spider, etc.)\n"
CONTEXT+="  • TypeScript 'any' types (use specific interfaces)\n"
CONTEXT+="  • Unprofessional naming patterns\n\n"

CONTEXT+="✅ REQUIRED Patterns:\n"
CONTEXT+="  • camelCase: variables, functions (customerProfile, calculateTotal)\n"
CONTEXT+="  • PascalCase: components, classes (CustomerProfile, StaffManager)\n"
CONTEXT+="  • UPPER_SNAKE_CASE: constants (MAX_RETRIES, TAX_RATE)\n"
CONTEXT+="  • useXxx: React hooks (useCustomer, useInventory)\n\n"

# 5. Multi-Tenant Architecture Patterns
CONTEXT+="=== MULTI-TENANT ARCHITECTURE (salon_id REQUIRED) ===\n"
CONTEXT+="🏢 Database Types Pattern:\n"
CONTEXT+="interface CustomerData {\n"
CONTEXT+="  id: string;\n"
CONTEXT+="  salon_id: string; // CRITICAL: Always required\n"
CONTEXT+="  family_name: string;\n"
CONTEXT+="  given_name: string;\n"
CONTEXT+="  display_name: string; // \"田中 太郎\"\n"
CONTEXT+="  formal_name: string;  // \"田中 太郎 様\"\n"
CONTEXT+="}\n\n"

CONTEXT+="🔒 RLS Policies: Automatic salon_id filtering (no manual WHERE clauses needed)\n"
CONTEXT+="📱 Application Logic: Use salonId in camelCase for business logic\n\n"

# 6. BSM Test Scenarios Context
CONTEXT+="=== BSM TEST SCENARIOS (156 Total) ===\n"
CONTEXT+="Critical Scenarios to Remember:\n"
CONTEXT+="  • AUTH-001 to AUTH-004: Login, session, biometric auth\n"
CONTEXT+="  • APPT-001 to APPT-006: Appointments, conflicts, walk-ins\n"
CONTEXT+="  • CLIENT-001 to CLIENT-006: Search, registration, photos\n"
CONTEXT+="  • POS-001 to POS-006: Cash transactions, reconciliation\n"
CONTEXT+="  • SYNC-001 to SYNC-004: Real-time updates, offline queue\n"
CONTEXT+="  • EDGE-001 to EDGE-006: Concurrency, limits, large transactions\n\n"

# 7. Current Development Focus
CONTEXT+="=== CURRENT DEVELOPMENT FOCUS ===\n"
# Check which apps are being worked on
if [ -d "apps/tablet" ]; then
    CONTEXT+="📱 Tablet App: React Native POS system (iPad optimization)\n"
    CONTEXT+="  • Target: <3s cold start, <100ms navigation, 60fps animations\n"
    CONTEXT+="  • Platform: React Native 0.72+ with New Architecture\n"
fi

if [ -d "apps/admin" ]; then
    CONTEXT+="💻 Admin Portal: Next.js 14 with Shadcn UI\n"
    CONTEXT+="  • Target: <2s page load, <200ms API response\n"
    CONTEXT+="  • Platform: Next.js 14 App Router + TypeScript\n"
fi

if [ -d "supabase" ]; then
    CONTEXT+="🗄️ Database: Supabase PostgreSQL with RLS\n"
    CONTEXT+="  • Target: <50ms simple queries, <200ms complex queries\n"
    CONTEXT+="  • Security: Row Level Security for salon_id isolation\n"
fi

CONTEXT+="\n"

# 8. Available Specialized Agents
CONTEXT+="=== SPECIALIZED AGENTS AVAILABLE ===\n"
CONTEXT+="🤖 Use /agent [name] for specialized assistance:\n"
CONTEXT+="  • mobile-app-developer: React Native tablet optimization\n"
CONTEXT+="  • frontend-development-specialist: Next.js 14 admin portal\n"
CONTEXT+="  • backend-infrastructure-specialist: Supabase + PostgreSQL\n"
CONTEXT+="  • e2e-testing-specialist: Real-world testing validation\n"
CONTEXT+="  • security-analysis-specialist: Multi-tenant security\n"
CONTEXT+="  • system-architecture-specialist: Architecture decisions\n"
CONTEXT+="  • quality-assurance-specialist: BSM test scenarios\n\n"

# 9. Quick Reference Commands
CONTEXT+="=== QUICK REFERENCE COMMANDS ===\n"
CONTEXT+="Development Workflow:\n"
CONTEXT+="  • npm run dev:tablet    # Start React Native development\n"
CONTEXT+="  • npm run dev:admin     # Start Next.js admin portal\n"
CONTEXT+="  • npm run test:cultural # Validate Japanese compliance\n"
CONTEXT+="  • npm run type-check    # TypeScript validation\n"
CONTEXT+="  • supabase start        # Local Supabase development\n\n"

# Output the context for Claude Code to inject
echo -e "${GREEN}✅ SalonXJP Context Loaded Successfully${NC}"
echo -e "${BLUE}📊 Injected: Project architecture, cultural compliance, BSM scenarios${NC}"
echo -e "${YELLOW}🎌 Ready for professional Japanese salon business development${NC}"

# Return structured output for Claude Code hook system
cat << EOF

$CONTEXT

🎯 READY FOR SALONXJP DEVELOPMENT
You now have complete context for developing the Japanese salon management system.
Remember: Professional standards, cultural compliance, and multi-tenant architecture are critical.
Use specialized agents for complex tasks and maintain the 156 BSM test scenarios coverage.

EOF