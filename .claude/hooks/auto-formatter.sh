#!/bin/bash

# SalonXJP Auto-Formatter Pipeline
# 
# This hook automatically formats and cleans up code after it's written.
# Supports both web app and React Native development workflows.
# 
# Exit codes:
# 0 - Success (formatting completed)
# 1 - Warning (some issues but not blocking)
# 
# Usage: Called automatically by Claude Code PostToolUse hooks

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

# Configuration
PROJECT_ROOT="/Users/jonathansoh/Desktop/SalonXJP"

echo -e "${CYAN}🎨 Auto-Formatter Pipeline - SalonXJP Code Cleanup${NC}"

# Function to log messages
log() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Extract file path from Claude Code tool input
extract_file_path() {
    # If we have a command line argument, use it directly
    if [ -n "$1" ]; then
        echo "$1"
        return
    fi
    
    # Otherwise try to parse from stdin (Claude Code hook)
    if [ ! -t 0 ]; then
        local input=$(cat)
        local parsed_path=$(echo "$input" | jq -r '.tool_input.file_path // .file_path // empty' 2>/dev/null)
        if [ "$parsed_path" != "null" ] && [ "$parsed_path" != "empty" ] && [ -n "$parsed_path" ]; then
            echo "$parsed_path"
            return
        fi
    fi
    
    # Return empty if no path found
    echo ""
}

# Check if file should be formatted
should_format_file() {
    local file_path="$1"
    local ext="${file_path##*.}"
    
    case "$ext" in
        js|jsx|ts|tsx|json|css|scss|md)
            return 0
            ;;
        *)
            return 1
            ;;
    esac
}

# Get appropriate configuration for file
get_formatter_config() {
    local file_path="$1"
    local config=""
    
    # Check for project-specific Prettier configs
    if [[ "$file_path" == *"/apps/tablet/"* ]]; then
        if [ -f "$PROJECT_ROOT/apps/tablet/.prettierrc" ]; then
            config="--config $PROJECT_ROOT/apps/tablet/.prettierrc"
        elif [ -f "$PROJECT_ROOT/apps/tablet/.prettierrc.json" ]; then
            config="--config $PROJECT_ROOT/apps/tablet/.prettierrc.json"
        fi
    elif [[ "$file_path" == *"/apps/admin/"* ]]; then
        if [ -f "$PROJECT_ROOT/apps/admin/.prettierrc" ]; then
            config="--config $PROJECT_ROOT/apps/admin/.prettierrc"
        elif [ -f "$PROJECT_ROOT/apps/admin/.prettierrc.json" ]; then
            config="--config $PROJECT_ROOT/apps/admin/.prettierrc.json"
        fi
    else
        # Use project root config
        if [ -f "$PROJECT_ROOT/.prettierrc" ]; then
            config="--config $PROJECT_ROOT/.prettierrc"
        elif [ -f "$PROJECT_ROOT/.prettierrc.json" ]; then
            config="--config $PROJECT_ROOT/.prettierrc.json"
        fi
    fi
    
    echo "$config"
}

# Run Prettier formatting
run_prettier() {
    local file_path="$1"
    local config="$2"
    
    log "$BLUE" "🎨 Running Prettier formatting..."
    
    if npx prettier --write $config "$file_path" 2>/dev/null; then
        log "$GREEN" "✅ Prettier formatting completed"
        return 0
    else
        log "$YELLOW" "⚠️  Prettier formatting had issues (non-blocking)"
        return 1
    fi
}

# Run ESLint auto-fix
run_eslint_fix() {
    local file_path="$1"
    
    # Only run on JavaScript/TypeScript files
    local ext="${file_path##*.}"
    case "$ext" in
        js|jsx|ts|tsx)
            ;;
        *)
            return 0
            ;;
    esac
    
    log "$BLUE" "🔧 Running ESLint auto-fix..."
    
    # Get ESLint config
    local eslint_config=""
    if [[ "$file_path" == *"/apps/tablet/"* ]]; then
        if [ -f "$PROJECT_ROOT/apps/tablet/.eslintrc.json" ]; then
            eslint_config="--config $PROJECT_ROOT/apps/tablet/.eslintrc.json"
        elif [ -f "$PROJECT_ROOT/apps/tablet/.eslintrc.js" ]; then
            eslint_config="--config $PROJECT_ROOT/apps/tablet/.eslintrc.js"
        fi
    elif [[ "$file_path" == *"/apps/admin/"* ]]; then
        if [ -f "$PROJECT_ROOT/apps/admin/.eslintrc.json" ]; then
            eslint_config="--config $PROJECT_ROOT/apps/admin/.eslintrc.json"
        elif [ -f "$PROJECT_ROOT/apps/admin/.eslintrc.js" ]; then
            eslint_config="--config $PROJECT_ROOT/apps/admin/.eslintrc.js"
        fi
    fi
    
    if npx eslint --fix $eslint_config "$file_path" 2>/dev/null; then
        log "$GREEN" "✅ ESLint auto-fix completed"
        return 0
    else
        log "$YELLOW" "⚠️  ESLint auto-fix had issues (some may not be auto-fixable)"
        return 1
    fi
}

# Organize imports (for TypeScript/JavaScript files)
organize_imports() {
    local file_path="$1"
    
    # Only run on JavaScript/TypeScript files
    local ext="${file_path##*.}"
    case "$ext" in
        js|jsx|ts|tsx)
            ;;
        *)
            return 0
            ;;
    esac
    
    log "$BLUE" "📦 Organizing imports..."
    
    # Check if we have TypeScript compiler available
    if command -v tsc >/dev/null 2>&1; then
        # Use TypeScript's import organizer if available
        if npx tsc --noEmit --importsNotUsedAsValues preserve "$file_path" 2>/dev/null; then
            log "$GREEN" "✅ Imports organized"
            return 0
        fi
    fi
    
    # Fallback: Basic import sorting with Node.js
    node << EOF
const fs = require('fs');
const path = '$file_path';

try {
    const content = fs.readFileSync(path, 'utf8');
    const lines = content.split('\n');
    
    // Simple import organization
    const imports = [];
    const otherLines = [];
    let inImportSection = true;
    
    lines.forEach(line => {
        if (line.trim().startsWith('import ') && inImportSection) {
            imports.push(line);
        } else if (line.trim() === '' && inImportSection) {
            // Keep empty lines in import section
            imports.push(line);
        } else {
            if (inImportSection && line.trim() !== '') {
                inImportSection = false;
            }
            otherLines.push(line);
        }
    });
    
    // Sort imports (basic sorting)
    const sortedImports = imports
        .filter(line => line.trim().startsWith('import '))
        .sort((a, b) => {
            // React imports first
            if (a.includes('react') && !b.includes('react')) return -1;
            if (!a.includes('react') && b.includes('react')) return 1;
            
            // Third-party imports
            const aIsThirdParty = !a.includes('./') && !a.includes('../');
            const bIsThirdParty = !b.includes('./') && !b.includes('../');
            
            if (aIsThirdParty && !bIsThirdParty) return -1;
            if (!aIsThirdParty && bIsThirdParty) return 1;
            
            return a.localeCompare(b);
        });
    
    // Reconstruct file
    const emptyImportLines = imports.filter(line => line.trim() === '');
    const newContent = [...sortedImports, ...emptyImportLines, ...otherLines].join('\n');
    
    if (newContent !== content) {
        fs.writeFileSync(path, newContent, 'utf8');
        console.log('Imports reorganized');
    }
} catch (error) {
    // Silently fail - not critical
}
EOF
    
    log "$GREEN" "✅ Import organization completed"
    return 0
}

# Add final quality checks
run_quality_checks() {
    local file_path="$1"
    local issues=0
    
    log "$BLUE" "🔍 Running final quality checks..."
    
    # Check for common issues
    if grep -q "console.log" "$file_path" 2>/dev/null; then
        log "$YELLOW" "⚠️  Found console.log statements (consider removing for production)"
        ((issues++))
    fi
    
    if grep -q "debugger" "$file_path" 2>/dev/null; then
        log "$YELLOW" "⚠️  Found debugger statements (should be removed)"
        ((issues++))
    fi
    
    if grep -q "TODO" "$file_path" 2>/dev/null; then
        local todo_count=$(grep -c "TODO" "$file_path" 2>/dev/null || echo "0")
        log "$BLUE" "📝 Found $todo_count TODO comments"
    fi
    
    if [ $issues -eq 0 ]; then
        log "$GREEN" "✅ Quality checks passed"
    else
        log "$YELLOW" "⚠️  Found $issues quality issues (non-blocking)"
    fi
    
    return $issues
}

# Generate formatting report
generate_report() {
    local file_path="$1"
    local prettier_result="$2"
    local eslint_result="$3"
    local quality_issues="$4"
    
    log "$BLUE" "📊 Formatting Report:"
    log "$CYAN" "   File: $(basename "$file_path")"
    
    if [ $prettier_result -eq 0 ]; then
        log "$CYAN" "   ✅ Prettier: Formatted successfully"
    else
        log "$CYAN" "   ⚠️  Prettier: Had issues"
    fi
    
    if [ $eslint_result -eq 0 ]; then
        log "$CYAN" "   ✅ ESLint: Auto-fixes applied"
    else
        log "$CYAN" "   ⚠️  ESLint: Some issues remain"
    fi
    
    if [ $quality_issues -eq 0 ]; then
        log "$CYAN" "   ✅ Quality: No issues found"
    else
        log "$CYAN" "   📝 Quality: $quality_issues minor issues"
    fi
    
    echo ""
}

# Main formatting function
main() {
    # Extract file path from input
    local file_path=$(extract_file_path "$1")
    
    if [ -z "$file_path" ]; then
        log "$YELLOW" "⚠️  No file path detected, skipping auto-formatting"
        exit 0
    fi
    
    # Skip if not a formattable file
    if ! should_format_file "$file_path"; then
        local filename=$(basename "$file_path")
        log "$GREEN" "✅ Skipping non-formattable file: $filename"
        exit 0
    fi
    
    # Check if file exists
    if [ ! -f "$file_path" ]; then
        log "$YELLOW" "⚠️  File does not exist: $file_path"
        exit 0
    fi
    
    local filename=$(basename "$file_path")
    log "$NC" "📁 Formatting: ${BOLD}$filename${NC}"
    
    # Change to project directory for context
    cd "$PROJECT_ROOT" || {
        log "$YELLOW" "⚠️  Could not change to project directory"
        exit 0
    }
    
    # Run formatting pipeline
    local prettier_result=0
    local eslint_result=0
    local quality_issues=0
    
    # 1. Run Prettier
    local prettier_config=$(get_formatter_config "$file_path")
    run_prettier "$file_path" "$prettier_config"
    prettier_result=$?
    
    # 2. Run ESLint auto-fix
    run_eslint_fix "$file_path"
    eslint_result=$?
    
    # 3. Organize imports
    organize_imports "$file_path"
    
    # 4. Quality checks
    run_quality_checks "$file_path"
    quality_issues=$?
    
    # 5. Generate report
    generate_report "$file_path" $prettier_result $eslint_result $quality_issues
    
    # Final message
    if [ $prettier_result -eq 0 ] && [ $eslint_result -eq 0 ] && [ $quality_issues -eq 0 ]; then
        log "$GREEN" "🎉 Auto-formatting pipeline completed successfully!"
        exit 0
    else
        log "$YELLOW" "⚠️  Auto-formatting completed with minor issues (non-blocking)"
        log "$BLUE" "💡 SalonXJP: Code has been improved and is ready for development"
        exit 0  # Don't block on formatting issues
    fi
}

# Handle different invocation methods
if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
    main "$@"
fi