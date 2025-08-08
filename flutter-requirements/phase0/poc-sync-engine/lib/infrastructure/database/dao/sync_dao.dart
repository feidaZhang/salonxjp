// Sync Data Access Object - Core sync operations
// Handles all database operations for the sync engine

import 'package:drift/drift.dart';
import 'package:uuid/uuid.dart';
import 'dart:convert';
import 'dart:math' as math;

import '../drift_database.dart';
import '../tables/sync_operations.dart';
import '../tables/sync_conflicts.dart';
import '../tables/sync_metadata.dart';
import '../tables/pending_transactions.dart';

part 'sync_dao.g.dart';

/// Data Access Object for sync operations
@DriftAccessor(tables: [SyncOperations, SyncConflicts, SyncMetadata, PendingTransactions])
class SyncDao extends DatabaseAccessor<AppDatabase> with _$SyncDaoMixin {
  SyncDao(super.db);
  
  static const _uuid = Uuid();
  
  // ==================== SYNC OPERATIONS ====================
  
  /// Queue a new sync operation
  Future<String> queueOperation({
    required String salonId,
    required String tableName,
    required SyncOperationType operationType,
    required String recordId,
    required Map<String, dynamic> data,
    int priority = 0,
    String? dependsOn,
    Map<String, dynamic>? metadata,
  }) async {
    final operationId = _uuid.v4();
    final now = DateTime.now();
    
    final operation = SyncOperationsCompanion(
      id: Value(operationId),
      salonId: Value(salonId),
      tableName: Value(tableName),
      operationType: Value(operationType.value),
      recordId: Value(recordId),
      dataSnapshot: Value(jsonEncode(data)),
      createdAt: Value(now.millisecondsSinceEpoch),
      clientTimestamp: Value(now.millisecondsSinceEpoch),
      priority: Value(priority),
      dependsOn: Value(dependsOn),
      metadata: Value(metadata != null ? jsonEncode(metadata) : null),
    );
    
    await into(syncOperations).insert(operation);
    
    return operationId;
  }
  
  /// Get pending sync operations ordered by priority and creation time
  Future<List<SyncOperation>> getPendingOperations({
    int? limit,
    String? tableName,
  }) async {
    final query = select(syncOperations)
      ..where((t) => 
        t.status.equals('PENDING') | 
        (t.status.equals('FAILED') & t.retryCount.isSmallerThanValue(5))
      )
      ..orderBy([
        (t) => OrderingTerm.desc(t.priority),
        (t) => OrderingTerm.asc(t.createdAt),
      ]);
    
    if (tableName != null) {
      query.where((t) => t.tableName.equals(tableName));
    }
    
    if (limit != null) {
      query.limit(limit);
    }
    
    return query.get();
  }
  
  /// Update sync operation status
  Future<void> updateOperationStatus(
    String operationId, 
    SyncStatus status, {
    String? error,
    int? serverTimestamp,
  }) async {
    final updates = <String, Value>{
      'status': Value(status.value),
    };
    
    if (error != null) {
      updates['last_error'] = Value(error);
      if (status == SyncStatus.failed) {
        // Increment retry count
        final current = await (select(syncOperations)
          ..where((t) => t.id.equals(operationId))
        ).getSingle();
        updates['retry_count'] = Value(current.retryCount + 1);
      }
    }
    
    if (serverTimestamp != null) {
      updates['server_timestamp'] = Value(serverTimestamp);
    }
    
    await (update(syncOperations)
      ..where((t) => t.id.equals(operationId))
    ).write(SyncOperationsCompanion.custom(updates));
  }
  
  /// Get sync operation by ID
  Future<SyncOperation?> getOperationById(String operationId) async {
    return await (select(syncOperations)
      ..where((t) => t.id.equals(operationId))
    ).getSingleOrNull();
  }
  
  /// Delete completed operations older than specified days
  Future<int> cleanupOldOperations({int olderThanDays = 7}) async {
    final cutoff = DateTime.now()
        .subtract(Duration(days: olderThanDays))
        .millisecondsSinceEpoch;
    
    return await (delete(syncOperations)
      ..where((t) => 
        t.status.equals('COMPLETED') & 
        t.createdAt.isSmallerThanValue(cutoff)
      )
    ).go();
  }
  
  // ==================== CONFLICT MANAGEMENT ====================
  
  /// Create a new sync conflict
  Future<String> createConflict({
    required String syncOperationId,
    required Map<String, dynamic> localData,
    required Map<String, dynamic> serverData,
    required ConflictResolutionStrategy strategy,
    ConflictMetadata? metadata,
  }) async {
    final conflictId = _uuid.v4();
    
    final conflict = SyncConflictsCompanion(
      id: Value(conflictId),
      syncOperationId: Value(syncOperationId),
      localData: Value(jsonEncode(localData)),
      serverData: Value(jsonEncode(serverData)),
      resolutionStrategy: Value(strategy.value),
      createdAt: Value(DateTime.now().millisecondsSinceEpoch),
      conflictMetadata: Value(
        metadata != null ? jsonEncode(metadata.toJson()) : null
      ),
    );
    
    await into(syncConflicts).insert(conflict);
    return conflictId;
  }
  
  /// Resolve a conflict
  Future<void> resolveConflict(
    String conflictId, {
    required Map<String, dynamic> resolvedData,
    String? resolvedBy,
    String? reason,
    bool autoResolved = false,
  }) async {
    await (update(syncConflicts)
      ..where((t) => t.id.equals(conflictId))
    ).write(SyncConflictsCompanion(
      resolvedAt: Value(DateTime.now().millisecondsSinceEpoch),
      resolvedBy: Value(resolvedBy),
      resolvedData: Value(jsonEncode(resolvedData)),
      resolutionReason: Value(reason),
      autoResolved: Value(autoResolved),
    ));
  }
  
  /// Get unresolved conflicts
  Future<List<SyncConflict>> getUnresolvedConflicts({
    String? tableName,
    String? salonId,
  }) async {
    final query = select(syncConflicts)
      ..where((t) => t.resolvedAt.isNull());
    
    if (tableName != null || salonId != null) {
      query.join([
        innerJoin(
          syncOperations,
          syncOperations.id.equalsExp(syncConflicts.syncOperationId),
        ),
      ]);
      
      if (tableName != null) {
        query.where(syncOperations.tableName.equals(tableName));
      }
      if (salonId != null) {
        query.where(syncOperations.salonId.equals(salonId));
      }
    }
    
    return query.map((row) => row.readTable(syncConflicts)).get();
  }
  
  // ==================== SYNC METADATA ====================
  
  /// Update sync metadata for a table
  Future<void> updateSyncMetadata({
    required String tableName,
    required int lastSyncTimestamp,
    String? syncToken,
    bool fullSyncRequired = false,
  }) async {
    await into(syncMetadata).insertOnConflictUpdate(
      SyncMetadataCompanion(
        tableName: Value(tableName),
        lastSyncTimestamp: Value(lastSyncTimestamp),
        syncToken: Value(syncToken),
        fullSyncRequired: Value(fullSyncRequired),
      ),
    );
  }
  
  /// Get sync metadata for a table
  Future<SyncMetadataData?> getSyncMetadata(String tableName) async {
    return await (select(syncMetadata)
      ..where((t) => t.tableName.equals(tableName))
    ).getSingleOrNull();
  }
  
  // ==================== PENDING TRANSACTIONS ====================
  
  /// Start a pending transaction (group of operations)
  Future<String> startPendingTransaction({
    required String transactionType,
    required List<String> operationIds,
  }) async {
    final transactionId = _uuid.v4();
    
    final transaction = PendingTransactionsCompanion(
      id: Value(transactionId),
      transactionType: Value(transactionType),
      operations: Value(jsonEncode(operationIds)),
      createdAt: Value(DateTime.now().millisecondsSinceEpoch),
    );
    
    await into(pendingTransactions).insert(transaction);
    return transactionId;
  }
  
  /// Complete a pending transaction
  Future<void> completePendingTransaction(String transactionId) async {
    await (update(pendingTransactions)
      ..where((t) => t.id.equals(transactionId))
    ).write(const PendingTransactionsCompanion(
      completed: Value(true),
    ));
  }
  
  /// Get incomplete transactions
  Future<List<PendingTransaction>> getIncompleteTransactions() async {
    return await (select(pendingTransactions)
      ..where((t) => t.completed.equals(false))
      ..orderBy([(t) => OrderingTerm.asc(t.createdAt)])
    ).get();
  }
  
  // ==================== STATISTICS & MONITORING ====================
  
  /// Get sync statistics
  Future<Map<String, int>> getSyncStatistics() async {
    final stats = <String, int>{};
    
    // Count operations by status
    for (final status in ['PENDING', 'SYNCING', 'COMPLETED', 'FAILED']) {
      final count = await (selectOnly(syncOperations)
        ..addColumns([syncOperations.id.count()])
        ..where(syncOperations.status.equals(status))
      ).getSingle();
      stats['operations_$status'] = count.read(syncOperations.id.count()) ?? 0;
    }
    
    // Count unresolved conflicts
    final conflictCount = await (selectOnly(syncConflicts)
      ..addColumns([syncConflicts.id.count()])
      ..where(syncConflicts.resolvedAt.isNull())
    ).getSingle();
    stats['unresolved_conflicts'] = conflictCount.read(syncConflicts.id.count()) ?? 0;
    
    // Count pending transactions
    final pendingTxCount = await (selectOnly(pendingTransactions)
      ..addColumns([pendingTransactions.id.count()])
      ..where(pendingTransactions.completed.equals(false))
    ).getSingle();
    stats['pending_transactions'] = pendingTxCount.read(pendingTransactions.id.count()) ?? 0;
    
    return stats;
  }
  
  /// Get operations that have been retrying for too long (potential issues)
  Future<List<SyncOperation>> getStuckOperations({
    int maxRetries = 5,
    int maxAgeHours = 24,
  }) async {
    final cutoff = DateTime.now()
        .subtract(Duration(hours: maxAgeHours))
        .millisecondsSinceEpoch;
    
    return await (select(syncOperations)
      ..where((t) => 
        (t.status.equals('FAILED') & t.retryCount.isBiggerOrEqualValue(maxRetries)) |
        (t.status.equals('PENDING') & t.createdAt.isSmallerThanValue(cutoff))
      )
      ..orderBy([(t) => OrderingTerm.asc(t.createdAt)])
    ).get();
  }
}