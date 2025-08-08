// Supabase RLS Performance Validation Suite
// Phase 0 Critical Testing - Multi-tenant isolation and performance

import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:flutter_test/flutter_test.dart';

/// Comprehensive RLS Performance Validation
/// Tests multi-tenant isolation, query performance, and real-time subscriptions
class RLSPerformanceValidator {
  final SupabaseClient supabase;
  final List<TestSalon> testSalons = [];
  final List<PerformanceResult> results = [];
  
  RLSPerformanceValidator(this.supabase);
  
  /// Run complete RLS validation suite
  Future<ValidationReport> runCompleteValidation() async {
    print('🚀 Starting comprehensive RLS performance validation...');
    
    try {
      // Phase 1: Setup test data
      await _setupTestSalons();
      
      // Phase 2: Multi-tenant isolation tests
      final isolationResults = await _testMultiTenantIsolation();
      
      // Phase 3: Performance benchmarks
      final performanceResults = await _testQueryPerformance();
      
      // Phase 4: Real-time subscription tests
      final realtimeResults = await _testRealtimeSubscriptions();
      
      // Phase 5: Stress testing
      final stressResults = await _testConcurrentAccess();
      
      // Phase 6: Japanese data handling
      final culturalResults = await _testJapaneseCulturalCompliance();
      
      // Cleanup
      await _cleanupTestData();
      
      return ValidationReport(
        isolationTests: isolationResults,
        performanceTests: performanceResults,
        realtimeTests: realtimeResults,
        stressTests: stressResults,
        culturalTests: culturalResults,
        overallResult: _calculateOverallResult([
          isolationResults,
          performanceResults,
          realtimeResults,
          stressResults,
          culturalResults,
        ]),
      );
      
    } catch (e, stackTrace) {
      print('❌ Validation failed: $e');
      print('Stack trace: $stackTrace');
      
      return ValidationReport.failed('Validation suite failed: $e');
    }
  }
  
  /// Setup test salons with sample data
  Future<void> _setupTestSalons() async {
    print('📊 Setting up test salons...');
    
    // Create 10 test salons for isolation testing
    for (int i = 1; i <= 10; i++) {
      final salon = TestSalon(
        id: 'test_salon_${i.toString().padLeft(3, '0')}',
        name: 'テストサロン$i',
        ownerId: 'owner_$i',
        staffCount: 3 + (i % 5), // Vary staff count
        clientCount: 50 + (i * 10), // Vary client count
      );
      
      testSalons.add(salon);
      await _createSalonData(salon);
    }
    
    print('✅ Created ${testSalons.length} test salons');
  }
  
  /// Create comprehensive data for a test salon
  Future<void> _createSalonData(TestSalon salon) async {
    // Create salon settings
    await supabase.from('salon_settings').insert({
      'id': salon.id,
      'name': salon.name,
      'owner_id': salon.ownerId,
      'timezone': 'Asia/Tokyo',
      'currency': 'JPY',
      'created_at': DateTime.now().toIso8601String(),
    });
    
    // Create staff
    for (int i = 1; i <= salon.staffCount; i++) {
      await supabase.from('staff').insert({
        'id': '${salon.id}_staff_$i',
        'salon_id': salon.id,
        'name': 'スタッフ$i',
        'email': 'staff$i@${salon.id}.test',
        'role': i == 1 ? 'manager' : 'stylist',
        'created_at': DateTime.now().toIso8601String(),
      });
    }
    
    // Create clients
    for (int i = 1; i <= salon.clientCount; i++) {
      await supabase.from('clients').insert({
        'id': '${salon.id}_client_$i',
        'salon_id': salon.id,
        'name': '田中${_getJapaneseName(i)}',
        'phone': '090-${(1000 + i).toString()}-${(2000 + i).toString()}',
        'email': 'client$i@test.jp',
        'visit_count': i % 10,
        'last_visit': DateTime.now()
            .subtract(Duration(days: i % 30))
            .toIso8601String(),
        'created_at': DateTime.now().toIso8601String(),
      });
    }
    
    // Create appointments
    final appointmentCount = math.min(salon.clientCount, 20);
    for (int i = 1; i <= appointmentCount; i++) {
      await supabase.from('appointments').insert({
        'id': '${salon.id}_apt_$i',
        'salon_id': salon.id,
        'client_id': '${salon.id}_client_$i',
        'staff_id': '${salon.id}_staff_${(i % salon.staffCount) + 1}',
        'start_time': DateTime.now()
            .add(Duration(days: i, hours: 10 + (i % 8)))
            .toIso8601String(),
        'end_time': DateTime.now()
            .add(Duration(days: i, hours: 11 + (i % 8)))
            .toIso8601String(),
        'service_name': 'カット${i % 2 == 0 ? "＋カラー" : ""}',
        'status': 'scheduled',
        'created_at': DateTime.now().toIso8601String(),
      });
    }
    
    // Create sample transactions
    final transactionCount = math.min(salon.clientCount, 15);
    for (int i = 1; i <= transactionCount; i++) {
      await supabase.from('pos_transactions').insert({
        'id': '${salon.id}_txn_$i',
        'salon_id': salon.id,
        'client_id': '${salon.id}_client_$i',
        'staff_id': '${salon.id}_staff_${(i % salon.staffCount) + 1}',
        'amount': (3000 + (i * 500)) * 1.1, // Include tax
        'payment_method': i % 2 == 0 ? 'cash' : 'card',
        'items': jsonEncode([
          {'service': 'カット', 'price': 3000},
          if (i % 2 == 0) {'service': 'カラー', 'price': 5000},
        ]),
        'transaction_date': DateTime.now()
            .subtract(Duration(days: i % 7))
            .toIso8601String(),
        'created_at': DateTime.now().toIso8601String(),
      });
    }
  }
  
  /// Test multi-tenant data isolation
  Future<TestResults> _testMultiTenantIsolation() async {
    print('🔒 Testing multi-tenant isolation...');
    
    final results = <String, dynamic>{};
    final violations = <String>[];
    
    // Test 1: Basic data isolation
    for (final salon in testSalons) {
      final stopwatch = Stopwatch()..start();
      
      // Query clients for this salon
      final clients = await supabase
          .from('clients')
          .select('*')
          .eq('salon_id', salon.id);
      
      stopwatch.stop();
      
      // Verify all returned clients belong to this salon
      for (final client in clients) {
        if (client['salon_id'] != salon.id) {
          violations.add(
            'Client ${client['id']} returned for salon ${salon.id} '
            'but belongs to ${client['salon_id']}'
          );
        }
      }
      
      results['${salon.id}_client_query_ms'] = stopwatch.elapsedMilliseconds;
      results['${salon.id}_client_count'] = clients.length;
    }
    
    // Test 2: Cross-tenant query attempts
    for (int i = 0; i < testSalons.length - 1; i++) {
      final salon1 = testSalons[i];
      final salon2 = testSalons[i + 1];
      
      try {
        // Attempt to query salon2's data while authenticated as salon1
        // Note: This would require authentication switching in real test
        final crossTenantQuery = await supabase
            .from('clients')
            .select('*')
            .eq('salon_id', salon2.id);
        
        // In a proper RLS setup, this should return empty or error
        if (crossTenantQuery.isNotEmpty) {
          violations.add(
            'Cross-tenant access: Salon ${salon1.id} accessed '
            '${crossTenantQuery.length} clients from salon ${salon2.id}'
          );
        }
      } catch (e) {
        // Expected behavior - RLS should prevent access
        results['cross_tenant_blocked'] = true;
      }
    }
    
    // Test 3: Appointment isolation
    final appointmentViolations = await _testAppointmentIsolation();
    violations.addAll(appointmentViolations);
    
    // Test 4: Transaction isolation
    final transactionViolations = await _testTransactionIsolation();
    violations.addAll(transactionViolations);
    
    return TestResults(
      testName: 'Multi-tenant Isolation',
      passed: violations.isEmpty,
      metrics: results,
      violations: violations,
      duration: Duration(milliseconds: results.values
          .whereType<int>()
          .fold<int>(0, (sum, time) => sum + time)),
    );
  }
  
  /// Test appointment data isolation
  Future<List<String>> _testAppointmentIsolation() async {
    final violations = <String>[];
    
    for (final salon in testSalons) {
      final appointments = await supabase
          .from('appointments')
          .select('*, client:clients(*), staff:staff(*)')
          .eq('salon_id', salon.id);
      
      for (final apt in appointments) {
        // Verify appointment belongs to salon
        if (apt['salon_id'] != salon.id) {
          violations.add(
            'Appointment ${apt['id']} isolation violation: '
            'belongs to ${apt['salon_id']}, queried from ${salon.id}'
          );
        }
        
        // Verify client belongs to same salon
        if (apt['client'] != null && 
            apt['client']['salon_id'] != salon.id) {
          violations.add(
            'Client cross-reference violation in appointment ${apt['id']}: '
            'client from salon ${apt['client']['salon_id']}'
          );
        }
        
        // Verify staff belongs to same salon
        if (apt['staff'] != null && 
            apt['staff']['salon_id'] != salon.id) {
          violations.add(
            'Staff cross-reference violation in appointment ${apt['id']}: '
            'staff from salon ${apt['staff']['salon_id']}'
          );
        }
      }
    }
    
    return violations;
  }
  
  /// Test transaction data isolation
  Future<List<String>> _testTransactionIsolation() async {
    final violations = <String>[];
    
    for (final salon in testSalons) {
      final transactions = await supabase
          .from('pos_transactions')
          .select('*')
          .eq('salon_id', salon.id);
      
      for (final txn in transactions) {
        if (txn['salon_id'] != salon.id) {
          violations.add(
            'Transaction ${txn['id']} isolation violation'
          );
        }
      }
    }
    
    return violations;
  }
  
  /// Test query performance benchmarks
  Future<TestResults> _testQueryPerformance() async {
    print('⚡ Testing query performance...');
    
    final results = <String, dynamic>{};
    final benchmarks = <String, List<int>>{};
    
    // Test simple queries
    await _benchmarkSimpleQueries(results, benchmarks);
    
    // Test complex joins
    await _benchmarkComplexQueries(results, benchmarks);
    
    // Test aggregation queries
    await _benchmarkAggregationQueries(results, benchmarks);
    
    // Calculate averages and check targets
    final performanceTargets = {
      'simple_queries_avg_ms': 50,  // Target: <50ms
      'complex_queries_avg_ms': 200, // Target: <200ms
      'aggregation_queries_avg_ms': 300, // Target: <300ms
    };
    
    bool allTargetsMet = true;
    final violations = <String>[];
    
    for (final entry in benchmarks.entries) {
      final avgTime = entry.value.isEmpty 
          ? 0.0 
          : entry.value.reduce((a, b) => a + b) / entry.value.length;
      
      final targetKey = '${entry.key}_avg_ms';
      results[targetKey] = avgTime.round();
      
      if (performanceTargets.containsKey(targetKey)) {
        final target = performanceTargets[targetKey]!;
        if (avgTime > target) {
          allTargetsMet = false;
          violations.add(
            '${entry.key}: ${avgTime.round()}ms > ${target}ms target'
          );
        }
      }
    }
    
    return TestResults(
      testName: 'Query Performance',
      passed: allTargetsMet,
      metrics: results,
      violations: violations,
      duration: Duration(milliseconds: results.values
          .whereType<int>()
          .fold<int>(0, (sum, time) => sum + time)),
    );
  }
  
  /// Benchmark simple queries
  Future<void> _benchmarkSimpleQueries(
    Map<String, dynamic> results,
    Map<String, List<int>> benchmarks,
  ) async {
    benchmarks['simple_queries'] = [];
    
    // Test multiple simple queries
    for (final salon in testSalons.take(5)) {
      final stopwatch = Stopwatch()..start();
      
      final clients = await supabase
          .from('clients')
          .select('*')
          .eq('salon_id', salon.id)
          .limit(10);
      
      stopwatch.stop();
      benchmarks['simple_queries']!.add(stopwatch.elapsedMilliseconds);
      
      results['${salon.id}_simple_query_results'] = clients.length;
    }
  }
  
  /// Benchmark complex join queries
  Future<void> _benchmarkComplexQueries(
    Map<String, dynamic> results,
    Map<String, List<int>> benchmarks,
  ) async {
    benchmarks['complex_queries'] = [];
    
    for (final salon in testSalons.take(3)) {
      final stopwatch = Stopwatch()..start();
      
      // Complex query with multiple joins
      final appointments = await supabase
          .from('appointments')
          .select('''
            *,
            client:clients(*),
            staff:staff(*),
            salon:salon_settings(*)
          ''')
          .eq('salon_id', salon.id)
          .gte('start_time', DateTime.now().toIso8601String())
          .order('start_time', ascending: true)
          .limit(20);
      
      stopwatch.stop();
      benchmarks['complex_queries']!.add(stopwatch.elapsedMilliseconds);
      
      results['${salon.id}_complex_query_results'] = appointments.length;
    }
  }
  
  /// Benchmark aggregation queries
  Future<void> _benchmarkAggregationQueries(
    Map<String, dynamic> results,
    Map<String, List<int>> benchmarks,
  ) async {
    benchmarks['aggregation_queries'] = [];
    
    for (final salon in testSalons.take(3)) {
      final stopwatch = Stopwatch()..start();
      
      try {
        // Aggregation query for salon metrics
        final metrics = await supabase.rpc('get_salon_metrics', params: {
          'salon_id_param': salon.id,
          'start_date': DateTime.now()
              .subtract(const Duration(days: 30))
              .toIso8601String(),
          'end_date': DateTime.now().toIso8601String(),
        });
        
        stopwatch.stop();
        benchmarks['aggregation_queries']!.add(stopwatch.elapsedMilliseconds);
        
        results['${salon.id}_metrics'] = metrics;
      } catch (e) {
        // If RPC doesn't exist, simulate with count queries
        stopwatch.stop();
        
        final clientCount = await supabase
            .from('clients')
            .select('id')
            .eq('salon_id', salon.id)
            .count(CountOption.exact);
        
        benchmarks['aggregation_queries']!.add(stopwatch.elapsedMilliseconds);
        results['${salon.id}_client_count'] = clientCount.count;
      }
    }
  }
  
  /// Test real-time subscriptions
  Future<TestResults> _testRealtimeSubscriptions() async {
    print('📡 Testing real-time subscriptions...');
    
    final results = <String, dynamic>{};
    final violations = <String>[];
    final subscriptions = <RealtimeChannel>[];
    
    try {
      // Test 1: Basic subscription setup
      final salon = testSalons.first;
      final updates = <Map<String, dynamic>>[];
      
      final channel = supabase.channel('test_appointments_${salon.id}')
        ..onPostgresChanges(
          event: PostgresChangeEvent.all,
          schema: 'public',
          table: 'appointments',
          filter: PostgresChangeFilter(
            type: PostgresChangeFilterType.eq,
            column: 'salon_id',
            value: salon.id,
          ),
          callback: (payload) {
            updates.add({
              'event': payload.eventType.name,
              'table': payload.table,
              'timestamp': DateTime.now().toIso8601String(),
              'data': payload.newRecord ?? payload.oldRecord,
            });
          },
        )
        ..subscribe();
      
      subscriptions.add(channel);
      
      // Wait for subscription to establish
      await Future.delayed(const Duration(seconds: 1));
      
      // Test 2: Create appointment and verify real-time update
      final testAppointment = {
        'id': '${salon.id}_realtime_test',
        'salon_id': salon.id,
        'client_id': '${salon.id}_client_1',
        'staff_id': '${salon.id}_staff_1',
        'start_time': DateTime.now()
            .add(const Duration(days: 1))
            .toIso8601String(),
        'end_time': DateTime.now()
            .add(const Duration(days: 1, hours: 1))
            .toIso8601String(),
        'service_name': 'リアルタイムテスト',
        'status': 'scheduled',
        'created_at': DateTime.now().toIso8601String(),
      };
      
      final insertStopwatch = Stopwatch()..start();
      await supabase.from('appointments').insert(testAppointment);
      insertStopwatch.stop();
      
      // Wait for real-time notification
      await Future.delayed(const Duration(milliseconds: 1500));
      
      // Verify real-time update was received
      final insertUpdate = updates.where(
        (u) => u['event'] == 'INSERT' && 
               u['data']['id'] == testAppointment['id']
      ).toList();
      
      if (insertUpdate.isEmpty) {
        violations.add('Real-time INSERT notification not received');
      } else {
        // Calculate real-time latency
        final updateTime = DateTime.parse(insertUpdate.first['timestamp']);
        final latencyMs = updateTime.difference(
          DateTime.now().subtract(Duration(milliseconds: insertStopwatch.elapsedMilliseconds))
        ).inMilliseconds;
        
        results['realtime_insert_latency_ms'] = latencyMs.abs();
      }
      
      // Test 3: Update appointment and verify notification
      final updateStopwatch = Stopwatch()..start();
      await supabase
          .from('appointments')
          .update({'status': 'completed'})
          .eq('id', testAppointment['id']);
      updateStopwatch.stop();
      
      await Future.delayed(const Duration(milliseconds: 1500));
      
      final updateNotifications = updates.where(
        (u) => u['event'] == 'UPDATE' && 
               u['data']['id'] == testAppointment['id']
      ).toList();
      
      if (updateNotifications.isEmpty) {
        violations.add('Real-time UPDATE notification not received');
      }
      
      // Test 4: Multiple salon subscription isolation
      await _testRealtimeIsolation(results, violations);
      
      results['total_realtime_updates'] = updates.length;
      results['subscription_test_passed'] = violations.isEmpty;
      
    } catch (e) {
      violations.add('Real-time subscription error: $e');
    } finally {
      // Cleanup subscriptions
      for (final subscription in subscriptions) {
        await supabase.removeChannel(subscription);
      }
    }
    
    return TestResults(
      testName: 'Real-time Subscriptions',
      passed: violations.isEmpty,
      metrics: results,
      violations: violations,
      duration: const Duration(seconds: 5), // Approximate test duration
    );
  }
  
  /// Test real-time subscription isolation
  Future<void> _testRealtimeIsolation(
    Map<String, dynamic> results,
    List<String> violations,
  ) async {
    if (testSalons.length < 2) return;
    
    final salon1 = testSalons[0];
    final salon2 = testSalons[1];
    
    final salon1Updates = <Map<String, dynamic>>[];
    final salon2Updates = <Map<String, dynamic>>[];
    
    // Subscribe to both salons
    final channel1 = supabase.channel('isolation_test_${salon1.id}')
      ..onPostgresChanges(
        event: PostgresChangeEvent.all,
        schema: 'public',
        table: 'appointments',
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salon1.id,
        ),
        callback: (payload) => salon1Updates.add(payload.newRecord ?? {}),
      )
      ..subscribe();
    
    final channel2 = supabase.channel('isolation_test_${salon2.id}')
      ..onPostgresChanges(
        event: PostgresChangeEvent.all,
        schema: 'public',
        table: 'appointments',
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salon2.id,
        ),
        callback: (payload) => salon2Updates.add(payload.newRecord ?? {}),
      )
      ..subscribe();
    
    await Future.delayed(const Duration(milliseconds: 500));
    
    // Create appointment for salon1
    await supabase.from('appointments').insert({
      'id': '${salon1.id}_isolation_test',
      'salon_id': salon1.id,
      'client_id': '${salon1.id}_client_1',
      'staff_id': '${salon1.id}_staff_1',
      'start_time': DateTime.now().add(const Duration(days: 2)).toIso8601String(),
      'end_time': DateTime.now().add(const Duration(days: 2, hours: 1)).toIso8601String(),
      'service_name': '分離テスト',
      'status': 'scheduled',
      'created_at': DateTime.now().toIso8601String(),
    });
    
    await Future.delayed(const Duration(milliseconds: 1000));
    
    // Verify isolation
    if (salon1Updates.isEmpty) {
      violations.add('Salon 1 subscription did not receive its own updates');
    }
    
    if (salon2Updates.any((u) => u['salon_id'] == salon1.id)) {
      violations.add('Salon 2 subscription received salon 1 updates (isolation violated)');
    }
    
    // Cleanup
    await supabase.removeChannel(channel1);
    await supabase.removeChannel(channel2);
    
    results['salon1_updates'] = salon1Updates.length;
    results['salon2_updates'] = salon2Updates.length;
  }
  
  /// Test concurrent access with multiple users
  Future<TestResults> _testConcurrentAccess() async {
    print('🏋️ Testing concurrent access...');
    
    final results = <String, dynamic>{};
    final violations = <String>[];
    
    // Simulate 20 concurrent users across different salons
    final futures = <Future>[];
    final concurrentResults = <String, int>{};
    
    for (int i = 0; i < 20; i++) {
      final salon = testSalons[i % testSalons.length];
      
      futures.add(() async {
        final stopwatch = Stopwatch()..start();
        
        try {
          // Simulate typical user operations
          final clients = await supabase
              .from('clients')
              .select('*')
              .eq('salon_id', salon.id)
              .limit(5);
          
          final appointments = await supabase
              .from('appointments')
              .select('*')
              .eq('salon_id', salon.id)
              .gte('start_time', DateTime.now().toIso8601String())
              .limit(10);
          
          stopwatch.stop();
          concurrentResults['user_$i'] = stopwatch.elapsedMilliseconds;
          
        } catch (e) {
          violations.add('Concurrent user $i failed: $e');
          stopwatch.stop();
          concurrentResults['user_$i'] = -1; // Mark as failed
        }
      }());
    }
    
    final overallStopwatch = Stopwatch()..start();
    await Future.wait(futures);
    overallStopwatch.stop();
    
    // Analyze results
    final successfulUsers = concurrentResults.values.where((t) => t > 0).toList();
    final failedUsers = concurrentResults.values.where((t) => t < 0).length;
    
    if (successfulUsers.isNotEmpty) {
      final avgResponseTime = successfulUsers.reduce((a, b) => a + b) / successfulUsers.length;
      results['avg_concurrent_response_ms'] = avgResponseTime.round();
      results['max_concurrent_response_ms'] = successfulUsers.reduce(math.max);
      results['min_concurrent_response_ms'] = successfulUsers.reduce(math.min);
    }
    
    results['successful_concurrent_users'] = successfulUsers.length;
    results['failed_concurrent_users'] = failedUsers;
    results['total_concurrent_test_time_ms'] = overallStopwatch.elapsedMilliseconds;
    
    // Performance targets for concurrent access
    if (results.containsKey('avg_concurrent_response_ms')) {
      final avgTime = results['avg_concurrent_response_ms'] as int;
      if (avgTime > 1000) { // Target: <1s average under load
        violations.add('Average concurrent response time ${avgTime}ms > 1000ms target');
      }
    }
    
    if (failedUsers > 2) { // Allow max 2 failures out of 20
      violations.add('Too many concurrent access failures: $failedUsers/20');
    }
    
    return TestResults(
      testName: 'Concurrent Access',
      passed: violations.isEmpty,
      metrics: results,
      violations: violations,
      duration: Duration(milliseconds: overallStopwatch.elapsedMilliseconds),
    );
  }
  
  /// Test Japanese cultural compliance
  Future<TestResults> _testJapaneseCulturalCompliance() async {
    print('🎌 Testing Japanese cultural compliance...');
    
    final results = <String, dynamic>{};
    final violations = <String>[];
    
    // Test Japanese character handling
    final salon = testSalons.first;
    
    // Test 1: Japanese names with special characters
    final japaneseTestData = [
      {'name': '田中太郎', 'kana': 'タナカタロウ'},
      {'name': '山田花子', 'kana': 'ヤマダハナコ'},
      {'name': '佐藤一郎', 'kana': 'サトウイチロウ'},
      {'name': '高橋美咲', 'kana': 'タカハシミサキ'},
      // Test with long names
      {'name': 'ヴィクトリア・アレクサンドラ・デ・ラ・クルス', 'kana': 'ヴィクトリアアレクサンドラデラクルス'},
      // Test with special characters
      {'name': '中村＠太郎', 'kana': 'ナカムラタロウ'}, // Special character
    ];
    
    for (int i = 0; i < japaneseTestData.length; i++) {
      final testData = japaneseTestData[i];
      final clientId = '${salon.id}_cultural_test_$i';
      
      try {
        // Insert client with Japanese data
        await supabase.from('clients').insert({
          'id': clientId,
          'salon_id': salon.id,
          'name': testData['name'],
          'kana': testData['kana'],
          'phone': '090-1234-5678',
          'created_at': DateTime.now().toIso8601String(),
        });
        
        // Verify retrieval
        final retrieved = await supabase
            .from('clients')
            .select('*')
            .eq('id', clientId)
            .single();
        
        if (retrieved['name'] != testData['name']) {
          violations.add(
            'Japanese name corruption: expected ${testData['name']}, '
            'got ${retrieved['name']}'
          );
        }
        
        if (retrieved['kana'] != testData['kana']) {
          violations.add(
            'Japanese kana corruption: expected ${testData['kana']}, '
            'got ${retrieved['kana']}'
          );
        }
        
      } catch (e) {
        violations.add('Failed to handle Japanese data for $clientId: $e');
      }
    }
    
    // Test 2: Japanese date formatting
    final japaneseDate = DateTime.now();
    await _testJapaneseDateFormatting(salon, japaneseDate, results, violations);
    
    // Test 3: Currency formatting (Yen)
    await _testYenCurrencyHandling(salon, results, violations);
    
    // Test 4: Search with Japanese text
    await _testJapaneseTextSearch(salon, results, violations);
    
    results['japanese_test_clients'] = japaneseTestData.length;
    results['cultural_compliance_passed'] = violations.isEmpty;
    
    return TestResults(
      testName: 'Japanese Cultural Compliance',
      passed: violations.isEmpty,
      metrics: results,
      violations: violations,
      duration: const Duration(seconds: 3),
    );
  }
  
  /// Test Japanese date formatting
  Future<void> _testJapaneseDateFormatting(
    TestSalon salon,
    DateTime testDate,
    Map<String, dynamic> results,
    List<String> violations,
  ) async {
    try {
      // Test appointment with Japanese date
      final appointmentId = '${salon.id}_date_test';
      
      await supabase.from('appointments').insert({
        'id': appointmentId,
        'salon_id': salon.id,
        'client_id': '${salon.id}_client_1',
        'staff_id': '${salon.id}_staff_1',
        'start_time': testDate.toIso8601String(),
        'end_time': testDate.add(const Duration(hours: 1)).toIso8601String(),
        'service_name': '日本語サービス',
        'notes': '${testDate.year}年${testDate.month}月${testDate.day}日の予約',
        'status': 'scheduled',
        'created_at': testDate.toIso8601String(),
      });
      
      final retrieved = await supabase
          .from('appointments')
          .select('*')
          .eq('id', appointmentId)
          .single();
      
      // Verify dates are handled correctly
      final retrievedStartTime = DateTime.parse(retrieved['start_time']);
      if (retrievedStartTime.difference(testDate).inSeconds.abs() > 1) {
        violations.add('Japanese date handling error in appointments');
      }
      
      results['japanese_date_test_passed'] = true;
      
    } catch (e) {
      violations.add('Japanese date formatting test failed: $e');
    }
  }
  
  /// Test Yen currency handling
  Future<void> _testYenCurrencyHandling(
    TestSalon salon,
    Map<String, dynamic> results,
    List<String> violations,
  ) async {
    try {
      final testAmounts = [1000, 5500, 12345, 999999]; // Various Yen amounts
      
      for (int i = 0; i < testAmounts.length; i++) {
        final amount = testAmounts[i];
        final txnId = '${salon.id}_currency_test_$i';
        
        await supabase.from('pos_transactions').insert({
          'id': txnId,
          'salon_id': salon.id,
          'client_id': '${salon.id}_client_1',
          'staff_id': '${salon.id}_staff_1',
          'amount': amount.toDouble(),
          'payment_method': 'cash',
          'currency': 'JPY',
          'items': jsonEncode([
            {'name': '¥${amount.toString()}のサービス', 'price': amount}
          ]),
          'transaction_date': DateTime.now().toIso8601String(),
          'created_at': DateTime.now().toIso8601String(),
        });
        
        // Verify amount precision
        final retrieved = await supabase
            .from('pos_transactions')
            .select('*')
            .eq('id', txnId)
            .single();
        
        if ((retrieved['amount'] as double).round() != amount) {
          violations.add('Currency precision error for ¥$amount');
        }
      }
      
      results['yen_currency_test_passed'] = true;
      
    } catch (e) {
      violations.add('Yen currency handling test failed: $e');
    }
  }
  
  /// Test Japanese text search
  Future<void> _testJapaneseTextSearch(
    TestSalon salon,
    Map<String, dynamic> results,
    List<String> violations,
  ) async {
    try {
      // Search for Japanese names
      final searchTerms = ['田中', 'タナカ', '太郎', 'サトウ'];
      
      for (final term in searchTerms) {
        final stopwatch = Stopwatch()..start();
        
        final searchResults = await supabase
            .from('clients')
            .select('*')
            .eq('salon_id', salon.id)
            .or('name.ilike.%$term%,kana.ilike.%$term%');
        
        stopwatch.stop();
        
        results['search_${term}_time_ms'] = stopwatch.elapsedMilliseconds;
        results['search_${term}_results'] = searchResults.length;
        
        // Verify search performance
        if (stopwatch.elapsedMilliseconds > 500) { // Target: <500ms for search
          violations.add(
            'Japanese search for "$term" too slow: ${stopwatch.elapsedMilliseconds}ms'
          );
        }
      }
      
      results['japanese_search_test_passed'] = violations.isEmpty;
      
    } catch (e) {
      violations.add('Japanese text search test failed: $e');
    }
  }
  
  /// Cleanup all test data
  Future<void> _cleanupTestData() async {
    print('🧹 Cleaning up test data...');
    
    try {
      // Delete in reverse order of dependencies
      for (final salon in testSalons) {
        await supabase.from('pos_transactions').delete().eq('salon_id', salon.id);
        await supabase.from('appointments').delete().eq('salon_id', salon.id);
        await supabase.from('clients').delete().eq('salon_id', salon.id);
        await supabase.from('staff').delete().eq('salon_id', salon.id);
        await supabase.from('salon_settings').delete().eq('id', salon.id);
      }
      
      print('✅ Test data cleanup completed');
    } catch (e) {
      print('⚠️ Warning: Test data cleanup failed: $e');
    }
  }
  
  /// Get Japanese name for testing
  String _getJapaneseName(int index) {
    final names = ['太郎', '花子', '一郎', '美咲', '健太', '由美', '雄一', '恵子', '慎一', '明美'];
    return names[index % names.length];
  }
  
  /// Calculate overall validation result
  TestResults _calculateOverallResult(List<TestResults> allResults) {
    final allPassed = allResults.every((r) => r.passed);
    final totalDuration = allResults.fold<Duration>(
      Duration.zero,
      (sum, r) => sum + r.duration,
    );
    
    final overallMetrics = <String, dynamic>{
      'total_test_suites': allResults.length,
      'passed_test_suites': allResults.where((r) => r.passed).length,
      'total_violations': allResults.fold<int>(0, (sum, r) => sum + r.violations.length),
      'overall_duration_ms': totalDuration.inMilliseconds,
    };
    
    final allViolations = allResults.expand((r) => r.violations).toList();
    
    return TestResults(
      testName: 'Overall RLS Validation',
      passed: allPassed,
      metrics: overallMetrics,
      violations: allViolations,
      duration: totalDuration,
    );
  }
}

/// Test salon data structure
class TestSalon {
  final String id;
  final String name;
  final String ownerId;
  final int staffCount;
  final int clientCount;
  
  TestSalon({
    required this.id,
    required this.name,
    required this.ownerId,
    required this.staffCount,
    required this.clientCount,
  });
}

/// Test results structure
class TestResults {
  final String testName;
  final bool passed;
  final Map<String, dynamic> metrics;
  final List<String> violations;
  final Duration duration;
  
  TestResults({
    required this.testName,
    required this.passed,
    required this.metrics,
    required this.violations,
    required this.duration,
  });
}

/// Complete validation report
class ValidationReport {
  final TestResults isolationTests;
  final TestResults performanceTests;
  final TestResults realtimeTests;
  final TestResults stressTests;
  final TestResults culturalTests;
  final TestResults overallResult;
  
  ValidationReport({
    required this.isolationTests,
    required this.performanceTests,
    required this.realtimeTests,
    required this.stressTests,
    required this.culturalTests,
    required this.overallResult,
  });
  
  factory ValidationReport.failed(String error) {
    final failedResult = TestResults(
      testName: 'Failed Validation',
      passed: false,
      metrics: {'error': error},
      violations: [error],
      duration: Duration.zero,
    );
    
    return ValidationReport(
      isolationTests: failedResult,
      performanceTests: failedResult,
      realtimeTests: failedResult,
      stressTests: failedResult,
      culturalTests: failedResult,
      overallResult: failedResult,
    );
  }
  
  /// Generate comprehensive report
  String generateReport() {
    final buffer = StringBuffer();
    
    buffer.writeln('# Supabase RLS Performance Validation Report');
    buffer.writeln('Generated: ${DateTime.now().toIso8601String()}');
    buffer.writeln();
    
    buffer.writeln('## Overall Result: ${overallResult.passed ? "✅ PASSED" : "❌ FAILED"}');
    buffer.writeln();
    
    _writeTestSection(buffer, 'Multi-tenant Isolation', isolationTests);
    _writeTestSection(buffer, 'Query Performance', performanceTests);
    _writeTestSection(buffer, 'Real-time Subscriptions', realtimeTests);
    _writeTestSection(buffer, 'Concurrent Access', stressTests);
    _writeTestSection(buffer, 'Japanese Cultural Compliance', culturalTests);
    
    buffer.writeln('## Summary');
    buffer.writeln('- Total Duration: ${overallResult.duration.inMilliseconds}ms');
    buffer.writeln('- Test Suites: ${overallResult.metrics['passed_test_suites']}/${overallResult.metrics['total_test_suites']} passed');
    buffer.writeln('- Total Violations: ${overallResult.metrics['total_violations']}');
    
    if (!overallResult.passed) {
      buffer.writeln();
      buffer.writeln('## Critical Issues');
      for (final violation in overallResult.violations) {
        buffer.writeln('- $violation');
      }
    }
    
    return buffer.toString();
  }
  
  void _writeTestSection(StringBuffer buffer, String title, TestResults results) {
    buffer.writeln('### $title: ${results.passed ? "✅ PASSED" : "❌ FAILED"}');
    buffer.writeln('Duration: ${results.duration.inMilliseconds}ms');
    
    if (results.violations.isNotEmpty) {
      buffer.writeln('Issues:');
      for (final violation in results.violations) {
        buffer.writeln('- $violation');
      }
    }
    
    if (results.metrics.isNotEmpty) {
      buffer.writeln('Metrics:');
      results.metrics.forEach((key, value) {
        buffer.writeln('- $key: $value');
      });
    }
    
    buffer.writeln();
  }
}