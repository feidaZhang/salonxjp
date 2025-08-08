#!/bin/bash

# SalonXJP Claude Code PreToolUse Hook for Professional Code Quality
# This script is called before Edit/MultiEdit/Write operations
#
# Enhanced for SalonXJP with:
# 1. Zero tolerance for TypeScript 'any' types
# 2. Professional naming conventions (no Marvel references)
# 3. Japanese cultural compliance checking (お客様 terminology)
# 4. Multi-tenant architecture validation (salon_id requirements)

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🔍 SalonXJP Pre-Hook: Professional Code Quality Check"

# Get the file path from the environment variable set by Claude Code
if [ -n "$CLAUDE_FILE_PATH" ]; then
    echo "📁 Checking file: $(basename "$CLAUDE_FILE_PATH")"
    
    # Check TypeScript/JavaScript files
    if [[ "$CLAUDE_FILE_PATH" =~ \.(ts|tsx|js|jsx)$ ]]; then
        
        # 1. Check for TypeScript 'any' violations (TypeScript files only)
        if [[ "$CLAUDE_FILE_PATH" =~ \.(ts|tsx)$ ]]; then
            echo "🔎 Checking TypeScript 'any' type violations..."
            node "/Users/jonathansoh/Desktop/SalonXJP/scripts/prevent-any-types.js" --check-file "$CLAUDE_FILE_PATH"
            any_exit_code=$?
            
            if [ $any_exit_code -ne 0 ]; then
                echo -e "${RED}🚫 Hook blocked: TypeScript 'any' violations detected${NC}"
                exit 1
            fi
            echo -e "${GREEN}✅ TypeScript type safety: PASSED${NC}"
        fi
        
        # 2. Check for professional naming conventions and Japanese compliance
        echo "🎌 Checking professional naming and Japanese cultural compliance..."
        node "/Users/jonathansoh/Desktop/SalonXJP/scripts/prevent-naming-violations.js" --check-file "$CLAUDE_FILE_PATH"
        naming_exit_code=$?
        
        if [ $naming_exit_code -ne 0 ]; then
            echo -e "${RED}🚫 Hook blocked: Professional standards violations detected${NC}"
            exit 1
        fi
        echo -e "${GREEN}✅ Professional naming standards: PASSED${NC}"
        
        # 3. SalonXJP-specific Japanese cultural compliance
        echo "🏪 Checking SalonXJP business compliance..."
        node "/Users/jonathansoh/Desktop/SalonXJP/scripts/japanese-compliance-check.js" --check-file "$CLAUDE_FILE_PATH" 2>/dev/null
        japanese_exit_code=$?
        
        if [ $japanese_exit_code -eq 0 ]; then
            echo -e "${GREEN}✅ Japanese cultural compliance: PASSED${NC}"
        elif [ $japanese_exit_code -eq 127 ]; then
            # Script doesn't exist, skip silently
            echo -e "${YELLOW}⚠️  Japanese compliance checker not found (optional)${NC}"
        else
            echo -e "${RED}🚫 Hook blocked: Japanese cultural compliance violations${NC}"
            exit 1
        fi
        
        # 4. Multi-tenant architecture validation
        echo "🏢 Checking multi-tenant architecture compliance..."
        node "/Users/jonathansoh/Desktop/SalonXJP/scripts/multi-tenant-check.js" --check-file "$CLAUDE_FILE_PATH" 2>/dev/null
        tenant_exit_code=$?
        
        if [ $tenant_exit_code -eq 0 ]; then
            echo -e "${GREEN}✅ Multi-tenant architecture: PASSED${NC}"
        elif [ $tenant_exit_code -eq 127 ]; then
            # Script doesn't exist, skip silently  
            echo -e "${YELLOW}⚠️  Multi-tenant checker not found (optional)${NC}"
        else
            echo -e "${YELLOW}⚠️  Multi-tenant validation warnings (check logs)${NC}"
        fi
        
    else
        echo -e "${GREEN}✅ Non-code file: Quality checks skipped${NC}"
    fi
    
    echo -e "${GREEN}🎯 SalonXJP Pre-Hook: ALL CHECKS PASSED${NC}"
    echo "📝 Professional code quality maintained for Japanese salon business"
    
else
    echo -e "${YELLOW}⚠️  No file path provided, checks skipped${NC}"
fi

# If no violations or not a code file, allow operation
exit 0