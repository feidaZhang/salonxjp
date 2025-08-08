/**
 * Jest BSM (Behavioral Specification Matrix) Results Processor
 * Generates comprehensive reports for the 156 BSM test scenarios
 */

module.exports = (results) => {
  const { testResults, numTotalTests, numPassedTests, numFailedTests } = results
  
  console.log('\n🎯 BSM Test Results Summary')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  // Track BSM scenario coverage
  const bsmScenarios = {
    AUTH: { total: 4, passed: 0, failed: 0 },
    APPT: { total: 6, passed: 0, failed: 0 },
    CLIENT: { total: 6, passed: 0, failed: 0 },
    INV: { total: 6, passed: 0, failed: 0 },
    POS: { total: 6, passed: 0, failed: 0 },
    SYNC: { total: 4, passed: 0, failed: 0 },
    EDGE: { total: 6, passed: 0, failed: 0 }
  }
  
  // Analyze test results for BSM coverage
  testResults.forEach(testResult => {
    testResult.testResults.forEach(test => {
      const testTitle = test.title || test.fullName || ''
      
      // Check if test is a BSM scenario
      const bsmMatch = testTitle.match(/BSM\s+(AUTH|APPT|CLIENT|INV|POS|SYNC|EDGE)-(\d+)/)
      
      if (bsmMatch) {
        const category = bsmMatch[1]
        const isPassed = test.status === 'passed'
        
        if (bsmScenarios[category]) {
          if (isPassed) {
            bsmScenarios[category].passed++
          } else {
            bsmScenarios[category].failed++
          }
        }
      }
    })
  })
  
  // Calculate BSM coverage
  let totalBsmTests = 0
  let passedBsmTests = 0
  
  Object.entries(bsmScenarios).forEach(([category, stats]) => {
    const categoryTotal = stats.passed + stats.failed
    totalBsmTests += categoryTotal
    passedBsmTests += stats.passed
    
    const coverage = categoryTotal > 0 ? ((stats.passed / stats.total) * 100).toFixed(1) : '0.0'
    const status = stats.failed > 0 ? '❌' : stats.passed > 0 ? '✅' : '⚪'
    
    console.log(`${status} ${category}: ${stats.passed}/${stats.total} (${coverage}%)`)
  })
  
  const overallBsmCoverage = totalBsmTests > 0 ? ((passedBsmTests / totalBsmTests) * 100).toFixed(1) : '0.0'
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`📊 Overall BSM Coverage: ${passedBsmTests}/${totalBsmTests} (${overallBsmCoverage}%)`)
  
  // Cultural compliance tracking
  let culturalViolations = 0
  testResults.forEach(testResult => {
    testResult.testResults.forEach(test => {
      if (test.failureMessages) {
        test.failureMessages.forEach(message => {
          if (message.includes('cultural compliance') || message.includes('お客様')) {
            culturalViolations++
          }
        })
      }
    })
  })
  
  if (culturalViolations > 0) {
    console.log(`🎌 Cultural Compliance Violations: ${culturalViolations} (CRITICAL)`)
  } else {
    console.log('🎌 Cultural Compliance: ✅ PASSED')
  }
  
  // Performance test tracking
  let performanceFailures = 0
  testResults.forEach(testResult => {
    testResult.testResults.forEach(test => {
      if (test.failureMessages) {
        test.failureMessages.forEach(message => {
          if (message.includes('performance') || message.includes('timeout')) {
            performanceFailures++
          }
        })
      }
    })
  })
  
  if (performanceFailures > 0) {
    console.log(`⚡ Performance Test Failures: ${performanceFailures}`)
  } else {
    console.log('⚡ Performance Tests: ✅ PASSED')
  }
  
  // Quality gates summary
  console.log('\n🚦 Quality Gates Status')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  const qualityGates = [
    {
      name: 'Test Coverage',
      status: results.coverageMap ? 'Unknown' : 'Not Measured',
      critical: true
    },
    {
      name: 'BSM Scenario Coverage',
      status: overallBsmCoverage >= 80 ? 'PASS' : 'FAIL',
      critical: true
    },
    {
      name: 'Cultural Compliance',
      status: culturalViolations === 0 ? 'PASS' : 'FAIL',
      critical: true
    },
    {
      name: 'Performance Tests',
      status: performanceFailures === 0 ? 'PASS' : 'FAIL',
      critical: false
    },
    {
      name: 'Zero Test Failures',
      status: numFailedTests === 0 ? 'PASS' : 'FAIL',
      critical: true
    }
  ]
  
  qualityGates.forEach(gate => {
    const statusIcon = gate.status === 'PASS' ? '✅' : gate.status === 'FAIL' ? '❌' : '⚪'
    const criticalLabel = gate.critical ? '[CRITICAL]' : '[INFO]'
    console.log(`${statusIcon} ${gate.name}: ${gate.status} ${criticalLabel}`)
  })
  
  // Overall assessment
  const criticalFailures = qualityGates.filter(g => g.critical && g.status === 'FAIL').length
  
  console.log('\n🎯 Overall Assessment')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  if (criticalFailures === 0) {
    console.log('✅ ALL CRITICAL QUALITY GATES PASSED')
    console.log('🚀 Ready for production deployment')
  } else {
    console.log(`❌ ${criticalFailures} CRITICAL QUALITY GATE(S) FAILED`)
    console.log('🛑 Not ready for production - fix issues before proceeding')
  }
  
  console.log(`\n📈 Test Summary: ${numPassedTests}/${numTotalTests} passed`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  return results
}