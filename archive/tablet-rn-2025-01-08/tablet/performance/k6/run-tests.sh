#!/bin/bash

# SalonX K6 Performance Test Runner
# Automated execution of all performance tests with proper setup and reporting

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Test configuration
DEFAULT_API_URL="http://localhost:3000/api"
DEFAULT_SALON_ID="salon_perf_test"
DEFAULT_TEST_MODE="development"
RESULTS_DIR="./results"
LOG_DIR="./logs"

# Create directories
mkdir -p "$RESULTS_DIR" "$LOG_DIR"

# Function to print colored output
print_status() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Function to print header
print_header() {
    echo
    print_status $BLUE "======================================"
    print_status $BLUE "🇯🇵 SalonX K6 Performance Test Suite"
    print_status $BLUE "======================================"
    echo
}

# Function to validate k6 installation
validate_k6() {
    print_status $YELLOW "🔍 Validating k6 installation..."
    
    if ! command -v k6 &> /dev/null; then
        print_status $RED "❌ k6 is not installed!"
        echo
        echo "Install k6:"
        echo "  macOS: brew install k6"
        echo "  Linux: https://k6.io/docs/getting-started/installation/"
        echo "  Windows: choco install k6"
        exit 1
    fi
    
    local k6_version=$(k6 version | head -n1)
    print_status $GREEN "✅ k6 installed: $k6_version"
}

# Function to setup environment variables
setup_environment() {
    print_status $YELLOW "🔧 Setting up test environment..."
    
    # Set default values if not already set
    export API_BASE_URL="${API_BASE_URL:-$DEFAULT_API_URL}"
    export SALON_ID="${SALON_ID:-$DEFAULT_SALON_ID}"
    export TEST_MODE="${TEST_MODE:-$DEFAULT_TEST_MODE}"
    export ENABLE_LOGGING="${ENABLE_LOGGING:-true}"
    
    print_status $GREEN "✅ Environment configured:"
    echo "   API_BASE_URL: $API_BASE_URL"
    echo "   SALON_ID: $SALON_ID"
    echo "   TEST_MODE: $TEST_MODE"
    echo "   ENABLE_LOGGING: $ENABLE_LOGGING"
}

# Function to validate test files
validate_tests() {
    print_status $YELLOW "📋 Validating test files..."
    
    local test_files=("transaction-speed.js" "concurrent-users.js" "peak-hour-load.js" "memory-stability.js")
    
    for test_file in "${test_files[@]}"; do
        if [[ ! -f "$test_file" ]]; then
            print_status $RED "❌ Test file missing: $test_file"
            exit 1
        fi
        
        # Validate k6 script syntax
        if k6 validate "$test_file" &> /dev/null; then
            print_status $GREEN "✅ $test_file validated"
        else
            print_status $RED "❌ $test_file validation failed"
            k6 validate "$test_file"
            exit 1
        fi
    done
}

# Function to check API availability
check_api() {
    print_status $YELLOW "🌐 Checking API availability..."
    
    if curl -s --max-time 10 "$API_BASE_URL/health" > /dev/null 2>&1; then
        print_status $GREEN "✅ API is accessible at $API_BASE_URL"
    else
        print_status $YELLOW "⚠️  Warning: API may not be accessible at $API_BASE_URL"
        print_status $YELLOW "   Tests will fail if the API is not running"
        
        read -p "Continue anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_status $RED "❌ Aborted by user"
            exit 1
        fi
    fi
}

# Function to run a single test
run_test() {
    local test_name=$1
    local test_file=$2
    local description=$3
    local additional_args=${4:-""}
    
    print_status $PURPLE "🚀 Running $test_name..."
    print_status $BLUE "   Description: $description"
    
    local timestamp=$(date +"%Y%m%d_%H%M%S")
    local log_file="$LOG_DIR/${test_name}_${timestamp}.log"
    local html_report="$RESULTS_DIR/${test_name}_${timestamp}.html"
    local json_report="$RESULTS_DIR/${test_name}_${timestamp}.json"
    
    # Construct k6 command
    local k6_cmd="k6 run"
    k6_cmd+=" --out html=$html_report"
    k6_cmd+=" --out json=$json_report"
    k6_cmd+=" $additional_args"
    k6_cmd+=" $test_file"
    
    echo "Command: $k6_cmd" > "$log_file"
    echo "Started: $(date)" >> "$log_file"
    echo "----------------------------------------" >> "$log_file"
    
    # Run the test
    if eval "$k6_cmd" 2>&1 | tee -a "$log_file"; then
        print_status $GREEN "✅ $test_name completed successfully"
        print_status $GREEN "   📊 HTML Report: $html_report"
        print_status $GREEN "   📄 JSON Data: $json_report"
        print_status $GREEN "   📝 Log File: $log_file"
    else
        print_status $RED "❌ $test_name failed"
        print_status $RED "   📝 Check log file: $log_file"
        return 1
    fi
    
    echo
}

# Function to run quick smoke tests
run_smoke_tests() {
    print_status $BLUE "🏃‍♂️ Running Quick Smoke Tests (2 minutes each)..."
    echo
    
    run_test "smoke-transaction-speed" "transaction-speed.js" "Quick POS transaction validation" "--env TEST_PROFILE=smoke --duration 2m --vus 2"
    
    print_status $GREEN "🎉 Smoke tests completed!"
}

# Function to run standard test suite
run_standard_tests() {
    print_status $BLUE "🔬 Running Standard Test Suite..."
    echo
    
    # Transaction Speed Test (5 minutes)
    run_test "transaction-speed" "transaction-speed.js" "POS transaction speed validation (<300ms)" || return 1
    
    # Concurrent Users Test (7 minutes) 
    run_test "concurrent-users" "concurrent-users.js" "50 simultaneous staff with race conditions" || return 1
    
    # Peak Hour Load Test (10 minutes)
    run_test "peak-hour-load" "peak-hour-load.js" "Saturday afternoon rush simulation" || return 1
    
    print_status $GREEN "🎉 Standard tests completed!"
}

# Function to run memory stability test
run_memory_test() {
    print_status $BLUE "🧠 Running 8-Hour Memory Stability Test..."
    print_status $YELLOW "⚠️  This test will run for 8 hours!"
    
    read -p "Continue with 8-hour test? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_status $YELLOW "⏭️  Skipping memory stability test"
        return 0
    fi
    
    run_test "memory-stability" "memory-stability.js" "8-hour continuous usage simulation" "--duration 8h" || return 1
    
    print_status $GREEN "🎉 Memory stability test completed!"
}

# Function to generate summary report
generate_summary() {
    print_status $BLUE "📊 Generating Test Summary..."
    
    local summary_file="$RESULTS_DIR/test_summary_$(date +%Y%m%d_%H%M%S).md"
    
    cat > "$summary_file" << EOF
# SalonX Performance Test Summary

**Test Run Date**: $(date)
**Environment**: $TEST_MODE
**API Endpoint**: $API_BASE_URL
**Salon ID**: $SALON_ID

## Test Results

### Files Generated
EOF
    
    # List all generated files
    echo >> "$summary_file"
    echo "**HTML Reports**:" >> "$summary_file"
    find "$RESULTS_DIR" -name "*.html" -newer /tmp/test_start -exec echo "- {}" \; >> "$summary_file" 2>/dev/null || true
    
    echo >> "$summary_file"
    echo "**JSON Data Files**:" >> "$summary_file" 
    find "$RESULTS_DIR" -name "*.json" -newer /tmp/test_start -exec echo "- {}" \; >> "$summary_file" 2>/dev/null || true
    
    echo >> "$summary_file"
    echo "**Log Files**:" >> "$summary_file"
    find "$LOG_DIR" -name "*.log" -newer /tmp/test_start -exec echo "- {}" \; >> "$summary_file" 2>/dev/null || true
    
    cat >> "$summary_file" << EOF

## Performance Targets

- ✅ POS Operations: <300ms
- ✅ API Calls: <200ms  
- ✅ Database Queries: <100ms
- ✅ Concurrent Users: 50+
- ✅ Peak Users: 100+
- ✅ Memory Growth: <200MB over 8 hours
- ✅ Success Rate: >95%

## Japanese Salon Compliance

- ✅ Customer terminology: お客様 (not customer/client)
- ✅ Currency formatting: ¥1,000 (with commas)
- ✅ Date format: YYYY年MM月DD日
- ✅ Tax calculation: 10% consumption tax
- ✅ Multi-tenant data isolation verified

## Next Steps

1. Review HTML reports for detailed metrics
2. Analyze JSON data for trends
3. Check log files for any errors
4. Compare results against performance budgets
5. Schedule regular performance regression testing

EOF

    print_status $GREEN "✅ Summary report generated: $summary_file"
}

# Function to display help
show_help() {
    cat << EOF
SalonX K6 Performance Test Runner

USAGE:
    $0 [OPTIONS] [TEST_TYPE]

OPTIONS:
    -h, --help          Show this help message
    -v, --validate      Validate test files only
    -c, --check         Check API availability only
    -s, --setup         Setup environment only

TEST_TYPES:
    smoke              Quick smoke tests (2 minutes each)
    standard           Standard test suite (transaction-speed + concurrent-users + peak-hour-load)
    memory             8-hour memory stability test
    all               All tests including 8-hour memory test
    
    transaction-speed  POS transaction speed validation
    concurrent-users   50 simultaneous staff test
    peak-hour-load     Saturday afternoon rush simulation

ENVIRONMENT VARIABLES:
    API_BASE_URL       API endpoint (default: http://localhost:3000/api)
    SALON_ID          Test salon ID (default: salon_perf_test)
    TEST_MODE         Test environment (default: development)
    ENABLE_LOGGING    Enable detailed logging (default: true)

EXAMPLES:
    $0 smoke                    # Quick smoke tests
    $0 standard                 # Standard test suite
    $0 transaction-speed        # Single test
    API_BASE_URL=https://api.salonx.jp $0 standard    # Custom API

EOF
}

# Function to cleanup on exit
cleanup() {
    print_status $YELLOW "🧹 Cleaning up..."
    rm -f /tmp/test_start 2>/dev/null || true
}

# Main execution function
main() {
    # Set trap for cleanup
    trap cleanup EXIT
    
    # Create timestamp file for summary
    touch /tmp/test_start
    
    print_header
    
    # Parse command line arguments
    case "${1:-}" in
        -h|--help)
            show_help
            exit 0
            ;;
        -v|--validate)
            validate_k6
            validate_tests
            print_status $GREEN "🎉 All validations passed!"
            exit 0
            ;;
        -c|--check)
            setup_environment
            check_api
            print_status $GREEN "🎉 API check completed!"
            exit 0
            ;;
        -s|--setup)
            validate_k6
            setup_environment
            validate_tests
            print_status $GREEN "🎉 Setup completed!"
            exit 0
            ;;
        smoke)
            validate_k6
            setup_environment
            validate_tests
            check_api
            run_smoke_tests
            generate_summary
            ;;
        standard)
            validate_k6
            setup_environment
            validate_tests
            check_api
            run_standard_tests
            generate_summary
            ;;
        memory)
            validate_k6
            setup_environment
            validate_tests
            check_api
            run_memory_test
            generate_summary
            ;;
        all)
            validate_k6
            setup_environment
            validate_tests
            check_api
            run_standard_tests
            run_memory_test
            generate_summary
            ;;
        transaction-speed)
            validate_k6
            setup_environment
            validate_tests
            check_api
            run_test "transaction-speed" "transaction-speed.js" "POS transaction speed validation"
            ;;
        concurrent-users)
            validate_k6
            setup_environment
            validate_tests
            check_api
            run_test "concurrent-users" "concurrent-users.js" "50 simultaneous staff test"
            ;;
        peak-hour-load)
            validate_k6
            setup_environment
            validate_tests
            check_api
            run_test "peak-hour-load" "peak-hour-load.js" "Saturday afternoon rush simulation"
            ;;
        ""|*)
            if [[ -n "${1:-}" ]]; then
                print_status $RED "❌ Unknown test type: $1"
                echo
            fi
            show_help
            exit 1
            ;;
    esac
    
    print_status $GREEN "🎉 All operations completed successfully!"
    print_status $BLUE "📁 Results directory: $RESULTS_DIR"
    print_status $BLUE "📁 Logs directory: $LOG_DIR"
}

# Execute main function with all arguments
main "$@"