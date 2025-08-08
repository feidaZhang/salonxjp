# Archived Infrastructure Documentation

This directory contains historical infrastructure configurations that are no longer applicable to the current Supabase-first architecture but contain valuable patterns and business logic.

## Archived Files

### `waf-rules.json`
**Original Purpose**: Kubernetes-based Web Application Firewall configuration  
**Archive Date**: 2025-08-08  
**Archive Reason**: SalonX now uses Supabase-first BaaS architecture with Render hosting, eliminating need for custom WAF configuration.

**Preserved Value**:
- **Japanese Cultural Adaptations**: Excellent patterns for business hours, seasonal scaling, and cultural compliance
- **Multi-Tenant Security**: Concepts for salon-specific isolation that could inform Supabase RLS policies
- **Business Logic**: Japanese holiday scheduling, peak hours (18:00-21:00 JST), cultural error messages
- **Rate Limiting Patterns**: Business-aware rate limiting that could be adapted for Supabase Edge Functions

**Notable Patterns Worth Preserving**:
```json
// Japanese business hours adaptation
"japanese_business_hours": {
  "enabled": true,
  "timezone": "Asia/Tokyo",
  "peak_hours": {
    "start": "18:00",
    "end": "21:00",
    "enhanced_protection": true
  }
}

// Cultural compliance error messages
"error_messages": {
  "blocked_request": "申し訳ございませんが、セキュリティ上の理由によりアクセスがブロックされました。",
  "rate_limited": "申し訳ございませんが、一時的にアクセス制限がかかっています。しばらくお待ちください。"
}

// Seasonal scaling for Japanese holidays
"seasonal_scaling": {
  "golden_week": {
    "start": "04-29",
    "end": "05-05", 
    "capacity_multiplier": 3
  }
}
```

### `security-hardening/` Directory
**Original Purpose**: Enterprise Kubernetes security hardening suite  
**Archive Date**: 2025-08-08  
**Archive Reason**: Not applicable to current Supabase BaaS + Render architecture

**Preserved Value**:
- **Japanese Compliance Patterns**: Privacy Protection Act compliance, 7-year audit retention
- **Multi-Tenant Security**: Perfect tenant isolation concepts that inform current RLS design
- **Cultural Security**: Japanese-specific attack pattern detection, cultural compliance headers
- **Performance Targets**: Security performance SLAs that could guide Supabase Edge Function design

## Current Architecture Context

SalonX now uses:
- **Backend**: Supabase PostgreSQL with Row Level Security (RLS)
- **Admin Portal**: Next.js 14 hosted on Render
- **Tablet App**: Flutter targeting iPad App Store
- **Security**: Supabase built-in auth + RLS policies handle multi-tenant isolation
- **Scaling**: Automatic via Supabase Cloud and Render platform scaling

## Potential Future Use

These patterns could be valuable if:
1. **Supabase Edge Functions** need Japanese cultural compliance patterns
2. **Custom security layers** are added on top of Supabase
3. **Enterprise deployment** requires on-premises or hybrid architecture
4. **Compliance audits** need reference for Japanese business requirements

## Lessons Learned

This represents part of the "over-engineering" identified in the project's comprehensive rebuild. The original system had enterprise-grade Kubernetes infrastructure for what is fundamentally a Japanese salon management system. The current Supabase-first approach achieves the same business goals with 90% less infrastructure complexity while preserving the valuable Japanese cultural and business logic patterns.