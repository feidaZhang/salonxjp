#!/bin/bash

# SalonXJP Flutter Comprehensive Validator (Mega-Hook)
# 
# This hook consolidates ALL Flutter validation concerns:
# - Performance optimization (const, ListView.builder, widget purity)
# - Architecture patterns (responsive design, Material 3, widget extraction)  
# - Japanese UI compliance (NotoSansJP fonts, text overflow)
# - Supabase integration (RLS patterns, auth, real-time sync)
# - Security validation (no sensitive data logging, encryption)
# - POS-specific patterns (tablet optimization, accessibility)
# 
# Exit codes:
# 0 - Pass (Flutter standards met)
# 2 - Block (critical Flutter violations)
# 1 - Warning (minor optimization suggestions)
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
FLUTTER_APP_PATH="$PROJECT_ROOT/apps/tablet-flutter"

echo -e "${CYAN}📱 Flutter Comprehensive Validator - SalonXJP POS Mega-Hook${NC}"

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

# Check if file is in Flutter tablet app
is_flutter_file() {
    local file_path="$1"
    
    # Must be in Flutter tablet app directory
    if [[ "$file_path" != *"/apps/tablet-flutter/"* ]]; then
        return 1
    fi
    
    # Must be a Dart file or Flutter config
    local ext="${file_path##*.}"
    case "$ext" in
        dart|yaml)
            return 0
            ;;
        *)
            return 1
            ;;
    esac
}

# 1. PERFORMANCE VALIDATION - Critical Flutter performance patterns
validate_performance() {
    local file_path="$1"
    local violations=0
    
    log "$BLUE" "⚡ Validating Flutter performance patterns..."
    
    # Check for const constructors (CRITICAL)
    if grep -q "Widget build" "$file_path" 2>/dev/null; then
        # Look for non-const widget constructors in build methods
        if grep -A 10 "Widget build" "$file_path" | grep -q -E "Text\(|Container\(|Column\(|Row\(" | grep -qv "const "; then
            log "$RED" "❌ Missing const constructors in build method"
            log "$CYAN" "   Fix: Use 'const Text()', 'const Container()', etc. for better performance"
            ((violations++))
        fi
    fi
    
    # Check for ListView vs ListView.builder (CRITICAL for large lists)
    if grep -q "ListView(" "$file_path" 2>/dev/null; then
        if ! grep -q "ListView.builder\|ListView.separated" "$file_path" 2>/dev/null; then
            log "$RED" "❌ Using ListView() instead of ListView.builder() for dynamic lists"
            log "$CYAN" "   Fix: Use ListView.builder() for better performance with large lists"
            ((violations++))
        fi
    fi
    
    # Check for build method purity (no side effects)
    if grep -A 20 "Widget build" "$file_path" | grep -q -E "setState\(|Navigator\.|print\(|debugPrint\(" 2>/dev/null; then
        log "$RED" "❌ Side effects detected in build method (setState, navigation, logging)"
        log "$CYAN" "   Fix: Move side effects to initState(), callbacks, or separate methods"
        ((violations++))
    fi
    
    # Check for proper StatelessWidget vs StatefulWidget usage
    if grep -q "class.*extends StatefulWidget" "$file_path" 2>/dev/null; then
        if ! grep -q "setState\|initState\|dispose\|didUpdateWidget" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  StatefulWidget without state management - consider StatelessWidget"
            log "$CYAN" "   Consider: Use StatelessWidget if no mutable state is needed"
        fi
    fi
    
    return $violations
}

# 2. ARCHITECTURE VALIDATION - Widget architecture and responsive design
validate_architecture() {
    local file_path="$1"
    local violations=0
    
    log "$BLUE" "🏗️ Validating Flutter architecture patterns..."
    
    # Check for hardcoded dimensions (tablet responsiveness)
    if grep -q -E "width.*[0-9]+\.0|height.*[0-9]+\.0" "$file_path" 2>/dev/null; then
        log "$RED" "❌ Hardcoded dimensions detected - not tablet responsive"
        log "$CYAN" "   Fix: Use MediaQuery.of(context).size, LayoutBuilder, or responsive packages"
        ((violations++))
    fi
    
    # Check for proper widget extraction (avoid God widgets)
    local widget_count=$(grep -c "Widget build" "$file_path" 2>/dev/null || echo "0")
    local file_size=$(wc -l < "$file_path" 2>/dev/null || echo "0")
    
    if [ "$file_size" -gt 300 ] && [ "$widget_count" -eq 1 ]; then
        log "$YELLOW" "⚠️  Large widget class (>300 lines) - consider extraction"
        log "$CYAN" "   Consider: Extract smaller widgets for better maintainability"
    fi
    
    # Check for Material Design 3 usage
    if grep -q "import 'package:flutter/material.dart'" "$file_path" 2>/dev/null; then
        if grep -q "Scaffold\|AppBar\|FloatingActionButton" "$file_path" 2>/dev/null; then
            if ! grep -q "useMaterial3.*true\|Material.*3" "$file_path" 2>/dev/null; then
                log "$YELLOW" "⚠️  Consider Material Design 3 for modern business UI"
                log "$CYAN" "   Add: useMaterial3: true in ThemeData"
            fi
        fi
    fi
    
    return $violations
}

# 3. JAPANESE UI VALIDATION - Cultural UI compliance for Flutter
validate_japanese_ui() {
    local file_path="$1"
    local violations=0
    
    log "$BLUE" "🎌 Validating Japanese UI compliance..."
    
    # Check for Japanese text with proper fonts
    if grep -q -E "Text.*[あ-ん]|Text.*[ア-ン]|Text.*[一-龯]|Text.*お客様" "$file_path" 2>/dev/null; then
        if ! grep -q "GoogleFonts.notoSansJP\|NotoSansJP\|fontFamily.*noto" "$file_path" 2>/dev/null; then
            log "$RED" "❌ Japanese text without proper font specification"
            log "$CYAN" "   Fix: Use GoogleFonts.notoSansJP() or fontFamily: 'NotoSansJP'"
            ((violations++))
        fi
    fi
    
    # Check for text overflow handling (important for Japanese)
    if grep -q "Text(" "$file_path" 2>/dev/null; then
        if ! grep -q "overflow.*TextOverflow\|maxLines\|softWrap" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  Text widgets without overflow handling"
            log "$CYAN" "   Consider: overflow: TextOverflow.ellipsis for Japanese text"
        fi
    fi
    
    # Check for proper currency display (¥ format)
    if grep -q "¥\|JPY\|currency" "$file_path" 2>/dev/null; then
        log "$GREEN" "✅ Found Japanese currency formatting"
    fi
    
    # Check for date formatting patterns
    if grep -q -E "\d+年\d+月\d+日|DateTime|DateFormat" "$file_path" 2>/dev/null; then
        if grep -q "DateFormat" "$file_path" && ! grep -q "ja_JP" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  Date formatting without Japanese locale"
            log "$CYAN" "   Consider: DateFormat.yMMMd('ja_JP')"
        fi
    fi
    
    return $violations
}

# 4. SUPABASE INTEGRATION VALIDATION - Backend patterns and RLS
validate_supabase_integration() {
    local file_path="$1"
    local violations=0
    
    log "$BLUE" "🔌 Validating Supabase integration patterns..."
    
    # Check for manual salon_id filtering (should use RLS)
    if grep -q "supabase.*from.*select" "$file_path" 2>/dev/null; then
        if grep -q "eq.*salon_id\|filter.*salon_id" "$file_path" 2>/dev/null; then
            log "$RED" "❌ Manual salon_id filtering detected - RLS should handle this"
            log "$CYAN" "   Fix: Remove manual salon_id filtering, trust RLS policies"
            ((violations++))
        fi
    fi
    
    # Check for proper error handling
    if grep -q "supabase\." "$file_path" 2>/dev/null; then
        if ! grep -q "try.*catch\|catchError\|error.*=>" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  Supabase operations without error handling"
            log "$CYAN" "   Add: try-catch blocks for network operations"
        fi
    fi
    
    # Check for real-time subscription patterns
    if grep -q "stream\|listen\|subscription" "$file_path" 2>/dev/null; then
        if ! grep -q "dispose\|cancel\|close" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  Real-time subscriptions without proper disposal"
            log "$CYAN" "   Add: Cancel subscriptions in dispose()"
        fi
    fi
    
    # Check for offline-first patterns
    if grep -q "supabase\." "$file_path" 2>/dev/null; then
        if ! grep -q "Hive\|SharedPreferences\|sqflite" "$file_path" 2>/dev/null; then
            log "$BLUE" "💡 Consider offline storage for better POS reliability"
        fi
    fi
    
    return $violations
}

# 5. SECURITY VALIDATION - POS security patterns
validate_security() {
    local file_path="$1"
    local violations=0
    
    log "$BLUE" "🔒 Validating security patterns..."
    
    # Check for sensitive data logging (CRITICAL for POS)
    if grep -q -E "print.*password|print.*card|print.*payment|debugPrint.*sensitive" "$file_path" 2>/dev/null; then
        log "$RED" "❌ CRITICAL: Sensitive data in logging statements"
        log "$CYAN" "   Fix: Remove sensitive data from logs immediately"
        ((violations++))
    fi
    
    # Check for hardcoded secrets
    if grep -q -E "password.*=.*['\"][^'\"]*['\"]|apiKey.*=.*['\"][^'\"]*['\"]|secret.*=.*['\"][^'\"]*['\"]" "$file_path" 2>/dev/null; then
        log "$RED" "❌ CRITICAL: Hardcoded credentials detected"
        log "$CYAN" "   Fix: Use environment variables or secure storage"
        ((violations++))
    fi
    
    # Check for proper input validation
    if grep -q "TextFormField\|TextEditingController" "$file_path" 2>/dev/null; then
        if ! grep -q "validator\|inputFormatters" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  Text inputs without validation"
            log "$CYAN" "   Add: validator functions for user inputs"
        fi
    fi
    
    return $violations
}

# 6. POS-SPECIFIC VALIDATION - Tablet and business user optimizations
validate_pos_patterns() {
    local file_path="$1"
    local violations=0
    
    log "$BLUE" "🏪 Validating POS-specific patterns..."
    
    # Check for proper touch target sizes (business users need large targets)
    if grep -q -E "GestureDetector|InkWell|ElevatedButton|TextButton" "$file_path" 2>/dev/null; then
        if ! grep -q -E "minWidth.*48|minimumSize.*44|padding.*16" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  Interactive elements may need larger touch targets for business users"
            log "$CYAN" "   Consider: Minimum 44pt touch targets for salon staff"
        fi
    fi
    
    # Check for accessibility (important for business users)
    if grep -q -E "Text|Button|Icon" "$file_path" 2>/dev/null; then
        if ! grep -q "semanticsLabel\|Semantics" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  UI elements without accessibility labels"
            log "$CYAN" "   Add: semanticsLabel for screen readers"
        fi
    fi
    
    # Check for landscape/portrait optimization
    if grep -q "Scaffold\|AppBar" "$file_path" 2>/dev/null; then
        if ! grep -q "OrientationBuilder\|MediaQuery.*orientation" "$file_path" 2>/dev/null; then
            log "$BLUE" "💡 Consider orientation-aware layouts for tablet usage"
        fi
    fi
    
    # Check for proper loading states (important for POS reliability)
    if grep -q "FutureBuilder\|StreamBuilder\|async.*=>" "$file_path" 2>/dev/null; then
        if ! grep -q "CircularProgressIndicator\|LinearProgressIndicator\|loading" "$file_path" 2>/dev/null; then
            log "$YELLOW" "⚠️  Async operations without loading indicators"
            log "$CYAN" "   Add: Loading states for better user experience"
        fi
    fi
    
    return $violations
}

# Generate comprehensive Flutter validation report
generate_flutter_report() {
    local file_path="$1"
    local total_violations="$2"
    local warnings="$3"
    
    log "$BLUE" "📊 Flutter Comprehensive Validation Report:"
    log "$CYAN" "   File: $(basename "$file_path")"
    log "$CYAN" "   App: SalonXJP Tablet POS"
    log "$CYAN" "   Platform: Flutter/Dart Optimization"
    
    if [ $total_violations -eq 0 ] && [ $warnings -eq 0 ]; then
        log "$GREEN" "   ✅ All Flutter validations passed!"
    elif [ $total_violations -eq 0 ]; then
        log "$YELLOW" "   ⚠️  $warnings optimization suggestions"
    else
        log "$RED" "   ❌ $total_violations critical issues, $warnings warnings"
    fi
    
    echo ""
    
    # SalonXJP specific Flutter guidance
    log "$BLUE" "🎯 SalonXJP Flutter Excellence Guidelines:"
    log "$CYAN" "   • Use const constructors everywhere for 60fps performance"
    log "$CYAN" "   • NotoSansJP font required for all Japanese text"
    log "$CYAN" "   • Trust RLS policies - no manual salon_id filtering"
    log "$CYAN" "   • Minimum 44pt touch targets for salon staff"
    log "$CYAN" "   • Offline-first with Hive for POS reliability"
    log "$CYAN" "   • Never log sensitive payment data"
}

# Main validation function
main() {
    local file_path=$(extract_file_path "$1")
    
    if [ -z "$file_path" ]; then
        log "$YELLOW" "⚠️  No file path detected, skipping Flutter validation"
        exit 0
    fi
    
    # Only validate Flutter files in tablet app
    if ! is_flutter_file "$file_path"; then
        log "$GREEN" "✅ Skipping non-Flutter file: $(basename "$file_path")"
        exit 0
    fi
    
    # Check if file exists
    if [ ! -f "$file_path" ]; then
        log "$YELLOW" "⚠️  File does not exist: $file_path"
        exit 0
    fi
    
    local filename=$(basename "$file_path")
    log "$NC" "📱 Validating Flutter: ${BOLD}$filename${NC}"
    
    # Run ALL Flutter validations (mega-hook approach)
    local total_violations=0
    local warnings=0
    
    # Critical validations that can block
    validate_performance "$file_path"
    total_violations=$((total_violations + $?))
    
    validate_architecture "$file_path"
    violations_arch=$?
    if [ $violations_arch -gt 0 ]; then
        total_violations=$((total_violations + violations_arch))
    fi
    
    validate_japanese_ui "$file_path"
    violations_ui=$?
    if [ $violations_ui -gt 0 ]; then
        total_violations=$((total_violations + violations_ui))
    fi
    
    validate_supabase_integration "$file_path"
    violations_supabase=$?
    if [ $violations_supabase -gt 0 ]; then
        total_violations=$((total_violations + violations_supabase))
    fi
    
    validate_security "$file_path"
    violations_security=$?
    if [ $violations_security -gt 0 ]; then
        total_violations=$((total_violations + violations_security))
    fi
    
    # Warning-level validations
    validate_pos_patterns "$file_path"
    warnings=$((warnings + $?))
    
    # Generate comprehensive report
    generate_flutter_report "$file_path" $total_violations $warnings
    
    # Determine exit code
    if [ $total_violations -gt 0 ]; then
        log "$RED" "🚫 BLOCKED: Fix critical Flutter issues before proceeding"
        log "$YELLOW" "📋 SalonXJP Standard: Flutter excellence is mandatory for POS reliability"
        exit 2
    elif [ $warnings -gt 0 ]; then
        log "$YELLOW" "⚠️  Flutter optimizations recommended for better POS experience"
        log "$BLUE" "💡 Consider implementing suggestions for salon staff UX"
        exit 1
    else
        log "$GREEN" "🎉 Flutter validation passed - excellent POS optimization!"
        log "$CYAN" "🏆 Ready for professional salon deployment!"
        exit 0
    fi
}

# Handle different invocation methods
if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
    main "$@"
fi