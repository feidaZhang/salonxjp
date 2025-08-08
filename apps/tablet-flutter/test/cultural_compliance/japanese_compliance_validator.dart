// SalonX POS Japanese Cultural Compliance Validator
// Automated scanning and validation of Japanese cultural compliance requirements

import 'dart:io';
import 'package:flutter_test/flutter_test.dart';
import 'package:salonx_pos/core/l10n/japanese_localization_manager.dart';

/// Cultural compliance validation levels
enum ComplianceLevel {
  /// Critical violations that must be fixed immediately
  critical,
  /// Important violations that should be fixed soon
  warning,
  /// Minor suggestions for improvement
  suggestion,
}

/// Compliance violation details
class ComplianceViolation {
  final String filePath;
  final int lineNumber;
  final String violationText;
  final String violationType;
  final ComplianceLevel level;
  final String suggestion;
  final String context;

  const ComplianceViolation({
    required this.filePath,
    required this.lineNumber,
    required this.violationText,
    required this.violationType,
    required this.level,
    required this.suggestion,
    required this.context,
  });

  @override
  String toString() {
    final levelIcon = switch (level) {
      ComplianceLevel.critical => '🚨',
      ComplianceLevel.warning => '⚠️',
      ComplianceLevel.suggestion => '💡',
    };
    
    return '''
$levelIcon ${level.name.toUpperCase()}: $violationType
📁 File: $filePath:$lineNumber
🔍 Found: "$violationText"
💡 Suggestion: $suggestion
📝 Context: $context
''';
  }
}

/// Comprehensive Japanese cultural compliance validator
class JapaneseComplianceValidator {
  static const String _projectRoot = 'lib/';
  static final List<ComplianceViolation> _violations = [];

  /// Forbidden customer terms with their appropriate replacements
  static final Map<RegExp, String> _forbiddenCustomerTerms = {
    RegExp(r'\b(customer|customers)\b', caseSensitive: false): 'お客様',
    RegExp(r'\b(client|clients)\b', caseSensitive: false): 'お客様',
    RegExp(r'\buser(?!_id|Id|name|Name|Agent|Data|Profile|Settings|Context|Provider)\b', caseSensitive: false): 'お客様',
  };

  /// Required Japanese business terms
  static final Map<RegExp, String> _requiredTerms = {
    RegExp(r'お客様'): 'Customer reference using proper honorific',
    RegExp(r'申し訳ございません'): 'Polite apology form',
    RegExp(r'読み込み中'): 'Loading message',
    RegExp(r'年|月|日'): 'Japanese date format',
    RegExp(r'¥[\d,]+'): 'Japanese currency format',
  };

  /// Currency format validation patterns
  static final RegExp _japaneseCurrencyPattern = RegExp(r'¥[\d,]+');
  static final RegExp _incorrectCurrencyPattern = RegExp(r'\$[\d,]+|[\d,]+\s*yen|[\d,]+円');

  /// Date format validation patterns  
  static final RegExp _japaneseDatePattern = RegExp(r'\d{4}年\d{1,2}月\d{1,2}日');
  static final RegExp _incorrectDatePattern = RegExp(r'\d{1,2}/\d{1,2}/\d{4}|\d{4}-\d{2}-\d{2}');

  /// Phone number format validation
  static final RegExp _japanesePhonePattern = RegExp(r'\d{3}-\d{4}-\d{4}');
  static final RegExp _incorrectPhonePattern = RegExp(r'\d{11}|\(\d{3}\)\s*\d{3}-\d{4}');

  /// Validate entire codebase for Japanese cultural compliance
  static Future<List<ComplianceViolation>> validateCodebase() async {
    _violations.clear();

    final directory = Directory(_projectRoot);
    if (!directory.existsSync()) {
      throw Exception('Project root directory not found: $_projectRoot');
    }

    await _scanDirectory(directory);
    
    return List.unmodifiable(_violations);
  }

  /// Scan directory recursively for Dart files
  static Future<void> _scanDirectory(Directory directory) async {
    await for (final entity in directory.list(recursive: true)) {
      if (entity is File && entity.path.endsWith('.dart')) {
        await _validateFile(entity);
      }
    }
  }

  /// Validate individual Dart file
  static Future<void> _validateFile(File file) async {
    try {
      final content = await file.readAsString();
      final lines = content.split('\n');
      
      for (int i = 0; i < lines.length; i++) {
        final line = lines[i];
        final lineNumber = i + 1;
        
        // Skip comments and imports
        if (_shouldSkipLine(line)) continue;
        
        await _validateLine(file.path, lineNumber, line, lines, i);
      }
    } catch (e) {
      _addViolation(
        filePath: file.path,
        lineNumber: 0,
        violationText: e.toString(),
        violationType: 'File Read Error',
        level: ComplianceLevel.critical,
        suggestion: 'Ensure file is readable and properly encoded',
        context: 'File system access',
      );
    }
  }

  /// Check if line should be skipped during validation
  static bool _shouldSkipLine(String line) {
    final trimmed = line.trim();
    return trimmed.isEmpty || 
           trimmed.startsWith('//') || 
           trimmed.startsWith('/*') || 
           trimmed.startsWith('*') ||
           trimmed.startsWith('import ') ||
           trimmed.startsWith('export ');
  }

  /// Validate individual line for compliance violations
  static Future<void> _validateLine(
    String filePath, 
    int lineNumber, 
    String line, 
    List<String> allLines, 
    int currentIndex
  ) async {
    // Check for forbidden customer terms
    _validateCustomerTerms(filePath, lineNumber, line);
    
    // Check currency formatting
    _validateCurrencyFormat(filePath, lineNumber, line);
    
    // Check date formatting
    _validateDateFormat(filePath, lineNumber, line);
    
    // Check phone number formatting
    _validatePhoneFormat(filePath, lineNumber, line);
    
    // Check for missing Japanese terms in UI contexts
    _validateMissingJapaneseTerms(filePath, lineNumber, line);
    
    // Check for proper keigo usage
    _validateKeigoUsage(filePath, lineNumber, line);
    
    // Check for hardcoded English text in UI
    _validateHardcodedEnglishText(filePath, lineNumber, line);
  }

  /// Validate customer terminology compliance
  static void _validateCustomerTerms(String filePath, int lineNumber, String line) {
    for (final entry in _forbiddenCustomerTerms.entries) {
      final matches = entry.key.allMatches(line);
      for (final match in matches) {
        _addViolation(
          filePath: filePath,
          lineNumber: lineNumber,
          violationText: match.group(0) ?? '',
          violationType: 'Forbidden Customer Term',
          level: ComplianceLevel.critical,
          suggestion: 'Replace with "${entry.value}"',
          context: 'Japanese business culture requires using "お客様" for customers',
        );
      }
    }
  }

  /// Validate Japanese currency formatting
  static void _validateCurrencyFormat(String filePath, int lineNumber, String line) {
    // Check for incorrect currency formats
    final incorrectMatches = _incorrectCurrencyPattern.allMatches(line);
    for (final match in incorrectMatches) {
      _addViolation(
        filePath: filePath,
        lineNumber: lineNumber,
        violationText: match.group(0) ?? '',
        violationType: 'Incorrect Currency Format',
        level: ComplianceLevel.warning,
        suggestion: 'Use Japanese yen format: ¥1,000',
        context: 'Japanese business requires yen symbol and comma separators',
      );
    }
  }

  /// Validate Japanese date formatting
  static void _validateDateFormat(String filePath, int lineNumber, String line) {
    // Check for Western date formats in Japanese context
    if (line.contains('日本') || line.contains('Japanese') || line.contains('お客様')) {
      final incorrectMatches = _incorrectDatePattern.allMatches(line);
      for (final match in incorrectMatches) {
        _addViolation(
          filePath: filePath,
          lineNumber: lineNumber,
          violationText: match.group(0) ?? '',
          violationType: 'Incorrect Date Format',
          level: ComplianceLevel.warning,
          suggestion: 'Use Japanese date format: YYYY年MM月DD日',
          context: 'Japanese business culture requires Japanese date formatting',
        );
      }
    }
  }

  /// Validate Japanese phone number formatting
  static void _validatePhoneFormat(String filePath, int lineNumber, String line) {
    if (line.contains('phone') || line.contains('電話')) {
      final incorrectMatches = _incorrectPhonePattern.allMatches(line);
      for (final match in incorrectMatches) {
        _addViolation(
          filePath: filePath,
          lineNumber: lineNumber,
          violationText: match.group(0) ?? '',
          violationType: 'Incorrect Phone Format',
          level: ComplianceLevel.suggestion,
          suggestion: 'Use Japanese phone format: XXX-XXXX-XXXX',
          context: 'Japanese phone numbers use dash separators',
        );
      }
    }
  }

  /// Check for missing Japanese terms in UI contexts
  static void _validateMissingJapaneseTerms(String filePath, int lineNumber, String line) {
    // Check if this appears to be a UI string context
    if (_isUIContext(line)) {
      // If it contains English but no Japanese, suggest Japanese equivalent
      if (_containsEnglishText(line) && !_containsJapaneseText(line)) {
        _addViolation(
          filePath: filePath,
          lineNumber: lineNumber,
          violationText: line.trim(),
          violationType: 'Missing Japanese Localization',
          level: ComplianceLevel.suggestion,
          suggestion: 'Add Japanese translation for UI text',
          context: 'UI elements should support Japanese localization',
        );
      }
    }
  }

  /// Validate keigo (politeness level) usage
  static void _validateKeigoUsage(String filePath, int lineNumber, String line) {
    // Check for casual forms in customer-facing contexts
    if (line.contains('お客様')) {
      if (line.contains('する') && !line.contains('いたし')) {
        _addViolation(
          filePath: filePath,
          lineNumber: lineNumber,
          violationText: line.trim(),
          violationType: 'Inappropriate Keigo Level',
          level: ComplianceLevel.warning,
          suggestion: 'Use humble form "いたし" when serving customers',
          context: 'Customer-facing actions require humble keigo forms',
        );
      }
    }
  }

  /// Check for hardcoded English text in UI components
  static void _validateHardcodedEnglishText(String filePath, int lineNumber, String line) {
    // Common English UI terms that should be localized
    final hardcodedEnglishPatterns = [
      RegExp(r'["\']Loading["\']'),
      RegExp(r'["\']Error["\']'),
      RegExp(r'["\']Save["\']'),
      RegExp(r'["\']Cancel["\']'),
      RegExp(r'["\']OK["\']'),
      RegExp(r'["\']Yes["\']'),
      RegExp(r'["\']No["\']'),
    ];

    for (final pattern in hardcodedEnglishPatterns) {
      final matches = pattern.allMatches(line);
      for (final match in matches) {
        _addViolation(
          filePath: filePath,
          lineNumber: lineNumber,
          violationText: match.group(0) ?? '',
          violationType: 'Hardcoded English Text',
          level: ComplianceLevel.suggestion,
          suggestion: 'Use localization keys instead of hardcoded English',
          context: 'UI text should be localizable for Japanese users',
        );
      }
    }
  }

  /// Check if line represents a UI context
  static bool _isUIContext(String line) {
    return line.contains('Text(') || 
           line.contains('title:') || 
           line.contains('label:') ||
           line.contains('hintText:') ||
           line.contains('errorText:') ||
           line.contains('message:');
  }

  /// Check if text contains English characters
  static bool _containsEnglishText(String text) {
    return RegExp(r'[a-zA-Z]').hasMatch(text);
  }

  /// Check if text contains Japanese characters
  static bool _containsJapaneseText(String text) {
    return RegExp(r'[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]').hasMatch(text);
  }

  /// Add compliance violation to the list
  static void _addViolation({
    required String filePath,
    required int lineNumber,
    required String violationText,
    required String violationType,
    required ComplianceLevel level,
    required String suggestion,
    required String context,
  }) {
    _violations.add(ComplianceViolation(
      filePath: filePath,
      lineNumber: lineNumber,
      violationText: violationText,
      violationType: violationType,
      level: level,
      suggestion: suggestion,
      context: context,
    ));
  }

  /// Generate compliance report
  static String generateReport(List<ComplianceViolation> violations) {
    final buffer = StringBuffer();
    
    buffer.writeln('🎌 SalonX POS Japanese Cultural Compliance Report');
    buffer.writeln('=' * 60);
    buffer.writeln();
    
    final criticalCount = violations.where((v) => v.level == ComplianceLevel.critical).length;
    final warningCount = violations.where((v) => v.level == ComplianceLevel.warning).length;
    final suggestionCount = violations.where((v) => v.level == ComplianceLevel.suggestion).length;
    
    buffer.writeln('📊 Summary:');
    buffer.writeln('  🚨 Critical: $criticalCount');
    buffer.writeln('  ⚠️  Warning: $warningCount');
    buffer.writeln('  💡 Suggestion: $suggestionCount');
    buffer.writeln('  📝 Total: ${violations.length}');
    buffer.writeln();
    
    if (violations.isEmpty) {
      buffer.writeln('✅ Perfect compliance! All cultural requirements met.');
      return buffer.toString();
    }
    
    // Group violations by type
    final groupedViolations = <String, List<ComplianceViolation>>{};
    for (final violation in violations) {
      groupedViolations.putIfAbsent(violation.violationType, () => []).add(violation);
    }
    
    // Sort by severity
    final sortedTypes = groupedViolations.keys.toList()
      ..sort((a, b) {
        final aMaxLevel = groupedViolations[a]!.map((v) => v.level.index).reduce((a, b) => a < b ? a : b);
        final bMaxLevel = groupedViolations[b]!.map((v) => v.level.index).reduce((a, b) => a < b ? a : b);
        return aMaxLevel.compareTo(bMaxLevel);
      });
    
    for (final type in sortedTypes) {
      buffer.writeln('📋 $type (${groupedViolations[type]!.length} violations):');
      buffer.writeln('-' * 40);
      
      for (final violation in groupedViolations[type]!) {
        buffer.writeln(violation.toString());
      }
      buffer.writeln();
    }
    
    // Add improvement suggestions
    buffer.writeln('💡 Improvement Guidelines:');
    buffer.writeln('-' * 40);
    buffer.writeln('1. Always use "お客様" for customer references');
    buffer.writeln('2. Format currency as "¥1,000" with comma separators');
    buffer.writeln('3. Use Japanese date format "2024年1月15日"');
    buffer.writeln('4. Apply appropriate keigo levels for business context');
    buffer.writeln('5. Localize all user-facing text strings');
    buffer.writeln();
    
    buffer.writeln('📚 Cultural Context:');
    buffer.writeln('-' * 40);
    buffer.writeln('Japanese business culture emphasizes respect, politeness, and proper');
    buffer.writeln('terminology. The term "お客様" (o-kyaku-sama) is the only acceptable');
    buffer.writeln('way to refer to customers, as it conveys proper respect and honorifics.');
    buffer.writeln('Currency and date formatting must follow Japanese standards to ensure');
    buffer.writeln('familiarity and professionalism for Japanese users.');
    
    return buffer.toString();
  }
}

/// Compliance scanning utilities
class ComplianceScannerUtils {
  /// Quick scan for critical violations only
  static Future<List<ComplianceViolation>> scanCriticalViolations() async {
    final allViolations = await JapaneseComplianceValidator.validateCodebase();
    return allViolations.where((v) => v.level == ComplianceLevel.critical).toList();
  }

  /// Check if codebase meets minimum compliance requirements
  static Future<bool> meetsMinimumCompliance() async {
    final criticalViolations = await scanCriticalViolations();
    return criticalViolations.isEmpty;
  }

  /// Generate CSV report for tracking
  static String generateCSVReport(List<ComplianceViolation> violations) {
    final buffer = StringBuffer();
    
    // CSV Header
    buffer.writeln('File,Line,Level,Type,Violation,Suggestion');
    
    // CSV Data
    for (final violation in violations) {
      buffer.writeln(
        '"${violation.filePath}",${violation.lineNumber},"${violation.level.name}",'
        '"${violation.violationType}","${violation.violationText.replaceAll('"', '""')}",'
        '"${violation.suggestion.replaceAll('"', '""')}"'
      );
    }
    
    return buffer.toString();
  }

  /// Save compliance report to file
  static Future<void> saveReportToFile(String report, String fileName) async {
    final file = File('test_reports/$fileName');
    await file.create(recursive: true);
    await file.writeAsString(report);
    print('📄 Compliance report saved to: ${file.path}');
  }
}