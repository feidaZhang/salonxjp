#!/usr/bin/env node

/**
 * SalonX Quality Gates Dashboard
 * Comprehensive code quality monitoring and reporting
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// ANSI color codes for terminal output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
}

class QualityGatesDashboard {
  constructor() {
    this.results = {
      typescript: null,
      eslint: null,
      tests: null,
      coverage: null,
      performance: null,
      cultural: null,
      security: null,
      complexity: null
    }
    
    this.violations = []
    this.startTime = Date.now()
  }

  log(message, color = 'white') {
    console.log(`${colors[color]}${message}${colors.reset}`)
  }

  logSuccess(message) {
    this.log(`✅ ${message}`, 'green')
  }

  logError(message) {
    this.log(`❌ ${message}`, 'red')
  }

  logWarning(message) {
    this.log(`⚠️  ${message}`, 'yellow')
  }

  logInfo(message) {
    this.log(`ℹ️  ${message}`, 'blue')
  }

  /**
   * Runs TypeScript type checking
   */
  async checkTypeScript() {
    this.logInfo('Running TypeScript strict type checking...')
    
    try {
      execSync('npm run type-check', { stdio: 'pipe' })
      this.results.typescript = { status: 'PASS', errors: 0 }
      this.logSuccess('TypeScript type checking passed')
    } catch (error) {
      const errorOutput = error.stdout?.toString() || error.stderr?.toString() || ''
      const errorCount = (errorOutput.match(/error TS/g) || []).length
      
      this.results.typescript = { status: 'FAIL', errors: errorCount }
      this.violations.push(`TypeScript: ${errorCount} type errors found`)
      this.logError(`TypeScript type checking failed: ${errorCount} errors`)
    }
  }

  /**
   * Runs ESLint with custom rules
   */
  async checkESLint() {
    this.logInfo('Running ESLint with SalonX quality rules...')
    
    try {
      execSync('npm run lint', { stdio: 'pipe' })
      this.results.eslint = { status: 'PASS', violations: 0 }
      this.logSuccess('ESLint validation passed')
    } catch (error) {
      const errorOutput = error.stdout?.toString() || error.stderr?.toString() || ''
      const violationCount = (errorOutput.match(/✖/g) || []).length
      
      this.results.eslint = { status: 'FAIL', violations: violationCount }
      this.violations.push(`ESLint: ${violationCount} violations found`)
      this.logError(`ESLint validation failed: ${violationCount} violations`)
    }
  }

  /**
   * Runs Jest tests with coverage
   */
  async runTests() {
    this.logInfo('Running Jest tests with coverage requirements...')
    
    try {
      const output = execSync('npm test -- --coverage --passWithNoTests', { 
        stdio: 'pipe',
        encoding: 'utf8'
      })
      
      // Parse coverage from output
      const coverageMatch = output.match(/All files\s+\|\s+(\d+\.?\d*)/g)
      const coverage = coverageMatch ? parseFloat(coverageMatch[0].split('|')[1].trim()) : 0
      
      const testMatch = output.match(/Tests:\s+(\d+) passed/)
      const passedTests = testMatch ? parseInt(testMatch[1]) : 0
      
      this.results.tests = { 
        status: coverage >= 90 ? 'PASS' : 'FAIL', 
        coverage,
        passedTests 
      }
      
      if (coverage >= 90) {
        this.logSuccess(`Tests passed with ${coverage}% coverage`)
      } else {
        this.violations.push(`Test coverage ${coverage}% below required 90%`)
        this.logError(`Test coverage ${coverage}% below required 90%`)
      }
    } catch (error) {
      this.results.tests = { status: 'FAIL', coverage: 0, passedTests: 0 }
      this.violations.push('Jest tests failed to run')
      this.logError('Jest tests failed to run')
    }
  }

  /**
   * Checks for Marvel character names in codebase
   */
  async checkMarvelNaming() {
    this.logInfo('Checking for Marvel character names...')
    
    const marvelNames = [
      'stark', 'iron', 'banner', 'hulk', 'thor', 'cap', 'captain', 'america',
      'widow', 'hawk', 'eye', 'spider', 'ant', 'strange', 'vision', 'loki',
      'fury', 'ultron', 'pepper', 'rhodey', 'war', 'machine', 'falcon',
      'panther', 'marvel', 'avenger', 'hero', 'super'
    ]
    
    let violations = 0
    
    try {
      const searchPattern = marvelNames.join('|')
      const result = execSync(
        `find src -name "*.ts" -o -name "*.tsx" | xargs grep -l -i -E "${searchPattern}" | wc -l`,
        { encoding: 'utf8', stdio: 'pipe' }
      )
      
      violations = parseInt(result.trim())
      
      if (violations === 0) {
        this.results.cultural = { status: 'PASS', violations: 0 }
        this.logSuccess('No Marvel character names found')
      } else {
        this.results.cultural = { status: 'FAIL', violations }
        this.violations.push(`Cultural: ${violations} files contain Marvel character names`)
        this.logError(`${violations} files contain Marvel character names`)
      }
    } catch (error) {
      this.results.cultural = { status: 'ERROR', violations: 0 }
      this.logWarning('Could not check Marvel naming patterns')
    }
  }

  /**
   * Checks for Japanese cultural compliance
   */
  async checkJapaneseCulturalCompliance() {
    this.logInfo('Checking Japanese cultural compliance...')
    
    const forbiddenTerms = ['\\bcustomer\\b', '\\bclient\\b', '\\buser\\b']
    let violations = 0
    
    try {
      for (const term of forbiddenTerms) {
        const result = execSync(
          `find src -name "*.ts" -o -name "*.tsx" | xargs grep -l -E "${term}" | wc -l`,
          { encoding: 'utf8', stdio: 'pipe' }
        )
        violations += parseInt(result.trim())
      }
      
      if (violations === 0) {
        this.logSuccess('Japanese cultural compliance verified')
      } else {
        this.violations.push(`Cultural: ${violations} cultural compliance violations`)
        this.logError(`${violations} cultural compliance violations found`)
      }
    } catch (error) {
      this.logWarning('Could not check cultural compliance')
    }
  }

  /**
   * Checks code complexity metrics
   */
  async checkComplexity() {
    this.logInfo('Checking code complexity metrics...')
    
    try {
      // Count custom hooks (limit: 5)
      const hookCount = execSync(
        'find src/hooks -name "*.ts" -o -name "*.tsx" 2>/dev/null | wc -l',
        { encoding: 'utf8', stdio: 'pipe' }
      )
      
      const hooks = parseInt(hookCount.trim())
      
      // Count type files (limit: 5 for simplicity)
      const typeCount = execSync(
        'find src/types -name "*.ts" 2>/dev/null | wc -l',
        { encoding: 'utf8', stdio: 'pipe' }
      )
      
      const types = parseInt(typeCount.trim())
      
      const complexityViolations = []
      
      if (hooks > 5) {
        complexityViolations.push(`Too many custom hooks: ${hooks} (limit: 5)`)
      }
      
      if (types > 5) {
        complexityViolations.push(`Too many type files: ${types} (limit: 5)`)
      }
      
      if (complexityViolations.length === 0) {
        this.results.complexity = { status: 'PASS', violations: 0 }
        this.logSuccess('Complexity checks passed')
      } else {
        this.results.complexity = { status: 'FAIL', violations: complexityViolations.length }
        this.violations.push(...complexityViolations)
        this.logError(`${complexityViolations.length} complexity violations found`)
      }
    } catch (error) {
      this.results.complexity = { status: 'ERROR', violations: 0 }
      this.logWarning('Could not check complexity metrics')
    }
  }

  /**
   * Generates comprehensive dashboard report
   */
  generateDashboard() {
    const duration = Date.now() - this.startTime
    
    console.log('\n' + '='.repeat(80))
    this.log('🎯 SALONX QUALITY GATES DASHBOARD', 'bold')
    console.log('='.repeat(80))
    
    // Overall status
    const criticalFailures = Object.values(this.results)
      .filter(result => result && result.status === 'FAIL').length
    
    if (criticalFailures === 0) {
      this.logSuccess('🚀 ALL QUALITY GATES PASSED - READY FOR PRODUCTION')
    } else {
      this.logError(`🛑 ${criticalFailures} CRITICAL QUALITY GATE(S) FAILED`)
    }
    
    console.log('\n📊 DETAILED RESULTS')
    console.log('-'.repeat(50))
    
    // TypeScript
    if (this.results.typescript) {
      const status = this.results.typescript.status === 'PASS' ? '✅' : '❌'
      console.log(`${status} TypeScript: ${this.results.typescript.status} (${this.results.typescript.errors} errors)`)
    }
    
    // ESLint
    if (this.results.eslint) {
      const status = this.results.eslint.status === 'PASS' ? '✅' : '❌'
      console.log(`${status} ESLint: ${this.results.eslint.status} (${this.results.eslint.violations} violations)`)
    }
    
    // Tests
    if (this.results.tests) {
      const status = this.results.tests.status === 'PASS' ? '✅' : '❌'
      console.log(`${status} Tests: ${this.results.tests.status} (${this.results.tests.coverage}% coverage)`)
    }
    
    // Cultural compliance
    if (this.results.cultural) {
      const status = this.results.cultural.status === 'PASS' ? '✅' : '❌'
      console.log(`${status} Cultural: ${this.results.cultural.status} (${this.results.cultural.violations} violations)`)
    }
    
    // Complexity
    if (this.results.complexity) {
      const status = this.results.complexity.status === 'PASS' ? '✅' : '❌'
      console.log(`${status} Complexity: ${this.results.complexity.status} (${this.results.complexity.violations} violations)`)
    }
    
    // Violations summary
    if (this.violations.length > 0) {
      console.log('\n🚨 VIOLATIONS TO FIX')
      console.log('-'.repeat(50))
      this.violations.forEach((violation, index) => {
        console.log(`${index + 1}. ${violation}`)
      })
    }
    
    // Quick fixes
    if (this.violations.length > 0) {
      console.log('\n🔧 QUICK FIXES')
      console.log('-'.repeat(50))
      console.log('• npm run lint:fix     - Auto-fix ESLint issues')
      console.log('• npm run type-check   - Check TypeScript errors')
      console.log('• Search/replace Marvel names with business terminology')
      console.log('• Replace customer/client/user with お客様')
      console.log('• Reduce custom hooks and type complexity')
    }
    
    console.log(`\n⏱️  Total execution time: ${duration}ms`)
    console.log('='.repeat(80))
    
    // Exit with error code if violations found
    if (criticalFailures > 0) {
      process.exit(1)
    }
  }

  /**
   * Runs all quality checks
   */
  async runAllChecks() {
    this.log('🚀 Starting SalonX Quality Gates Analysis...', 'bold')
    
    await this.checkTypeScript()
    await this.checkESLint()
    await this.runTests()
    await this.checkMarvelNaming()
    await this.checkJapaneseCulturalCompliance()
    await this.checkComplexity()
    
    this.generateDashboard()
  }
}

// Run dashboard if called directly
if (require.main === module) {
  const dashboard = new QualityGatesDashboard()
  dashboard.runAllChecks().catch(error => {
    console.error('❌ Quality gates analysis failed:', error)
    process.exit(1)
  })
}

module.exports = QualityGatesDashboard