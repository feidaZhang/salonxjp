#!/bin/bash

# SalonXJP Hook Performance Monitor
# Lightweight monitoring for hook execution times
# Logs performance trends to detect regressions

LOG_FILE="logs/hook-performance-history.log"
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

# Run performance audit and capture results
audit_results=$(./scripts/hook-performance-audit.sh 2>&1)
total_time=$(echo "$audit_results" | grep "Total Execution Time:" | grep -o '[0-9]*ms' | head -1)

# Extract individual hook times (simplified)
if [[ "$audit_results" == *"EXCELLENT - Under 500ms target"* ]]; then
    status="EXCELLENT"
elif [[ "$audit_results" == *"ACCEPTABLE - Close to target"* ]]; then
    status="ACCEPTABLE" 
else
    status="NEEDS_OPTIMIZATION"
fi

# Log performance data
mkdir -p logs
echo "$TIMESTAMP,$total_time,$status" >> "$LOG_FILE"

# Show recent trend (last 5 entries)
echo "📊 Recent Hook Performance Trend:"
tail -5 "$LOG_FILE" 2>/dev/null | while IFS=, read timestamp time status; do
    if [[ "$status" == "EXCELLENT" ]]; then
        color='\033[0;32m'  # Green
    elif [[ "$status" == "ACCEPTABLE" ]]; then
        color='\033[1;33m'  # Yellow
    else
        color='\033[0;31m'  # Red
    fi
    echo -e "   ${color}${timestamp}: ${time} (${status})\033[0m"
done

echo ""
echo "✅ Performance monitoring complete - data logged to $LOG_FILE"