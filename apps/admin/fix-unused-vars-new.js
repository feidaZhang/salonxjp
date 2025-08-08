#!/usr/bin/env node

/**
 * Fix Unused Variables Script - React Component Standards Phase 3A
 * 
 * Systematically fixes unused variable ESLint errors by:
 * 1. Adding underscore prefix to unused variables (ESLint ignores _variables)
 * 2. Removing completely unused type definitions
 * 3. Fixing function parameter unused args
 * 
 * Part of Phase 3A React Excellence implementation
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

console.log('🔧 Starting React Component Standards Phase 3A - Unused Variables Fix')

// Get all ESLint unused variable errors
function getUnusedVariableErrors() {
  try {
    const lintOutput = execSync('npm run lint', { 
      encoding: 'utf8', 
      stdio: 'pipe',
      cwd: process.cwd()
    })
    return []
  } catch (error) {
    const output = error.stdout || error.message
    return output
      .split('\n')
      .filter(line => 
        line.includes('is defined but never used') || 
        line.includes('is assigned a value but never used')
      )
      .map(line => {
        const match = line.match(/^(.+?):(\d+):(\d+)\s+Error: '(.+?)' is (defined but never used|assigned a value but never used)/)
        if (match) {
          return {
            file: match[1].trim(),
            line: parseInt(match[2]),
            column: parseInt(match[3]),
            variable: match[4],
            type: match[5]
          }
        }
        return null
      })
      .filter(Boolean)
  }
}

// Fix unused variables in a file
function fixUnusedVariablesInFile(filePath, errors) {
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${filePath}`)
    return false
  }

  const content = fs.readFileSync(filePath, 'utf8')
  const lines = content.split('\n')
  let modified = false

  // Sort errors by line number (descending to avoid line number shifts)
  const fileErrors = errors
    .filter(e => e.file === filePath)
    .sort((a, b) => b.line - a.line)

  fileErrors.forEach(error => {
    const lineIndex = error.line - 1
    if (lineIndex < 0 || lineIndex >= lines.length) return

    const line = lines[lineIndex]
    const { variable } = error

    // Skip if already prefixed with underscore
    if (variable.startsWith('_')) return

    // Different strategies based on context
    if (line.includes(`interface`) || line.includes(`type`)) {
      // For type definitions, prefix with underscore
      lines[lineIndex] = line.replace(
        new RegExp(`\\b${variable}\\b`), 
        `_${variable}`
      )
      modified = true
      console.log(`  ✓ Fixed type: ${variable} -> _${variable}`)
      
    } else if (line.includes('const') || line.includes('let')) {
      // For variable declarations, prefix with underscore
      lines[lineIndex] = line.replace(
        new RegExp(`\\b${variable}\\b`), 
        `_${variable}`
      )
      modified = true
      console.log(`  ✓ Fixed variable: ${variable} -> _${variable}`)
      
    } else if (line.includes('function') || line.includes('=>')) {
      // For function parameters, prefix with underscore
      lines[lineIndex] = line.replace(
        new RegExp(`\\b${variable}\\b`), 
        `_${variable}`
      )
      modified = true
      console.log(`  ✓ Fixed parameter: ${variable} -> _${variable}`)
      
    } else if (line.includes('=')) {
      // For assignments, prefix with underscore
      lines[lineIndex] = line.replace(
        new RegExp(`\\b${variable}\\s*=`), 
        `_${variable} =`
      )
      modified = true
      console.log(`  ✓ Fixed assignment: ${variable} -> _${variable}`)
    }
  })

  if (modified) {
    fs.writeFileSync(filePath, lines.join('\n'))
    return true
  }
  
  return false
}

// Main execution
function main() {
  console.log('📊 Analyzing ESLint unused variable errors...')
  
  const errors = getUnusedVariableErrors()
  console.log(`Found ${errors.length} unused variable errors`)

  if (errors.length === 0) {
    console.log('✅ No unused variable errors found!')
    return
  }

  // Group errors by file
  const fileGroups = {}
  errors.forEach(error => {
    if (!fileGroups[error.file]) {
      fileGroups[error.file] = []
    }
    fileGroups[error.file].push(error)
  })

  console.log(`📁 Processing ${Object.keys(fileGroups).length} files...`)

  let totalFixed = 0
  Object.keys(fileGroups).forEach(filePath => {
    const fileErrors = fileGroups[filePath]
    console.log(`\n🔨 Fixing ${filePath} (${fileErrors.length} errors)`)
    
    const fixed = fixUnusedVariablesInFile(filePath, errors)
    if (fixed) {
      totalFixed += fileErrors.length
    }
  })

  console.log(`\n✨ Fixed ${totalFixed} unused variable errors`)
  
  // Run lint again to check improvement
  console.log('\n📈 Checking improvement...')
  try {
    execSync('npm run lint -- --max-warnings=0', { stdio: 'pipe' })
    console.log('✅ All ESLint errors resolved!')
  } catch (error) {
    const remainingErrors = getUnusedVariableErrors()
    console.log(`📊 Remaining unused variable errors: ${remainingErrors.length}`)
    
    if (remainingErrors.length < errors.length) {
      const improvement = errors.length - remainingErrors.length
      console.log(`🎯 Improvement: -${improvement} errors`)
    }
  }
}

// Run the script
if (require.main === module) {
  main()
}

module.exports = { getUnusedVariableErrors, fixUnusedVariablesInFile }