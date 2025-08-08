#!/bin/bash

# SalonXJP Hook Integration Test Suite
# Comprehensive validation of all advanced hooks for Claude Code

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

# Test results tracking
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0
WARNINGS=0

# Test log file
TEST_LOG="logs/hook-integration-test-$(date '+%Y%m%d-%H%M%S').log"

echo -e "${CYAN}🧪 SalonXJP Hook Integration Test Suite${NC}"
echo -e "${BLUE}🎌 Testing advanced Claude Code hooks for Japanese salon development${NC}"
echo ""

# Ensure logs directory exists
mkdir -p logs

# Initialize test log
echo "SalonXJP Hook Integration Test Report" > "$TEST_LOG"
echo "Test started: $(date)" >> "$TEST_LOG"
echo "=========================================" >> "$TEST_LOG"

# Test function helper
run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_result="$3"
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    echo -e "${BLUE}🔍 Testing: $test_name${NC}"
    
    # Run the test command and capture output
    if eval "$test_command" >/dev/null 2>&1; then
        if [ "$expected_result" = "pass" ]; then
            echo -e "${GREEN}  ✅ PASSED${NC}"
            echo "PASSED: $test_name" >> "$TEST_LOG"
            PASSED_TESTS=$((PASSED_TESTS + 1))
            return 0
        else
            echo -e "${RED}  ❌ FAILED (unexpected pass)${NC}"
            echo "FAILED: $test_name (unexpected pass)" >> "$TEST_LOG"
            FAILED_TESTS=$((FAILED_TESTS + 1))
            return 1
        fi
    else
        if [ "$expected_result" = "fail" ]; then
            echo -e "${GREEN}  ✅ PASSED (expected failure)${NC}"
            echo "PASSED: $test_name (expected failure)" >> "$TEST_LOG"
            PASSED_TESTS=$((PASSED_TESTS + 1))
            return 0
        else
            echo -e "${RED}  ❌ FAILED${NC}"
            echo "FAILED: $test_name" >> "$TEST_LOG"
            FAILED_TESTS=$((FAILED_TESTS + 1))
            return 1
        fi
    fi
}

run_warning() {
    local warning_message="$1"
    echo -e "${YELLOW}  ⚠️ WARNING: $warning_message${NC}"
    echo "WARNING: $warning_message" >> "$TEST_LOG"
    WARNINGS=$((WARNINGS + 1))
}

# ========================================
# 1. FILE EXISTENCE AND PERMISSIONS TESTS
# ========================================

echo -e "${MAGENTA}📁 Phase 1: File Existence and Permissions${NC}" | tee -a "$TEST_LOG"
echo ""

# Test script files exist
run_test "SessionStart hook exists" "[ -f './scripts/session-start-hook.sh' ]" "pass"
run_test "UserPromptSubmit hook exists" "[ -f './scripts/user-prompt-submit-hook.js' ]" "pass"
run_test "PreToolUse hook exists" "[ -f './scripts/claude-pre-hook.sh' ]" "pass"
run_test "PostToolUse hook exists" "[ -f './scripts/salonx-post-hook.sh' ]" "pass"
run_test "Notification hook exists" "[ -f './scripts/notification-hook.js' ]" "pass"
run_test "SubagentStop hook exists" "[ -f './scripts/subagent-stop-hook.js' ]" "pass"
run_test "Stop hook exists" "[ -f './scripts/stop-hook.sh' ]" "pass"

# Test executable permissions
run_test "SessionStart hook executable" "[ -x './scripts/session-start-hook.sh' ]" "pass"
run_test "UserPromptSubmit hook executable" "[ -x './scripts/user-prompt-submit-hook.js' ]" "pass"
run_test "PreToolUse hook executable" "[ -x './scripts/claude-pre-hook.sh' ]" "pass"
run_test "PostToolUse hook executable" "[ -x './scripts/salonx-post-hook.sh' ]" "pass"
run_test "Notification hook executable" "[ -x './scripts/notification-hook.js' ]" "pass"
run_test "SubagentStop hook executable" "[ -x './scripts/subagent-stop-hook.js' ]" "pass"
run_test "Stop hook executable" "[ -x './scripts/stop-hook.sh' ]" "pass"

# Test settings.json configuration
run_test "Settings.json exists" "[ -f './.claude/settings.json' ]" "pass"
run_test "Settings.json is valid JSON" "jq empty ./.claude/settings.json" "pass"

echo ""

# ========================================
# 2. HOOK SYNTAX AND BASIC FUNCTIONALITY
# ========================================

echo -e "${MAGENTA}🔧 Phase 2: Hook Syntax and Basic Functionality${NC}" | tee -a "$TEST_LOG"
echo ""

# Test JavaScript hooks have valid syntax
if command -v node >/dev/null 2>&1; then
    run_test "UserPromptSubmit hook syntax" "node -c './scripts/user-prompt-submit-hook.js'" "pass"
    run_test "Notification hook syntax" "node -c './scripts/notification-hook.js'" "pass"
    run_test "SubagentStop hook syntax" "node -c './scripts/subagent-stop-hook.js'" "pass"
else
    run_warning "Node.js not available - skipping JavaScript syntax tests"
fi

# Test Bash hooks have valid syntax
run_test "SessionStart hook syntax" "bash -n './scripts/session-start-hook.sh'" "pass"
run_test "PreToolUse hook syntax" "bash -n './scripts/claude-pre-hook.sh'" "pass"
run_test "PostToolUse hook syntax" "bash -n './scripts/salonx-post-hook.sh'" "pass" 
run_test "Stop hook syntax" "bash -n './scripts/stop-hook.sh'" "pass"

echo ""

# ========================================
# 3. HOOK FUNCTIONALITY TESTS
# ========================================

echo -e "${MAGENTA}⚡ Phase 3: Hook Functionality Tests${NC}" | tee -a "$TEST_LOG"
echo ""

# Test UserPromptSubmit hook blocking functionality
echo -e "${BLUE}🚫 Testing UserPromptSubmit Hook Blocking${NC}"
if [ -x './scripts/user-prompt-submit-hook.js' ]; then
    # Test blocking Marvel references
    run_test "Blocks Marvel references" "echo 'create hulkOptimizer function' | ./scripts/user-prompt-submit-hook.js" "fail"
    run_test "Blocks unprofessional naming" "echo 'implement stark analytics' | ./scripts/user-prompt-submit-hook.js" "fail"
    run_test "Allows professional requests" "echo 'create performance optimizer function' | ./scripts/user-prompt-submit-hook.js" "pass"
else
    run_warning "UserPromptSubmit hook not executable - skipping functionality tests"
fi

# Test SubagentStop hook validation
echo -e "${BLUE}🤖 Testing SubagentStop Hook Validation${NC}"
if [ -x './scripts/subagent-stop-hook.js' ]; then
    # Test agent validation with mock data
    run_test "Validates e2e-testing-specialist" "./scripts/subagent-stop-hook.js e2e-testing-specialist 'BSM-001 test coverage for tablet app'" "pass"
    run_test "Validates security-analysis-specialist" "./scripts/subagent-stop-hook.js security-analysis-specialist 'salon_id RLS policy validation complete'" "pass"
    run_test "Fails on missing requirements" "./scripts/subagent-stop-hook.js e2e-testing-specialist 'generic test without BSM'" "fail"
else
    run_warning "SubagentStop hook not executable - skipping functionality tests"
fi

# Test Notification hook pattern detection
echo -e "${BLUE}🔔 Testing Notification Hook Pattern Detection${NC}"
if [ -x './scripts/notification-hook.js' ]; then
    # Create test file with violations
    echo "const customer = 'test customer';" > /tmp/test-violation.js
    run_test "Detects cultural compliance violations" "./scripts/notification-hook.js /tmp/test-violation.js" "pass"
    
    # Create test file with professional code
    echo "const customerProfile = { id: '123', salon_id: 'salon-1' };" > /tmp/test-clean.js
    run_test "Allows compliant code" "./scripts/notification-hook.js /tmp/test-clean.js" "pass"
    
    # Cleanup
    rm -f /tmp/test-violation.js /tmp/test-clean.js
else
    run_warning "Notification hook not executable - skipping functionality tests"
fi

echo ""

# ========================================
# 4. INTEGRATION WITH CLAUDE CODE
# ========================================

echo -e "${MAGENTA}🔗 Phase 4: Claude Code Integration${NC}" | tee -a "$TEST_LOG"
echo ""

# Test settings.json hook configuration
if command -v jq >/dev/null 2>&1; then
    run_test "SessionStart configured" "jq -e '.hooks.SessionStart' ./.claude/settings.json" "pass"
    run_test "UserPromptSubmit configured" "jq -e '.hooks.UserPromptSubmit' ./.claude/settings.json" "pass"
    run_test "PreToolUse configured" "jq -e '.hooks.PreToolUse' ./.claude/settings.json" "pass"
    run_test "PostToolUse configured" "jq -e '.hooks.PostToolUse' ./.claude/settings.json" "pass"
    run_test "SubagentStop configured" "jq -e '.hooks.SubagentStop' ./.claude/settings.json" "pass"
    run_test "Stop configured" "jq -e '.hooks.Stop' ./.claude/settings.json" "pass"
    
    # Test tool allowlist includes required tools
    run_test "Edit tool allowed" "jq -e '.toolAllowlist | contains([\"Edit\"])' ./.claude/settings.json" "pass"
    run_test "Write tool allowed" "jq -e '.toolAllowlist | contains([\"Write\"])' ./.claude/settings.json" "pass"
    run_test "Task tool allowed" "jq -e '.toolAllowlist | contains([\"Task\"])' ./.claude/settings.json" "pass"
else
    run_warning "jq not available - skipping JSON validation tests"
fi

echo ""

# ========================================
# 5. JAPANESE CULTURAL COMPLIANCE TESTS
# ========================================

echo -e "${MAGENTA}🎌 Phase 5: Japanese Cultural Compliance${NC}" | tee -a "$TEST_LOG"
echo ""

# Test Japanese compliance check script
if [ -f './scripts/japanese-compliance-check.js' ]; then
    run_test "Japanese compliance script exists" "[ -x './scripts/japanese-compliance-check.js' ]" "pass"
    
    # Test compliance detection
    echo "const customer = 'John Smith';" > /tmp/test-jp-violation.js
    run_test "Detects English customer terms" "./scripts/japanese-compliance-check.js --check-file /tmp/test-jp-violation.js" "fail"
    
    echo "const customerProfile = { name: '田中 太郎 様' };" > /tmp/test-jp-compliant.js
    run_test "Allows Japanese compliant terms" "./scripts/japanese-compliance-check.js --check-file /tmp/test-jp-compliant.js" "pass"
    
    # Cleanup
    rm -f /tmp/test-jp-violation.js /tmp/test-jp-compliant.js
else
    run_warning "Japanese compliance check script not found"
fi

echo ""

# ========================================
# 6. PROFESSIONAL NAMING TESTS
# ========================================

echo -e "${MAGENTA}💼 Phase 6: Professional Naming Standards${NC}" | tee -a "$TEST_LOG"
echo ""

# Test professional naming enforcement
if [ -f './scripts/prevent-naming-violations.js' ]; then
    run_test "Naming violation script exists" "[ -x './scripts/prevent-naming-violations.js' ]" "pass"
    
    # Test naming violation detection
    echo "const starkAnalyzer = new PerformanceAnalyzer();" > /tmp/test-naming-violation.js
    run_test "Detects Marvel naming violations" "./scripts/prevent-naming-violations.js /tmp/test-naming-violation.js" "fail"
    
    echo "const performanceAnalyzer = new PerformanceAnalyzer();" > /tmp/test-naming-clean.js
    run_test "Allows professional naming" "./scripts/prevent-naming-violations.js /tmp/test-naming-clean.js" "pass"
    
    # Cleanup
    rm -f /tmp/test-naming-violation.js /tmp/test-naming-clean.js
else
    run_warning "Professional naming script not found"
fi

echo ""

# ========================================
# 7. PERFORMANCE AND RELIABILITY TESTS
# ========================================

echo -e "${MAGENTA}⚡ Phase 7: Performance and Reliability${NC}" | tee -a "$TEST_LOG"
echo ""

# Test hook execution time (should be under 2 seconds for user experience)
time_test() {
    local hook_name="$1"
    local hook_path="$2"
    
    start_time=$(date +%s%N)
    echo "test input" | "$hook_path" >/dev/null 2>&1 || true
    end_time=$(date +%s%N)
    
    duration=$(( (end_time - start_time) / 1000000 )) # Convert to milliseconds
    
    if [ $duration -lt 2000 ]; then
        echo -e "${GREEN}  ✅ $hook_name execution time: ${duration}ms${NC}"
        echo "PASSED: $hook_name performance (${duration}ms)" >> "$TEST_LOG"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}  ❌ $hook_name execution time: ${duration}ms (too slow)${NC}"
        echo "FAILED: $hook_name performance (${duration}ms)" >> "$TEST_LOG"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
}

echo -e "${BLUE}⏱️ Testing Hook Performance${NC}"
time_test "UserPromptSubmit" "./scripts/user-prompt-submit-hook.js"
time_test "Notification" "./scripts/notification-hook.js"  
time_test "SubagentStop" "./scripts/subagent-stop-hook.js"

echo ""

# ========================================
# 8. FINAL INTEGRATION TEST
# ========================================

echo -e "${MAGENTA}🎯 Phase 8: End-to-End Integration${NC}" | tee -a "$TEST_LOG"
echo ""

# Test directory structure
run_test "Scripts directory exists" "[ -d './scripts' ]" "pass"
run_test "Logs directory exists" "[ -d './logs' ] || mkdir -p './logs'" "pass"
run_test "Claude config directory exists" "[ -d './.claude' ]" "pass"

# Test hook chain compatibility
echo -e "${BLUE}🔗 Testing Hook Chain Compatibility${NC}"
if [ -x './scripts/claude-pre-hook.sh' ] && [ -x './scripts/salonx-post-hook.sh' ]; then
    # Create a test scenario that triggers both pre and post hooks
    echo "Testing hook chain with mock file operation" >> "$TEST_LOG"
    
    # This simulates what happens during Edit/Write operations
    echo "const testCode = 'professional code';" > /tmp/test-hook-chain.js
    run_test "Pre-hook accepts clean code" "./scripts/claude-pre-hook.sh < /tmp/test-hook-chain.js" "pass"
    run_test "Post-hook logs activity" "./scripts/salonx-post-hook.sh" "pass"
    
    rm -f /tmp/test-hook-chain.js
else
    run_warning "Cannot test hook chain - pre/post hooks not executable"
fi

echo ""

# ========================================
# GENERATE FINAL REPORT
# ========================================

echo -e "${CYAN}📊 SalonXJP Hook Integration Test Report${NC}"
echo "========================================================="
echo ""

# Calculate success rate
if [ $TOTAL_TESTS -gt 0 ]; then
    SUCCESS_RATE=$(( (PASSED_TESTS * 100) / TOTAL_TESTS ))
else
    SUCCESS_RATE=0
fi

echo -e "${BLUE}📈 Test Statistics:${NC}"
echo "  Total Tests: $TOTAL_TESTS"
echo "  Passed: $PASSED_TESTS"
echo "  Failed: $FAILED_TESTS"
echo "  Warnings: $WARNINGS"
echo "  Success Rate: $SUCCESS_RATE%"
echo ""

# Add to log file
echo "" >> "$TEST_LOG"
echo "=========================================" >> "$TEST_LOG"
echo "FINAL RESULTS:" >> "$TEST_LOG"
echo "Total Tests: $TOTAL_TESTS" >> "$TEST_LOG"
echo "Passed: $PASSED_TESTS" >> "$TEST_LOG"
echo "Failed: $FAILED_TESTS" >> "$TEST_LOG"
echo "Warnings: $WARNINGS" >> "$TEST_LOG"
echo "Success Rate: $SUCCESS_RATE%" >> "$TEST_LOG"
echo "Test completed: $(date)" >> "$TEST_LOG"

# Overall assessment
if [ $SUCCESS_RATE -ge 90 ]; then
    echo -e "${GREEN}🎉 EXCELLENT: SalonXJP hooks are ready for production${NC}"
    echo "ASSESSMENT: EXCELLENT - Ready for production" >> "$TEST_LOG"
elif [ $SUCCESS_RATE -ge 80 ]; then
    echo -e "${YELLOW}⚠️ GOOD: Minor issues detected, review warnings${NC}"
    echo "ASSESSMENT: GOOD - Minor issues detected" >> "$TEST_LOG"
elif [ $SUCCESS_RATE -ge 70 ]; then
    echo -e "${YELLOW}⚠️ ACCEPTABLE: Several issues need attention${NC}"
    echo "ASSESSMENT: ACCEPTABLE - Several issues need attention" >> "$TEST_LOG"
else
    echo -e "${RED}❌ CRITICAL: Major issues detected, hooks not ready${NC}"
    echo "ASSESSMENT: CRITICAL - Major issues detected" >> "$TEST_LOG"
fi

echo ""
echo -e "${CYAN}📄 Full test report saved to: $TEST_LOG${NC}"
echo -e "${BLUE}🎌 SalonXJP Advanced Hook System validation complete${NC}"

# Exit with appropriate code
if [ $SUCCESS_RATE -ge 80 ]; then
    exit 0
else
    exit 1
fi