// RLS Performance Test Runner
// Phase 0 Critical Validation Execution

import 'dart:io';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'rls_performance_validation.dart';

/// Test runner for Phase 0 RLS validation
Future<void> main() async {
  print('🚀 Starting Phase 0 RLS Performance Validation');
  print('═' * 60);
  
  // Initialize Supabase client
  final supabase = await _initializeSupabase();
  if (supabase == null) {
    print('❌ Failed to initialize Supabase client');
    exit(1);
  }
  
  // Run validation suite
  final validator = RLSPerformanceValidator(supabase);
  
  try {
    final report = await validator.runCompleteValidation();
    
    // Generate and display report
    final reportContent = report.generateReport();
    print(reportContent);
    
    // Save report to file
    final reportFile = File('phase0_rls_validation_report.md');
    await reportFile.writeAsString(reportContent);
    print('📄 Report saved to: ${reportFile.absolute.path}');
    
    // Generate JSON summary for automated processing
    final jsonSummary = _generateJsonSummary(report);
    final jsonFile = File('phase0_rls_validation_summary.json');
    await jsonFile.writeAsString(jsonSummary);
    print('📊 JSON summary saved to: ${jsonFile.absolute.path}');
    
    // Exit with appropriate code
    final exitCode = report.overallResult.passed ? 0 : 1;
    print('');
    print('🏁 Validation ${report.overallResult.passed ? "PASSED" : "FAILED"}');
    exit(exitCode);
    
  } catch (e, stackTrace) {
    print('💥 Validation suite crashed: $e');
    print('Stack trace: $stackTrace');
    exit(2);
  }
}

/// Initialize Supabase client with environment configuration
Future<SupabaseClient?> _initializeSupabase() async {
  try {
    // Get configuration from environment or use defaults
    final supabaseUrl = Platform.environment['SUPABASE_URL'] ?? 
                       'http://localhost:54321'; // Local development
    final supabaseKey = Platform.environment['SUPABASE_ANON_KEY'] ?? 
                       'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';
    
    print('🔗 Connecting to Supabase...');
    print('   URL: $supabaseUrl');
    print('   Using ${Platform.environment['SUPABASE_URL'] != null ? "environment" : "default"} configuration');
    
    await Supabase.initialize(
      url: supabaseUrl,
      anonKey: supabaseKey,
    );
    
    final client = Supabase.instance.client;
    
    // Test connection
    await client.from('salon_settings').select('id').limit(1);
    
    print('✅ Supabase connection established');
    return client;
    
  } catch (e) {
    print('❌ Supabase initialization failed: $e');
    print('');
    print('💡 Troubleshooting:');
    print('   1. Ensure Supabase is running locally: supabase start');
    print('   2. Check environment variables: SUPABASE_URL and SUPABASE_ANON_KEY');
    print('   3. Verify database schema is applied');
    return null;
  }
}

/// Generate JSON summary for CI/CD integration
String _generateJsonSummary(ValidationReport report) {
  final summary = {
    'timestamp': DateTime.now().toIso8601String(),
    'overall_result': {
      'passed': report.overallResult.passed,
      'duration_ms': report.overallResult.duration.inMilliseconds,
      'total_violations': report.overallResult.violations.length,
    },
    'test_suites': {
      'multi_tenant_isolation': {
        'passed': report.isolationTests.passed,
        'duration_ms': report.isolationTests.duration.inMilliseconds,
        'violations': report.isolationTests.violations.length,
        'metrics': report.isolationTests.metrics,
      },
      'query_performance': {
        'passed': report.performanceTests.passed,
        'duration_ms': report.performanceTests.duration.inMilliseconds,
        'violations': report.performanceTests.violations.length,
        'metrics': report.performanceTests.metrics,
      },
      'realtime_subscriptions': {
        'passed': report.realtimeTests.passed,
        'duration_ms': report.realtimeTests.duration.inMilliseconds,
        'violations': report.realtimeTests.violations.length,
        'metrics': report.realtimeTests.metrics,
      },
      'concurrent_access': {
        'passed': report.stressTests.passed,
        'duration_ms': report.stressTests.duration.inMilliseconds,
        'violations': report.stressTests.violations.length,
        'metrics': report.stressTests.metrics,
      },
      'japanese_compliance': {
        'passed': report.culturalTests.passed,
        'duration_ms': report.culturalTests.duration.inMilliseconds,
        'violations': report.culturalTests.violations.length,
        'metrics': report.culturalTests.metrics,
      },
    },
    'performance_targets': {
      'simple_queries_target_ms': 50,
      'complex_queries_target_ms': 200,
      'realtime_latency_target_ms': 500,
      'concurrent_response_target_ms': 1000,
    },
    'recommendations': _generateRecommendations(report),
  };
  
  return _prettyPrintJson(summary);
}

/// Generate recommendations based on test results
List<String> _generateRecommendations(ValidationReport report) {
  final recommendations = <String>[];
  
  // Performance recommendations
  if (!report.performanceTests.passed) {
    recommendations.add('Consider adding database indexes for slow queries');
    recommendations.add('Review RLS policies for performance optimization');
    recommendations.add('Implement query result caching for frequently accessed data');
  }
  
  // Multi-tenant recommendations
  if (!report.isolationTests.passed) {
    recommendations.add('CRITICAL: Fix multi-tenant data isolation issues before production');
    recommendations.add('Review all RLS policies for proper salon_id filtering');
    recommendations.add('Add comprehensive audit logging for data access');
  }
  
  // Real-time recommendations
  if (!report.realtimeTests.passed) {
    recommendations.add('Optimize real-time subscription filters');
    recommendations.add('Consider implementing client-side subscription management');
  }
  
  // Concurrent access recommendations
  if (!report.stressTests.passed) {
    recommendations.add('Implement connection pooling for better concurrent performance');
    recommendations.add('Consider implementing rate limiting for API endpoints');
    recommendations.add('Add monitoring for database connection limits');
  }
  
  // Cultural compliance recommendations
  if (!report.culturalTests.passed) {
    recommendations.add('Ensure proper UTF-8 encoding for Japanese text');
    recommendations.add('Implement proper Japanese text search with full-text indexing');
    recommendations.add('Add Japanese locale-specific formatting validation');
  }
  
  // General recommendations
  if (report.overallResult.passed) {
    recommendations.add('All tests passed - ready for Phase 1 development');
    recommendations.add('Consider implementing continuous performance monitoring');
  } else {
    recommendations.add('CRITICAL: Address all violations before proceeding to Phase 1');
  }
  
  return recommendations;
}

/// Pretty print JSON with indentation
String _prettyPrintJson(Map<String, dynamic> json) {
  return const JsonEncoder.withIndent('  ').convert(json);
}

/// Performance benchmark comparison utility
void _printPerformanceBenchmarks(ValidationReport report) {
  print('📊 Performance Benchmarks');
  print('─' * 40);
  
  final metrics = report.performanceTests.metrics;
  final targets = {
    'simple_queries_avg_ms': 50,
    'complex_queries_avg_ms': 200,
    'aggregation_queries_avg_ms': 300,
  };
  
  targets.forEach((key, target) {
    if (metrics.containsKey(key)) {
      final actual = metrics[key] as int;
      final status = actual <= target ? '✅' : '❌';
      print('$status $key: ${actual}ms (target: ${target}ms)');
    }
  });
  
  if (report.realtimeTests.metrics.containsKey('realtime_insert_latency_ms')) {
    final latency = report.realtimeTests.metrics['realtime_insert_latency_ms'] as int;
    final status = latency <= 500 ? '✅' : '❌';
    print('$status Real-time latency: ${latency}ms (target: 500ms)');
  }
  
  if (report.stressTests.metrics.containsKey('avg_concurrent_response_ms')) {
    final concurrent = report.stressTests.metrics['avg_concurrent_response_ms'] as int;
    final status = concurrent <= 1000 ? '✅' : '❌';
    print('$status Concurrent access: ${concurrent}ms (target: 1000ms)');
  }
}

/// Environment check utility
Future<void> _checkEnvironment() async {
  print('🔍 Environment Check');
  print('─' * 30);
  
  final checks = {
    'SUPABASE_URL': Platform.environment['SUPABASE_URL'],
    'SUPABASE_ANON_KEY': Platform.environment['SUPABASE_ANON_KEY'],
    'ENV': Platform.environment['ENV'] ?? 'development',
  };
  
  checks.forEach((key, value) {
    final status = value != null ? '✅' : '⚠️';
    print('$status $key: ${value != null ? "Set" : "Using default"}');
  });
  
  print('');
}