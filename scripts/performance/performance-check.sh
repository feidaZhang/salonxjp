#!/bin/bash
# SalonX Admin Portal - Performance Validation Script
# CLAUDE.md: Performance Target Validation (<2s page load requirement)
# パフォーマンス要件: ページ読み込み2秒未満、API応答200ms未満

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
CONTAINER_NAME="salonx-admin-demo"
PERFORMANCE_LOG="/tmp/salonx-performance-validation.log"
VIOLATION_COUNT=0

# CLAUDE.md Performance Targets
PAGE_LOAD_TARGET_MS=2000
API_RESPONSE_TARGET_MS=200
DATABASE_QUERY_TARGET_MS=100

echo -e "${BLUE}⚡ SalonX Admin Portal - パフォーマンス検証${NC}"
echo -e "${BLUE}==================================================${NC}"
echo "検証開始時刻: $(date '+%Y年%m月%d日 %H:%M:%S')"
echo -e "${BLUE}CLAUDE.md Performance Targets:${NC}"
echo -e "${BLUE}  📄 Page Load: <${PAGE_LOAD_TARGET_MS}ms${NC}"
echo -e "${BLUE}  🔗 API Response: <${API_RESPONSE_TARGET_MS}ms${NC}"
echo -e "${BLUE}  🗃️  Database Query: <${DATABASE_QUERY_TARGET_MS}ms${NC}"
echo ""

# Function to log violations
log_violation() {
    local message="$1"
    local actual="$2"
    local target="$3"
    
    echo -e "${RED}❌ パフォーマンス違反: $message${NC}"
    echo -e "${RED}   実測値: ${actual}ms (目標: <${target}ms)${NC}"
    echo "$message - Actual: ${actual}ms, Target: <${target}ms" >> "$PERFORMANCE_LOG"
    VIOLATION_COUNT=$((VIOLATION_COUNT + 1))
}

# Function to log success
log_success() {
    local message="$1"
    local actual="$2"
    local target="$3"
    
    echo -e "${GREEN}✅ $message${NC}"
    echo -e "${GREEN}   実測値: ${actual}ms (目標: <${target}ms)${NC}"
}

# Function to log info
log_info() {
    local message="$1"
    echo -e "${BLUE}ℹ️  $message${NC}"
}

# Initialize performance log
echo "SalonX Performance Validation - $(date)" > "$PERFORMANCE_LOG"
echo "CLAUDE.md Performance Targets Compliance Check" >> "$PERFORMANCE_LOG"
echo "=====================================================" >> "$PERFORMANCE_LOG"

# Check if container is running
log_info "コンテナ状態確認中..."
if ! docker ps | grep -q "$CONTAINER_NAME"; then
    echo -e "${RED}エラー: $CONTAINER_NAME が実行されていません${NC}"
    exit 1
fi
log_success "コンテナ実行中確認完了" "N/A" "N/A"

# Wait for application to be fully ready
log_info "アプリケーション準備完了まで待機中..."
for i in {1..30}; do
    if docker exec "$CONTAINER_NAME" curl -f http://localhost:3000/api/health >/dev/null 2>&1; then
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}エラー: アプリケーションが30秒以内に準備完了しませんでした${NC}"
        exit 1
    fi
    sleep 1
done
log_success "アプリケーション準備完了" "N/A" "N/A"

echo ""
echo -e "${YELLOW}📊 Phase 1: ページ読み込みパフォーマンス検証${NC}"
echo "------------------------------------------------"

# Test main page load performance
log_info "メインページ読み込み時間測定中..."

# Measure page load time (HTML response)
PAGE_LOAD_TIME=$(docker exec "$CONTAINER_NAME" sh -c "
    curl -o /dev/null -s -w '%{time_total}' http://localhost:3000 2>/dev/null || echo '999'
")

# Convert to milliseconds
PAGE_LOAD_MS=$(echo "$PAGE_LOAD_TIME * 1000" | bc -l 2>/dev/null | cut -d. -f1)

if [ -z "$PAGE_LOAD_MS" ] || [ "$PAGE_LOAD_MS" -eq 999000 ]; then
    log_violation "ページ読み込み測定失敗" "999000" "$PAGE_LOAD_TARGET_MS"
elif [ "$PAGE_LOAD_MS" -gt "$PAGE_LOAD_TARGET_MS" ]; then
    log_violation "ページ読み込み時間超過" "$PAGE_LOAD_MS" "$PAGE_LOAD_TARGET_MS"
else
    log_success "ページ読み込み時間目標達成" "$PAGE_LOAD_MS" "$PAGE_LOAD_TARGET_MS"
fi

# Test with warm-up (second request)
log_info "ウォームアップ後のページ読み込み時間測定中..."
WARM_PAGE_LOAD_TIME=$(docker exec "$CONTAINER_NAME" sh -c "
    curl -o /dev/null -s http://localhost:3000 >/dev/null 2>&1
    curl -o /dev/null -s -w '%{time_total}' http://localhost:3000 2>/dev/null || echo '999'
")

WARM_PAGE_LOAD_MS=$(echo "$WARM_PAGE_LOAD_TIME * 1000" | bc -l 2>/dev/null | cut -d. -f1)

if [ -z "$WARM_PAGE_LOAD_MS" ] || [ "$WARM_PAGE_LOAD_MS" -eq 999000 ]; then
    log_violation "ウォームアップ後ページ読み込み測定失敗" "999000" "$PAGE_LOAD_TARGET_MS"
elif [ "$WARM_PAGE_LOAD_MS" -gt "$PAGE_LOAD_TARGET_MS" ]; then
    log_violation "ウォームアップ後ページ読み込み時間超過" "$WARM_PAGE_LOAD_MS" "$PAGE_LOAD_TARGET_MS"
else
    log_success "ウォームアップ後ページ読み込み時間目標達成" "$WARM_PAGE_LOAD_MS" "$PAGE_LOAD_TARGET_MS"
fi

echo ""
echo -e "${YELLOW}🔗 Phase 2: API応答時間検証${NC}"
echo "--------------------------------"

# Test API endpoints
API_ENDPOINTS=(
    "/api/health"
    "/api/clients"
    "/api/inventory"
    "/api/dashboard/alerts"
)

log_info "API応答時間測定中..."

for endpoint in "${API_ENDPOINTS[@]}"; do
    log_info "測定中: $endpoint"
    
    API_TIME=$(docker exec "$CONTAINER_NAME" sh -c "
        curl -o /dev/null -s -w '%{time_total}' http://localhost:3000$endpoint 2>/dev/null || echo '999'
    ")
    
    API_MS=$(echo "$API_TIME * 1000" | bc -l 2>/dev/null | cut -d. -f1)
    
    if [ -z "$API_MS" ] || [ "$API_MS" -eq 999000 ]; then
        log_violation "API応答測定失敗: $endpoint" "999000" "$API_RESPONSE_TARGET_MS"
    elif [ "$API_MS" -gt "$API_RESPONSE_TARGET_MS" ]; then
        log_violation "API応答時間超過: $endpoint" "$API_MS" "$API_RESPONSE_TARGET_MS"
    else
        log_success "API応答時間目標達成: $endpoint" "$API_MS" "$API_RESPONSE_TARGET_MS"
    fi
done

echo ""
echo -e "${YELLOW}🧠 Phase 3: メモリ使用量検証${NC}"
echo "--------------------------------"

log_info "コンテナメモリ使用量確認中..."

MEMORY_USAGE=$(docker stats "$CONTAINER_NAME" --no-stream --format "table {{.MemUsage}}" | tail -n 1 | cut -d'/' -f1 | sed 's/[^0-9.]//g')
MEMORY_LIMIT=$(docker stats "$CONTAINER_NAME" --no-stream --format "table {{.MemUsage}}" | tail -n 1 | cut -d'/' -f2 | sed 's/[^0-9.]//g')

if [ ! -z "$MEMORY_USAGE" ] && [ ! -z "$MEMORY_LIMIT" ]; then
    MEMORY_PERCENT=$(echo "scale=1; $MEMORY_USAGE / $MEMORY_LIMIT * 100" | bc -l 2>/dev/null)
    echo -e "${GREEN}📊 メモリ使用量: ${MEMORY_USAGE}MB / ${MEMORY_LIMIT}MB (${MEMORY_PERCENT}%)${NC}"
    
    # Alert if memory usage is high (>80%)
    if (( $(echo "$MEMORY_PERCENT > 80" | bc -l) )); then
        echo -e "${YELLOW}⚠️  高メモリ使用量検出: ${MEMORY_PERCENT}%${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  メモリ使用量測定不可${NC}"
fi

echo ""
echo -e "${YELLOW}🔄 Phase 4: 並行アクセステスト${NC}"
echo "------------------------------------"

log_info "並行アクセス性能測定中..."

# Test concurrent requests
CONCURRENT_REQUESTS=5
CONCURRENT_RESULTS=$(docker exec "$CONTAINER_NAME" sh -c "
    for i in \$(seq 1 $CONCURRENT_REQUESTS); do
        (curl -o /dev/null -s -w '%{time_total}\n' http://localhost:3000/api/health 2>/dev/null || echo '999') &
    done
    wait
")

# Calculate average response time
TOTAL_TIME=0
REQUEST_COUNT=0
while IFS= read -r time; do
    if [ ! -z "$time" ] && [ "$time" != "999" ]; then
        TIME_MS=$(echo "$time * 1000" | bc -l | cut -d. -f1)
        TOTAL_TIME=$((TOTAL_TIME + TIME_MS))
        REQUEST_COUNT=$((REQUEST_COUNT + 1))
    fi
done <<< "$CONCURRENT_RESULTS"

if [ $REQUEST_COUNT -gt 0 ]; then
    AVERAGE_TIME=$((TOTAL_TIME / REQUEST_COUNT))
    log_info "並行アクセス結果: ${REQUEST_COUNT}リクエスト, 平均応答時間: ${AVERAGE_TIME}ms"
    
    if [ "$AVERAGE_TIME" -gt "$API_RESPONSE_TARGET_MS" ]; then
        log_violation "並行アクセス時の平均応答時間超過" "$AVERAGE_TIME" "$API_RESPONSE_TARGET_MS"
    else
        log_success "並行アクセス時の平均応答時間目標達成" "$AVERAGE_TIME" "$API_RESPONSE_TARGET_MS"
    fi
else
    log_violation "並行アクセステスト失敗" "N/A" "$API_RESPONSE_TARGET_MS"
fi

echo ""
echo -e "${YELLOW}📈 Phase 5: パフォーマンス指標レポート${NC}"
echo "--------------------------------------------"

# Generate performance metrics
log_info "パフォーマンス指標計算中..."

# Create performance summary
echo ""
echo -e "${BLUE}📋 パフォーマンス報告書${NC}"
echo "=========================="
echo "検証完了時刻: $(date '+%Y年%m月%d日 %H:%M:%S')"
echo ""

echo -e "${BLUE}📊 測定結果サマリー:${NC}"
echo "  ページ読み込み(初回): ${PAGE_LOAD_MS}ms (目標: <${PAGE_LOAD_TARGET_MS}ms)"
echo "  ページ読み込み(2回目): ${WARM_PAGE_LOAD_MS}ms (目標: <${PAGE_LOAD_TARGET_MS}ms)"
echo "  API平均応答時間: ${AVERAGE_TIME:-N/A}ms (目標: <${API_RESPONSE_TARGET_MS}ms)"
echo "  メモリ使用量: ${MEMORY_USAGE:-N/A}MB (使用率: ${MEMORY_PERCENT:-N/A}%)"
echo ""

echo "総パフォーマンス違反数: $VIOLATION_COUNT"

if [ $VIOLATION_COUNT -eq 0 ]; then
    echo -e "${GREEN}🎯 結果: パフォーマンス目標達成 (CLAUDE.md Compliant)${NC}"
    echo -e "${GREEN}✅ すべてのページ読み込み < 2秒${NC}"
    echo -e "${GREEN}✅ すべてのAPI応答 < 200ms${NC}"
    echo -e "${GREEN}✅ 並行アクセス性能良好${NC}"
    echo -e "${GREEN}✅ デモ準備完了${NC}"
    
    # Success log
    echo "PERFORMANCE_STATUS=PASSED" >> "$PERFORMANCE_LOG"
    echo "PAGE_LOAD_TIME_MS=$PAGE_LOAD_MS" >> "$PERFORMANCE_LOG"
    echo "WARM_PAGE_LOAD_TIME_MS=$WARM_PAGE_LOAD_MS" >> "$PERFORMANCE_LOG"
    echo "AVERAGE_API_RESPONSE_MS=${AVERAGE_TIME:-N/A}" >> "$PERFORMANCE_LOG"
    echo "VIOLATION_COUNT=0" >> "$PERFORMANCE_LOG"
    
    exit 0
else
    echo -e "${RED}❌ 結果: パフォーマンス目標未達 ($VIOLATION_COUNT violations)${NC}"
    echo -e "${RED}🚫 最適化が必要です${NC}"
    echo -e "${YELLOW}📄 詳細な分析結果: $PERFORMANCE_LOG${NC}"
    
    # Failure log
    echo "PERFORMANCE_STATUS=FAILED" >> "$PERFORMANCE_LOG"
    echo "PAGE_LOAD_TIME_MS=$PAGE_LOAD_MS" >> "$PERFORMANCE_LOG"
    echo "WARM_PAGE_LOAD_TIME_MS=$WARM_PAGE_LOAD_MS" >> "$PERFORMANCE_LOG"
    echo "AVERAGE_API_RESPONSE_MS=${AVERAGE_TIME:-N/A}" >> "$PERFORMANCE_LOG"
    echo "VIOLATION_COUNT=$VIOLATION_COUNT" >> "$PERFORMANCE_LOG"
    
    echo ""
    echo -e "${RED}最適化が必要な項目:${NC}"
    cat "$PERFORMANCE_LOG" | grep "❌" | head -10
    
    exit 1
fi