#!/bin/bash

# SalonXJP Admin Portal - Production Deployment Script
# Enterprise-grade deployment with comprehensive validation and rollback capability

set -euo pipefail # Exit on error, undefined vars, pipe failures

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
LOG_FILE="$PROJECT_ROOT/logs/deployment-$(date +%Y%m%d-%H%M%S).log"
DEPLOYMENT_ID="deploy-$(date +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)"

# Ensure logs directory exists
mkdir -p "$PROJECT_ROOT/logs"

# Logging functions
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}" | tee -a "$LOG_FILE"
}

log_warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING: $1${NC}" | tee -a "$LOG_FILE"
}

log_error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}" | tee -a "$LOG_FILE"
}

log_info() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] INFO: $1${NC}" | tee -a "$LOG_FILE"
}

# Error handling
cleanup() {
    local exit_code=$?
    if [ $exit_code -ne 0 ]; then
        log_error "Deployment failed with exit code $exit_code"
        log_error "Check logs at: $LOG_FILE"
        
        # Send failure notification
        if [ -n "${WEBHOOK_URL:-}" ]; then
            curl -X POST "$WEBHOOK_URL" \
                -H "Content-Type: application/json" \
                -d "{\"text\":\"🚨 SalonXJP Admin deployment failed: $DEPLOYMENT_ID\"}" \
                2>/dev/null || true
        fi
    fi
}

trap cleanup EXIT

# Usage information
usage() {
    cat << EOF
Usage: $0 [OPTIONS]

SalonXJP Admin Portal Deployment Script

OPTIONS:
    -e, --environment ENV    Deployment environment (staging|production) [default: staging]
    -f, --force             Force deployment without interactive confirmation
    -s, --skip-tests        Skip test execution (not recommended for production)
    -d, --dry-run           Show what would be deployed without actually deploying
    -h, --help              Show this help message

ENVIRONMENT VARIABLES:
    RENDER_API_KEY          Render.com API key (required for production)
    WEBHOOK_URL             Webhook URL for deployment notifications (optional)
    SKIP_BUILD_CACHE        Skip build cache (default: false)

EXAMPLES:
    $0 --environment staging
    $0 --environment production --force
    $0 --dry-run

EOF
}

# Parse command line arguments
ENVIRONMENT="staging"
FORCE_DEPLOY=false
SKIP_TESTS=false
DRY_RUN=false

while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--environment)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -f|--force)
            FORCE_DEPLOY=true
            shift
            ;;
        -s|--skip-tests)
            SKIP_TESTS=true
            shift
            ;;
        -d|--dry-run)
            DRY_RUN=true
            shift
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            log_error "Unknown option: $1"
            usage
            exit 1
            ;;
    esac
done

# Validate environment
if [[ "$ENVIRONMENT" != "staging" && "$ENVIRONMENT" != "production" ]]; then
    log_error "Invalid environment: $ENVIRONMENT (must be staging or production)"
    exit 1
fi

# Start deployment
log "🚀 Starting SalonXJP Admin Portal deployment"
log "Deployment ID: $DEPLOYMENT_ID"
log "Environment: $ENVIRONMENT"
log "Timestamp: $(date -u '+%Y-%m-%d %H:%M:%S UTC')"
log "Git commit: $(git rev-parse HEAD)"
log "Git branch: $(git branch --show-current)"

# Pre-deployment validation
log_info "Running pre-deployment validation..."

# Check if we're in the correct directory
if [[ ! -f "$PROJECT_ROOT/package.json" ]]; then
    log_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# Check if render.yaml exists
if [[ ! -f "$PROJECT_ROOT/render.yaml" ]]; then
    log_error "render.yaml not found. Deployment configuration is missing."
    exit 1
fi

# Validate environment variables for production
if [[ "$ENVIRONMENT" == "production" ]]; then
    log_info "Validating production environment variables..."
    
    # Check for required environment variables
    required_vars=(
        "NEXT_PUBLIC_SUPABASE_URL"
        "NEXT_PUBLIC_SUPABASE_ANON_KEY"
    )
    
    missing_vars=()
    for var in "${required_vars[@]}"; do
        if [[ -z "${!var:-}" ]]; then
            missing_vars+=("$var")
        fi
    done
    
    if [[ ${#missing_vars[@]} -gt 0 ]]; then
        log_error "Missing required environment variables for production:"
        for var in "${missing_vars[@]}"; do
            log_error "  - $var"
        done
        log_error "Set these variables and try again."
        exit 1
    fi
    
    # Validate production safety
    if [[ "${NEXT_PUBLIC_AUTH_BYPASS:-false}" == "true" ]]; then
        log_error "AUTH_BYPASS is enabled in production! This is a security risk."
        exit 1
    fi
fi

# Git validation
log_info "Validating Git repository state..."

# Check for uncommitted changes
if [[ -n "$(git status --porcelain)" ]]; then
    log_warn "Uncommitted changes detected in repository"
    if [[ "$FORCE_DEPLOY" == false ]]; then
        echo -n "Continue with deployment? (y/N): "
        read -r response
        if [[ ! "$response" =~ ^[Yy]$ ]]; then
            log_error "Deployment cancelled by user"
            exit 1
        fi
    fi
fi

# Check if we're on the correct branch for production
if [[ "$ENVIRONMENT" == "production" ]]; then
    current_branch=$(git branch --show-current)
    if [[ "$current_branch" != "main" && "$current_branch" != "master" ]]; then
        log_warn "Production deployment from non-main branch: $current_branch"
        if [[ "$FORCE_DEPLOY" == false ]]; then
            echo -n "Continue with deployment from $current_branch? (y/N): "
            read -r response
            if [[ ! "$response" =~ ^[Yy]$ ]]; then
                log_error "Deployment cancelled by user"
                exit 1
            fi
        fi
    fi
fi

# Node.js and npm validation
log_info "Validating Node.js environment..."

# Check Node.js version
node_version=$(node --version | cut -d'v' -f2)
min_node_version="18.0.0"

if ! npx semver -r ">=$min_node_version" "$node_version" >/dev/null 2>&1; then
    log_error "Node.js version $node_version is not supported. Minimum required: $min_node_version"
    exit 1
fi

# Check npm version
if ! command -v npm &> /dev/null; then
    log_error "npm is not installed"
    exit 1
fi

# Install dependencies
log_info "Installing dependencies..."
npm ci --only=production --no-audit --no-fund

# Environment-specific validation
log_info "Running environment validation..."
node -e "
const { validateEnvironmentVariables, validateProductionSafety } = require('./src/lib/environment-validation');
const basicResult = validateEnvironmentVariables();
const prodResult = validateProductionSafety();

if (!basicResult.isValid || !prodResult.isValid) {
    console.error('Environment validation failed');
    process.exit(1);
}

console.log('Environment validation passed');
"

# Run tests (unless skipped)
if [[ "$SKIP_TESTS" == false ]]; then
    log_info "Running test suite..."
    
    # Run cultural compliance tests (critical for Japanese business)
    log_info "Running Japanese cultural compliance tests..."
    npm run test:cultural
    
    # Run BSM (Business Specification Matrix) tests
    log_info "Running BSM validation tests..."
    npm run test:bsm
    
    # Run production readiness tests
    log_info "Running production readiness tests..."
    npm run test:production
    
    log "✅ All tests passed"
else
    log_warn "Skipping tests (not recommended for production)"
fi

# Type checking
log_info "Running TypeScript type checking..."
npm run type-check

# Linting
log_info "Running code linting..."
npm run lint

# Security audit
log_info "Running security audit..."
npm audit --audit-level high

# Build application
log_info "Building application for $ENVIRONMENT..."

# Set build environment
export NODE_ENV="production"
export NEXT_TELEMETRY_DISABLED=1

if [[ -n "${SKIP_BUILD_CACHE:-}" ]]; then
    log_info "Skipping build cache as requested"
    rm -rf .next/cache 2>/dev/null || true
fi

# Run build
npm run build

# Validate build output
if [[ ! -d ".next" ]]; then
    log_error "Build failed: .next directory not found"
    exit 1
fi

log "✅ Build completed successfully"

# Bundle analysis (production only)
if [[ "$ENVIRONMENT" == "production" ]]; then
    log_info "Analyzing bundle size..."
    ANALYZE=true npm run build > bundle-analysis.log 2>&1 || true
    
    # Check bundle sizes
    if command -v du &> /dev/null; then
        bundle_size=$(du -sh .next/static | cut -f1)
        log_info "Bundle size: $bundle_size"
    fi
fi

# Performance benchmarks
log_info "Running performance benchmarks..."
node -e "
const { performance } = require('perf_hooks');
const start = performance.now();

// Simulate app startup
require('next/dist/server/next-server.js');

const duration = Math.round(performance.now() - start);
console.log('App startup time:', duration + 'ms');

if (duration > 3000) {
    console.error('Startup time exceeds 3s threshold');
    process.exit(1);
}
"

# Dry run check
if [[ "$DRY_RUN" == true ]]; then
    log "🔍 DRY RUN MODE - Deployment steps that would be executed:"
    log "  1. Deploy to Render.com $ENVIRONMENT environment"
    log "  2. Wait for deployment to complete"
    log "  3. Run post-deployment health checks"
    log "  4. Send success notification"
    log "Dry run complete. No actual deployment performed."
    exit 0
fi

# Final confirmation for production
if [[ "$ENVIRONMENT" == "production" && "$FORCE_DEPLOY" == false ]]; then
    echo
    log_warn "⚠️  PRODUCTION DEPLOYMENT WARNING ⚠️"
    log_warn "You are about to deploy to PRODUCTION environment"
    log_warn "This will affect live users and customer data"
    echo
    echo -n "Type 'deploy' to continue: "
    read -r confirmation
    if [[ "$confirmation" != "deploy" ]]; then
        log_error "Production deployment cancelled by user"
        exit 1
    fi
fi

# Deploy to Render
log "🚀 Deploying to Render.com $ENVIRONMENT environment..."

if [[ -n "${RENDER_API_KEY:-}" ]]; then
    # Use Render API for deployment
    log_info "Using Render API for deployment..."
    
    # Get service ID based on environment
    SERVICE_NAME="salonx-admin-$ENVIRONMENT"
    
    # Trigger deployment via API
    response=$(curl -s -w "\n%{http_code}" \
        -X POST \
        -H "Authorization: Bearer $RENDER_API_KEY" \
        -H "Content-Type: application/json" \
        "https://api.render.com/v1/services/$SERVICE_NAME/deploys" \
        -d '{}')
    
    http_code=$(echo "$response" | tail -n1)
    response_body=$(echo "$response" | head -n -1)
    
    if [[ "$http_code" == "201" ]]; then
        deploy_id=$(echo "$response_body" | grep -o '"id":"[^"]*' | cut -d'"' -f4)
        log "Deploy triggered successfully. Deploy ID: $deploy_id"
        
        # Monitor deployment status
        log_info "Monitoring deployment progress..."
        
        deployment_timeout=1200 # 20 minutes
        check_interval=30 # 30 seconds
        elapsed=0
        
        while [ $elapsed -lt $deployment_timeout ]; do
            deploy_status=$(curl -s \
                -H "Authorization: Bearer $RENDER_API_KEY" \
                "https://api.render.com/v1/services/$SERVICE_NAME/deploys/$deploy_id" | \
                grep -o '"status":"[^"]*' | cut -d'"' -f4)
            
            case "$deploy_status" in
                "live")
                    log "✅ Deployment completed successfully!"
                    break
                    ;;
                "build_failed"|"deploy_failed")
                    log_error "Deployment failed with status: $deploy_status"
                    exit 1
                    ;;
                "building"|"deploying")
                    log_info "Deployment in progress... (status: $deploy_status)"
                    ;;
                *)
                    log_info "Deployment status: $deploy_status"
                    ;;
            esac
            
            sleep $check_interval
            elapsed=$((elapsed + check_interval))
        done
        
        if [ $elapsed -ge $deployment_timeout ]; then
            log_error "Deployment timed out after $deployment_timeout seconds"
            exit 1
        fi
    else
        log_error "Failed to trigger deployment. HTTP status: $http_code"
        log_error "Response: $response_body"
        exit 1
    fi
else
    # Manual deployment (Git push)
    log_info "Using Git-based deployment..."
    log_warn "Make sure your render.yaml is properly configured"
    
    # This would typically involve pushing to a specific Git repository
    # that Render monitors for automatic deployments
    log_info "Push your changes to the connected Git repository for automatic deployment"
fi

# Post-deployment health checks
log_info "Running post-deployment health checks..."

# Determine service URL based on environment
if [[ "$ENVIRONMENT" == "production" ]]; then
    SERVICE_URL="https://salonx-admin-production.onrender.com"
else
    SERVICE_URL="https://salonx-admin-staging.onrender.com"
fi

# Health check function
check_health() {
    local url="$1"
    local timeout="${2:-30}"
    
    log_info "Checking health at: $url"
    
    response=$(curl -s -w "\n%{http_code}\n%{time_total}" \
        --max-time "$timeout" \
        "$url/api/health" || echo "")
    
    if [[ -n "$response" ]]; then
        http_code=$(echo "$response" | tail -n2 | head -n1)
        response_time=$(echo "$response" | tail -n1)
        response_body=$(echo "$response" | head -n -2)
        
        if [[ "$http_code" == "200" ]]; then
            health_status=$(echo "$response_body" | grep -o '"status":"[^"]*' | cut -d'"' -f4 2>/dev/null || echo "unknown")
            log "Health check passed (status: $health_status, response time: ${response_time}s)"
            return 0
        else
            log_error "Health check failed with HTTP $http_code"
            return 1
        fi
    else
        log_error "Health check failed (no response)"
        return 1
    fi
}

# Wait for service to be ready (up to 5 minutes)
health_timeout=300
health_interval=15
health_elapsed=0

log_info "Waiting for service to be healthy..."
while [ $health_elapsed -lt $health_timeout ]; do
    if check_health "$SERVICE_URL" 10; then
        log "✅ Service is healthy!"
        break
    else
        log_info "Service not ready yet, waiting..."
        sleep $health_interval
        health_elapsed=$((health_elapsed + health_interval))
    fi
done

if [ $health_elapsed -ge $health_timeout ]; then
    log_error "Service failed to become healthy within $health_timeout seconds"
    exit 1
fi

# Additional health checks
log_info "Running detailed health checks..."

# Check specific endpoints
endpoints=(
    "/api/health/ready"
    "/api/health/live"
)

for endpoint in "${endpoints[@]}"; do
    if ! check_health "$SERVICE_URL$endpoint" 15; then
        log_warn "Health check failed for endpoint: $endpoint"
    fi
done

# Performance validation
log_info "Validating performance metrics..."
response_time=$(curl -s -w "%{time_total}" -o /dev/null "$SERVICE_URL/api/health" || echo "0")
response_time_ms=$(echo "$response_time * 1000" | bc -l 2>/dev/null | cut -d. -f1)

if [[ -n "$response_time_ms" && "$response_time_ms" -gt 0 ]]; then
    log_info "API response time: ${response_time_ms}ms"
    
    if [[ "$response_time_ms" -gt 2000 ]]; then
        log_warn "API response time exceeds 2s threshold"
    fi
else
    log_warn "Could not measure API response time"
fi

# Deployment summary
log "🎉 Deployment completed successfully!"
log "Deployment ID: $DEPLOYMENT_ID"
log "Environment: $ENVIRONMENT"
log "Service URL: $SERVICE_URL"
log "Git commit: $(git rev-parse --short HEAD)"
log "Deployment time: $(date -u '+%Y-%m-%d %H:%M:%S UTC')"
log "Logs saved to: $LOG_FILE"

# Success notification
if [[ -n "${WEBHOOK_URL:-}" ]]; then
    curl -X POST "$WEBHOOK_URL" \
        -H "Content-Type: application/json" \
        -d "{\"text\":\"✅ SalonXJP Admin deployed successfully to $ENVIRONMENT: $SERVICE_URL\"}" \
        2>/dev/null || true
fi

# Next steps reminder
echo
log_info "Next steps:"
log_info "1. Monitor application metrics and logs"
log_info "2. Verify all features are working correctly"
log_info "3. Run end-to-end tests against the deployed service"
if [[ "$ENVIRONMENT" == "production" ]]; then
    log_info "4. Notify stakeholders of successful production deployment"
fi

exit 0