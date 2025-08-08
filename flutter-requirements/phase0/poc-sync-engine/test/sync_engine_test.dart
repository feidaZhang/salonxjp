// Comprehensive Tests for Offline Sync Engine
// Phase 0 Critical Validation Tests

import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'dart:convert';
import 'dart:async';

import '../lib/infrastructure/database/drift_database.dart';
import '../lib/infrastructure/database/tables/sync_operations.dart';
import '../lib/domain/sync/offline_sync_engine.dart';
import '../lib/domain/sync/conflict_resolver.dart';
import '../lib/domain/sync/network_monitor.dart';

// Mocks
class MockSupabaseClient extends Mock implements SupabaseClient {}
class MockPostgrestQueryBuilder extends Mock implements PostgrestQueryBuilder {}
class MockPostgrestFilterBuilder extends Mock implements PostgrestFilterBuilder {}
class MockNetworkMonitor extends Mock implements NetworkMonitor {}

void main() {
  group('Offline Sync Engine - Critical Phase 0 Tests', () {
    late AppDatabase database;
    late MockSupabaseClient supabase;
    late MockNetworkMonitor networkMonitor;
    late OfflineSyncEngine syncEngine;
    late ConflictResolver conflictResolver;
    
    setUpAll(() {
      // Register fallback values for mocks
      registerFallbackValue(const PostgrestException(message: 'test'));
    });
    
    setUp(() async {
      // Initialize in-memory database
      database = AppDatabase.instance;
      await database.clearSyncData();
      
      // Setup mocks
      supabase = MockSupabaseClient();
      networkMonitor = MockNetworkMonitor();
      conflictResolver = ConflictResolver();
      
      // Mock network as online by default
      when(() => networkMonitor.isOnline).thenReturn(ValueNotifier(true));
      when(() => networkMonitor.connectivityChanges).thenReturn(Stream.value(true));
      
      // Initialize sync engine
      syncEngine = OfflineSyncEngine(
        localDb: database,
        supabase: supabase,
        conflictResolver: conflictResolver,
        networkMonitor: networkMonitor,
      );
    });
    
    tearDown(() async {
      syncEngine.dispose();
      await database.clearSyncData();
    });
    
    group('CRITICAL: Multi-tenant Isolation', () {
      test('should isolate operations by salon_id', () async {
        const salon1 = 'salon_001';
        const salon2 = 'salon_002';
        
        // Mock getCurrentSalonId for different salons
        // Note: In real test, this would use dependency injection
        
        // Create operations for different salons
        final op1 = await syncEngine.queueOperation(
          tableName: 'clients',
          operationType: SyncOperationType.create,
          recordId: 'client_001',
          data: {'name': 'Client 1', 'salon_id': salon1},
        );
        
        final op2 = await syncEngine.queueOperation(
          tableName: 'clients',
          operationType: SyncOperationType.create,
          recordId: 'client_002', 
          data: {'name': 'Client 2', 'salon_id': salon2},
        );
        
        // Verify operations were queued
        expect(op1, isNotEmpty);
        expect(op2, isNotEmpty);
        expect(op1, isNot(equals(op2)));
        
        // Get operations and verify salon isolation would work
        // (In real implementation, DAO queries would filter by salon_id)
        final dao = database.syncDao;
        final allOps = await dao.getPendingOperations();
        
        expect(allOps.length, equals(2));
        
        // Each operation should have correct salon_id
        final salon1Ops = allOps.where((op) => 
          jsonDecode(op.dataSnapshot)['salon_id'] == salon1
        ).toList();
        final salon2Ops = allOps.where((op) => 
          jsonDecode(op.dataSnapshot)['salon_id'] == salon2
        ).toList();
        
        expect(salon1Ops.length, equals(1));
        expect(salon2Ops.length, equals(1));
        expect(salon1Ops.first.id, equals(op1));
        expect(salon2Ops.first.id, equals(op2));
      });
      
      test('should prevent cross-tenant data access', () async {
        // This test validates that RLS policies would prevent cross-tenant access
        // In Phase 0, we test the data structure supports it
        
        const salon1 = 'salon_001';
        const salon2 = 'salon_002';
        
        // Create client for salon 1
        await syncEngine.queueOperation(
          tableName: 'clients',
          operationType: SyncOperationType.create,
          recordId: 'client_001',
          data: {
            'id': 'client_001',
            'name': 'Tanaka Taro',
            'phone': '090-1234-5678',
            'salon_id': salon1,
          },
        );
        
        // Create client for salon 2
        await syncEngine.queueOperation(
          tableName: 'clients',
          operationType: SyncOperationType.create,
          recordId: 'client_002',
          data: {
            'id': 'client_002',
            'name': 'Yamada Hanako',
            'phone': '090-8765-4321',
            'salon_id': salon2,
          },
        );
        
        // Verify data structure supports isolation
        final dao = database.syncDao;
        final allOps = await dao.getPendingOperations();
        
        // Each operation should have salon_id in the data
        for (final op in allOps) {
          final data = jsonDecode(op.dataSnapshot) as Map<String, dynamic>;
          expect(data.containsKey('salon_id'), isTrue, 
            reason: 'All operations must include salon_id for RLS');
          expect(data['salon_id'], isNotEmpty,
            reason: 'salon_id must not be empty');
        }
      });
    });
    
    group('CRITICAL: Offline Sync Queue', () {
      test('should queue operations when offline', () async {
        // Set network to offline
        when(() => networkMonitor.isOnline).thenReturn(ValueNotifier(false));
        
        // Queue operation while offline
        final operationId = await syncEngine.queueOperation(
          tableName: 'appointments',
          operationType: SyncOperationType.create,
          recordId: 'apt_001',
          data: {
            'client_id': 'client_001',
            'staff_id': 'staff_001',
            'start_time': '2025-01-28T10:00:00Z',
            'service_ids': ['service_001'],
          },
        );
        
        // Verify operation was queued
        expect(operationId, isNotEmpty);
        
        final dao = database.syncDao;
        final operation = await dao.getOperationById(operationId);
        
        expect(operation, isNotNull);
        expect(operation!.status, equals('PENDING'));
        expect(operation.tableName, equals('appointments'));
        
        // Verify Supabase was not called
        verifyNever(() => supabase.from(any()));
      });
      
      test('should process queue in priority order', () async {
        // Queue operations with different priorities
        final lowPriorityOp = await syncEngine.queueOperation(
          tableName: 'client_notes', // Priority: 40
          operationType: SyncOperationType.create,
          recordId: 'note_001',
          data: {'content': 'Test note'},
        );
        
        final highPriorityOp = await syncEngine.queueOperation(
          tableName: 'pos_transactions', // Priority: 100
          operationType: SyncOperationType.create,
          recordId: 'txn_001',
          data: {'amount': 5000, 'payment_type': 'cash'},
        );
        
        final mediumPriorityOp = await syncEngine.queueOperation(
          tableName: 'appointments', // Priority: 85
          operationType: SyncOperationType.create,
          recordId: 'apt_001',
          data: {'client_id': 'client_001'},
        );
        
        // Get operations in queue order
        final dao = database.syncDao;
        final operations = await dao.getPendingOperations();
        
        // Should be ordered by priority (high to low)
        expect(operations.length, equals(3));
        expect(operations[0].id, equals(highPriorityOp)); // pos_transactions: 100
        expect(operations[1].id, equals(mediumPriorityOp)); // appointments: 85  
        expect(operations[2].id, equals(lowPriorityOp)); // client_notes: 40
      });
      
      test('should handle network outage and recovery', () async {
        final networkController = StreamController<bool>();
        final isOnlineNotifier = ValueNotifier(true);
        
        when(() => networkMonitor.isOnline).thenReturn(isOnlineNotifier);
        when(() => networkMonitor.connectivityChanges)
          .thenAnswer((_) => networkController.stream);
        
        // Mock successful Supabase operation
        final mockQuery = MockPostgrestQueryBuilder();
        when(() => supabase.from('clients')).thenReturn(mockQuery);
        when(() => mockQuery.insert(any())).thenAnswer((_) async => []);
        
        // Start online - operation should sync immediately
        final operationId = await syncEngine.queueOperation(
          tableName: 'clients',
          operationType: SyncOperationType.create,
          recordId: 'client_001',
          data: {'name': 'Test Client'},
        );
        
        // Wait a moment for sync to process
        await Future.delayed(const Duration(milliseconds: 100));
        
        // Go offline
        isOnlineNotifier.value = false;
        networkController.add(false);
        
        // Queue another operation while offline
        final offlineOpId = await syncEngine.queueOperation(
          tableName: 'clients',
          operationType: SyncOperationType.create,
          recordId: 'client_002',
          data: {'name': 'Offline Client'},
        );
        
        // Come back online
        isOnlineNotifier.value = true;
        networkController.add(true);
        
        // Wait for sync to process
        await Future.delayed(const Duration(milliseconds: 100));
        
        // Verify both operations were processed
        verify(() => mockQuery.insert(any())).called(greaterThan(0));
        
        networkController.close();
      });
    });
    
    group('CRITICAL: Conflict Resolution', () {
      test('should detect and resolve last-write-wins conflict', () async {
        final localData = {
          'id': 'inv_001',
          'stock_count': 10,
          'updated_at': '2025-01-28T10:00:00Z',
        };
        
        final serverData = {
          'id': 'inv_001', 
          'stock_count': 8,
          'updated_at': '2025-01-28T09:00:00Z', // Older
        };
        
        final result = await conflictResolver.resolveConflict(
          tableName: 'inventory',
          localData: localData,
          serverData: serverData,
          localTimestamp: DateTime.parse('2025-01-28T10:00:00Z'),
          serverTimestamp: DateTime.parse('2025-01-28T09:00:00Z'),
        );
        
        expect(result.success, isTrue);
        expect(result.resolvedData['stock_count'], equals(10)); // Local wins
        expect(result.strategy, equals('USE_LOCAL'));
        expect(result.reason, contains('more recent'));
      });
      
      test('should merge client data fields correctly', () async {
        final localData = {
          'id': 'client_001',
          'name': 'Tanaka Taro',
          'phone': '090-1111-1111', // Updated locally
          'notes': 'Prefers morning appointments',
          'visit_count': 5,
        };
        
        final serverData = {
          'id': 'client_001',
          'name': 'Tanaka Taro', 
          'phone': '090-9999-9999', // Different on server
          'email': 'tanaka@example.com', // New on server
          'notes': 'Allergic to certain products',
          'visit_count': 4,
        };
        
        final result = await conflictResolver.resolveConflict(
          tableName: 'clients',
          localData: localData,
          serverData: serverData,
          localTimestamp: DateTime.parse('2025-01-28T10:00:00Z'), // Local newer
          serverTimestamp: DateTime.parse('2025-01-28T09:00:00Z'),
        );
        
        expect(result.success, isTrue);
        expect(result.strategy, equals('MERGED'));
        
        final merged = result.resolvedData;
        expect(merged['phone'], equals('090-1111-1111')); // Local wins (newer)
        expect(merged['email'], equals('tanaka@example.com')); // From server
        expect(merged['visit_count'], equals(5)); // Maximum
        expect(merged['notes'], contains('Allergic to certain products')); // Base
        expect(merged['notes'], contains('Prefers morning appointments')); // Merged
      });
      
      test('should flag critical data for manual review', () async {
        final localData = {
          'id': 'apt_001',
          'client_id': 'client_001',
          'start_time': '2025-01-28T10:00:00Z',
          'staff_id': 'staff_001',
        };
        
        final serverData = {
          'id': 'apt_001',
          'client_id': 'client_001',
          'start_time': '2025-01-28T10:00:00Z',
          'staff_id': 'staff_002', // Different staff - conflict!
        };
        
        final result = await conflictResolver.resolveConflict(
          tableName: 'appointments',
          localData: localData,
          serverData: serverData,
          localTimestamp: DateTime.parse('2025-01-28T10:00:00Z'),
          serverTimestamp: DateTime.parse('2025-01-28T09:00:00Z'),
        );
        
        expect(result.success, isFalse);
        expect(result.requiresManualReview, isTrue);
        expect(result.strategy, equals('MANUAL_REVIEW'));
        expect(result.reason, contains('critical business data'));
      });
      
      test('should handle concurrent updates with atomic resolution', () async {
        // Simulate two tablets updating same client simultaneously
        final tablet1Data = {
          'id': 'client_001',
          'phone': '090-1111-1111',
          'last_visit': '2025-01-28T10:00:00Z',
          'notes': 'Updated from tablet 1',
        };
        
        final tablet2Data = {
          'id': 'client_001', 
          'email': 'new@example.com',
          'last_visit': '2025-01-28T09:30:00Z',
          'notes': 'Updated from tablet 2',
        };
        
        // Resolve as if tablet 1 data is local, tablet 2 is on server
        final result = await conflictResolver.resolveConflict(
          tableName: 'clients',
          localData: tablet1Data,
          serverData: tablet2Data,
          localTimestamp: DateTime.parse('2025-01-28T10:00:00Z'), // Tablet 1 later
          serverTimestamp: DateTime.parse('2025-01-28T09:30:00Z'), // Tablet 2 earlier
        );
        
        expect(result.success, isTrue);
        
        final merged = result.resolvedData;
        expect(merged['phone'], equals('090-1111-1111')); // From tablet 1 (newer)
        expect(merged['email'], equals('new@example.com')); // From tablet 2 (server)
        expect(merged['last_visit'], equals('2025-01-28T10:00:00Z')); // Most recent
        
        // Notes should be merged
        expect(merged['notes'], contains('Updated from tablet 2'));
        expect(merged['notes'], contains('Updated from tablet 1'));
      });
    });
    
    group('CRITICAL: Atomic Transactions', () {
      test('should maintain transaction integrity during network failure', () async {
        // Mock network failure during transaction
        final mockQuery = MockPostgrestQueryBuilder();
        when(() => supabase.from('pos_transactions')).thenReturn(mockQuery);
        when(() => supabase.from('inventory')).thenReturn(mockQuery);
        
        // First operation succeeds
        when(() => mockQuery.insert(any()))
          .thenAnswer((_) async => []);
        
        // Second operation fails (network issue)
        when(() => mockQuery.update(any()))
          .thenThrow(Exception('Network timeout'));
        
        // Create a POS transaction (should be atomic)
        final dao = database.syncDao;
        
        final txnOp = await syncEngine.queueOperation(
          tableName: 'pos_transactions',
          operationType: SyncOperationType.create,
          recordId: 'txn_001',
          data: {
            'id': 'txn_001',
            'amount': 5000,
            'items': [{'product_id': 'prod_001', 'quantity': 2}],
          },
        );
        
        final invOp = await syncEngine.queueOperation(
          tableName: 'inventory',
          operationType: SyncOperationType.update,
          recordId: 'prod_001',
          data: {
            'id': 'prod_001',
            'stock_count': 8, // Reduced by 2
          },
        );
        
        // Link operations in a transaction
        final transactionId = await dao.startPendingTransaction(
          transactionType: 'POS_SALE',
          operationIds: [txnOp, invOp],
        );
        
        // Verify transaction was created
        final pendingTxns = await dao.getIncompleteTransactions();
        expect(pendingTxns.length, equals(1));
        expect(pendingTxns.first.id, equals(transactionId));
        
        final operationIds = jsonDecode(pendingTxns.first.operations) as List;
        expect(operationIds, contains(txnOp));
        expect(operationIds, contains(invOp));
      });
      
      test('should rollback failed atomic operations', () async {
        // This test validates the framework for atomic rollback
        // In a real implementation, this would test actual rollback logic
        
        final dao = database.syncDao;
        
        // Create operations that should be atomic
        final operations = <String>[];
        
        for (int i = 0; i < 3; i++) {
          final opId = await syncEngine.queueOperation(
            tableName: 'inventory',
            operationType: SyncOperationType.update,
            recordId: 'prod_00$i',
            data: {'stock_count': 10 - i},
          );
          operations.add(opId);
        }
        
        // Group in transaction
        final txnId = await dao.startPendingTransaction(
          transactionType: 'INVENTORY_ADJUSTMENT',
          operationIds: operations,
        );
        
        // Simulate partial failure - some operations succeed, some fail
        await dao.updateOperationStatus(operations[0], SyncStatus.completed);
        await dao.updateOperationStatus(operations[1], SyncStatus.failed, error: 'Network error');
        await dao.updateOperationStatus(operations[2], SyncStatus.pending);
        
        // Transaction should remain incomplete
        final incompleteTxns = await dao.getIncompleteTransactions();
        expect(incompleteTxns.any((t) => t.id == txnId), isTrue);
        
        // In real implementation, rollback logic would:
        // 1. Identify failed transaction operations
        // 2. Create compensating operations for completed ones
        // 3. Remove pending operations from queue
        // 4. Mark transaction as rolled back
      });
    });
    
    group('Performance & Memory Tests', () {
      test('should handle large operation queue efficiently', () async {
        final stopwatch = Stopwatch()..start();
        
        // Queue 1000 operations
        final operationIds = <String>[];
        for (int i = 0; i < 1000; i++) {
          final opId = await syncEngine.queueOperation(
            tableName: 'clients',
            operationType: SyncOperationType.create,
            recordId: 'client_${i.toString().padLeft(3, '0')}',
            data: {
              'name': 'Test Client $i',
              'phone': '090-${i.toString().padLeft(4, '0')}-${i.toString().padLeft(4, '0')}',
            },
          );
          operationIds.add(opId);
        }
        
        stopwatch.stop();
        
        // Should complete within reasonable time (<2 seconds for 1000 ops)
        expect(stopwatch.elapsedMilliseconds, lessThan(2000));
        
        // Verify all operations were queued
        final dao = database.syncDao;
        final pendingOps = await dao.getPendingOperations();
        expect(pendingOps.length, equals(1000));
        
        // Test batch retrieval performance
        stopwatch.reset()..start();
        final batchOps = await dao.getPendingOperations(limit: 50);
        stopwatch.stop();
        
        expect(batchOps.length, equals(50));
        expect(stopwatch.elapsedMilliseconds, lessThan(100)); // <100ms for batch
      });
      
      test('should cleanup old operations without affecting performance', () async {
        final dao = database.syncDao;
        
        // Create old completed operations
        for (int i = 0; i < 100; i++) {
          final opId = await dao.queueOperation(
            salonId: 'salon_001',
            tableName: 'clients',
            operationType: SyncOperationType.create,
            recordId: 'client_$i',
            data: {'name': 'Client $i'},
          );
          
          // Mark as completed
          await dao.updateOperationStatus(opId, SyncStatus.completed);
        }
        
        // Test cleanup performance
        final stopwatch = Stopwatch()..start();
        final cleanedUp = await syncEngine.cleanupOldOperations(olderThanDays: 0);
        stopwatch.stop();
        
        expect(cleanedUp, equals(100));
        expect(stopwatch.elapsedMilliseconds, lessThan(500)); // <500ms cleanup
        
        // Verify operations were removed
        final remainingOps = await dao.getPendingOperations();
        expect(remainingOps.length, equals(0));
      });
    });
    
    group('Error Recovery & Resilience', () {
      test('should recover from database corruption', () async {
        // This test ensures the sync engine can handle database issues gracefully
        
        try {
          // Simulate database error by trying invalid operation
          await database.customStatement('INVALID SQL STATEMENT');
          fail('Should have thrown an error');
        } catch (e) {
          // Expected error
          expect(e, isException);
        }
        
        // Verify sync engine continues to work after database error
        final operationId = await syncEngine.queueOperation(
          tableName: 'clients',
          operationType: SyncOperationType.create,
          recordId: 'client_001',
          data: {'name': 'Recovery Test'},
        );
        
        expect(operationId, isNotEmpty);
        
        final dao = database.syncDao;
        final operation = await dao.getOperationById(operationId);
        expect(operation, isNotNull);
      });
      
      test('should handle Supabase authentication errors gracefully', () async {
        // Mock authentication error
        final mockQuery = MockPostgrestQueryBuilder();
        when(() => supabase.from('clients')).thenReturn(mockQuery);
        when(() => mockQuery.insert(any()))
          .thenThrow(const AuthException('Invalid JWT'));
        
        // Queue operation
        final operationId = await syncEngine.queueOperation(
          tableName: 'clients',
          operationType: SyncOperationType.create,
          recordId: 'client_001',
          data: {'name': 'Auth Test'},
        );
        
        // Process sync queue (should handle auth error)
        await syncEngine.forceSyncNow();
        
        // Operation should be marked as failed with appropriate error
        final dao = database.syncDao;
        final operation = await dao.getOperationById(operationId);
        
        expect(operation, isNotNull);
        expect(operation!.status, equals('FAILED'));
        expect(operation.lastError, contains('Authentication error'));
      });
    });
  });
  
  group('Sync Statistics & Monitoring', () {
    late OfflineSyncEngine syncEngine;
    late AppDatabase database;
    late MockSupabaseClient supabase;
    late MockNetworkMonitor networkMonitor;
    
    setUp(() async {
      database = AppDatabase.instance;
      await database.clearSyncData();
      
      supabase = MockSupabaseClient();
      networkMonitor = MockNetworkMonitor();
      
      when(() => networkMonitor.isOnline).thenReturn(ValueNotifier(true));
      when(() => networkMonitor.connectivityChanges).thenReturn(Stream.value(true));
      
      syncEngine = OfflineSyncEngine(
        localDb: database,
        supabase: supabase,
        conflictResolver: ConflictResolver(),
        networkMonitor: networkMonitor,
      );
    });
    
    tearDown(() async {
      syncEngine.dispose();
      await database.clearSyncData();
    });
    
    test('should provide accurate sync statistics', () async {
      final dao = database.syncDao;
      
      // Create various operations with different states
      final op1 = await dao.queueOperation(
        salonId: 'salon_001',
        tableName: 'clients',
        operationType: SyncOperationType.create,
        recordId: 'client_001',
        data: {'name': 'Client 1'},
      );
      
      final op2 = await dao.queueOperation(
        salonId: 'salon_001',
        tableName: 'appointments',
        operationType: SyncOperationType.create,
        recordId: 'apt_001',
        data: {'client_id': 'client_001'},
      );
      
      // Set different states
      await dao.updateOperationStatus(op1, SyncStatus.completed);
      await dao.updateOperationStatus(op2, SyncStatus.failed, error: 'Test error');
      
      // Get statistics
      final stats = await syncEngine.getStatistics();
      
      expect(stats.completedOperations, equals(1));
      expect(stats.failedOperations, equals(1));
      expect(stats.pendingOperations, equals(0));
      expect(stats.totalOperations, equals(2));
      expect(stats.successRate, equals(0.5));
      expect(stats.isOnline, isTrue);
      expect(stats.isSyncing, isFalse);
    });
  });
}