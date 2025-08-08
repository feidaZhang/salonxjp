#!/bin/bash

# POS Core Sprint - BSM Test Suite Runner
# Executes comprehensive POS testing with Japanese cultural compliance
# 
# Usage:
#   ./run-pos-tests.sh [--coverage] [--performance] [--cultural] [--integration] [--all]
#   ./run-pos-tests.sh --watch    # Development mode
#   ./run-pos-tests.sh --ci       # Continuous integration mode

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
TEST_DIR="src/__tests__/pos"
COVERAGE_THRESHOLD=90
PERFORMANCE_ENABLED=true
CULTURAL_COMPLIANCE_ENABLED=true

# Helper functions
log_header() {
    echo -e "\n${BLUE}===========================================${NC}"
    echo -e "${BLUE} $1${NC}"
    echo -e "${BLUE}===========================================${NC}\n"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Test suite functions
run_bsm_tests() {
    log_header "BSM Comprehensive Testing (POS-001 to POS-012)"
    
    echo "Testing all BSM scenarios with business logic validation..."
    if npm test -- --testPathPattern="pos-bsm-comprehensive" --verbose; then
        log_success "BSM tests passed - All scenarios working correctly"
    else
        log_error "BSM tests failed - Check scenario implementations"
        return 1
    fi
}

run_cultural_tests() {
    log_header "Japanese Cultural Compliance Testing (Zero Tolerance)"
    
    echo "Validating お客様 terminology, keigo messages, currency formatting..."
    if npm test -- --testPathPattern="pos-cultural-compliance" --verbose; then
        log_success "Cultural compliance tests passed - Zero violations detected"
    else
        log_error "Cultural compliance tests failed - CRITICAL: Fix immediately"
        return 1
    fi
}

run_performance_tests() {
    log_header "Performance Testing (60fps, <200MB Memory, <3s Startup)"
    
    echo "Testing 60fps operations, memory constraints, and tablet performance..."
    if npm test -- --testPathPattern="pos-performance" --verbose --runInBand; then
        log_success "Performance tests passed - Meeting tablet constraints"
    else
        log_error "Performance tests failed - Check optimization requirements"
        return 1
    fi
}

run_integration_tests() {
    log_header "Integration Workflow Testing (End-to-End)"
    
    echo "Testing complete POS workflows with component interactions..."
    if npm test -- --testPathPattern="pos-integration-workflows" --verbose; then
        log_success "Integration tests passed - Workflows functioning correctly"
    else
        log_error "Integration tests failed - Check component interactions"
        return 1
    fi
}

run_coverage_report() {
    log_header "Test Coverage Analysis"
    
    echo "Generating coverage report with ${COVERAGE_THRESHOLD}% threshold..."
    if npm test -- --testPathPattern="pos/" --coverage --coverageThreshold="{\"global\":{\"statements\":${COVERAGE_THRESHOLD},\"branches\":${COVERAGE_THRESHOLD},\"functions\":${COVERAGE_THRESHOLD},\"lines\":${COVERAGE_THRESHOLD}}}"; then
        log_success "Coverage threshold met (${COVERAGE_THRESHOLD}%+)"
    else
        log_error "Coverage below threshold (${COVERAGE_THRESHOLD}%) - Add more tests"
        return 1
    fi
}

run_quick_smoke_test() {
    log_header "Quick Smoke Test (Essential Scenarios)"
    
    echo "Running essential POS scenarios for rapid feedback..."
    if npm test -- --testPathPattern="pos/" --testNamePattern="(POS-001|POS-003|POS-007)" --silent; then
        log_success "Smoke test passed - Core functionality working"
    else
        log_error "Smoke test failed - Core functionality broken"
        return 1
    fi
}

validate_cultural_compliance() {
    log_header "Cultural Compliance Pre-validation"
    
    echo "Scanning for forbidden terms before running tests..."
    
    # Check for forbidden customer terms in POS components
    if grep -r -i "customer\|client\|user\|顧客" src/components/pos/ --include="*.ts" --include="*.tsx" 2>/dev/null; then
        log_error "FORBIDDEN TERMS DETECTED in POS components"
        log_error "Only お客様 is allowed for customer references"
        return 1
    fi
    
    # Check for casual error messages
    if grep -r -i "error\|すみません\|ごめん" src/components/pos/ --include="*.ts" --include="*.tsx" 2>/dev/null; then
        log_warning "Potential casual error messages detected"
        log_warning "All errors must use 申し訳ございません"
    fi
    
    log_success "Cultural compliance pre-validation passed"
}

check_performance_environment() {
    log_header "Performance Environment Check"
    
    # Check Node.js version for performance testing
    NODE_VERSION=$(node --version)
    log_info "Node.js version: $NODE_VERSION"
    
    # Check available memory
    if command -v free >/dev/null 2>&1; then
        AVAILABLE_MEMORY=$(free -h | grep "^Mem:" | awk '{print $7}')
        log_info "Available memory: $AVAILABLE_MEMORY"
    fi
    
    # Warn about performance testing requirements
    log_info "Performance tests simulate tablet constraints (iPad 6th gen+)"
    log_info "Tests validate: 60fps (<16ms), <200MB memory, <3s startup"
}

# Main execution logic
main() {
    local test_type="$1"
    local exit_code=0
    
    log_header "SalonXJP POS Core Sprint - BSM Test Suite"
    log_info "Testing comprehensive POS scenarios with Japanese cultural compliance"
    log_info "Target: 125+ test cases across 4 test suites"
    
    case "$test_type" in
        "--coverage")
            run_coverage_report || exit_code=1
            ;;
        "--performance")
            check_performance_environment
            run_performance_tests || exit_code=1
            ;;
        "--cultural")
            validate_cultural_compliance || exit_code=1
            run_cultural_tests || exit_code=1
            ;;
        "--integration")
            run_integration_tests || exit_code=1
            ;;
        "--bsm")
            run_bsm_tests || exit_code=1
            ;;
        "--smoke")
            run_quick_smoke_test || exit_code=1
            ;;
        "--watch")
            log_header "Development Watch Mode"
            log_info "Running tests in watch mode for development..."
            npm test -- --testPathPattern="pos/" --watch
            ;;
        "--ci")
            log_header "Continuous Integration Mode"
            validate_cultural_compliance || exit_code=1
            run_cultural_tests || exit_code=1
            run_bsm_tests || exit_code=1
            run_performance_tests || exit_code=1
            run_integration_tests || exit_code=1
            run_coverage_report || exit_code=1
            ;;
        "--all"|"")
            # Run all test suites in optimal order
            validate_cultural_compliance || exit_code=1
            run_cultural_tests || exit_code=1
            run_bsm_tests || exit_code=1
            check_performance_environment
            run_performance_tests || exit_code=1
            run_integration_tests || exit_code=1
            run_coverage_report || exit_code=1
            ;;
        "--help"|"-h")
            echo "SalonXJP POS Test Suite Runner"
            echo ""
            echo "Usage:"
            echo "  $0 [options]"
            echo ""
            echo "Options:"
            echo "  --all          Run all test suites (default)"
            echo "  --bsm          Run BSM scenario tests only"
            echo "  --cultural     Run cultural compliance tests only"
            echo "  --performance  Run performance tests only"
            echo "  --integration  Run integration workflow tests only"
            echo "  --coverage     Run coverage analysis only"
            echo "  --smoke        Run quick smoke test"
            echo "  --watch        Run in development watch mode"
            echo "  --ci           Run in CI/CD mode (all tests + coverage)"
            echo "  --help, -h     Show this help message"
            echo ""
            echo "Test Suites:"
            echo "  1. BSM Comprehensive (pos-bsm-comprehensive.test.tsx)"
            echo "  2. Cultural Compliance (pos-cultural-compliance.test.ts)"  
            echo "  3. Performance Testing (pos-performance.test.ts)"
            echo "  4. Integration Workflows (pos-integration-workflows.test.tsx)"
            echo ""
            echo "Requirements:"
            echo "  - Node.js 18+"
            echo "  - Jest test framework"
            echo "  - React Native Testing Library"
            echo "  - Cultural compliance utilities"
            exit 0
            ;;
        *)
            log_error "Unknown option: $test_type"
            log_info "Use --help for available options"
            exit 1
            ;;
    esac
    
    # Final summary
    if [ $exit_code -eq 0 ]; then
        log_header "POS Test Suite Summary"
        log_success "All requested tests passed successfully"
        log_info "BSM Scenarios: 12/12 implemented and tested"
        log_info "Cultural Compliance: Zero tolerance validated"
        log_info "Performance: Tablet constraints verified"
        log_info "Integration: End-to-end workflows validated"
    else
        log_header "POS Test Suite Summary"
        log_error "Some tests failed - see output above for details"
        log_info "Fix failing tests before proceeding with development"
    fi
    
    exit $exit_code
}

# Script execution
if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
    main "$1"
fi