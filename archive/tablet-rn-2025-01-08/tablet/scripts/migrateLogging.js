#!/usr/bin/env node

/**
 * Automated Console.log Migration Script
 * 
 * Helps identify and suggest replacements for remaining console statements
 * Provides structured migration recommendations with Japanese cultural compliance
 */

const fs = require('fs')
const path = require('path')

// Context detection patterns
const contextPatterns = [
  { pattern: /auth|login|logout|session/i, context: 'AUTH', logger: 'authLog' },
  { pattern: /pos|payment|transaction|checkout/i, context: 'POS', logger: 'posLog' },
  { pattern: /inventory|stock|product/i, context: 'INVENTORY', logger: 'inventoryLog' },
  { pattern: /client|customer|お客様/i, context: 'CLIENT', logger: 'clientLog' },
  { pattern: /appointment|予約|booking/i, context: 'APPOINTMENT', logger: 'systemLog' },
  { pattern: /cash|drawer|現金/i, context: 'CASH_DRAWER', logger: 'cashDrawerLog' },
  { pattern: /security|セキュリティ|threat/i, context: 'SECURITY', logger: 'securityLog' },
  { pattern: /performance|memory|speed/i, context: 'PERFORMANCE', logger: 'performanceLog' },
  { pattern: /offline|sync|queue/i, context: 'OFFLINE', logger: 'offlineLog' },
  { pattern: /dashboard|ダッシュボード/i, context: 'DASHBOARD', logger: 'dashboardLog' },
  { pattern: /receipt|レシート|email/i, context: 'RECEIPT', logger: 'systemLog' },
  { pattern: /system|startup|shutdown/i, context: 'SYSTEM', logger: 'systemLog' }
]

// Japanese error message mappings
const errorMessages = {
  'failed': '失敗しました',
  'error': 'エラーが発生しました', 
  'not found': '見つかりません',
  'invalid': '無効です',
  'unauthorized': '認証されていません',
  'timeout': 'タイムアウトしました',
  'network': 'ネットワークエラーです',
  'database': 'データベースエラーです',
  'validation': '検証エラーです'
}

function detectContext(message, filename) {
  const searchText = `${message} ${filename}`.toLowerCase()
  
  for (const { pattern, context, logger } of contextPatterns) {
    if (pattern.test(searchText)) {
      return { context, logger }
    }
  }
  
  return { context: 'SYSTEM', logger: 'systemLog' }
}

function translateToJapanese(message) {
  let japanese = message
  
  for (const [english, japaneseTranslation] of Object.entries(errorMessages)) {
    if (message.toLowerCase().includes(english)) {
      // Create culturally appropriate Japanese message
      return `申し訳ございません、${japaneseTranslation}`
    }
  }
  
  return `システム情報: ${message}`
}

function analyzeFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  const lines = content.split('\n')
  const consoleStatements = []
  
  lines.forEach((line, index) => {
    const trimmedLine = line.trim()
    
    // Match console statements
    const consoleMatch = trimmedLine.match(/console\.(log|error|warn|info|debug)\s*\(\s*['"`]([^'"`]+)['"`]/)
    
    if (consoleMatch) {
      const [, level, message] = consoleMatch
      const { context, logger } = detectContext(message, path.basename(filePath))
      const japaneseMessage = translateToJapanese(message)
      
      consoleStatements.push({
        line: index + 1,
        original: trimmedLine,
        level,
        message,
        context,
        logger,
        japaneseMessage,
        suggested: generateSuggestion(level, logger, japaneseMessage, message)
      })
    }
  })
  
  return consoleStatements
}

function generateSuggestion(level, logger, japaneseMessage, originalMessage) {
  const methodMap = {
    'log': 'info',
    'error': 'error', 
    'warn': 'warn',
    'info': 'info',
    'debug': 'info'
  }
  
  const method = methodMap[level] || 'info'
  
  if (level === 'error') {
    return `await ${logger}.${method}('${japaneseMessage}', error instanceof Error ? error : new Error(String(error)), {
        operationType: '${originalMessage.toLowerCase().replace(/\s+/g, '_')}',
        // Add relevant metadata here
      })`
  } else {
    return `await ${logger}.${method}('${japaneseMessage}', {
        // Add relevant metadata here
      })`
  }
}

function generateMigrationReport() {
  const srcPath = path.join(__dirname, '../src')
  const report = {
    totalFiles: 0,
    totalStatements: 0,
    fileAnalysis: {},
    summary: {
      byContext: {},
      byLevel: {},
      byLogger: {}
    }
  }
  
  function analyzeDirectory(dirPath) {
    const items = fs.readdirSync(dirPath)
    
    items.forEach(item => {
      const itemPath = path.join(dirPath, item)
      const stat = fs.statSync(itemPath)
      
      if (stat.isDirectory()) {
        analyzeDirectory(itemPath)
      } else if (item.endsWith('.ts') || item.endsWith('.tsx')) {
        const statements = analyzeFile(itemPath)
        
        if (statements.length > 0) {
          const relativePath = path.relative(srcPath, itemPath)
          report.fileAnalysis[relativePath] = statements
          report.totalFiles++
          report.totalStatements += statements.length
          
          // Update summaries
          statements.forEach(stmt => {
            report.summary.byContext[stmt.context] = (report.summary.byContext[stmt.context] || 0) + 1
            report.summary.byLevel[stmt.level] = (report.summary.byLevel[stmt.level] || 0) + 1
            report.summary.byLogger[stmt.logger] = (report.summary.byLogger[stmt.logger] || 0) + 1
          })
        }
      }
    })
  }
  
  analyzeDirectory(srcPath)
  return report
}

function generateMigrationOutput(report) {
  console.log('='.repeat(80))
  console.log('SALONX TABLET - CONSOLE LOGGING MIGRATION ANALYSIS')
  console.log('='.repeat(80))
  console.log()
  
  console.log('📊 SUMMARY STATISTICS')
  console.log('-'.repeat(40))
  console.log(`Total files with console statements: ${report.totalFiles}`)
  console.log(`Total console statements found: ${report.totalStatements}`)
  console.log()
  
  console.log('📈 BY CONTEXT DISTRIBUTION')
  console.log('-'.repeat(40))
  Object.entries(report.summary.byContext)
    .sort(([,a], [,b]) => b - a)
    .forEach(([context, count]) => {
      console.log(`${context.padEnd(15)} ${count.toString().padStart(3)} statements`)
    })
  console.log()
  
  console.log('🎯 BY LOG LEVEL DISTRIBUTION')
  console.log('-'.repeat(40))
  Object.entries(report.summary.byLevel)
    .sort(([,a], [,b]) => b - a)
    .forEach(([level, count]) => {
      console.log(`${level.padEnd(10)} ${count.toString().padStart(3)} statements`)
    })
  console.log()
  
  console.log('🔧 PRIORITY MIGRATION ORDER')
  console.log('-'.repeat(40))
  Object.entries(report.fileAnalysis)
    .sort(([,a], [,b]) => b.length - a.length)
    .slice(0, 10)
    .forEach(([file, statements], index) => {
      console.log(`${(index + 1).toString().padStart(2)}. ${file.padEnd(35)} ${statements.length.toString().padStart(3)} statements`)
    })
  console.log()
  
  console.log('💡 TOP FILE DETAILED ANALYSIS')
  console.log('-'.repeat(40))
  
  const topFile = Object.entries(report.fileAnalysis)
    .sort(([,a], [,b]) => b.length - a.length)[0]
  
  if (topFile) {
    const [fileName, statements] = topFile
    console.log(`\n📄 ${fileName} (${statements.length} statements)`)
    console.log('-'.repeat(60))
    
    statements.slice(0, 5).forEach(stmt => {
      console.log(`\nLine ${stmt.line}: ${stmt.original}`)
      console.log(`Context: ${stmt.context} | Logger: ${stmt.logger}`)
      console.log(`Suggested replacement:`)
      console.log(`  ${stmt.suggested}`)
    })
    
    if (statements.length > 5) {
      console.log(`\n... and ${statements.length - 5} more statements`)
    }
  }
  
  console.log('\n' + '='.repeat(80))
  console.log('🚀 NEXT STEPS RECOMMENDATION')
  console.log('='.repeat(80))
  console.log('1. Focus on high-count files first for maximum impact')
  console.log('2. Prioritize ERROR level statements for production readiness')
  console.log('3. Ensure Japanese cultural compliance in all replacements')
  console.log('4. Add structured metadata relevant to each business context')
  console.log('5. Test logging performance on iPad hardware constraints')
  console.log()
}

// Main execution
try {
  const report = generateMigrationReport()
  generateMigrationOutput(report)
  
  // Save detailed report to file
  const reportPath = path.join(__dirname, '../CONSOLE_MIGRATION_ANALYSIS.json')
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2))
  console.log(`📋 Detailed analysis saved to: ${reportPath}`)
  
} catch (error) {
  console.error('Migration analysis failed:', error)
  process.exit(1)
}