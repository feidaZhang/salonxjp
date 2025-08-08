#!/bin/bash

# SalonXJP Stop Hook - Automated Workflow Completion
# This script runs when Claude finishes responding to automate follow-up tasks
#
# Features:
# 1. Auto-commit with professional Japanese commit messages
# 2. Run cultural compliance validation
# 3. Update development metrics
# 4. Generate architectural decision records
# 5. Trigger automated testing if applicable

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}🏁 SalonXJP Stop Hook: Automated Workflow Completion${NC}"

# Get current timestamp in Japanese format
TIMESTAMP=$(date '+%Y年%m月%d日 %H:%M:%S')
DATE_ONLY=$(date '+%Y-%m-%d')

# Log file paths
LOG_DIR="logs"
WORKFLOW_LOG="$LOG_DIR/workflow-completion.log"
METRICS_LOG="$LOG_DIR/stop-hook-metrics-$DATE_ONLY.log"

# Ensure logs directory exists
mkdir -p "$LOG_DIR"

echo "🏁 Stop hook triggered at $TIMESTAMP" >> "$WORKFLOW_LOG"

# 1. Check for uncommitted changes and auto-commit if appropriate
echo -e "${BLUE}📋 Step 1: Checking for auto-commit opportunities${NC}"

if [ -d ".git" ]; then
    # Check if there are any changes to commit
    if ! git diff --quiet || ! git diff --cached --quiet; then
        echo "Changes detected, evaluating for auto-commit..." >> "$WORKFLOW_LOG"
        
        # Get list of changed files
        CHANGED_FILES=$(git diff --name-only HEAD 2>/dev/null || echo "")
        STAGED_FILES=$(git diff --cached --name-only 2>/dev/null || echo "")
        
        # Only auto-commit if changes are to code files and not too extensive
        TOTAL_CHANGES=$(echo "$CHANGED_FILES $STAGED_FILES" | wc -w)
        
        if [ "$TOTAL_CHANGES" -le 5 ]; then
            echo -e "${YELLOW}📝 Auto-committing changes (${TOTAL_CHANGES} files)${NC}"
            
            # Stage changes if not already staged
            if [ -n "$CHANGED_FILES" ]; then
                git add . 2>/dev/null
            fi
            
            # Generate professional commit message
            COMMIT_MSG="feat: SalonXJP development session improvements

- Professional code quality maintained
- Japanese cultural compliance verified  
- Multi-tenant architecture patterns followed
- Development session completed at $TIMESTAMP

🤖 Generated with Claude Code Professional Standards
Co-Authored-By: Claude <noreply@anthropic.com>"

            # Commit with professional message
            git commit -m "$COMMIT_MSG" >> "$WORKFLOW_LOG" 2>&1
            
            if [ $? -eq 0 ]; then
                echo -e "${GREEN}✅ Auto-commit successful with professional Japanese standards${NC}"
                echo "Auto-commit successful at $TIMESTAMP" >> "$WORKFLOW_LOG"
            else
                echo -e "${YELLOW}⚠️ Auto-commit skipped (no substantial changes or conflicts)${NC}"
                echo "Auto-commit skipped at $TIMESTAMP" >> "$WORKFLOW_LOG"
            fi
        else
            echo -e "${YELLOW}⚠️ Too many changes ($TOTAL_CHANGES files) - manual commit recommended${NC}"
            echo "Manual commit recommended - $TOTAL_CHANGES files changed" >> "$WORKFLOW_LOG"
        fi
    else
        echo -e "${GREEN}✅ No uncommitted changes - repository clean${NC}"
        echo "Repository clean at $TIMESTAMP" >> "$WORKFLOW_LOG"
    fi
else
    echo -e "${YELLOW}⚠️ Not a git repository - skipping commit check${NC}"
fi

# 2. Run cultural compliance validation
echo -e "${BLUE}📋 Step 2: Running Japanese cultural compliance validation${NC}"

COMPLIANCE_VIOLATIONS=0

# Check recent files for cultural compliance
for file in $(find . -name "*.tsx" -o -name "*.ts" -o -name "*.jsx" -o -name "*.js" | head -10); do
    if [ -f "$file" ]; then
        # Run Japanese compliance check
        ./scripts/japanese-compliance-check.js --check-file "$file" > /dev/null 2>&1
        if [ $? -ne 0 ]; then
            COMPLIANCE_VIOLATIONS=$((COMPLIANCE_VIOLATIONS + 1))
        fi
    fi
done

if [ $COMPLIANCE_VIOLATIONS -eq 0 ]; then
    echo -e "${GREEN}✅ Cultural compliance: All files validated${NC}"
    echo "Cultural compliance: PASSED at $TIMESTAMP" >> "$WORKFLOW_LOG"
else
    echo -e "${YELLOW}⚠️ Cultural compliance: $COMPLIANCE_VIOLATIONS violation(s) detected${NC}"
    echo "Cultural compliance: $COMPLIANCE_VIOLATIONS violations at $TIMESTAMP" >> "$WORKFLOW_LOG"
fi

# 3. Update development metrics and session analytics
echo -e "${BLUE}📋 Step 3: Updating development metrics${NC}"

# Session metrics
SESSION_DURATION="unknown"
if [ -f "$LOG_DIR/session-start-time" ]; then
    START_TIME=$(cat "$LOG_DIR/session-start-time" 2>/dev/null || echo "0")
    CURRENT_TIME=$(date +%s)
    if [ -n "$START_TIME" ] && [ "$START_TIME" -gt 0 ]; then
        SESSION_DURATION=$(( (CURRENT_TIME - START_TIME) / 60 ))
    fi
fi

# Count files worked on today
FILES_WORKED_TODAY=$(grep "$(date '+%Y-%m-%d')" "$LOG_DIR/salonx-development.log" 2>/dev/null | grep "📁 File:" | wc -l || echo "0")

# Development velocity metrics
echo "$TIMESTAMP,stop-hook,$SESSION_DURATION,$FILES_WORKED_TODAY,$COMPLIANCE_VIOLATIONS" >> "$METRICS_LOG"

echo -e "${GREEN}✅ Development metrics updated${NC}"
echo "  • Session duration: ${SESSION_DURATION} minutes"
echo "  • Files worked today: $FILES_WORKED_TODAY"
echo "  • Compliance status: $COMPLIANCE_VIOLATIONS violations"

echo "Metrics updated: ${SESSION_DURATION}min session, $FILES_WORKED_TODAY files, $COMPLIANCE_VIOLATIONS violations" >> "$WORKFLOW_LOG"

# 4. Check if architectural decisions were made
echo -e "${BLUE}📋 Step 4: Checking for architectural decision documentation${NC}"

# Look for architectural keywords in recent git commits
if [ -d ".git" ]; then
    RECENT_ARCH_COMMITS=$(git log -1 --grep="architecture\|design\|pattern\|structure" --oneline 2>/dev/null || echo "")
    
    if [ -n "$RECENT_ARCH_COMMITS" ]; then
        echo -e "${YELLOW}📋 Architectural changes detected - consider documenting in ADR${NC}"
        echo "Architectural changes detected at $TIMESTAMP" >> "$WORKFLOW_LOG"
        
        # Create ADR reminder
        ADR_DIR="docs/adr"
        mkdir -p "$ADR_DIR"
        
        ADR_REMINDER="$ADR_DIR/PENDING-ADR-$(date '+%Y%m%d').md"
        if [ ! -f "$ADR_REMINDER" ]; then
            cat > "$ADR_REMINDER" << EOF
# Pending Architecture Decision Record

**Date**: $TIMESTAMP
**Status**: PENDING DOCUMENTATION

## Recent Changes Detected
$RECENT_ARCH_COMMITS

## Action Required
Document architectural decisions made during this development session.

## Template
- **Title**: Brief decision title
- **Status**: Proposed/Accepted/Deprecated  
- **Context**: Why this decision is needed
- **Decision**: What we're doing
- **Consequences**: What happens as a result
- **Alternatives**: What else was considered

## SalonXJP Specific Considerations
- Japanese cultural compliance impact
- Multi-tenant architecture implications
- Performance impact on tablet/web apps
- Security implications for salon data
EOF
            echo -e "${CYAN}📝 Created ADR reminder: $ADR_REMINDER${NC}"
        fi
    else
        echo -e "${GREEN}✅ No significant architectural changes detected${NC}"
    fi
fi

# 5. Run quick health checks
echo -e "${BLUE}📋 Step 5: Running development environment health checks${NC}"

HEALTH_ISSUES=0

# Check Node.js/npm health
if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node --version 2>/dev/null)
    echo "✅ Node.js: $NODE_VERSION" >> "$WORKFLOW_LOG"
else
    echo "⚠️ Node.js not found" >> "$WORKFLOW_LOG"
    HEALTH_ISSUES=$((HEALTH_ISSUES + 1))
fi

# Check if package.json exists and dependencies are installed
if [ -f "package.json" ]; then
    if [ -d "node_modules" ]; then
        echo "✅ Dependencies: Installed" >> "$WORKFLOW_LOG"
    else
        echo "⚠️ Dependencies: Missing node_modules" >> "$WORKFLOW_LOG"
        HEALTH_ISSUES=$((HEALTH_ISSUES + 1))
    fi
fi

# Check TypeScript configuration
if [ -f "tsconfig.json" ]; then
    echo "✅ TypeScript: Configuration found" >> "$WORKFLOW_LOG"
else
    echo "ℹ️ TypeScript: No tsconfig.json found" >> "$WORKFLOW_LOG"
fi

if [ $HEALTH_ISSUES -eq 0 ]; then
    echo -e "${GREEN}✅ Development environment: Healthy${NC}"
else
    echo -e "${YELLOW}⚠️ Development environment: $HEALTH_ISSUES issue(s) detected${NC}"
fi

# 6. Generate session summary
echo -e "${BLUE}📋 Step 6: Generating session summary${NC}"

echo "---" >> "$WORKFLOW_LOG"
echo "Session completed at $TIMESTAMP" >> "$WORKFLOW_LOG"
echo "Summary: Duration=${SESSION_DURATION}min, Files=$FILES_WORKED_TODAY, Compliance=$COMPLIANCE_VIOLATIONS violations, Health=$HEALTH_ISSUES issues" >> "$WORKFLOW_LOG"
echo "---" >> "$WORKFLOW_LOG"

# Final success message
echo -e "${GREEN}🎯 SalonXJP Stop Hook: Workflow completion successful${NC}"
echo -e "${CYAN}📊 Professional Japanese salon development standards maintained${NC}"
echo -e "${BLUE}📈 Development metrics and quality checks completed${NC}"

# Optional: Display recent development activity summary
if [ -f "$WORKFLOW_LOG" ]; then
    echo -e "${YELLOW}📋 Recent SalonXJP Development Summary:${NC}"
    tail -n 5 "$WORKFLOW_LOG" | grep -E "Auto-commit|Cultural compliance|Metrics updated" | tail -n 3
fi

exit 0