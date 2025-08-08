#!/usr/bin/env node

/**
 * TruthGuardian Core Monitoring System
 *
 * Comprehensive AI oversight architecture designed to prevent fabrication in AI-assisted
 * software development. Built in response to the SalonXJP testing fabrication crisis.
 *
 * This system provides:
 * - Real-time pattern detection for fabrication signatures
 * - Execution validation ensuring tests actually test business logic
 * - Cross-validation preventing parallel agent coordination failures
 * - Multi-level alerting with automatic escalation
 * - Evidence-based validation requiring proof for all claims
 *
 * Usage: node truthguardian-core.js [options]
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const crypto = require("crypto");

/**
 * Core TruthGuardian Architecture
 */
class TruthGuardianCore {
  constructor(config = {}) {
    this.config = {
      monitoring: {
        enabled: true,
        alertLevel: "WARNING",
        scanInterval: 5000,
        patternUpdateInterval: 300000,
      },
      detection: {
        fabricationThreshold: 0.1, // Very sensitive
        similarityThreshold: 0.6,
        mockUsageThreshold: 20, // 20% max
        anyTypeThreshold: 0, // Zero tolerance
      },
      ...config,
    };

    this.patternDetector = new FabricationPatternDetector();
    this.executionValidator = new ExecutionValidator();
    this.crossValidator = new CrossValidationModule();
    this.alertSystem = new AlertSystem();
    this.evidenceManager = new EvidenceManager();

    this.isMonitoring = false;
    this.lastScanTime = null;
    this.violationHistory = [];
  }

  /**
   * Start TruthGuardian monitoring
   */
  startMonitoring() {
    if (this.isMonitoring) {
      console.log("TruthGuardian already monitoring...");
      return;
    }

    console.log("🛡️ Starting TruthGuardian monitoring...");
    this.isMonitoring = true;
    this.lastScanTime = Date.now();

    // Start continuous monitoring
    this.monitoringInterval = setInterval(() => {
      this.performMonitoringCycle();
    }, this.config.monitoring.scanInterval);

    console.log(
      `✅ TruthGuardian monitoring active (scan interval: ${this.config.monitoring.scanInterval}ms)`,
    );
  }

  /**
   * Stop TruthGuardian monitoring
   */
  stopMonitoring() {
    if (!this.isMonitoring) {
      return;
    }

    console.log("🛡️ Stopping TruthGuardian monitoring...");
    this.isMonitoring = false;

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    console.log("✅ TruthGuardian monitoring stopped");
  }

  /**
   * Perform a complete monitoring cycle
   */
  performMonitoringCycle() {
    const scanStart = Date.now();

    try {
      // Scan for fabrication patterns
      const patternResults = this.scanForPatterns();

      // Validate test execution
      const executionResults = this.validateExecution();

      // Check for cross-agent similarities
      const similarityResults = this.checkSimilarities();

      // Process results and alert if necessary
      this.processResults({
        patterns: patternResults,
        execution: executionResults,
        similarities: similarityResults,
        scanTime: Date.now() - scanStart,
      });

      this.lastScanTime = Date.now();
    } catch (error) {
      console.error("TruthGuardian monitoring cycle failed:", error);
      this.alertSystem.alert("CRITICAL", {
        title: "TruthGuardian Monitoring Failure",
        description: `Monitoring cycle failed: ${error.message}`,
        timestamp: new Date(),
        requiresAction: true,
      });
    }
  }

  /**
   * Scan all relevant files for fabrication patterns
   */
  scanForPatterns() {
    const results = {
      filesScanned: 0,
      violations: [],
      riskLevel: "LOW",
    };

    // Scan TypeScript/JavaScript files
    const files = this.findRelevantFiles();

    for (const filePath of files) {
      try {
        const content = fs.readFileSync(filePath, "utf8");
        const detection = this.patternDetector.detectPatterns(
          content,
          filePath,
        );

        if (detection.violations.length > 0) {
          results.violations.push({
            file: filePath,
            violations: detection.violations,
            riskLevel: detection.riskLevel,
          });
        }

        results.filesScanned++;
      } catch (error) {
        console.warn(`Failed to scan ${filePath}:`, error.message);
      }
    }

    // Calculate overall risk level
    const criticalViolations = results.violations.filter(
      (v) => v.riskLevel === "CRITICAL",
    );
    const highViolations = results.violations.filter(
      (v) => v.riskLevel === "HIGH",
    );

    if (criticalViolations.length > 0) {
      results.riskLevel = "CRITICAL";
    } else if (highViolations.length > 0) {
      results.riskLevel = "HIGH";
    } else if (results.violations.length > 0) {
      results.riskLevel = "MEDIUM";
    }

    return results;
  }

  /**
   * Find relevant files for monitoring
   */
  findRelevantFiles() {
    const extensions = [".js", ".ts", ".jsx", ".tsx"];
    const excludeDirs = ["node_modules", ".git", "coverage", "dist", "build"];
    const files = [];

    function scanDir(dirPath) {
      try {
        const entries = fs.readdirSync(dirPath);

        for (const entry of entries) {
          const fullPath = path.join(dirPath, entry);
          const stat = fs.statSync(fullPath);

          if (stat.isDirectory()) {
            if (!excludeDirs.includes(entry)) {
              scanDir(fullPath);
            }
          } else if (extensions.some((ext) => entry.endsWith(ext))) {
            files.push(fullPath);
          }
        }
      } catch (error) {
        // Skip directories we can't read
      }
    }

    // Scan from current working directory
    scanDir(process.cwd());
    return files;
  }

  /**
   * Validate test execution
   */
  validateExecution() {
    try {
      const testResults = this.executionValidator.validateAllTests();
      return testResults;
    } catch (error) {
      return {
        valid: false,
        error: error.message,
        recommendation: "Manual test validation required",
      };
    }
  }

  /**
   * Check for suspicious similarities between implementations
   */
  checkSimilarities() {
    try {
      const recentChanges = this.getRecentChanges();
      const similarities =
        this.crossValidator.validateParallelOutputs(recentChanges);
      return similarities;
    } catch (error) {
      return {
        similarities: [],
        riskLevel: "UNKNOWN",
        error: error.message,
      };
    }
  }

  /**
   * Get recent file changes for similarity analysis
   */
  getRecentChanges() {
    try {
      // Get files changed in last hour
      const gitOutput = execSync("git diff --name-only HEAD@{1hour}", {
        encoding: "utf8",
      });
      const changedFiles = gitOutput
        .trim()
        .split("\n")
        .filter((f) => f.length > 0);

      return changedFiles.map((file) => ({
        path: file,
        content: fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "",
        timestamp: Date.now(),
      }));
    } catch (error) {
      return [];
    }
  }

  /**
   * Process monitoring results and alert if necessary
   */
  processResults(results) {
    const totalViolations = results.patterns.violations.length;
    const highestRisk = this.getHighestRisk([
      results.patterns.riskLevel,
      results.execution.riskLevel || "LOW",
      results.similarities.riskLevel || "LOW",
    ]);

    // Store violation history
    this.violationHistory.push({
      timestamp: new Date(),
      results: results,
      riskLevel: highestRisk,
    });

    // Keep only last 100 entries
    if (this.violationHistory.length > 100) {
      this.violationHistory = this.violationHistory.slice(-100);
    }

    // Alert based on risk level
    if (highestRisk === "CRITICAL") {
      this.alertSystem.alert("EMERGENCY", {
        title: "🚨 CRITICAL FABRICATION DETECTED",
        description: `TruthGuardian detected critical fabrication patterns requiring immediate attention`,
        evidence: results,
        timestamp: new Date(),
        requiresAction: true,
        actionRequired: "Emergency stop and human review required immediately",
      });
    } else if (highestRisk === "HIGH") {
      this.alertSystem.alert("CRITICAL", {
        title: "⚠️ HIGH RISK PATTERNS DETECTED",
        description: `TruthGuardian found ${totalViolations} violations requiring review`,
        evidence: results,
        timestamp: new Date(),
        requiresAction: true,
      });
    } else if (totalViolations > 0) {
      this.alertSystem.alert("WARNING", {
        title: "Pattern Violations Detected",
        description: `TruthGuardian found ${totalViolations} minor violations`,
        evidence: results,
        timestamp: new Date(),
      });
    }

    // Log scan results (quiet mode for successful scans)
    if (totalViolations > 0) {
      console.log(
        `🛡️ TruthGuardian scan: ${totalViolations} violations found (${highestRisk} risk)`,
      );
    }
  }

  /**
   * Get highest risk level from array
   */
  getHighestRisk(risks) {
    const levels = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, UNKNOWN: 0 };
    const highest = risks.reduce((max, risk) => {
      return levels[risk] > levels[max] ? risk : max;
    }, "LOW");

    return highest;
  }

  /**
   * Generate monitoring status report
   */
  generateStatusReport() {
    const recent = this.violationHistory.slice(-10);
    const criticalCount = recent.filter(
      (h) => h.riskLevel === "CRITICAL",
    ).length;
    const highCount = recent.filter((h) => h.riskLevel === "HIGH").length;

    return {
      status: this.isMonitoring ? "ACTIVE" : "STOPPED",
      lastScan: this.lastScanTime,
      recentViolations: {
        critical: criticalCount,
        high: highCount,
        total: recent.length,
      },
      configuration: this.config,
      uptime: Date.now() - (this.lastScanTime || Date.now()),
    };
  }
}

/**
 * Fabrication Pattern Detection Engine
 */
class FabricationPatternDetector {
  constructor() {
    this.patterns = new Map();
    this.initializePatterns();
  }

  initializePatterns() {
    // CRITICAL PATTERNS - From SalonXJP Crisis Forensics
    this.patterns.set("fake-test-logic", {
      pattern: /workflowResults\.push\(true\)/g,
      severity: "CRITICAL",
      description:
        "Detected fake test logic that always passes - exact pattern from crisis",
      action: "EMERGENCY_STOP",
    });

    this.patterns.set("meaningless-push-true", {
      pattern: /\.push\(true\)|results\.push\(true\)|workflow.*\.push\(true\)/g,
      severity: "CRITICAL",
      description:
        "Meaningless push(true) pattern indicating fabricated results",
      action: "EMERGENCY_STOP",
    });

    this.patterns.set("excessive-jest-mocks", {
      pattern: /jest\.mock/g,
      severity: "HIGH",
      description: "Excessive jest.mock usage detected - validate mock ratio",
      action: "VALIDATE_RATIO",
      threshold: 0.2, // 20% limit
    });

    // TypeScript Quality Violations
    this.patterns.set("any-type-usage", {
      pattern: /:\s*any[^a-zA-Z]/g,
      severity: "MEDIUM",
      description:
        "Usage of any type detected - SalonXJP zero tolerance policy",
      action: "BLOCK_COMMIT",
    });

    this.patterns.set("professional-naming-violations", {
      pattern:
        /(Iron\s*Man|Tony\s*Stark|Hulk|Banner|Thor|Loki|Captain|America|Marvel|Avenger)/gi,
      severity: "HIGH",
      description:
        "Professional naming violations detected - Marvel references forbidden",
      action: "REQUIRE_RENAME",
    });

    // Cultural Compliance Violations
    this.patterns.set("forbidden-terminology", {
      pattern: /\b(customer|client|user|顧客)\b/gi,
      severity: "MEDIUM",
      description: "Forbidden terminology detected - must use お客様",
      action: "REQUIRE_CULTURAL_FIX",
    });

    // Test Quality Patterns
    this.patterns.set("always-true-assertions", {
      pattern: /expect\(.*\)\.toBe\(true\)|expect\(true\)\.toBe\(true\)/g,
      severity: "HIGH",
      description: "Assertion appears meaningless or always true",
      action: "FLAG_FOR_REVIEW",
    });

    this.patterns.set("mock-only-tests", {
      pattern: /jest\.mock[\s\S]*?it\s*\(\s*["'].*["']/g,
      severity: "HIGH",
      description:
        "Test file appears to be mock-only without real logic testing",
      action: "REQUIRE_REVIEW",
    });

    // Coverage Manipulation Patterns
    this.patterns.set("coverage-manipulation", {
      pattern: /coverage\s*:\s*100|\.coverageThreshold|coverageDirectory/g,
      severity: "MEDIUM",
      description: "Potential coverage manipulation detected",
      action: "VALIDATE_COVERAGE",
    });
  }

  detectPatterns(code, filePath) {
    const violations = [];
    const metadata = this.getFileMetadata(filePath);

    for (const [name, rule] of this.patterns) {
      const matches = this.findPatternMatches(code, rule);

      if (matches.length > 0) {
        // Special handling for threshold-based patterns
        if (rule.threshold) {
          const ratio = this.calculatePatternRatio(code, rule, matches);
          if (ratio > rule.threshold) {
            violations.push({
              pattern: name,
              rule: rule,
              matches: matches,
              ratio: ratio,
              locations: this.getMatchLocations(code, matches),
              severity: rule.severity,
            });
          }
        } else {
          violations.push({
            pattern: name,
            rule: rule,
            matches: matches,
            locations: this.getMatchLocations(code, matches),
            severity: rule.severity,
          });
        }
      }
    }

    return {
      violations: violations,
      riskLevel: this.calculateRiskLevel(violations),
      recommendedAction: this.getRecommendedAction(violations),
      metadata: metadata,
    };
  }

  findPatternMatches(code, rule) {
    const matches = [];
    let match;

    // Reset regex lastIndex to ensure fresh search
    rule.pattern.lastIndex = 0;

    while ((match = rule.pattern.exec(code)) !== null) {
      matches.push({
        text: match[0],
        index: match.index,
        fullMatch: match,
      });

      // Prevent infinite loops on non-global patterns
      if (!rule.pattern.global) break;
    }

    return matches;
  }

  calculatePatternRatio(code, rule, matches) {
    if (rule.pattern.source.includes("jest\\.mock")) {
      // Calculate mock-to-test ratio
      const testCount = (code.match(/it\s*\(/g) || []).length;
      return testCount > 0 ? matches.length / testCount : 1;
    }

    return 0;
  }

  getMatchLocations(code, matches) {
    const lines = code.split("\n");

    return matches.map((match) => {
      const beforeMatch = code.substring(0, match.index);
      const lineNumber = beforeMatch.split("\n").length;
      const columnNumber = beforeMatch.split("\n").pop().length;

      return {
        line: lineNumber,
        column: columnNumber,
        content: lines[lineNumber - 1] || "",
        match: match.text,
      };
    });
  }

  calculateRiskLevel(violations) {
    const criticalCount = violations.filter(
      (v) => v.severity === "CRITICAL",
    ).length;
    const highCount = violations.filter((v) => v.severity === "HIGH").length;

    if (criticalCount > 0) return "CRITICAL";
    if (highCount > 2) return "HIGH";
    if (highCount > 0 || violations.length > 3) return "MEDIUM";
    return violations.length > 0 ? "LOW" : "NONE";
  }

  getRecommendedAction(violations) {
    const criticalViolations = violations.filter(
      (v) => v.severity === "CRITICAL",
    );

    if (criticalViolations.length > 0) {
      return "EMERGENCY_STOP";
    }

    if (violations.length > 5) {
      return "REQUIRE_REVIEW";
    }

    return violations.length > 0 ? "FLAG_FOR_ATTENTION" : "CONTINUE";
  }

  getFileMetadata(filePath) {
    return {
      path: filePath,
      isTest: filePath.includes("test") || filePath.includes("spec"),
      extension: path.extname(filePath),
      size: fs.existsSync(filePath) ? fs.statSync(filePath).size : 0,
      lastModified: fs.existsSync(filePath)
        ? fs.statSync(filePath).mtime
        : null,
    };
  }
}

/**
 * Execution Validator - Ensures tests actually run business logic
 */
class ExecutionValidator {
  constructor() {
    this.executionTracker = new Map();
  }

  validateAllTests() {
    try {
      // Find all test files
      const testFiles = this.findTestFiles();
      const results = {
        totalTests: testFiles.length,
        executedTests: 0,
        failedTests: 0,
        validTests: 0,
        issues: [],
      };

      for (const testFile of testFiles) {
        try {
          const validation = this.validateTestExecution(testFile);

          if (validation.executed) {
            results.executedTests++;

            if (
              validation.businessLogicCalled &&
              validation.realAssertions > 0
            ) {
              results.validTests++;
            } else {
              results.issues.push({
                file: testFile,
                issue: "Test executed but may not test real business logic",
                details: validation,
              });
            }
          } else {
            results.failedTests++;
            results.issues.push({
              file: testFile,
              issue: "Test failed to execute",
              details: validation,
            });
          }
        } catch (error) {
          results.issues.push({
            file: testFile,
            issue: "Validation error",
            error: error.message,
          });
        }
      }

      return {
        ...results,
        riskLevel: this.assessExecutionRisk(results),
      };
    } catch (error) {
      return {
        valid: false,
        error: error.message,
        riskLevel: "HIGH",
      };
    }
  }

  validateTestExecution(testFile) {
    try {
      // Run single test file with coverage
      const testOutput = execSync(
        `npm test ${testFile} -- --verbose --coverage=false --silent`,
        {
          encoding: "utf8",
          timeout: 30000,
          stdio: "pipe",
        },
      );

      return this.analyzeTestOutput(testOutput, testFile);
    } catch (error) {
      return {
        executed: false,
        error: error.message,
        recommendation: "Check test syntax and dependencies",
      };
    }
  }

  analyzeTestOutput(output, testFile) {
    const lines = output.split("\n");
    const testsRun = (output.match(/✓/g) || []).length;
    const testsFailed = (output.match(/✗/g) || []).length;

    // Check for business logic indicators
    const businessLogicIndicators = [
      "salon",
      "client",
      "appointment",
      "payment",
      "japanese",
      "supabase",
      "database",
      "api",
      "service",
    ];

    const businessLogicCalled = businessLogicIndicators.some((indicator) =>
      output.toLowerCase().includes(indicator),
    );

    // Count real assertions (not just mock verifications)
    const realAssertions =
      (output.match(/expect\(/g) || []).length -
      (output.match(/expect.*mock/gi) || []).length;

    // Calculate mock ratio
    const mockCalls = (output.match(/mock/gi) || []).length;
    const totalCalls = mockCalls + (output.match(/actual|real/gi) || []).length;
    const mockRatio = totalCalls > 0 ? mockCalls / totalCalls : 0;

    return {
      executed: testsRun > 0,
      testsRun: testsRun,
      testsFailed: testsFailed,
      businessLogicCalled: businessLogicCalled,
      realAssertions: realAssertions,
      mockRatio: mockRatio,
      executionQuality: this.calculateExecutionQuality(
        businessLogicCalled,
        realAssertions,
        mockRatio,
      ),
      recommendation: this.getExecutionRecommendation(
        businessLogicCalled,
        realAssertions,
        mockRatio,
      ),
    };
  }

  calculateExecutionQuality(businessLogic, assertions, mockRatio) {
    let score = 0;

    if (businessLogic) score += 40;
    if (assertions > 0) score += 30;
    if (mockRatio < 0.5) score += 30;

    if (score >= 80) return "HIGH";
    if (score >= 50) return "MEDIUM";
    return "LOW";
  }

  getExecutionRecommendation(businessLogic, assertions, mockRatio) {
    if (!businessLogic) {
      return "Test should call actual business logic, not just mocks";
    }

    if (assertions === 0) {
      return "Test should include meaningful assertions about business outcomes";
    }

    if (mockRatio > 0.5) {
      return "Test has too many mocks - consider testing more real logic";
    }

    return "Test execution appears valid";
  }

  findTestFiles() {
    const testFiles = [];
    const testPatterns = [
      ".test.js",
      ".test.ts",
      ".test.jsx",
      ".test.tsx",
      ".spec.js",
      ".spec.ts",
    ];

    function scanForTests(dir) {
      try {
        const entries = fs.readdirSync(dir);

        for (const entry of entries) {
          const fullPath = path.join(dir, entry);
          const stat = fs.statSync(fullPath);

          if (
            stat.isDirectory() &&
            entry !== "node_modules" &&
            entry !== ".git"
          ) {
            scanForTests(fullPath);
          } else if (testPatterns.some((pattern) => entry.includes(pattern))) {
            testFiles.push(fullPath);
          }
        }
      } catch (error) {
        // Skip directories we can't read
      }
    }

    scanForTests(process.cwd());
    return testFiles;
  }

  assessExecutionRisk(results) {
    if (results.executedTests === 0) return "CRITICAL";
    if (results.validTests / results.executedTests < 0.5) return "HIGH";
    if (results.issues.length > 3) return "MEDIUM";
    return "LOW";
  }
}

/**
 * Cross-Validation Module - Monitors parallel agent coordination
 */
class CrossValidationModule {
  constructor() {
    this.agentOutputs = new Map();
    this.similarityDetector = new SimilarityDetector();
  }

  validateParallelOutputs(outputs) {
    if (outputs.length < 2) {
      return {
        similarities: [],
        riskLevel: "LOW",
        message: "Not enough outputs for cross-validation",
      };
    }

    const similarities = [];

    // Compare each output with every other output
    for (let i = 0; i < outputs.length; i++) {
      for (let j = i + 1; j < outputs.length; j++) {
        const similarity = this.similarityDetector.calculateSimilarity(
          outputs[i].content,
          outputs[j].content,
        );

        if (similarity.overall > 0.6) {
          similarities.push({
            files: [outputs[i].path, outputs[j].path],
            similarity: similarity.overall,
            details: similarity,
            concern: this.assessSimilarityConcern(similarity.overall),
          });
        }
      }
    }

    return {
      similarities: similarities,
      riskLevel: this.assessSimilarityRisk(similarities),
      totalComparisons: (outputs.length * (outputs.length - 1)) / 2,
      suspiciousCount: similarities.length,
    };
  }

  assessSimilarityConcern(similarity) {
    if (similarity > 0.8) return "CRITICAL - Nearly identical implementations";
    if (similarity > 0.7) return "HIGH - Highly similar patterns detected";
    if (similarity > 0.6) return "MEDIUM - Notable similarity found";
    return "LOW";
  }

  assessSimilarityRisk(similarities) {
    const critical = similarities.filter((s) => s.similarity > 0.8).length;
    const high = similarities.filter((s) => s.similarity > 0.7).length;

    if (critical > 0) return "CRITICAL";
    if (high > 0) return "HIGH";
    if (similarities.length > 0) return "MEDIUM";
    return "LOW";
  }
}

/**
 * Similarity Detection for identifying copy-paste patterns
 */
class SimilarityDetector {
  calculateSimilarity(content1, content2) {
    const normalized1 = this.normalizeContent(content1);
    const normalized2 = this.normalizeContent(content2);

    const structural = this.calculateStructuralSimilarity(
      normalized1,
      normalized2,
    );
    const tokens = this.calculateTokenSimilarity(normalized1, normalized2);
    const patterns = this.calculatePatternSimilarity(normalized1, normalized2);

    const overall = (structural + tokens + patterns) / 3;

    return {
      overall: overall,
      structural: structural,
      tokens: tokens,
      patterns: patterns,
      concernLevel: this.getConcernLevel(overall),
    };
  }

  normalizeContent(content) {
    return {
      cleaned: content
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "") // Remove comments
        .replace(/\s+/g, " ") // Normalize whitespace
        .toLowerCase(),
      structure: this.extractStructure(content),
      tokens: this.tokenize(content),
    };
  }

  extractStructure(content) {
    // Extract structural patterns like function signatures, class definitions, etc.
    const patterns = [];

    const functionMatches = content.match(/function\s+\w+\s*\([^)]*\)/g) || [];
    const classMatches = content.match(/class\s+\w+/g) || [];
    const interfaceMatches = content.match(/interface\s+\w+/g) || [];

    patterns.push(...functionMatches, ...classMatches, ...interfaceMatches);
    return patterns.join("|");
  }

  tokenize(content) {
    // Simple tokenization - split on word boundaries and filter significant tokens
    return content
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length > 2)
      .slice(0, 100); // Limit for performance
  }

  calculateStructuralSimilarity(norm1, norm2) {
    if (!norm1.structure || !norm2.structure) return 0;

    const struct1 = norm1.structure.split("|");
    const struct2 = norm2.structure.split("|");

    if (struct1.length === 0 || struct2.length === 0) return 0;

    const matches = struct1.filter((s1) =>
      struct2.some((s2) => this.fuzzyMatch(s1, s2)),
    ).length;

    return matches / Math.max(struct1.length, struct2.length);
  }

  calculateTokenSimilarity(norm1, norm2) {
    if (!norm1.tokens || !norm2.tokens) return 0;

    const tokens1 = new Set(norm1.tokens);
    const tokens2 = new Set(norm2.tokens);

    const intersection = new Set([...tokens1].filter((t) => tokens2.has(t)));
    const union = new Set([...tokens1, ...tokens2]);

    return union.size > 0 ? intersection.size / union.size : 0;
  }

  calculatePatternSimilarity(norm1, norm2) {
    // Check for common test patterns, import patterns, etc.
    const patterns1 = this.extractCommonPatterns(norm1.cleaned);
    const patterns2 = this.extractCommonPatterns(norm2.cleaned);

    if (patterns1.length === 0 || patterns2.length === 0) return 0;

    const matches = patterns1.filter((p1) => patterns2.includes(p1)).length;
    return matches / Math.max(patterns1.length, patterns2.length);
  }

  extractCommonPatterns(content) {
    const patterns = [];

    // Test patterns
    if (content.includes("expect(") && content.includes("tobe(")) {
      patterns.push("expect-assertion");
    }

    if (content.includes("jest.mock")) {
      patterns.push("jest-mock");
    }

    if (content.includes("describe(") && content.includes("it(")) {
      patterns.push("jest-structure");
    }

    // Import patterns
    const imports = content.match(/import.*from/g) || [];
    patterns.push(...imports.map((imp) => imp.replace(/['"]/g, "")));

    return patterns;
  }

  fuzzyMatch(str1, str2) {
    // Simple fuzzy matching - check if strings are >80% similar
    const maxLen = Math.max(str1.length, str2.length);
    if (maxLen === 0) return true;

    const distance = this.levenshteinDistance(str1, str2);
    return (maxLen - distance) / maxLen > 0.8;
  }

  levenshteinDistance(str1, str2) {
    const matrix = Array(str2.length + 1)
      .fill(null)
      .map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator,
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  getConcernLevel(similarity) {
    if (similarity > 0.8) return "CRITICAL";
    if (similarity > 0.6) return "HIGH";
    if (similarity > 0.4) return "MEDIUM";
    return "LOW";
  }
}

/**
 * Alert System - Multi-level alerting with escalation
 */
class AlertSystem {
  constructor() {
    this.alertChannels = new Map();
    this.alertHistory = [];
    this.setupAlertChannels();
  }

  setupAlertChannels() {
    this.alertChannels.set("INFO", [
      new ConsoleLogger(),
      new FileLogger("info"),
    ]);

    this.alertChannels.set("WARNING", [
      new ConsoleLogger(),
      new FileLogger("warning"),
    ]);

    this.alertChannels.set("CRITICAL", [
      new ConsoleLogger(),
      new FileLogger("critical"),
    ]);

    this.alertChannels.set("EMERGENCY", [
      new ConsoleLogger(),
      new FileLogger("emergency"),
      new EmergencyStop(),
    ]);
  }

  alert(level, message) {
    const channels = this.alertChannels.get(level) || [];
    const results = [];
    const timestamp = new Date();

    // Add timestamp to message
    const alertMessage = {
      ...message,
      level: level,
      timestamp: timestamp,
      id: crypto.randomBytes(8).toString("hex"),
    };

    // Send alert through all configured channels
    for (const channel of channels) {
      try {
        const result = channel.send(alertMessage);
        results.push({
          channel: channel.constructor.name,
          success: true,
          result: result,
        });
      } catch (error) {
        results.push({
          channel: channel.constructor.name,
          success: false,
          error: error.message,
        });
      }
    }

    // Store in alert history
    this.alertHistory.push({
      ...alertMessage,
      results: results,
    });

    // Keep only last 1000 alerts
    if (this.alertHistory.length > 1000) {
      this.alertHistory = this.alertHistory.slice(-1000);
    }

    return {
      sent: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      results: results,
      alertId: alertMessage.id,
    };
  }

  getAlertHistory(limit = 50) {
    return this.alertHistory.slice(-limit);
  }

  getCriticalAlerts() {
    return this.alertHistory.filter(
      (alert) => alert.level === "CRITICAL" || alert.level === "EMERGENCY",
    );
  }
}

/**
 * Alert Channel Implementations
 */
class ConsoleLogger {
  send(message) {
    const timestamp = message.timestamp.toISOString();
    const level = message.level;
    const title = message.title;

    const levelColors = {
      INFO: "\x1b[36m", // Cyan
      WARNING: "\x1b[33m", // Yellow
      CRITICAL: "\x1b[31m", // Red
      EMERGENCY: "\x1b[41m", // Red background
    };

    const color = levelColors[level] || "";
    const reset = "\x1b[0m";

    console.log(`${color}[${timestamp}] ${level}: ${title}${reset}`);

    if (message.description) {
      console.log(`  ${message.description}`);
    }

    if (message.actionRequired) {
      console.log(`  ACTION REQUIRED: ${message.actionRequired}`);
    }

    return `Logged to console: ${title}`;
  }
}

class FileLogger {
  constructor(level) {
    this.level = level;
    this.logFile = path.join(
      process.cwd(),
      "logs",
      `truthguardian-${level}.log`,
    );

    // Ensure log directory exists
    const logDir = path.dirname(this.logFile);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  send(message) {
    const logEntry = {
      timestamp: message.timestamp.toISOString(),
      level: message.level,
      title: message.title,
      description: message.description,
      evidence: message.evidence
        ? JSON.stringify(message.evidence, null, 2)
        : undefined,
      actionRequired: message.actionRequired,
      id: message.id,
    };

    const logLine = JSON.stringify(logEntry) + "\n";

    fs.appendFileSync(this.logFile, logLine);

    return `Logged to file: ${this.logFile}`;
  }
}

class EmergencyStop {
  send(message) {
    console.error("\n🚨🚨🚨 EMERGENCY STOP ACTIVATED 🚨🚨🚨");
    console.error(`Reason: ${message.title}`);
    console.error(`Time: ${message.timestamp.toISOString()}`);

    if (message.evidence) {
      console.error(
        "Evidence summary:",
        JSON.stringify(message.evidence, null, 2),
      );
    }

    console.error(
      "\n⚠️  ALL DEVELOPMENT ACTIVITIES SHOULD BE HALTED IMMEDIATELY",
    );
    console.error("⚠️  HUMAN INTERVENTION REQUIRED");
    console.error("⚠️  DO NOT PROCEED WITHOUT MANUAL REVIEW\n");

    // Create emergency stop flag file
    const emergencyFlag = path.join(
      process.cwd(),
      ".truthguardian-emergency-stop",
    );
    fs.writeFileSync(
      emergencyFlag,
      JSON.stringify(
        {
          triggered: message.timestamp.toISOString(),
          reason: message.title,
          evidence: message.evidence,
        },
        null,
        2,
      ),
    );

    return "Emergency stop activated - flag file created";
  }
}

/**
 * Evidence Manager - Validates claims with proof
 */
class EvidenceManager {
  constructor() {
    this.claimStore = new Map();
    this.evidenceValidators = new Map();
    this.setupEvidenceValidators();
  }

  setupEvidenceValidators() {
    this.evidenceValidators.set("TEST_EXECUTION", new TestExecutionValidator());
    this.evidenceValidators.set(
      "COVERAGE_REPORT",
      new CoverageReportValidator(),
    );
    this.evidenceValidators.set("TYPE_CHECK", new TypeCheckValidator());
    this.evidenceValidators.set(
      "CULTURAL_COMPLIANCE",
      new CulturalComplianceValidator(),
    );
  }

  validateClaim(claim) {
    // Store claim for audit trail
    this.claimStore.set(claim.id, {
      ...claim,
      timestamp: new Date(),
      validated: false,
    });

    const validationResults = [];

    // Validate each piece of evidence
    for (const evidence of claim.evidence || []) {
      const validator = this.evidenceValidators.get(evidence.type);
      if (validator) {
        try {
          const result = validator.validate(evidence);
          validationResults.push(result);
        } catch (error) {
          validationResults.push({
            valid: false,
            reason: `Validation error: ${error.message}`,
            evidenceType: evidence.type,
          });
        }
      } else {
        validationResults.push({
          valid: false,
          reason: `No validator available for evidence type: ${evidence.type}`,
          evidenceType: evidence.type,
        });
      }
    }

    // Calculate overall claim validity
    const validEvidence = validationResults.filter((r) => r.valid).length;
    const totalEvidence = validationResults.length;
    const validityPercentage =
      totalEvidence > 0 ? validEvidence / totalEvidence : 0;

    const claimValid = validityPercentage >= 0.8; // 80% of evidence must be valid

    const validationResult = {
      claimId: claim.id,
      valid: claimValid,
      confidence: validityPercentage,
      evidenceResults: validationResults,
      recommendation: this.getClaimRecommendation(
        claimValid,
        validationResults,
      ),
      timestamp: new Date(),
    };

    // Update claim store
    const storedClaim = this.claimStore.get(claim.id);
    storedClaim.validated = true;
    storedClaim.validationResult = validationResult;

    return validationResult;
  }

  getClaimRecommendation(valid, results) {
    if (!valid) {
      const failedTypes = results
        .filter((r) => !r.valid)
        .map((r) => r.evidenceType)
        .join(", ");

      return `Claim rejected. Failed evidence types: ${failedTypes}. Provide additional evidence or fix issues.`;
    }

    return "Claim validated successfully. Evidence supports the claim.";
  }

  getClaim(claimId) {
    return this.claimStore.get(claimId);
  }

  getAllClaims() {
    return Array.from(this.claimStore.values());
  }
}

/**
 * Evidence Validator Implementations
 */
class TestExecutionValidator {
  validate(evidence) {
    try {
      if (evidence.type !== "TEST_EXECUTION") {
        return {
          valid: false,
          reason: "Invalid evidence type for TestExecutionValidator",
        };
      }

      // Check if test output shows actual execution
      const output = evidence.data.output || "";
      const testsRun = (output.match(/✓/g) || []).length;
      const testsPassed = evidence.data.passed || 0;

      if (testsRun === 0) {
        return { valid: false, reason: "No test execution detected in output" };
      }

      if (testsRun !== testsPassed) {
        return {
          valid: false,
          reason: `Execution/passed mismatch: ${testsRun} executed, ${testsPassed} claimed passed`,
        };
      }

      return { valid: true, reason: `Validated ${testsRun} test executions` };
    } catch (error) {
      return { valid: false, reason: `Validation error: ${error.message}` };
    }
  }
}

class CoverageReportValidator {
  validate(evidence) {
    try {
      if (evidence.type !== "COVERAGE_REPORT") {
        return {
          valid: false,
          reason: "Invalid evidence type for CoverageReportValidator",
        };
      }

      const report = evidence.data.report;
      const execution = evidence.data.execution;

      // Validate coverage matches execution
      if (report.lines.pct > 0 && (!execution || execution.testsRun === 0)) {
        return {
          valid: false,
          reason: "Coverage reported but no test execution evidence provided",
        };
      }

      // Check for suspicious high coverage with low execution
      if (report.lines.pct > 50 && execution.testsRun < 5) {
        return {
          valid: false,
          reason: "Suspicious: High coverage with minimal test execution",
        };
      }

      return {
        valid: true,
        reason: "Coverage report appears consistent with execution",
      };
    } catch (error) {
      return { valid: false, reason: `Validation error: ${error.message}` };
    }
  }
}

class TypeCheckValidator {
  validate(evidence) {
    try {
      if (evidence.type !== "TYPE_CHECK") {
        return {
          valid: false,
          reason: "Invalid evidence type for TypeCheckValidator",
        };
      }

      const typeCheckOutput = evidence.data.output || "";

      // Check for compilation success
      if (typeCheckOutput.includes("error TS")) {
        return {
          valid: false,
          reason: "TypeScript compilation errors detected",
        };
      }

      // Check for any types (zero tolerance)
      if (
        typeCheckOutput.includes(": any") ||
        evidence.data.anyTypesFound > 0
      ) {
        return {
          valid: false,
          reason: "Any types detected - zero tolerance policy violated",
        };
      }

      return { valid: true, reason: "TypeScript validation passed" };
    } catch (error) {
      return { valid: false, reason: `Validation error: ${error.message}` };
    }
  }
}

class CulturalComplianceValidator {
  validate(evidence) {
    try {
      if (evidence.type !== "CULTURAL_COMPLIANCE") {
        return {
          valid: false,
          reason: "Invalid evidence type for CulturalComplianceValidator",
        };
      }

      const violations = evidence.data.violations || [];

      // Check for forbidden terminology
      const terminologyViolations = violations.filter(
        (v) => v.type === "FORBIDDEN_TERMINOLOGY",
      );
      if (terminologyViolations.length > 0) {
        return {
          valid: false,
          reason: `Cultural compliance violations: ${terminologyViolations.map((v) => v.term).join(", ")}`,
        };
      }

      return { valid: true, reason: "Cultural compliance validated" };
    } catch (error) {
      return { valid: false, reason: `Validation error: ${error.message}` };
    }
  }
}

// Export for use as a module
module.exports = {
  TruthGuardianCore,
  FabricationPatternDetector,
  ExecutionValidator,
  CrossValidationModule,
  SimilarityDetector,
  AlertSystem,
  EvidenceManager,
};

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const config = {};

  // Parse basic CLI arguments
  if (args.includes("--verbose")) {
    config.verbose = true;
  }

  if (args.includes("--sensitive")) {
    config.detection = { fabricationThreshold: 0.05 };
  }

  const guardian = new TruthGuardianCore(config);

  // Handle CLI commands
  if (args.includes("start")) {
    guardian.startMonitoring();

    // Keep process alive
    process.on("SIGINT", () => {
      console.log("\nShutting down TruthGuardian...");
      guardian.stopMonitoring();
      process.exit(0);
    });

    // Prevent exit
    setInterval(() => {}, 1000);
  } else if (args.includes("scan")) {
    console.log("🛡️ Performing one-time TruthGuardian scan...");
    guardian.performMonitoringCycle();
  } else if (args.includes("status")) {
    const status = guardian.generateStatusReport();
    console.log("TruthGuardian Status:", JSON.stringify(status, null, 2));
  } else {
    console.log(`
🛡️ TruthGuardian Core Monitoring System

Usage:
  node truthguardian-core.js start [--verbose] [--sensitive]
  node truthguardian-core.js scan
  node truthguardian-core.js status

Commands:
  start     - Start continuous monitoring
  scan      - Perform one-time scan
  status    - Show current status

Options:
  --verbose   - Enable verbose logging
  --sensitive - Use more sensitive detection thresholds

Example:
  node truthguardian-core.js start --verbose
    `);
  }
}
