#!/bin/bash

# SalonXJP Hook Performance Audit Script
# Measures execution times of all hooks to identify bottlenecks

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 SalonXJP Hook Performance Audit${NC}"
echo -e "${YELLOW}Target: <500ms total execution time for all hooks${NC}"
echo ""

# Create a test file for measuring hook performance
TEST_FILE="/tmp/salonx-hook-test.ts"
cat > "$TEST_FILE" << 'EOF'
// Test TypeScript file for hook performance measurement
interface CustomerData {
  id: string;
  salon_id: string;
  family_name: string;
  given_name: string;
}

export function formatCustomerName(familyName: string, givenName: string): string {
  return `${familyName} ${givenName} 様`;
}
EOF

# Function to measure execution time
measure_hook() {
  local hook_script="$1"
  local hook_name="$2"
  
  if [ ! -f "$hook_script" ]; then
    echo -e "${RED}❌ $hook_name: Script not found${NC}"
    return
  fi
  
  echo -n "📊 Testing $hook_name..."
  
  # Set environment variable for hooks that need it
  export CLAUDE_FILE_PATH="$TEST_FILE"
  
  # Measure execution time (using gdate for nanoseconds on macOS if available)
  if command -v gdate >/dev/null 2>&1; then
    start_time=$(gdate +%s%3N)
  else
    # Fallback to seconds with decimal for macOS date
    start_time=$(date +%s)
  fi
  
  # Run the hook (suppress output)
  if "$hook_script" > /dev/null 2>&1; then
    status="✅"
  else
    status="⚠️"
  fi
  
  if command -v gdate >/dev/null 2>&1; then
    end_time=$(gdate +%s%3N)
    execution_time=$((end_time - start_time))
  else
    end_time=$(date +%s)
    execution_time=$(((end_time - start_time) * 1000))
  fi
  
  # Color code based on performance
  if [ "$execution_time" -lt 100 ]; then
    color="${GREEN}"
  elif [ "$execution_time" -lt 300 ]; then
    color="${YELLOW}"
  else
    color="${RED}"
  fi
  
  echo -e " ${color}${execution_time}ms${NC} $status"
  
  # Return execution time for total calculation
  echo "$execution_time" > "/tmp/hook_time_${hook_name}"
}

echo "=== Hook Performance Results ==="

# Test each hook individually
total_time=0

# Session Start Hook
measure_hook "./scripts/session-start-hook.sh" "SessionStart"
if [ -f "/tmp/hook_time_SessionStart" ]; then
  time=$(cat "/tmp/hook_time_SessionStart")
  total_time=$((total_time + time))
fi

# User Prompt Submit Hook  
measure_hook "./scripts/user-prompt-submit-hook.js" "UserPromptSubmit"
if [ -f "/tmp/hook_time_UserPromptSubmit" ]; then
  time=$(cat "/tmp/hook_time_UserPromptSubmit")
  total_time=$((total_time + time))
fi

# Pre Hook
measure_hook "./scripts/claude-pre-hook.sh" "PreToolUse"
if [ -f "/tmp/hook_time_PreToolUse" ]; then
  time=$(cat "/tmp/hook_time_PreToolUse")
  total_time=$((total_time + time))
fi

# Post Hook (main)
measure_hook "./scripts/salonx-post-hook.sh" "PostToolUse_Main"
if [ -f "/tmp/hook_time_PostToolUse_Main" ]; then
  time=$(cat "/tmp/hook_time_PostToolUse_Main")
  total_time=$((total_time + time))
fi

# Notification Hook
measure_hook "./scripts/notification-hook.js" "PostToolUse_Notifications"
if [ -f "/tmp/hook_time_PostToolUse_Notifications" ]; then
  time=$(cat "/tmp/hook_time_PostToolUse_Notifications")
  total_time=$((total_time + time))
fi

# Subagent Stop Hook
measure_hook "./scripts/subagent-stop-hook.js" "SubagentStop"
if [ -f "/tmp/hook_time_SubagentStop" ]; then
  time=$(cat "/tmp/hook_time_SubagentStop")
  total_time=$((total_time + time))
fi

# Stop Hook
measure_hook "./scripts/stop-hook.sh" "Stop"
if [ -f "/tmp/hook_time_Stop" ]; then
  time=$(cat "/tmp/hook_time_Stop")
  total_time=$((total_time + time))
fi

echo ""
echo "=== Performance Summary ==="

# Color code total time based on target
if [ "$total_time" -lt 500 ]; then
  total_color="${GREEN}"
  status_icon="✅"
  status_message="EXCELLENT - Under 500ms target"
elif [ "$total_time" -lt 1000 ]; then
  total_color="${YELLOW}"
  status_icon="⚠️"
  status_message="ACCEPTABLE - Close to target"
else
  total_color="${RED}"
  status_icon="❌"
  status_message="NEEDS OPTIMIZATION - Over 1s"
fi

echo -e "${total_color}🎯 Total Execution Time: ${total_time}ms${NC} $status_icon"
echo -e "📊 Performance Status: $status_message"

# Performance recommendations
echo ""
echo "=== Optimization Recommendations ==="

if [ "$total_time" -gt 500 ]; then
  echo "🚨 Performance improvements needed:"
  echo "   • Move heavy analysis to CI/CD pipeline"
  echo "   • Cache analysis results"
  echo "   • Parallelize independent checks"
  echo "   • Consider using lint-staged for file-specific checks"
else
  echo "✅ Hook performance is within acceptable range"
  echo "   • Consider monitoring trends over time"
  echo "   • Watch for performance regression with new features"
fi

echo ""
echo "=== Next Steps ==="
echo "1. Fix any missing scripts (⚠️ status)"
echo "2. Optimize hooks taking >300ms"
echo "3. Implement performance monitoring"
echo "4. Consider lint-staged migration for further optimization"

# Cleanup
rm -f /tmp/hook_time_*
rm -f "$TEST_FILE"
unset CLAUDE_FILE_PATH

echo ""
echo -e "${BLUE}🎌 SalonXJP Hook Performance Audit Complete${NC}"