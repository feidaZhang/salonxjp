#!/bin/bash

# SalonXJP Claude Code PostToolUse Hook 
# This script is called after Edit/MultiEdit/Write operations
#
# Enhanced for SalonXJP with:
# 1. Operation logging with Japanese timestamp
# 2. Code quality metrics tracking
# 3. Cultural compliance validation
# 4. Professional development statistics

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Get current timestamp in Japanese format
TIMESTAMP=$(date '+%Y年%m月%d日 %H:%M:%S')
DATE_ONLY=$(date '+%Y-%m-%d')

# Log file paths
LOG_DIR="/Users/jonathansoh/Desktop/SalonXJP/logs"
MAIN_LOG="$LOG_DIR/salonx-development.log"
METRICS_LOG="$LOG_DIR/quality-metrics-$DATE_ONLY.log"

# Create logs directory if it doesn't exist
mkdir -p "$LOG_DIR"

echo -e "${CYAN}📝 SalonXJP Post-Hook: Operation Completed${NC}"

# Basic operation logging
echo "🔍 Hook triggered at $TIMESTAMP" >> "$MAIN_LOG"
echo "📁 File: ${CLAUDE_FILE_PATH:-'unknown'}" >> "$MAIN_LOG"
echo "👨‍💻 SalonXJP development session active" >> "$MAIN_LOG"

# Enhanced logging with file analysis
if [ -n "$CLAUDE_FILE_PATH" ]; then
    FILE_NAME=$(basename "$CLAUDE_FILE_PATH")
    FILE_EXT="${FILE_NAME##*.}"
    
    echo -e "${BLUE}📊 Analyzing: $FILE_NAME${NC}"
    
    # Count lines of code for metrics
    if [[ "$CLAUDE_FILE_PATH" =~ \.(ts|tsx|js|jsx)$ ]]; then
        if [ -f "$CLAUDE_FILE_PATH" ]; then
            LINES=$(wc -l < "$CLAUDE_FILE_PATH" 2>/dev/null || echo "0")
            echo "📏 Lines of code: $LINES" >> "$MAIN_LOG"
            
            # Check for Japanese characters (cultural compliance indicator)
            JAPANESE_CHARS=$(grep -o '[ひらがなカタカナ漢字]' "$CLAUDE_FILE_PATH" 2>/dev/null | wc -l || echo "0")
            if [ "$JAPANESE_CHARS" -gt 0 ]; then
                echo "🎌 Japanese characters found: $JAPANESE_CHARS (cultural compliance active)" >> "$MAIN_LOG"
            fi
            
            # Check for salon-specific terms
            SALON_TERMS=$(grep -i -E 'salon|お客様|appointment|service|staff' "$CLAUDE_FILE_PATH" 2>/dev/null | wc -l || echo "0")
            if [ "$SALON_TERMS" -gt 0 ]; then
                echo "🏪 Salon business terms: $SALON_TERMS" >> "$MAIN_LOG"
            fi
            
            # Track daily metrics
            echo "$TIMESTAMP,$FILE_NAME,$FILE_EXT,$LINES,$JAPANESE_CHARS,$SALON_TERMS" >> "$METRICS_LOG"
        fi
    fi
    
    # Project structure awareness
    if [[ "$CLAUDE_FILE_PATH" == *"/apps/tablet/"* ]]; then
        echo "📱 Tablet app development" >> "$MAIN_LOG"
    elif [[ "$CLAUDE_FILE_PATH" == *"/apps/admin/"* ]]; then
        echo "💻 Admin portal development" >> "$MAIN_LOG"
    elif [[ "$CLAUDE_FILE_PATH" == *"/packages/"* ]]; then
        echo "📦 Shared package development" >> "$MAIN_LOG"
    elif [[ "$CLAUDE_FILE_PATH" == *"/supabase/"* ]]; then
        echo "🗄️ Database/backend development" >> "$MAIN_LOG"
    fi
fi

# Session activity tracking
HOUR=$(date '+%H')
if [ "$HOUR" -ge 9 ] && [ "$HOUR" -le 17 ]; then
    WORK_PERIOD="business-hours"
else
    WORK_PERIOD="extended-hours"
fi
echo "⏰ Development period: $WORK_PERIOD" >> "$MAIN_LOG"

# Development velocity tracking (simple daily counter)
DAILY_EDITS_FILE="$LOG_DIR/daily-edits-$DATE_ONLY.count"
if [ -f "$DAILY_EDITS_FILE" ]; then
    COUNT=$(cat "$DAILY_EDITS_FILE")
    COUNT=$((COUNT + 1))
else
    COUNT=1
fi
echo "$COUNT" > "$DAILY_EDITS_FILE"

echo "🚀 Daily edit count: $COUNT" >> "$MAIN_LOG"
echo "---" >> "$MAIN_LOG"

# Success message
echo -e "${GREEN}✅ SalonXJP Post-Hook: Development session logged${NC}"
echo -e "${CYAN}📈 Quality metrics updated for Japanese salon business development${NC}"

# Optional: Show recent activity summary (last 3 entries)
if [ -f "$MAIN_LOG" ]; then
    echo -e "${BLUE}📋 Recent SalonXJP Development Activity:${NC}"
    tail -n 10 "$MAIN_LOG" | grep -E "Hook triggered|File:|Development period" | tail -n 3
fi

exit 0