# SalonX Enterprise Security Hardening Suite

This directory contains comprehensive enterprise-grade security hardening configurations for the SalonX Japanese salon management system. All configurations are designed with multi-tenant isolation, Japanese cultural compliance, and zero-downtime production operations in mind.

## 🛡️ Security Components Overview

### 1. TLS/SSL Configuration (`tls-ssl-config.yaml`)

**Enterprise TLS 1.3 with Perfect Forward Secrecy**

- **Modern Encryption**: TLS 1.3 with AES-256-GCM and ChaCha20-Poly1305 ciphers
- **Certificate Management**: Automated cert-manager integration with 4096-bit RSA keys
- **Japanese CA Support**: GlobalSign and DigiCert preferred for Japanese market
- **OCSP Stapling**: Enabled for certificate validation performance
- **Session Security**: 8-hour business day timeouts, 30-minute idle timeouts
- **Perfect Forward Secrecy**: X25519, prime256v1, secp384r1 curves supported

**Key Features:**

```yaml
# Japanese business hours session management
session_timeout: 28800 # 8 hours (business day)
idle_timeout: 1800 # 30 minutes (security best practice)

# Cultural compliance error messages
certificate_expired: "証明書の有効期限が切れています。管理者にお問い合わせください。"
```

### 2. HTTP Security Headers (`http-security-headers.yaml`)

**Comprehensive HTTP Security with Japanese Compliance**

- **HSTS**: 2-year max-age with preload and subdomain inclusion
- **CSP**: Strict Content Security Policy with Japanese CDN support
- **XSS Protection**: Legacy and modern browser compatibility
- **Cultural Headers**: Japanese privacy act and cultural compliance indicators
- **Multi-Tenant Headers**: RLS enforcement and salon isolation indicators

**Unique Japanese Adaptations:**

```yaml
# Japanese cultural compliance headers
x_data_residency: "Japan"
x_cultural_compliance: "Japanese-Salon-Standards"
x_business_hours: "JST-0900-2100"
content_language: "ja-JP"
```

### 3. CORS and CSP Configuration (`cors-csp-config.yaml`)

**Japanese Domain-Optimized Cross-Origin Security**

- **Allowed Origins**: Strict allowlist for salonx.jp domains and development
- **Japanese CDN Support**: Optimized for Japanese content delivery networks
- **Cultural Headers**: Support for Japanese locale and timezone headers
- **Multi-Tenant CORS**: Salon-specific origin validation
- **Business Hours Optimization**: Different CORS policies for business vs off hours

**Business Hours Adaptation:**

```yaml
business_hours_optimization:
  enabled: true
  timezone: "Asia/Tokyo"
  business_hours:
    start: 9
    end: 21
    relaxed_origins: true
  off_hours:
    strict_origins: true
```

### 4. Database Security Configuration (`database-security-config.yaml`)

**Multi-Tenant RLS with Japanese Compliance**

- **Row Level Security**: Strict RLS enforcement with salon_id isolation
- **Encryption at Rest**: AES-256-GCM with quarterly key rotation
- **Column Encryption**: PII fields encrypted using pgcrypto
- **Audit Logging**: 7-year retention for Japanese legal requirements
- **Connection Security**: TLS 1.3 with certificate validation
- **Performance Security**: Query timeouts and resource limits

**Multi-Tenant Security:**

```sql
-- RLS policy templates for perfect salon isolation
CREATE POLICY "salon_isolation_select" ON {table_name}
FOR SELECT USING (salon_id = auth.salon_id());
```

### 5. API Security Configuration (`api-security-config.yaml`)

**Enterprise API Gateway with Multi-Tenant Protection**

- **Authentication**: JWT, API key, and OAuth2 support
- **Input Validation**: Japanese character handling and sanitization
- **Rate Limiting**: Business hours adaptive with salon-specific limits
- **Output Security**: PII filtering and cross-tenant data protection
- **Monitoring**: Real-time fraud detection and anomaly analysis

**Japanese Business Integration:**

```yaml
# Japanese business hours rate limiting
business_hours:
  enabled: true
  timezone: "Asia/Tokyo"
  peak_hours:
    start: 18
    end: 21
    multiplier: 2.0
```

### 6. Audit Logging Configuration (`audit-logging-config.yaml`)

**Comprehensive Audit Trail with SIEM Integration**

- **Japanese Compliance**: 7-year retention, immutable logs, data residency
- **Event Coverage**: Authentication, authorization, data access, business events
- **SIEM Integration**: Elasticsearch, Splunk, and real-time alerting
- **PII Protection**: Masking and tokenization for sensitive data
- **Cultural Compliance**: Japanese privacy act event tracking

**Compliance Features:**

```yaml
# Japanese legal requirements
compliance:
  japan_privacy_act: true
  retention_period_years: 7
  data_residency: "Japan"
  immutable_logs: true
```

## 🎌 Japanese Market Adaptations

### Cultural Compliance

- **Error Messages**: All security messages in polite Japanese (keigo)
- **Business Hours**: Timezone-aware security policies (JST)
- **Data Residency**: Strict Japan-only data processing requirements
- **Privacy Act**: Full Japanese Privacy Protection Act compliance

### Business Operations

- **Peak Hours**: Enhanced security during 18:00-21:00 JST
- **Seasonal Scaling**: Golden Week, Obon, and New Year adaptations
- **Multi-Tenant**: Perfect salon isolation with RLS enforcement
- **Performance**: Sub-200ms response times for salon operations

## 🏗️ Multi-Tenant Security Architecture

### Tenant Isolation Layers

1. **Network Level**: CORS and CSP domain restrictions
2. **Application Level**: JWT salon_id validation
3. **Database Level**: Row Level Security (RLS) enforcement
4. **Audit Level**: Complete cross-tenant access monitoring

### Security Headers for Multi-Tenancy

```yaml
X-Tenant-Isolation: "RLS-Enforced"
X-Salon-Security: "Isolated"
X-MT-Compliance: "NIST-Compliant"
```

## 🚀 Deployment Instructions

### Prerequisites

```bash
# Required Kubernetes operators
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml
kubectl apply -f https://github.com/prometheus-operator/prometheus-operator/bundle.yaml
```

### 1. Deploy Security Configurations

```bash
# Apply all security hardening configurations
kubectl apply -f infrastructure/security-hardening/

# Verify deployments
kubectl get pods -n salonx-production -l component=security
```

### 2. Configure Secrets

```bash
# Database credentials
kubectl create secret generic salonx-db-credentials \
  --from-literal=app-user-password="$(openssl rand -base64 32)" \
  --from-literal=admin-user-password="$(openssl rand -base64 32)" \
  -n salonx-production

# TLS certificates (handled by cert-manager)
# API keys for external services
kubectl create secret generic salonx-api-keys \
  --from-literal=elasticsearch-key="YOUR_ELASTICSEARCH_KEY" \
  --from-literal=splunk-token="YOUR_SPLUNK_TOKEN" \
  -n salonx-production
```

### 3. Validate Security Posture

```bash
# Check TLS configuration
curl -I https://admin.salonx.jp | grep -i security

# Validate RLS policies
psql -h supabase.salonx.jp -c "SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public';"

# Test rate limiting
hey -n 1000 -c 10 https://api.salonx.jp/health
```

## 📊 Security Monitoring

### Key Metrics

- **TLS Health**: Certificate expiry, cipher strength, handshake success
- **API Security**: Request rate, authentication failures, injection attempts
- **Database Security**: RLS policy violations, encryption status, access patterns
- **Audit Compliance**: Log ingestion rate, retention compliance, search performance

### Dashboards

- **Security Overview**: `/grafana/d/salonx-security/overview`
- **Compliance Status**: `/grafana/d/salonx-compliance/status`
- **Multi-Tenant Isolation**: `/grafana/d/salonx-multitenant/isolation`

## 🔧 Performance Targets

### Security Performance SLAs

- **TLS Handshake**: <200ms for new connections
- **API Gateway**: <50ms additional latency
- **Database RLS**: <10ms policy evaluation overhead
- **Audit Logging**: <5s from event to log storage
- **Rate Limiting**: <1ms request processing overhead

### Japanese Business Hours Optimization

- **Peak Hours (18:00-21:00 JST)**: 2x rate limits, enhanced monitoring
- **Business Hours (09:00-21:00 JST)**: Standard security policies
- **Off Hours**: Stricter rate limiting, enhanced anomaly detection
- **Maintenance Window (02:00-06:00 JST)**: Minimal traffic, security updates

## 🛠️ Configuration Management

### Environment-Specific Settings

```yaml
# Production (strict security)
environments:
  production:
    strict_csp: true
    rate_limiting: "aggressive"
    audit_level: "comprehensive"

  # Development (balanced security)
  development:
    strict_csp: false
    rate_limiting: "permissive"
    audit_level: "essential"
```

### Japanese Holiday Adjustments

The security system automatically adjusts for Japanese holidays:

- **Golden Week**: 3x capacity scaling, enhanced monitoring
- **Obon**: 2x capacity scaling
- **New Year**: Maintenance mode, minimal operations

## 📋 Compliance Checklist

### Japanese Privacy Protection Act

- [x] Data residency in Japan
- [x] 7-year audit retention
- [x] Customer consent tracking
- [x] Data anonymization capabilities
- [x] Breach notification procedures

### Multi-Tenant Security (NIST Guidelines)

- [x] Tenant isolation at all layers
- [x] Cross-tenant access prevention
- [x] Shared resource protection
- [x] Audit trail segregation
- [x] Performance isolation

### Security Standards

- [x] OWASP Top 10 protection
- [x] TLS 1.3 encryption
- [x] Zero-trust architecture
- [x] Defense in depth
- [x] Incident response procedures

## 🚨 Emergency Procedures

### Security Incident Response

1. **Detection**: Automated alerts via webhook to security team
2. **Containment**: Automatic rate limiting and IP blocking
3. **Investigation**: Comprehensive audit log analysis
4. **Recovery**: Automated failover and service restoration
5. **Lessons Learned**: Post-incident security improvements

### Japanese Business Continuity

- **Business Hours**: Maximum 5-minute service interruption
- **Off Hours**: Maximum 30-minute maintenance windows
- **Cultural Sensitivity**: All communications in Japanese
- **Customer Impact**: Minimize disruption to salon operations

## 📞 Support and Contacts

### Security Team

- **Primary**: security@salonx.jp
- **Emergency**: +81-3-XXXX-XXXX (24/7)
- **Escalation**: security-escalation@salonx.jp

### Japanese Compliance

- **Privacy Officer**: privacy@salonx.jp
- **Legal Compliance**: legal@salonx.jp
- **Cultural Advisor**: cultural@salonx.jp

---

**Version**: 1.0  
**Last Updated**: 2025-08-06  
**Compliance**: Japanese Privacy Protection Act, NIST Multi-Tenant Guidelines  
**Security Classification**: Enterprise Production Hardening
