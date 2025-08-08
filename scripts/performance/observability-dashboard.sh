#!/bin/bash

# SalonXJP Advanced Observability and Metrics Dashboard
# Real-time monitoring of development quality, cultural compliance, and performance

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m' 
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Dashboard configuration
REFRESH_INTERVAL=5
LOG_DIR="logs"
DASHBOARD_LOG="$LOG_DIR/observability-dashboard.log"

# Ensure logs directory exists
mkdir -p "$LOG_DIR"

# Initialize dashboard
clear
echo -e "${CYAN}🎌 SalonXJP Advanced Observability Dashboard${NC}"
echo -e "${BLUE}Professional Japanese Salon Development Monitoring${NC}"
echo "Dashboard started: $(date '+%Y年%m月%d日 %H:%M:%S')" > "$DASHBOARD_LOG"

# Dashboard loop
show_dashboard() {
    clear
    
    # Header
    echo -e "${WHITE}========================================================${NC}"
    echo -e "${CYAN}🎌 SalonXJP Real-time Development Observatory${NC}"
    echo -e "${BLUE}Last Updated: $(date '+%Y年%m月%d日 %H:%M:%S')${NC}"
    echo -e "${WHITE}========================================================${NC}"
    echo ""

    # === SECTION 1: HOOK SYSTEM STATUS ===
    echo -e "${MAGENTA}🔧 HOOK SYSTEM STATUS${NC}"
    echo -e "${WHITE}────────────────────────────────────────────────────────${NC}"
    
    hook_status() {
        local hook_name="$1"
        local hook_file="$2"
        
        if [ -x "$hook_file" ]; then
            echo -e "  ${GREEN}✅ $hook_name${NC} - Active"
        elif [ -f "$hook_file" ]; then
            echo -e "  ${YELLOW}⚠️ $hook_name${NC} - Not Executable"
        else
            echo -e "  ${RED}❌ $hook_name${NC} - Missing"
        fi
    }
    
    hook_status "SessionStart" "./scripts/session-start-hook.sh"
    hook_status "UserPromptSubmit" "./scripts/user-prompt-submit-hook.js"
    hook_status "PreToolUse" "./scripts/claude-pre-hook.sh"
    hook_status "PostToolUse" "./scripts/salonx-post-hook.sh"
    hook_status "Notification" "./scripts/notification-hook.js"
    hook_status "SubagentStop" "./scripts/subagent-stop-hook.js"
    hook_status "Stop" "./scripts/stop-hook.sh"
    
    echo ""

    # === SECTION 2: JAPANESE CULTURAL COMPLIANCE ===
    echo -e "${MAGENTA}🎌 JAPANESE CULTURAL COMPLIANCE${NC}"
    echo -e "${WHITE}────────────────────────────────────────────────────────${NC}"
    
    # Check recent files for compliance
    COMPLIANCE_SCORE=0
    TOTAL_FILES=0
    VIOLATIONS=0
    
    # Scan recent TypeScript/JavaScript files
    for file in $(find . -name "*.tsx" -o -name "*.ts" -o -name "*.jsx" -o -name "*.js" | grep -v node_modules | head -20); do
        if [ -f "$file" ]; then
            TOTAL_FILES=$((TOTAL_FILES + 1))
            
            # Check for compliance violations
            if grep -q '\bcustomer\b' "$file" 2>/dev/null; then
                VIOLATIONS=$((VIOLATIONS + 1))
            elif grep -q '\bclient\b' "$file" 2>/dev/null; then
                VIOLATIONS=$((VIOLATIONS + 1))
            else
                COMPLIANCE_SCORE=$((COMPLIANCE_SCORE + 1))
            fi
        fi
    done
    
    if [ $TOTAL_FILES -gt 0 ]; then
        COMPLIANCE_PERCENTAGE=$(( (COMPLIANCE_SCORE * 100) / TOTAL_FILES ))
        
        if [ $COMPLIANCE_PERCENTAGE -ge 90 ]; then
            echo -e "  ${GREEN}✅ Cultural Compliance: ${COMPLIANCE_PERCENTAGE}% (Excellent)${NC}"
        elif [ $COMPLIANCE_PERCENTAGE -ge 70 ]; then
            echo -e "  ${YELLOW}⚠️ Cultural Compliance: ${COMPLIANCE_PERCENTAGE}% (Needs Attention)${NC}"
        else
            echo -e "  ${RED}❌ Cultural Compliance: ${COMPLIANCE_PERCENTAGE}% (Critical)${NC}"
        fi
        
        echo -e "  📊 Files Scanned: $TOTAL_FILES | Violations: $VIOLATIONS"
        echo -e "  🎯 Target: お客様 terminology in all customer contexts"
    else
        echo -e "  ${BLUE}ℹ️ No files to scan for cultural compliance${NC}"
    fi
    
    echo ""

    # === SECTION 3: PROFESSIONAL STANDARDS ===
    echo -e "${MAGENTA}💼 PROFESSIONAL STANDARDS${NC}"
    echo -e "${WHITE}────────────────────────────────────────────────────────${NC}"
    
    # Check for professional naming violations
    NAMING_VIOLATIONS=0
    
    for file in $(find . -name "*.tsx" -o -name "*.ts" -o -name "*.jsx" -o -name "*.js" | grep -v node_modules | head -10); do
        if [ -f "$file" ]; then
            # Check for Marvel references
            if grep -iE '\b(stark|hulk|banner|thor|widow|marvel|avenger)\b' "$file" >/dev/null 2>&1; then
                NAMING_VIOLATIONS=$((NAMING_VIOLATIONS + 1))
            fi
        fi
    done
    
    if [ $NAMING_VIOLATIONS -eq 0 ]; then
        echo -e "  ${GREEN}✅ Professional Naming: Zero violations detected${NC}"
    else
        echo -e "  ${RED}❌ Professional Naming: $NAMING_VIOLATIONS violation(s) found${NC}"
    fi
    
    # TypeScript safety check
    ANY_TYPES=0
    for file in $(find . -name "*.ts" -o -name "*.tsx" | grep -v node_modules | head -10); do
        if [ -f "$file" ]; then
            if grep -E ':\s*any[;\s,}]' "$file" >/dev/null 2>&1; then
                ANY_TYPES=$((ANY_TYPES + 1))
            fi
        fi
    done
    
    if [ $ANY_TYPES -eq 0 ]; then
        echo -e "  ${GREEN}✅ TypeScript Safety: No 'any' types detected${NC}"
    else
        echo -e "  ${YELLOW}⚠️ TypeScript Safety: $ANY_TYPES file(s) with 'any' types${NC}"
    fi
    
    echo ""

    # === SECTION 4: DEVELOPMENT METRICS ===
    echo -e "${MAGENTA}📊 DEVELOPMENT METRICS${NC}"
    echo -e "${WHITE}────────────────────────────────────────────────────────${NC}"
    
    # Session metrics from logs
    if [ -f "$LOG_DIR/session-start-time" ]; then
        START_TIME=$(cat "$LOG_DIR/session-start-time" 2>/dev/null || echo "0")
        CURRENT_TIME=$(date +%s)
        if [ -n "$START_TIME" ] && [ "$START_TIME" -gt 0 ]; then
            SESSION_DURATION=$(( (CURRENT_TIME - START_TIME) / 60 ))
            echo -e "  ⏱️ Current Session: ${SESSION_DURATION} minutes"
        fi
    fi
    
    # Files modified today
    FILES_TODAY=$(find . -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" | xargs stat -f "%m %N" 2>/dev/null | awk -v today="$(date +%Y%m%d)" '$1 >= strftime("%s", mktime(substr(today,1,4)" "substr(today,5,2)" "substr(today,7,2)" 00 00 00"))' | wc -l | tr -d ' ')
    echo -e "  📁 Files Modified Today: $FILES_TODAY"
    
    # Git status
    if [ -d ".git" ]; then
        BRANCH=$(git branch --show-current 2>/dev/null || echo "unknown")
        echo -e "  🌿 Current Branch: $BRANCH"
        
        if ! git diff --quiet 2>/dev/null; then
            CHANGED=$(git diff --name-only | wc -l | tr -d ' ')
            echo -e "  ${YELLOW}📝 Uncommitted Changes: $CHANGED file(s)${NC}"
        else
            echo -e "  ${GREEN}✅ Working Directory: Clean${NC}"
        fi
    fi
    
    echo ""

    # === SECTION 5: PERFORMANCE MONITORING ===
    echo -e "${MAGENTA}⚡ PERFORMANCE MONITORING${NC}"
    echo -e "${WHITE}────────────────────────────────────────────────────────${NC}"
    
    # Hook performance metrics
    if [ -f "$LOG_DIR/hook-performance.log" ]; then
        echo -e "  🔧 Recent Hook Performance:"
        tail -n 3 "$LOG_DIR/hook-performance.log" 2>/dev/null | while read line; do
            echo -e "    $line"
        done
    else
        echo -e "  ${BLUE}ℹ️ No hook performance data available${NC}"
    fi
    
    # System resources
    if command -v free >/dev/null 2>&1; then
        MEMORY_USAGE=$(free -m | awk 'NR==2{printf "%.1f%%", $3*100/$2}')
        echo -e "  💾 Memory Usage: $MEMORY_USAGE"
    fi
    
    echo ""

    # === SECTION 6: RECENT ACTIVITY LOG ===
    echo -e "${MAGENTA}📋 RECENT ACTIVITY${NC}"
    echo -e "${WHITE}────────────────────────────────────────────────────────${NC}"
    
    # Show recent workflow completions
    if [ -f "$LOG_DIR/workflow-completion.log" ]; then
        echo -e "  🏁 Recent Workflow Events:"
        tail -n 3 "$LOG_DIR/workflow-completion.log" 2>/dev/null | while read line; do
            echo -e "    ${BLUE}$line${NC}"
        done
    fi
    
    # Show recent cultural compliance alerts
    if [ -f "$LOG_DIR/immediate-alerts.log" ]; then
        RECENT_ALERTS=$(tail -n 3 "$LOG_DIR/immediate-alerts.log" 2>/dev/null | wc -l | tr -d ' ')
        if [ "$RECENT_ALERTS" -gt 0 ]; then
            echo -e "  ${RED}🚨 Recent Alerts: $RECENT_ALERTS${NC}"
        fi
    fi
    
    echo ""

    # === SECTION 7: RECOMMENDATIONS ===
    echo -e "${MAGENTA}💡 RECOMMENDATIONS${NC}"
    echo -e "${WHITE}────────────────────────────────────────────────────────${NC}"
    
    # Generate recommendations based on metrics
    if [ $VIOLATIONS -gt 0 ]; then
        echo -e "  ${RED}🎌 CRITICAL: Fix $VIOLATIONS cultural compliance violation(s)${NC}"
    fi
    
    if [ $NAMING_VIOLATIONS -gt 0 ]; then
        echo -e "  ${RED}💼 CRITICAL: Fix $NAMING_VIOLATIONS professional naming violation(s)${NC}"
    fi
    
    if [ $ANY_TYPES -gt 0 ]; then
        echo -e "  ${YELLOW}🔧 Improve TypeScript safety in $ANY_TYPES file(s)${NC}"
    fi
    
    if [ -d ".git" ] && ! git diff --quiet 2>/dev/null; then
        echo -e "  ${BLUE}📝 Consider committing your changes${NC}"
    fi
    
    if [ $VIOLATIONS -eq 0 ] && [ $NAMING_VIOLATIONS -eq 0 ]; then
        echo -e "  ${GREEN}🎉 Excellent! All standards are being maintained${NC}"
    fi
    
    echo ""
    echo -e "${WHITE}========================================================${NC}"
    echo -e "${CYAN}Press Ctrl+C to exit | Refreshing every ${REFRESH_INTERVAL}s${NC}"
    echo -e "${WHITE}========================================================${NC}"
    
    # Log dashboard snapshot
    echo "Dashboard snapshot: $(date '+%Y-%m-%d %H:%M:%S') - Compliance: ${COMPLIANCE_PERCENTAGE}%, Violations: $VIOLATIONS, Naming: $NAMING_VIOLATIONS" >> "$DASHBOARD_LOG"
}

# Continuous monitoring loop
monitor_continuously() {
    while true; do
        show_dashboard
        sleep $REFRESH_INTERVAL
    done
}

# Handle script arguments
case "${1:-}" in
    --once)
        show_dashboard
        ;;
    --help)
        echo "SalonXJP Observability Dashboard"
        echo ""
        echo "Usage:"
        echo "  $0                Show continuous dashboard (default)"
        echo "  $0 --once         Show dashboard once and exit"
        echo "  $0 --help         Show this help message"
        ;;
    *)
        # Set up signal handlers for graceful exit
        trap 'echo -e "\n${CYAN}🎌 SalonXJP Observatory shutting down gracefully...${NC}"; exit 0' INT TERM
        
        # Start continuous monitoring
        monitor_continuously
        ;;
esac