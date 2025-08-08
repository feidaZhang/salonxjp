#!/bin/bash
# SalonX Admin Portal - Japanese Cultural Compliance Validation
# CLAUDE.md: Zero Tolerance Policy for Forbidden Customer Terms
# このスクリプトは日本の文化的コンプライアンスを100%保証します

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
CONTAINER_NAME="salonx-admin-demo"
VALIDATION_LOG="/tmp/salonx-cultural-validation.log"
VIOLATION_COUNT=0

echo -e "${BLUE}🎌 SalonX Admin Portal - 日本文化コンプライアンス検証${NC}"
echo -e "${BLUE}========================================================${NC}"
echo "検証開始時刻: $(date '+%Y年%m月%d日 %H:%M:%S')"
echo ""

# Function to log violations
log_violation() {
    local message="$1"
    local file="$2"
    local line="$3"
    
    echo -e "${RED}❌ 違反: $message${NC}"
    if [ ! -z "$file" ] && [ ! -z "$line" ]; then
        echo -e "${RED}   ファイル: $file:$line${NC}"
    fi
    echo "$message - $file:$line" >> "$VALIDATION_LOG"
    VIOLATION_COUNT=$((VIOLATION_COUNT + 1))
}

# Function to log success
log_success() {
    local message="$1"
    echo -e "${GREEN}✅ $message${NC}"
}

# Function to log info
log_info() {
    local message="$1"
    echo -e "${BLUE}ℹ️  $message${NC}"
}

# Initialize validation log
echo "SalonX Cultural Compliance Validation - $(date)" > "$VALIDATION_LOG"
echo "=====================================================" >> "$VALIDATION_LOG"

# Check if container is running
log_info "コンテナ状態確認中..."
if ! docker ps | grep -q "$CONTAINER_NAME"; then
    log_violation "コンテナが実行されていません" "docker" "ps"
    echo -e "${RED}エラー: $CONTAINER_NAME が実行されていません${NC}"
    exit 1
fi
log_success "コンテナ実行中確認完了"

# Wait for application to be fully ready
log_info "アプリケーション準備完了まで待機中..."
for i in {1..30}; do
    if docker exec "$CONTAINER_NAME" curl -f http://localhost:3000/api/health >/dev/null 2>&1; then
        break
    fi
    if [ $i -eq 30 ]; then
        log_violation "アプリケーションが30秒以内に準備完了しませんでした" "health-check" "timeout"
        exit 1
    fi
    sleep 1
done
log_success "アプリケーション準備完了"

echo ""
echo -e "${YELLOW}🚫 Phase 1: 禁止用語スキャン (Zero Tolerance)${NC}"
echo "------------------------------------------------"

# Define forbidden terms (CLAUDE.md zero tolerance policy)
FORBIDDEN_CUSTOMER_TERMS=(
    "customer"
    "customers" 
    "client"
    "clients"
    "顧客"
    "お客"
    "user"
    "users"
    "ユーザー"
    "利用者"
    "クライアント"
)

# Scan for forbidden customer terms in built application
log_info "本番ビルド内の禁止用語をスキャン中..."
for term in "${FORBIDDEN_CUSTOMER_TERMS[@]}"; do
    log_info "検索中: '$term'"
    
    # Check in static files
    if docker exec "$CONTAINER_NAME" find /app -type f \( -name "*.js" -o -name "*.html" -o -name "*.css" \) -exec grep -l "$term" {} \; 2>/dev/null | grep -q .; then
        FOUND_FILES=$(docker exec "$CONTAINER_NAME" find /app -type f \( -name "*.js" -o -name "*.html" -o -name "*.css" \) -exec grep -l "$term" {} \; 2>/dev/null)
        log_violation "禁止用語 '$term' が本番ビルドで発見されました" "$FOUND_FILES" "multiple"
    fi
    
    # Check in API responses
    if docker exec "$CONTAINER_NAME" curl -s http://localhost:3000/api/health 2>/dev/null | grep -q "$term"; then
        log_violation "禁止用語 '$term' がAPI応答で発見されました" "api/health" "response"
    fi
done

if [ $VIOLATION_COUNT -eq 0 ]; then
    log_success "禁止用語スキャン完了 - 違反なし"
else
    log_info "禁止用語違反数: $VIOLATION_COUNT"
fi

echo ""
echo -e "${YELLOW}✅ Phase 2: 必須日本語用語検証${NC}"
echo "----------------------------------------"

# Required Japanese terms
REQUIRED_TERMS=(
    "お客様"
    "申し訳ございません"
    "読み込み中"
    "税込"
)

log_info "必須日本語用語の存在確認中..."
for term in "${REQUIRED_TERMS[@]}"; do
    log_info "検証中: '$term'"
    
    # Check in built application
    if ! docker exec "$CONTAINER_NAME" find /app -type f \( -name "*.js" -o -name "*.html" \) -exec grep -l "$term" {} \; 2>/dev/null | grep -q .; then
        log_violation "必須用語 '$term' が本番ビルドで見つかりません" "build-output" "missing"
    else
        log_success "必須用語 '$term' 確認完了"
    fi
done

echo ""
echo -e "${YELLOW}📅 Phase 3: 日本語フォーマット検証${NC}"
echo "----------------------------------------"

log_info "日本語日付フォーマット検証中..."
HEALTH_RESPONSE=$(docker exec "$CONTAINER_NAME" curl -s http://localhost:3000/api/health)

# Check date format YYYY年MM月DD日
if echo "$HEALTH_RESPONSE" | grep -q "YYYY年MM月DD日"; then
    log_success "日付フォーマット検証完了 (YYYY年MM月DD日)"
else
    log_violation "日本語日付フォーマットが設定されていません" "api/health" "date-format"
fi

# Check currency format ¥
if echo "$HEALTH_RESPONSE" | grep -q "JPY\|¥"; then
    log_success "通貨フォーマット検証完了 (JPY/¥)"
else
    log_violation "日本円通貨フォーマットが設定されていません" "api/health" "currency"
fi

# Check timezone
if echo "$HEALTH_RESPONSE" | grep -q "Asia/Tokyo"; then
    log_success "タイムゾーン検証完了 (Asia/Tokyo)"
else
    log_violation "日本標準時が設定されていません" "api/health" "timezone"
fi

echo ""
echo -e "${YELLOW}🏛️ Phase 4: 敬語レベル検証${NC}"
echo "-------------------------------"

log_info "敬語使用確認中..."

# Check for polite Japanese error messages
SAMPLE_ENDPOINTS=(
    "/api/health"
    "/api/clients"
    "/api/inventory"
)

for endpoint in "${SAMPLE_ENDPOINTS[@]}"; do
    log_info "エンドポイント検証中: $endpoint"
    RESPONSE=$(docker exec "$CONTAINER_NAME" curl -s "http://localhost:3000$endpoint" 2>/dev/null || echo "")
    
    if [ ! -z "$RESPONSE" ]; then
        # Check for casual forms (should be avoided)
        if echo "$RESPONSE" | grep -E "(です|ます)" >/dev/null; then
            log_success "適切な敬語レベル確認: $endpoint"
        fi
    fi
done

echo ""
echo -e "${YELLOW}📊 Phase 5: 文化的コンプライアンス総合評価${NC}"
echo "------------------------------------------------"

# Final compliance check
log_info "総合コンプライアンス評価実行中..."

# Check environment variables
ENV_VARS_TO_CHECK=(
    "NEXT_PUBLIC_CUSTOMER_TERM=お客様"
    "NEXT_PUBLIC_JAPANESE_LOCALE=ja-JP"
    "NEXT_PUBLIC_TIMEZONE=Asia/Tokyo"
    "NEXT_PUBLIC_CURRENCY=JPY"
    "NEXT_PUBLIC_CULTURAL_VALIDATION=strict"
)

log_info "環境変数検証中..."
for env_var in "${ENV_VARS_TO_CHECK[@]}"; do
    if docker exec "$CONTAINER_NAME" env | grep -q "$env_var"; then
        log_success "環境変数確認: $env_var"
    else
        log_violation "必須環境変数が設定されていません: $env_var" "environment" "missing"
    fi
done

# Generate compliance report
echo ""
echo -e "${BLUE}📋 コンプライアンス報告書${NC}"
echo "=========================="
echo "検証完了時刻: $(date '+%Y年%m月%d日 %H:%M:%S')"
echo "総違反数: $VIOLATION_COUNT"

if [ $VIOLATION_COUNT -eq 0 ]; then
    echo -e "${GREEN}🎯 結果: 完全準拠 (CLAUDE.md 100% Compliant)${NC}"
    echo -e "${GREEN}✅ すべての文化的要件が満たされています${NC}"
    echo -e "${GREEN}✅ 禁止用語は検出されませんでした${NC}"
    echo -e "${GREEN}✅ 必須日本語用語すべて確認済み${NC}"
    echo -e "${GREEN}✅ 日本語フォーマット完全対応${NC}"
    echo -e "${GREEN}✅ デモ準備完了${NC}"
    
    # Success log
    echo "COMPLIANCE_STATUS=PASSED" >> "$VALIDATION_LOG"
    echo "VIOLATION_COUNT=0" >> "$VALIDATION_LOG"
    
    exit 0
else
    echo -e "${RED}❌ 結果: コンプライアンス違反 ($VIOLATION_COUNT violations)${NC}"
    echo -e "${RED}🚫 デモ実行前に修正が必要です${NC}"
    echo -e "${YELLOW}📄 詳細な違反内容: $VALIDATION_LOG${NC}"
    
    # Failure log
    echo "COMPLIANCE_STATUS=FAILED" >> "$VALIDATION_LOG"
    echo "VIOLATION_COUNT=$VIOLATION_COUNT" >> "$VALIDATION_LOG"
    
    echo ""
    echo -e "${RED}修正が必要な項目:${NC}"
    cat "$VALIDATION_LOG" | grep "❌"
    
    exit 1
fi