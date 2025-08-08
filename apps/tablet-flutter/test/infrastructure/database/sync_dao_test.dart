// SalonX POS Sync DAO Tests
// Comprehensive tests for offline-first sync operations

import 'package:flutter_test/flutter_test.dart';
import 'package:drift/native.dart';
import 'package:uuid/uuid.dart';

import 'package:salonx_pos/infrastructure/database/drift_database.dart';
import 'package:salonx_pos/infrastructure/database/tables/sync_tables.dart';

void main() {
  group('SyncDao', () {
    late AppDatabase database;
    late SyncDao syncDao;
    const uuid = Uuid();
    late String salonId;
    
    setUp(() async {
      database = AppDatabase.forTesting(NativeDatabase.memory());
      syncDao = SyncDao(database);
      salonId = uuid.v4();
    });

    tearDown(() async {
      await database.close();
    });

    group('Sync Operations Management', () {
      test('should add sync operation to queue', () async {
        final operationId = uuid.v4();
        final recordId = uuid.v4();
        const dataSnapshot = '{"name": "田中太郎", "phone": "090-1234-5678"}';
        
        await syncDao.addSyncOperation(
          id: operationId,
          salonId: salonId,
          operationType: 'CREATE',
          tableName: 'clients',
          recordId: recordId,
          dataSnapshot: dataSnapshot,
          priority: 1,
        );

        final operations = await syncDao.watchPendingSyncOperations(salonId).first;
        expect(operations.length, equals(1));
        expect(operations.first.operationType, equals('CREATE'));
        expect(operations.first.tableName, equals('clients'));
        expect(operations.first.dataSnapshot, equals(dataSnapshot));
      });

      test('should order pending operations by priority and creation time', () async {
        // Create operations with different priorities
        await syncDao.addSyncOperation(
          id: uuid.v4(),
          salonId: salonId,
          operationType: 'UPDATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{"id": "1"}',
          priority: 0, // Lower priority
        );

        await Future.delayed(const Duration(milliseconds: 1));

        await syncDao.addSyncOperation(
          id: uuid.v4(),
          salonId: salonId,
          operationType: 'CREATE',
          tableName: 'appointments',
          recordId: uuid.v4(),
          dataSnapshot: '{"id": "2"}',
          priority: 5, // Higher priority
        );

        final operations = await syncDao.watchPendingSyncOperations(salonId).first;
        expect(operations.length, equals(2));
        
        // Higher priority should come first
        expect(operations.first.priority, equals(5));
        expect(operations.last.priority, equals(0));
      });

      test('should update sync operation status', () async {
        final operationId = uuid.v4();
        
        await syncDao.addSyncOperation(
          id: operationId,
          salonId: salonId,
          operationType: 'CREATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        await syncDao.updateSyncOperationStatus(
          id: operationId,
          status: 'COMPLETED',
        );

        final operations = await database.select(database.syncOperations).get();
        final operation = operations.firstWhere((op) => op.id == operationId);
        
        expect(operation.status, equals('COMPLETED'));
        expect(operation.lastAttemptAt, isNotNull);
      });

      test('should increment retry count when updating failed operation', () async {
        final operationId = uuid.v4();
        
        await syncDao.addSyncOperation(
          id: operationId,
          salonId: salonId,
          operationType: 'UPDATE',
          tableName: 'appointments',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        await syncDao.updateSyncOperationStatus(
          id: operationId,
          status: 'FAILED',
          error: 'Network timeout',
          incrementRetry: true,
        );

        final operations = await database.select(database.syncOperations).get();
        final operation = operations.firstWhere((op) => op.id == operationId);
        
        expect(operation.status, equals('FAILED'));
        expect(operation.retryCount, equals(1));
        expect(operation.lastError, equals('Network timeout'));
      });
    });

    group('Retryable Operations', () {
      test('should identify operations that need retry', () async {
        // Create failed operations with different retry counts
        await syncDao.addSyncOperation(
          id: uuid.v4(),
          salonId: salonId,
          operationType: 'CREATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        // Update to failed with low retry count
        final operations = await database.select(database.syncOperations).get();
        final operationId = operations.first.id;
        
        await syncDao.updateSyncOperationStatus(
          id: operationId,
          status: 'FAILED',
          incrementRetry: true,
        );

        final retryable = await syncDao.watchRetryableSyncOperations(salonId).first;
        expect(retryable.length, equals(1));
        expect(retryable.first.retryCount, lessThan(5));
      });

      test('should not retry operations that exceeded max attempts', () async {
        final operationId = uuid.v4();
        
        await syncDao.addSyncOperation(
          id: operationId,
          salonId: salonId,
          operationType: 'DELETE',
          tableName: 'appointments',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        // Fail it 5 times to exceed retry limit
        for (int i = 0; i < 5; i++) {
          await syncDao.updateSyncOperationStatus(
            id: operationId,
            status: 'FAILED',
            incrementRetry: true,
          );
        }

        final retryable = await syncDao.watchRetryableSyncOperations(salonId).first;
        expect(retryable, isEmpty);
      });
    });

    group('Conflict Resolution', () {
      test('should record sync conflict', () async {
        final conflictId = uuid.v4();
        final syncOperationId = uuid.v4();
        final recordId = uuid.v4();
        
        await syncDao.addSyncOperation(
          id: syncOperationId,
          salonId: salonId,
          operationType: 'UPDATE',
          tableName: 'clients',
          recordId: recordId,
          dataSnapshot: '{}',
        );

        await syncDao.recordSyncConflict(
          id: conflictId,
          syncOperationId: syncOperationId,
          salonId: salonId,
          tableName: 'clients',
          recordId: recordId,
          localData: '{"name": "田中太郎", "updated_at": "2024-01-01T10:00:00Z"}',
          remoteData: '{"name": "田中太郎", "updated_at": "2024-01-01T11:00:00Z"}',
          conflictType: 'UPDATE_UPDATE',
          resolutionStrategy: 'LAST_WRITE_WINS',
        );

        final conflicts = await syncDao.watchUnresolvedConflicts(salonId).first;
        expect(conflicts.length, equals(1));
        expect(conflicts.first.conflictType, equals('UPDATE_UPDATE'));
        expect(conflicts.first.resolutionStrategy, equals('LAST_WRITE_WINS'));
      });

      test('should resolve sync conflict', () async {
        final conflictId = uuid.v4();
        final syncOperationId = uuid.v4();
        
        await syncDao.addSyncOperation(
          id: syncOperationId,
          salonId: salonId,
          operationType: 'UPDATE',
          tableName: 'appointments',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        await syncDao.recordSyncConflict(
          id: conflictId,
          syncOperationId: syncOperationId,
          salonId: salonId,
          tableName: 'appointments',
          recordId: uuid.v4(),
          localData: '{"local": true}',
          remoteData: '{"remote": true}',
          conflictType: 'UPDATE_UPDATE',
          resolutionStrategy: 'MANUAL_REVIEW',
        );

        const resolvedData = '{"resolved": true, "merged": "data"}';
        const resolvedBy = 'staff_user_123';
        const notes = '手動でマージしました';

        await syncDao.resolveSyncConflict(
          conflictId: conflictId,
          resolvedData: resolvedData,
          resolvedBy: resolvedBy,
          resolutionNotes: notes,
        );

        final conflicts = await database.select(database.syncConflicts).get();
        final resolved = conflicts.firstWhere((c) => c.id == conflictId);
        
        expect(resolved.resolvedData, equals(resolvedData));
        expect(resolved.resolvedBy, equals(resolvedBy));
        expect(resolved.resolutionNotes, equals(notes));
        expect(resolved.resolvedAt, isNotNull);
        expect(resolved.autoResolved, isFalse);
      });

      test('should filter resolved conflicts from unresolved list', () async {
        final conflictId1 = uuid.v4();
        final conflictId2 = uuid.v4();
        final syncOpId1 = uuid.v4();
        final syncOpId2 = uuid.v4();
        
        // Create sync operations
        await syncDao.addSyncOperation(
          id: syncOpId1,
          salonId: salonId,
          operationType: 'UPDATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );
        
        await syncDao.addSyncOperation(
          id: syncOpId2,
          salonId: salonId,
          operationType: 'UPDATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        // Create two conflicts
        await syncDao.recordSyncConflict(
          id: conflictId1,
          syncOperationId: syncOpId1,
          salonId: salonId,
          tableName: 'clients',
          recordId: uuid.v4(),
          localData: '{}',
          remoteData: '{}',
          conflictType: 'UPDATE_UPDATE',
          resolutionStrategy: 'LAST_WRITE_WINS',
        );

        await syncDao.recordSyncConflict(
          id: conflictId2,
          syncOperationId: syncOpId2,
          salonId: salonId,
          tableName: 'clients',
          recordId: uuid.v4(),
          localData: '{}',
          remoteData: '{}',
          conflictType: 'UPDATE_DELETE',
          resolutionStrategy: 'MANUAL_REVIEW',
        );

        // Resolve one conflict
        await syncDao.resolveSyncConflict(
          conflictId: conflictId1,
          resolvedData: '{"resolved": true}',
          resolvedBy: 'system',
        );

        final unresolved = await syncDao.watchUnresolvedConflicts(salonId).first;
        expect(unresolved.length, equals(1));
        expect(unresolved.first.id, equals(conflictId2));
      });
    });

    group('Sync Metadata Management', () {
      test('should set and get sync metadata', () async {
        const key = 'last_full_sync';
        final timestamp = DateTime.now().toIso8601String();
        
        await syncDao.setSyncMetadata(
          key: key,
          salonId: salonId,
          value: timestamp,
        );

        final retrieved = await syncDao.getSyncMetadata(key, salonId);
        expect(retrieved, equals(timestamp));
      });

      test('should handle table-specific metadata', () async {
        const key = 'last_sync_token';
        const tableName = 'appointments';
        const token = 'abc123xyz';
        
        await syncDao.setSyncMetadata(
          key: key,
          salonId: salonId,
          value: token,
          tableName: tableName,
        );

        final retrieved = await syncDao.getSyncMetadata(key, salonId, tableName);
        expect(retrieved, equals(token));
        
        // Should not return for different table
        final differentTable = await syncDao.getSyncMetadata(key, salonId, 'clients');
        expect(differentTable, isNull);
      });

      test('should update existing metadata', () async {
        const key = 'sync_version';
        const initialValue = '1.0';
        const updatedValue = '1.1';
        
        await syncDao.setSyncMetadata(
          key: key,
          salonId: salonId,
          value: initialValue,
        );

        await syncDao.setSyncMetadata(
          key: key,
          salonId: salonId,
          value: updatedValue,
        );

        final retrieved = await syncDao.getSyncMetadata(key, salonId);
        expect(retrieved, equals(updatedValue));
        
        // Should only have one record
        final allMetadata = await database.select(database.syncMetadata).get();
        final keyRecords = allMetadata.where((m) => m.key == key && m.salonId == salonId).toList();
        expect(keyRecords.length, equals(1));
      });
    });

    group('Sync Statistics', () {
      setUp(() async {
        // Create test sync operations with different statuses
        await syncDao.addSyncOperation(
          id: uuid.v4(),
          salonId: salonId,
          operationType: 'CREATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        await syncDao.addSyncOperation(
          id: uuid.v4(),
          salonId: salonId,
          operationType: 'UPDATE',
          tableName: 'appointments',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        // Mark one as failed
        final operations = await database.select(database.syncOperations).get();
        await syncDao.updateSyncOperationStatus(
          id: operations.first.id,
          status: 'FAILED',
          error: 'Network error',
        );

        // Create unresolved conflict
        await syncDao.recordSyncConflict(
          id: uuid.v4(),
          syncOperationId: operations.last.id,
          salonId: salonId,
          tableName: 'appointments',
          recordId: uuid.v4(),
          localData: '{}',
          remoteData: '{}',
          conflictType: 'UPDATE_UPDATE',
          resolutionStrategy: 'MANUAL_REVIEW',
        );
      });

      test('should calculate sync statistics', () async {
        final stats = await syncDao.getSyncStatistics(salonId);
        
        expect(stats.pendingOperations, equals(1));
        expect(stats.failedOperations, equals(1));
        expect(stats.unresolvedConflicts, equals(1));
        expect(stats.hasIssues, isTrue);
        expect(stats.isHealthy, isFalse);
      });

      test('should identify healthy sync state', () async {
        // Complete all operations
        final operations = await database.select(database.syncOperations).get();
        for (final op in operations) {
          await syncDao.updateSyncOperationStatus(
            id: op.id,
            status: 'COMPLETED',
          );
        }

        // Resolve conflicts
        final conflicts = await database.select(database.syncConflicts).get();
        for (final conflict in conflicts) {
          await syncDao.resolveSyncConflict(
            conflictId: conflict.id,
            resolvedData: '{"resolved": true}',
            resolvedBy: 'system',
          );
        }

        final stats = await syncDao.getSyncStatistics(salonId);
        expect(stats.pendingOperations, equals(0));
        expect(stats.failedOperations, equals(0));
        expect(stats.unresolvedConflicts, equals(0));
        expect(stats.hasIssues, isFalse);
        expect(stats.isHealthy, isTrue);
      });
    });

    group('Sync Cleanup', () {
      test('should clean up old completed operations', () async {
        // Create many completed operations
        for (int i = 0; i < 1050; i++) {
          await syncDao.addSyncOperation(
            id: uuid.v4(),
            salonId: salonId,
            operationType: 'CREATE',
            tableName: 'test_table',
            recordId: uuid.v4(),
            dataSnapshot: '{}',
          );
        }

        // Mark them all as completed
        final operations = await database.select(database.syncOperations).get();
        for (final op in operations) {
          await syncDao.updateSyncOperationStatus(
            id: op.id,
            status: 'COMPLETED',
          );
        }

        await syncDao.cleanupCompletedOperations(salonId);

        // Should keep only the most recent 1000
        final remaining = await database.select(database.syncOperations).get();
        expect(remaining.length, equals(1000));
      });

      test('should not clean up non-completed operations', () async {
        // Create mix of completed and pending operations
        for (int i = 0; i < 500; i++) {
          await syncDao.addSyncOperation(
            id: uuid.v4(),
            salonId: salonId,
            operationType: 'CREATE',
            tableName: 'test_table',
            recordId: uuid.v4(),
            dataSnapshot: '{}',
          );
        }

        // Mark only half as completed
        final operations = await database.select(database.syncOperations).get();
        for (int i = 0; i < 250; i++) {
          await syncDao.updateSyncOperationStatus(
            id: operations[i].id,
            status: 'COMPLETED',
          );
        }

        await syncDao.cleanupCompletedOperations(salonId);

        final remaining = await database.select(database.syncOperations).get();
        
        // Should still have all 500 (250 completed + 250 pending)
        expect(remaining.length, equals(500));
        
        // Pending operations should not be affected
        final pending = remaining.where((op) => op.status == 'PENDING').toList();
        expect(pending.length, equals(250));
      });
    });

    group('Multi-tenant Isolation', () {
      test('should isolate sync operations by salon', () async {
        final salon1Id = uuid.v4();
        final salon2Id = uuid.v4();
        
        // Create operations for different salons
        await syncDao.addSyncOperation(
          id: uuid.v4(),
          salonId: salon1Id,
          operationType: 'CREATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        await syncDao.addSyncOperation(
          id: uuid.v4(),
          salonId: salon2Id,
          operationType: 'UPDATE',
          tableName: 'appointments',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        final salon1Operations = await syncDao.watchPendingSyncOperations(salon1Id).first;
        final salon2Operations = await syncDao.watchPendingSyncOperations(salon2Id).first;
        
        expect(salon1Operations.length, equals(1));
        expect(salon2Operations.length, equals(1));
        expect(salon1Operations.first.salonId, equals(salon1Id));
        expect(salon2Operations.first.salonId, equals(salon2Id));
      });

      test('should isolate conflicts by salon', () async {
        final salon1Id = uuid.v4();
        final salon2Id = uuid.v4();
        final syncOp1Id = uuid.v4();
        final syncOp2Id = uuid.v4();
        
        // Create sync operations
        await syncDao.addSyncOperation(
          id: syncOp1Id,
          salonId: salon1Id,
          operationType: 'UPDATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );
        
        await syncDao.addSyncOperation(
          id: syncOp2Id,
          salonId: salon2Id,
          operationType: 'UPDATE',
          tableName: 'clients',
          recordId: uuid.v4(),
          dataSnapshot: '{}',
        );

        // Create conflicts for different salons
        await syncDao.recordSyncConflict(
          id: uuid.v4(),
          syncOperationId: syncOp1Id,
          salonId: salon1Id,
          tableName: 'clients',
          recordId: uuid.v4(),
          localData: '{}',
          remoteData: '{}',
          conflictType: 'UPDATE_UPDATE',
          resolutionStrategy: 'LAST_WRITE_WINS',
        );

        await syncDao.recordSyncConflict(
          id: uuid.v4(),
          syncOperationId: syncOp2Id,
          salonId: salon2Id,
          tableName: 'clients',
          recordId: uuid.v4(),
          localData: '{}',
          remoteData: '{}',
          conflictType: 'UPDATE_DELETE',
          resolutionStrategy: 'MANUAL_REVIEW',
        );

        final salon1Conflicts = await syncDao.watchUnresolvedConflicts(salon1Id).first;
        final salon2Conflicts = await syncDao.watchUnresolvedConflicts(salon2Id).first;
        
        expect(salon1Conflicts.length, equals(1));
        expect(salon2Conflicts.length, equals(1));
        expect(salon1Conflicts.first.salonId, equals(salon1Id));
        expect(salon2Conflicts.first.salonId, equals(salon2Id));
      });
    });
  });
}