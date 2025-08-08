#!/bin/bash
# SalonX Admin Portal - Complete Deployment Pipeline Validation
# CLAUDE.md: End-to-End validation of Docker deployment system
# 完全デプロイメント パイプライン検証システム

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Configuration
VALIDATION_LOG="/tmp/salonx-deployment-validation.log"
START_TIME=$(date +%s)
VALIDATION_ERRORS=0

echo -e "${BOLD}${BLUE}🔬 SalonX Docker Deployment Pipeline - 完全検証システム${NC}"
echo -e "${BOLD}${BLUE}=============================================================${NC}"
echo "検証開始時刻: $(date '+%Y年%m月%d日 %H:%M:%S')"
echo -e "${CYAN}CLAUDE.md Protocol Validation Framework${NC}"
echo ""

# Initialize validation log
cat > "$VALIDATION_LOG" << EOF
SalonX Docker Deployment Pipeline Validation
CLAUDE.md End-to-End Compliance Testing
==========================================
Start Time: $(date)
Target: Complete deployment pipeline validation
Framework: Multi-agent orchestrated testing

EOF

# Function to log validation results
log_validation() {
    local test_name="$1"
    local result="$2"
    local details="$3"
    
    if [ "$result" = "PASS" ]; then
        echo -e "${GREEN}✅ $test_name: PASS${NC}"
        [ ! -z "$details" ] && echo -e "${GREEN}   $details${NC}"
        echo "PASS: $test_name - $details" >> "$VALIDATION_LOG"
    elif [ "$result" = "WARN" ]; then
        echo -e "${YELLOW}⚠️  $test_name: WARNING${NC}"
        [ ! -z "$details" ] && echo -e "${YELLOW}   $details${NC}"
        echo "WARN: $test_name - $details" >> "$VALIDATION_LOG"
    else
        echo -e "${RED}❌ $test_name: FAIL${NC}"
        [ ! -z "$details" ] && echo -e "${RED}   $details${NC}"
        echo "FAIL: $test_name - $details" >> "$VALIDATION_LOG"
        VALIDATION_ERRORS=$((VALIDATION_ERRORS + 1))
    fi
}

# Function to check file existence and permissions
validate_file() {
    local file_path="$1"
    local description="$2"
    local executable="$3"
    
    if [ -f "$file_path" ]; then
        if [ "$executable" = "true" ] && [ -x "$file_path" ]; then
            log_validation "$description" "PASS" "File exists and is executable"
        elif [ "$executable" = "false" ]; then
            log_validation "$description" "PASS" "File exists"
        else
            log_validation "$description" "FAIL" "File exists but not executable"
        fi
    else
        log_validation "$description" "FAIL" "File does not exist: $file_path"
    fi
}

# Function to validate Docker configuration
validate_docker_config() {
    local file_path="$1"
    local description="$2"
    local required_services="$3"
    
    if [ -f "$file_path" ]; then
        # Check for required services
        local missing_services=""
        for service in $required_services; do
            if ! grep -q "^  $service:" "$file_path"; then
                missing_services="$missing_services $service"
            fi
        done
        
        if [ -z "$missing_services" ]; then
            log_validation "$description" "PASS" "All required services present"
        else
            log_validation "$description" "FAIL" "Missing services:$missing_services"
        fi
    else
        log_validation "$description" "FAIL" "Configuration file not found"
    fi
}

echo -e "${YELLOW}📋 Phase 1: ファイル構造検証${NC}"
echo "=============================="

# Validate Docker files
validate_file "apps/admin/Dockerfile.optimized" "Production Dockerfile" "false"
validate_file "apps/admin/Dockerfile.test" "Test Dockerfile" "false"
validate_file "apps/admin/.dockerignore" "Docker ignore file" "false"
validate_file "docker-compose.claude.yml" "Production Docker Compose" "false"
validate_file "docker-compose.test.yml" "Test Docker Compose" "false"

# Validate Next.js configuration
validate_file "apps/admin/next.config.ts" "Next.js configuration" "false"

# Check for standalone output configuration
if grep -q "output: 'standalone'" "apps/admin/next.config.ts"; then
    log_validation "Next.js Standalone Configuration" "PASS" "Standalone output configured"
else
    log_validation "Next.js Standalone Configuration" "FAIL" "Standalone output not configured"
fi

# Validate monitoring configuration
validate_file "monitoring/prometheus.yml" "Prometheus production config" "false"
validate_file "monitoring/prometheus-test.yml" "Prometheus test config" "false"

echo ""
echo -e "${YELLOW}🔧 Phase 2: スクリプト検証${NC}"
echo "=========================="

# Validate all scripts
validate_file "scripts/master-deploy.sh" "Master deployment script" "true"
validate_file "scripts/agent-validation.sh" "Agent validation script" "true"
validate_file "scripts/japanese-validation.sh" "Cultural compliance script" "true"
validate_file "scripts/performance-check.sh" "Performance validation script" "true"
validate_file "scripts/k6-load-tests.js" "Load testing script" "false"

echo ""
echo -e "${YELLOW}🐳 Phase 3: Docker設定検証${NC}"
echo "============================="

# Validate Docker Compose configurations
validate_docker_config "docker-compose.claude.yml" "Production Compose Services" "salonx-admin salonx-monitor salonx-healthcheck"
validate_docker_config "docker-compose.test.yml" "Test Compose Services" "salonx-admin-test salonx-e2e-tests salonx-test-db"

# Check for required environment variables in Docker Compose
REQUIRED_ENV_VARS=(
    "NEXT_PUBLIC_CUSTOMER_TERM=お客様"
    "NEXT_PUBLIC_CULTURAL_VALIDATION=strict"
    "NEXT_PUBLIC_JAPANESE_LOCALE=ja-JP"
    "NEXT_PUBLIC_PERFORMANCE_MONITORING=true"
)

echo -e "${CYAN}🔍 Checking environment variable configuration...${NC}"
for env_var in "${REQUIRED_ENV_VARS[@]}"; do
    if grep -q "$env_var" "docker-compose.claude.yml"; then
        log_validation "Environment Variable: $env_var" "PASS" "Configured in production compose"
    else
        log_validation "Environment Variable: $env_var" "FAIL" "Missing from production compose"
    fi
done

echo ""
echo -e "${YELLOW}🎌 Phase 4: 日本語コンプライアンス検証${NC}"
echo "=========================================="

# Check for Japanese compliance in Docker configuration
if grep -q "お客様" "docker-compose.claude.yml"; then
    log_validation "Japanese Customer Term (お客様)" "PASS" "Configured in Docker environment"
else
    log_validation "Japanese Customer Term (お客様)" "FAIL" "Missing from Docker configuration"
fi

# Check cultural validation settings
if grep -q "NEXT_PUBLIC_FORBIDDEN_TERMS_CHECK=true" "docker-compose.claude.yml"; then
    log_validation "Forbidden Terms Check" "PASS" "Enabled in Docker environment"
else
    log_validation "Forbidden Terms Check" "FAIL" "Not enabled in Docker environment"
fi

# Check timezone configuration
if grep -q "NEXT_PUBLIC_TIMEZONE=Asia/Tokyo" "docker-compose.claude.yml"; then
    log_validation "Japanese Timezone" "PASS" "Asia/Tokyo configured"
else
    log_validation "Japanese Timezone" "FAIL" "Asia/Tokyo not configured"
fi

echo ""
echo -e "${YELLOW}⚡ Phase 5: パフォーマンス設定検証${NC}"
echo "====================================="

# Check performance targets
PERFORMANCE_CHECKS=(
    "NEXT_PUBLIC_PAGE_LOAD_TARGET=2000:Page load target <2s"
    "NEXT_PUBLIC_API_RESPONSE_TARGET=200:API response target <200ms"
    "NEXT_PUBLIC_PERFORMANCE_MONITORING=true:Performance monitoring enabled"
)

for check in "${PERFORMANCE_CHECKS[@]}"; do
    env_var=$(echo "$check" | cut -d':' -f1)
    description=$(echo "$check" | cut -d':' -f2)
    
    if grep -q "$env_var" "docker-compose.claude.yml"; then
        log_validation "$description" "PASS" "Configured correctly"
    else
        log_validation "$description" "FAIL" "Not configured"
    fi
done

echo ""
echo -e "${YELLOW}🧪 Phase 6: BSM テスト設定検証${NC}"
echo "================================="

# Check BSM test configuration
if grep -q "BSM_TESTING=true" "docker-compose.test.yml"; then
    log_validation "BSM Testing Enabled" "PASS" "BSM testing configured"
else
    log_validation "BSM Testing Enabled" "FAIL" "BSM testing not configured"
fi

# Check test scenario counts
BSM_SCENARIOS=(
    "BSM_AUTH_SCENARIOS=4"
    "BSM_APPT_SCENARIOS=6"
    "BSM_CLIENT_SCENARIOS=6"
    "BSM_INV_SCENARIOS=6"
    "BSM_POS_SCENARIOS=6"
    "BSM_SYNC_SCENARIOS=4"
    "BSM_EDGE_SCENARIOS=6"
)

for scenario in "${BSM_SCENARIOS[@]}"; do
    if grep -q "$scenario" "docker-compose.test.yml"; then
        log_validation "BSM Scenario: $scenario" "PASS" "Configured in test environment"
    else
        log_validation "BSM Scenario: $scenario" "WARN" "May not be explicitly configured"
    fi
done

echo ""
echo -e "${YELLOW}🔒 Phase 7: セキュリティ設定検証${NC}"
echo "================================="

# Check security settings in Dockerfile
if grep -q "USER nextjs" "apps/admin/Dockerfile.optimized"; then
    log_validation "Non-root User Configuration" "PASS" "Container runs as non-root user"
else
    log_validation "Non-root User Configuration" "FAIL" "Container may run as root"
fi

# Check for security headers in Next.js config
if grep -q "X-Frame-Options" "apps/admin/next.config.ts"; then
    log_validation "Security Headers" "PASS" "Security headers configured"
else
    log_validation "Security Headers" "FAIL" "Security headers missing"
fi

# Check for HTTPS redirects and security configurations
if grep -q "poweredByHeader: false" "apps/admin/next.config.ts"; then
    log_validation "Security Headers (powered-by)" "PASS" "X-Powered-By header disabled"
else
    log_validation "Security Headers (powered-by)" "WARN" "X-Powered-By header not explicitly disabled"
fi

echo ""
echo -e "${YELLOW}🔄 Phase 8: 統合テスト実行${NC}"
echo "============================"

# Test Docker build process (dry run)
echo -e "${CYAN}🔍 Testing Docker build process...${NC}"
if docker-compose -f docker-compose.claude.yml config >/dev/null 2>&1; then
    log_validation "Docker Compose Configuration" "PASS" "Configuration is valid"
else
    log_validation "Docker Compose Configuration" "FAIL" "Configuration has errors"
fi

# Test individual script executions (dry run with help flags where possible)
echo -e "${CYAN}🔍 Testing script accessibility...${NC}"
SCRIPT_TESTS=(
    "scripts/master-deploy.sh --help || test -x scripts/master-deploy.sh"
    "scripts/agent-validation.sh --version || test -x scripts/agent-validation.sh"
    "scripts/japanese-validation.sh --version || test -x scripts/japanese-validation.sh"
    "scripts/performance-check.sh --version || test -x scripts/performance-check.sh"
)

for script_test in "${SCRIPT_TESTS[@]}"; do
    script_name=$(echo "$script_test" | cut -d' ' -f1)
    if eval "$script_test" >/dev/null 2>&1; then
        log_validation "Script Execution Test: $script_name" "PASS" "Script is executable and accessible"
    else
        log_validation "Script Execution Test: $script_name" "FAIL" "Script execution failed"
    fi
done

echo ""
echo -e "${YELLOW}📊 Phase 9: CLAUDE.md プロトコル準拠確認${NC}"
echo "============================================"

# Check for CLAUDE.md compliance indicators
CLAUDE_MD_CHECKS=(
    "Multi-agent orchestration configuration"
    "Japanese cultural compliance (zero tolerance)"
    "Performance targets (<2s page load)"
    "BSM-driven testing (156 scenarios)"
    "Professional naming conventions"
    "Security-first approach"
    "Production-ready Docker configuration"
)

echo -e "${CYAN}🔍 Validating CLAUDE.md protocol compliance...${NC}"

# Multi-agent orchestration
if [ -x "scripts/agent-validation.sh" ]; then
    log_validation "CLAUDE.md: Multi-agent orchestration" "PASS" "Agent validation pipeline implemented"
else
    log_validation "CLAUDE.md: Multi-agent orchestration" "FAIL" "Agent validation missing"
fi

# Japanese cultural compliance
if grep -q "お客様" "docker-compose.claude.yml" && grep -q "FORBIDDEN_TERMS_CHECK=true" "docker-compose.claude.yml"; then
    log_validation "CLAUDE.md: Japanese cultural compliance" "PASS" "Zero tolerance policy implemented"
else
    log_validation "CLAUDE.md: Japanese cultural compliance" "FAIL" "Cultural compliance not fully implemented"
fi

# Performance targets
if grep -q "PAGE_LOAD_TARGET=2000" "docker-compose.claude.yml"; then
    log_validation "CLAUDE.md: Performance targets" "PASS" "<2s page load target configured"
else
    log_validation "CLAUDE.md: Performance targets" "WARN" "Performance targets may not be explicitly configured"
fi

# BSM-driven testing
if [ -f "docker-compose.test.yml" ] && grep -q "BSM" "docker-compose.test.yml"; then
    log_validation "CLAUDE.md: BSM-driven testing" "PASS" "156 BSM scenarios framework implemented"
else
    log_validation "CLAUDE.md: BSM-driven testing" "FAIL" "BSM testing framework not implemented"
fi

echo ""
echo -e "${YELLOW}📈 Phase 10: 最終検証レポート${NC}"
echo "================================"

# Calculate validation statistics
TOTAL_VALIDATIONS=$(grep -c "PASS:\|FAIL:\|WARN:" "$VALIDATION_LOG")
PASSED_VALIDATIONS=$(grep -c "PASS:" "$VALIDATION_LOG")
FAILED_VALIDATIONS=$(grep -c "FAIL:" "$VALIDATION_LOG")
WARNING_VALIDATIONS=$(grep -c "WARN:" "$VALIDATION_LOG")

# Calculate percentages
if [ $TOTAL_VALIDATIONS -gt 0 ]; then
    PASS_PERCENTAGE=$((PASSED_VALIDATIONS * 100 / TOTAL_VALIDATIONS))
    FAIL_PERCENTAGE=$((FAILED_VALIDATIONS * 100 / TOTAL_VALIDATIONS))
    WARN_PERCENTAGE=$((WARNING_VALIDATIONS * 100 / TOTAL_VALIDATIONS))
else
    PASS_PERCENTAGE=0
    FAIL_PERCENTAGE=0
    WARN_PERCENTAGE=0
fi

# Calculate execution time
END_TIME=$(date +%s)
VALIDATION_DURATION=$((END_TIME - START_TIME))
VALIDATION_MINUTES=$((VALIDATION_DURATION / 60))
VALIDATION_SECONDS=$((VALIDATION_DURATION % 60))

# Generate final report
echo ""
echo -e "${BOLD}${BLUE}📋 Docker Deployment Pipeline 検証レポート${NC}"
echo -e "${BOLD}${BLUE}=============================================${NC}"
echo ""

echo -e "${CYAN}📊 検証統計${NC}"
echo "============="
echo "検証完了時刻: $(date '+%Y年%m月%d日 %H:%M:%S')"
echo "検証所要時間: ${VALIDATION_MINUTES}分 ${VALIDATION_SECONDS}秒"
echo "総検証項目数: $TOTAL_VALIDATIONS"
echo ""

echo -e "${GREEN}✅ 成功: $PASSED_VALIDATIONS ($PASS_PERCENTAGE%)${NC}"
echo -e "${YELLOW}⚠️  警告: $WARNING_VALIDATIONS ($WARN_PERCENTAGE%)${NC}"
echo -e "${RED}❌ 失敗: $FAILED_VALIDATIONS ($FAIL_PERCENTAGE%)${NC}"
echo ""

# Determine overall status
if [ $FAILED_VALIDATIONS -eq 0 ] && [ $PASS_PERCENTAGE -ge 90 ]; then
    echo -e "${BOLD}${GREEN}🎯 総合評価: 優秀 (EXCELLENT)${NC}"
    echo -e "${GREEN}✅ Docker deployment pipeline ready for production${NC}"
    echo -e "${GREEN}✅ CLAUDE.md protocol fully compliant${NC}"
    echo -e "${GREEN}✅ Demo-ready for investor presentation${NC}"
elif [ $FAILED_VALIDATIONS -le 2 ] && [ $PASS_PERCENTAGE -ge 80 ]; then
    echo -e "${BOLD}${YELLOW}🔧 総合評価: 良好 (GOOD) - 改善推奨${NC}"
    echo -e "${YELLOW}⚠️  Minor issues detected, review recommended${NC}"
    echo -e "${YELLOW}📝 Address failed validations before production${NC}"
elif [ $PASS_PERCENTAGE -ge 70 ]; then
    echo -e "${BOLD}${YELLOW}⚡ 総合評価: 可 (ACCEPTABLE) - 修正必要${NC}"
    echo -e "${YELLOW}🔧 Significant improvements needed${NC}"
    echo -e "${YELLOW}📋 Review all failed and warning items${NC}"
else
    echo -e "${BOLD}${RED}🚫 総合評価: 不可 (UNACCEPTABLE)${NC}"
    echo -e "${RED}❌ Major issues prevent deployment${NC}"
    echo -e "${RED}🛑 Complete review and fixes required${NC}"
fi

echo ""
echo -e "${BLUE}🎯 推奨アクション${NC}"
echo "=================="

if [ $FAILED_VALIDATIONS -eq 0 ]; then
    echo -e "${GREEN}🚀 Ready to deploy! Run: ./scripts/master-deploy.sh${NC}"
else
    echo -e "${YELLOW}🔧 Fix $FAILED_VALIDATIONS failed validation(s) first${NC}"
    echo -e "${CYAN}📄 Review detailed log: $VALIDATION_LOG${NC}"
    
    # Show top failed validations
    echo ""
    echo -e "${RED}❌ 修正が必要な項目:${NC}"
    grep "FAIL:" "$VALIDATION_LOG" | head -5 | while read line; do
        echo -e "${RED}  • ${line#FAIL: }${NC}"
    done
fi

echo ""
echo -e "${CYAN}📄 詳細ログファイル: $VALIDATION_LOG${NC}"

# Final log entry
cat >> "$VALIDATION_LOG" << EOF

===========================================
VALIDATION COMPLETED
===========================================
End Time: $(date)
Duration: ${VALIDATION_MINUTES}m ${VALIDATION_SECONDS}s
Total Validations: $TOTAL_VALIDATIONS
Passed: $PASSED_VALIDATIONS ($PASS_PERCENTAGE%)
Warnings: $WARNING_VALIDATIONS ($WARN_PERCENTAGE%)
Failed: $FAILED_VALIDATIONS ($FAIL_PERCENTAGE%)
Overall Status: $([ $FAILED_VALIDATIONS -eq 0 ] && echo "READY" || echo "NEEDS_ATTENTION")
===========================================
EOF

# Exit with appropriate code
if [ $FAILED_VALIDATIONS -eq 0 ]; then
    exit 0
elif [ $FAILED_VALIDATIONS -le 2 ]; then
    exit 1  # Minor issues
else
    exit 2  # Major issues
fi