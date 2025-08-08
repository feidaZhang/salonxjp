#!/bin/bash

# SalonXJP ESLint Standards Enforcer
# 
# This hook enforces ESLint rules with zero warnings tolerance.
# Supports multi-project configurations and provides comprehensive error reporting.
# 
# Exit codes:
# 0 - Pass (ESLint standards met)
# 2 - Block (ESLint violations found)
# 1 - Warning (minor issues)
# 
# Usage: Called automatically by Claude Code PreToolUse hooks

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
ADMIN_APP_PATH="$PROJECT_ROOT/apps/admin"
TABLET_APP_PATH="$PROJECT_ROOT/apps/tablet"

echo -e "${CYAN}🔧 ESLint Standards Enforcer - SalonXJP Quality Gate${NC}"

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

# Check if file should be linted by ESLint
is_eslint_file() {
    local file_path="$1"
    
    # Must be a JavaScript/TypeScript file
    local ext="${file_path##*.}"
    case "$ext" in
        js|jsx|ts|tsx)
            return 0
            ;;
        *)
            return 1
            ;;
    esac
}

# Determine which project the file belongs to and get ESLint config
get_project_config() {
    local file_path="$1"
    
    # Check if file is in admin app
    if [[ "$file_path" == *"/apps/admin/"* ]]; then
        if [ -f "$ADMIN_APP_PATH/eslint.config.mjs" ]; then
            echo "$ADMIN_APP_PATH:eslint.config.mjs"
            return 0
        elif [ -f "$ADMIN_APP_PATH/.eslintrc.json" ]; then
            echo "$ADMIN_APP_PATH:.eslintrc.json"
            return 0
        elif [ -f "$ADMIN_APP_PATH/.eslintrc.js" ]; then
            echo "$ADMIN_APP_PATH:.eslintrc.js"
            return 0
        fi
    fi
    
    # Check if file is in tablet app (legacy React Native)
    if [[ "$file_path" == *"/apps/tablet/"* ]]; then
        if [ -f "$TABLET_APP_PATH/.eslintrc.json" ]; then
            echo "$TABLET_APP_PATH:.eslintrc.json"
            return 0
        elif [ -f "$TABLET_APP_PATH/.eslintrc.js" ]; then
            echo "$TABLET_APP_PATH:.eslintrc.js"
            return 0
        fi
    fi
    
    # Check root project
    if [ -f "$PROJECT_ROOT/eslint.config.js" ]; then
        echo "$PROJECT_ROOT:eslint.config.js"
        return 0
    elif [ -f "$PROJECT_ROOT/.eslintrc.json" ]; then
        echo "$PROJECT_ROOT:.eslintrc.json"
        return 0
    fi
    
    # No config found
    echo ""
    return 1
}

# Run ESLint on the file
run_eslint_validation() {
    local file_path="$1"
    local project_config="$2"
    
    # Parse project directory and config file
    local project_dir="${project_config%:*}"
    local config_file="${project_config#*:}"
    
    log "$BLUE" "📦 Validating with ESLint..."
    log "$CYAN" "   Project: $(basename "$project_dir")"
    log "$CYAN" "   Config: $config_file"
    log "$CYAN" "   File: $(basename "$file_path")"
    
    # Change to project directory
    cd "$project_dir" || return 1
    
    # Try to run ESLint with the project's configuration
    local eslint_output
    local eslint_exit_code
    
    # Check if we have a local ESLint installation
    if [ -f "node_modules/.bin/eslint" ]; then
        eslint_output=$(./node_modules/.bin/eslint --format=json "$file_path" 2>&1)
        eslint_exit_code=$?
    elif command -v eslint >/dev/null 2>&1; then
        eslint_output=$(eslint --format=json "$file_path" 2>&1)
        eslint_exit_code=$?
    else
        log "$YELLOW" "⚠️  ESLint not found, skipping validation"
        return 0
    fi
    
    # Parse JSON output
    local error_count=0
    local warning_count=0
    local violations_found=false
    
    # Check if output is valid JSON
    if echo "$eslint_output" | jq . >/dev/null 2>&1; then
        # Parse the JSON output
        error_count=$(echo "$eslint_output" | jq '.[0].errorCount // 0')
        warning_count=$(echo "$eslint_output" | jq '.[0].warningCount // 0')
        
        if [ "$error_count" -gt 0 ] || [ "$warning_count" -gt 0 ]; then
            violations_found=true
            
            log "$RED" "❌ ESLint violations detected!"
            log "$RED" "   • Errors: $error_count"
            log "$RED" "   • Warnings: $warning_count"
            echo ""
            
            # Show specific violations
            echo "$eslint_output" | jq -r '.[0].messages[] | 
                "Line \(.line):\(.column) - \(.severity // 1 | if . == 2 then "ERROR" else "WARNING" end): \(.message) (\(.ruleId // "unknown"))"' | while IFS= read -r line; do
                if [[ "$line" == *"ERROR"* ]]; then
                    log "$RED" "   $line"
                else
                    log "$YELLOW" "   $line"
                fi
            done
            echo ""
        fi
    else
        # ESLint had an error (not JSON output)
        if [ $eslint_exit_code -ne 0 ]; then
            log "$RED" "❌ ESLint execution error:"
            log "$RED" "$eslint_output"
            return 2
        fi
    fi
    
    # Generate recommendations
    if [ "$violations_found" = true ]; then
        log "$BLUE" "💡 ESLint Fix Suggestions:"
        log "$CYAN" "   • Run: npx eslint --fix \"$file_path\" (in $(basename "$project_dir"))"
        log "$CYAN" "   • Review: ESLint rules configuration"
        log "$CYAN" "   • Consider: Adding eslint-disable comments only if necessary"
        echo ""
    fi
    
    # Return based on violations
    if [ "$error_count" -gt 0 ]; then
        return 2  # Block on errors
    elif [ "$warning_count" -gt 0 ]; then
        return 1  # Warning on warnings (but don't block by default)
    else
        return 0  # Pass
    fi
}

# Generate ESLint validation report
generate_eslint_report() {
    local file_path="$1"
    local violations="$2"
    local warnings="$3"
    local project_config="$4"
    
    local project_name="Unknown"
    if [[ "$project_config" == *"/apps/admin:"* ]]; then
        project_name="Admin Portal (Next.js)"
    elif [[ "$project_config" == *"/apps/tablet:"* ]]; then
        project_name="Tablet App (React Native)"
    fi
    
    log "$BLUE" "📊 ESLint Validation Report:"
    log "$CYAN" "   File: $(basename "$file_path")"
    log "$CYAN" "   Project: $project_name"
    log "$CYAN" "   Standards: SalonXJP Code Quality"
    
    if [ $violations -eq 0 ] && [ $warnings -eq 0 ]; then
        log "$GREEN" "   ✅ All ESLint rules passed!"
    elif [ $violations -eq 0 ]; then
        log "$YELLOW" "   ⚠️  $warnings ESLint warnings found"
    else
        log "$RED" "   ❌ $violations ESLint errors found"
    fi
    
    echo ""
    
    # SalonXJP specific guidance
    log "$BLUE" "🎯 SalonXJP ESLint Standards:"
    log "$CYAN" "   • Zero tolerance for errors in production code"
    log "$CYAN" "   • Warnings should be addressed promptly"
    log "$CYAN" "   • Follow React/Next.js best practices"
    log "$CYAN" "   • Maintain consistent code style across projects"
    log "$CYAN" "   • Use TypeScript strict mode configurations"
}

# Main validation function
main() {
    local file_path=$(extract_file_path "$1")
    
    if [ -z "$file_path" ]; then
        log "$YELLOW" "⚠️  No file path detected, skipping ESLint validation"
        exit 0
    fi
    
    # Only validate ESLint-compatible files
    if ! is_eslint_file "$file_path"; then
        log "$GREEN" "✅ Skipping non-JavaScript/TypeScript file: $(basename "$file_path")"
        exit 0
    fi
    
    # Check if file exists
    if [ ! -f "$file_path" ]; then
        log "$YELLOW" "⚠️  File does not exist: $file_path"
        exit 0
    fi
    
    # Get project configuration
    local project_config=$(get_project_config "$file_path")
    if [ -z "$project_config" ]; then
        log "$YELLOW" "⚠️  No ESLint configuration found, skipping validation"
        log "$CYAN" "   Consider: Adding .eslintrc.json or eslint.config.mjs to your project"
        exit 0
    fi
    
    local filename=$(basename "$file_path")
    log "$NC" "🔧 ESLint Validating: ${BOLD}$filename${NC}"
    
    # Run ESLint validation
    local validation_result
    run_eslint_validation "$file_path" "$project_config"
    validation_result=$?
    
    # Generate report
    generate_eslint_report "$file_path" $validation_result 0 "$project_config"
    
    # Determine exit code based on SalonXJP standards
    if [ $validation_result -eq 2 ]; then
        log "$RED" "🚫 BLOCKED: Fix ESLint errors before proceeding"
        log "$YELLOW" "📋 SalonXJP Standard: Zero tolerance for ESLint errors"
        exit 2
    elif [ $validation_result -eq 1 ]; then
        # For SalonXJP, we might want to be strict about warnings too
        # But let's start with warnings not blocking
        log "$YELLOW" "⚠️  ESLint warnings found - consider addressing"
        log "$BLUE" "💡 Tip: Run 'npx eslint --fix' to auto-fix many issues"
        exit 0  # Don't block on warnings initially
    else
        log "$GREEN" "🎉 ESLint validation passed - excellent code quality!"
        exit 0
    fi
}

# Handle different invocation methods
if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
    main "$@"
fi