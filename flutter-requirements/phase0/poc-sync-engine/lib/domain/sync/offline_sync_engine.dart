// Offline Sync Engine - Core synchronization logic
// Handles queuing, retry logic, conflict resolution, and batch processing

import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;
import 'package:uuid/uuid.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../infrastructure/database/drift_database.dart';
import '../../infrastructure/database/dao/sync_dao.dart';
import '../../infrastructure/database/tables/sync_operations.dart';
import 'conflict_resolver.dart';
import 'network_monitor.dart';

/// Result of a sync operation
class SyncResult {
  final bool success;
  final String? error;
  final Map<String, dynamic>? conflictData;
  
  const SyncResult({
    required this.success,
    this.error,
    this.conflictData,
  });
  
  factory SyncResult.success() => const SyncResult(success: true);
  
  factory SyncResult.failure(String error) => SyncResult(
    success: false,
    error: error,
  );
  
  factory SyncResult.conflict(Map<String, dynamic> conflictData) => SyncResult(
    success: false,
    conflictData: conflictData,
  );
}

/// Main offline sync engine
class OfflineSyncEngine {
  final AppDatabase _localDb;
  final SupabaseClient _supabase;
  final ConflictResolver _conflictResolver;
  final NetworkMonitor _networkMonitor;
  final SyncDao _syncDao;
  
  static const int maxRetries = 5;
  static const Duration baseDelay = Duration(seconds: 2);
  static const Duration maxDelay = Duration(minutes: 5);
  static const int batchSize = 10;
  
  Timer? _syncTimer;
  bool _isSyncing = false;
  final StreamController<SyncEvent> _eventController = StreamController.broadcast();
  
  OfflineSyncEngine({
    required AppDatabase localDb,
    required SupabaseClient supabase,
    required ConflictResolver conflictResolver,
    required NetworkMonitor networkMonitor,
  }) : _localDb = localDb,
       _supabase = supabase,
       _conflictResolver = conflictResolver,
       _networkMonitor = networkMonitor,
       _syncDao = SyncDao(localDb) {
    
    // Start periodic sync when online
    _networkMonitor.isOnline.listen((isOnline) {
      if (isOnline) {
        _startPeriodicSync();
      } else {
        _stopPeriodicSync();
      }
    });
    
    // Process queue immediately when coming online
    _networkMonitor.connectivityChanges.listen((isOnline) {
      if (isOnline) {
        unawaited(_processSyncQueue());
      }
    });
  }
  
  /// Stream of sync events
  Stream<SyncEvent> get events => _eventController.stream;
  
  /// Queue a new operation for synchronization
  Future<String> queueOperation({
    required String tableName,
    required SyncOperationType operationType,
    required String recordId,
    required Map<String, dynamic> data,
    String? dependsOn,
    Map<String, dynamic>? metadata,
  }) async {
    final salonId = _localDb.getCurrentSalonId();
    final priority = ConflictResolver.getPriority(tableName);
    
    final operationId = await _syncDao.queueOperation(
      salonId: salonId,
      tableName: tableName,
      operationType: operationType,
      recordId: recordId,
      data: data,
      priority: priority,
      dependsOn: dependsOn,
      metadata: metadata,
    );
    
    _eventController.add(SyncEvent.operationQueued(operationId, tableName));
    
    // Try immediate sync if online
    if (_networkMonitor.isOnline.value) {
      unawaited(_processSyncQueue());
    }
    
    return operationId;
  }
  
  /// Process the sync queue
  Future<void> _processSyncQueue() async {
    if (_isSyncing || !_networkMonitor.isOnline.value) {
      return;
    }
    
    _isSyncing = true;
    _eventController.add(const SyncEvent.syncStarted());
    
    try {
      await _processBatchOperations();
    } catch (e, stackTrace) {
      _eventController.add(SyncEvent.syncError('Queue processing failed: $e'));
      print('Sync queue processing error: $e\n$stackTrace');
    } finally {
      _isSyncing = false;
      _eventController.add(const SyncEvent.syncCompleted());
    }
  }
  
  /// Process operations in batches
  Future<void> _processBatchOperations() async {
    while (true) {
      // Get next batch of operations
      final operations = await _syncDao.getPendingOperations(limit: batchSize);
      
      if (operations.isEmpty) {
        break; // No more operations to process
      }
      
      // Process batch
      final results = await Future.wait(
        operations.map(_processSingleOperation),
        eagerError: false,
      );
      
      // Check for failures that should stop processing
      final criticalFailures = results
          .where((r) => !r.success && r.error?.contains('auth') == true)
          .length;
      
      if (criticalFailures > 0) {
        _eventController.add(const SyncEvent.syncError('Authentication failure - stopping sync'));
        break;
      }
      
      // Brief pause between batches to prevent overwhelming the server
      await Future.delayed(const Duration(milliseconds: 100));
    }
  }
  
  /// Process a single sync operation
  Future<SyncResult> _processSingleOperation(SyncOperation operation) async {
    try {
      // Update status to syncing
      await _syncDao.updateOperationStatus(operation.id, SyncStatus.syncing);
      
      final result = await _syncToSupabase(operation);
      
      if (result.success) {
        // Mark as completed
        await _syncDao.updateOperationStatus(
          operation.id, 
          SyncStatus.completed,
          serverTimestamp: DateTime.now().millisecondsSinceEpoch,
        );
        
        _eventController.add(SyncEvent.operationSynced(operation.id, operation.tableName));
        
      } else if (result.conflictData != null) {
        // Handle conflict
        await _handleConflict(operation, result.conflictData!);
        
      } else {
        // Handle sync failure
        await _handleSyncFailure(operation, result.error ?? 'Unknown error');
      }
      
      return result;
      
    } catch (e, stackTrace) {
      await _handleSyncFailure(operation, e.toString());
      print('Operation sync error: $e\n$stackTrace');
      return SyncResult.failure(e.toString());
    }
  }
  
  /// Sync operation to Supabase
  Future<SyncResult> _syncToSupabase(SyncOperation operation) async {
    final data = jsonDecode(operation.dataSnapshot) as Map<String, dynamic>;
    
    try {
      switch (operation.operationType) {
        case 'CREATE':
          await _supabase
              .from(operation.tableName)
              .insert(data);
          break;
          
        case 'UPDATE':
          final response = await _supabase
              .from(operation.tableName)
              .update(data)
              .eq('id', operation.recordId)
              .select();
          
          // Check if no rows were affected (potential conflict)
          if (response.isEmpty) {
            return SyncResult.conflict({
              'local_data': data,
              'reason': 'Record not found or already modified',
            });
          }
          break;
          
        case 'DELETE':
          await _supabase
              .from(operation.tableName)
              .delete()
              .eq('id', operation.recordId);
          break;
      }
      
      return SyncResult.success();
      
    } on PostgrestException catch (e) {
      if (e.code == '23505') {  // Unique constraint violation
        return await _handleUniqueConstraintViolation(operation, e);
      } else if (e.code == 'PGRST301') {  // Row not found
        return await _handleRowNotFound(operation, e);
      } else {
        return SyncResult.failure('Database error: ${e.message}');
      }
    } on AuthException catch (e) {
      return SyncResult.failure('Authentication error: ${e.message}');
    } catch (e) {
      return SyncResult.failure('Unexpected error: $e');
    }
  }
  
  /// Handle unique constraint violations (conflicts)
  Future<SyncResult> _handleUniqueConstraintViolation(
    SyncOperation operation,
    PostgrestException e,
  ) async {
    // Fetch current server data
    final serverData = await _supabase
        .from(operation.tableName)
        .select()
        .eq('id', operation.recordId)
        .maybeSingle();
    
    if (serverData != null) {
      return SyncResult.conflict({
        'local_data': jsonDecode(operation.dataSnapshot),
        'server_data': serverData,
        'reason': 'Unique constraint violation - data already exists',
      });
    }
    
    return SyncResult.failure('Unique constraint violation: ${e.message}');
  }
  
  /// Handle row not found scenarios
  Future<SyncResult> _handleRowNotFound(
    SyncOperation operation,
    PostgrestException e,
  ) async {
    if (operation.operationType == 'DELETE') {
      // Delete operation on non-existent record is success
      return SyncResult.success();
    }
    
    return SyncResult.conflict({
      'local_data': jsonDecode(operation.dataSnapshot),
      'server_data': null,
      'reason': 'Record not found on server',
    });
  }
  
  /// Handle sync conflicts
  Future<void> _handleConflict(
    SyncOperation operation,
    Map<String, dynamic> conflictData,
  ) async {
    final localData = conflictData['local_data'] as Map<String, dynamic>;
    final serverData = conflictData['server_data'] as Map<String, dynamic>?;
    
    if (serverData == null) {
      // Record doesn't exist on server - this is unusual but handle it
      await _syncDao.updateOperationStatus(
        operation.id,
        SyncStatus.failed,
        error: 'Record not found on server',
      );
      return;
    }
    
    // Create conflict record
    final conflictId = await _syncDao.createConflict(
      syncOperationId: operation.id,
      localData: localData,
      serverData: serverData,
      strategy: ConflictResolver.tableStrategies[operation.tableName] ?? 
                ConflictResolutionStrategy.lastWriteWins,
    );
    
    // Try to resolve conflict automatically
    final resolution = await _conflictResolver.resolveConflict(
      tableName: operation.tableName,
      localData: localData,
      serverData: serverData,
      localTimestamp: DateTime.fromMillisecondsSinceEpoch(operation.clientTimestamp),
      serverTimestamp: DateTime.now(), // Approximate server time
    );
    
    if (resolution.success && !resolution.requiresManualReview) {
      // Auto-resolve conflict
      await _syncDao.resolveConflict(
        conflictId,
        resolvedData: resolution.resolvedData,
        reason: resolution.reason,
        autoResolved: true,
      );
      
      // Retry the operation with resolved data
      await _retryOperationWithResolvedData(operation, resolution.resolvedData);
      
      _eventController.add(SyncEvent.conflictResolved(operation.id, 'auto'));
      
    } else {
      // Requires manual review
      await _syncDao.updateOperationStatus(
        operation.id,
        SyncStatus.failed,
        error: 'Conflict requires manual resolution',
      );
      
      _eventController.add(SyncEvent.conflictRequiresReview(operation.id, operation.tableName));
    }
  }
  
  /// Retry operation with resolved conflict data
  Future<void> _retryOperationWithResolvedData(
    SyncOperation operation,
    Map<String, dynamic> resolvedData,
  ) async {
    // Update the operation's data snapshot
    await _localDb.into(_localDb.syncOperations).insertOnConflictUpdate(
      SyncOperationsCompanion(
        id: Value(operation.id),
        dataSnapshot: Value(jsonEncode(resolvedData)),
        status: Value(SyncStatus.pending.value),
        retryCount: Value(0), // Reset retry count
      ),
    );
    
    // Process the updated operation
    final updatedOperation = await _syncDao.getOperationById(operation.id);
    if (updatedOperation != null) {
      await _processSingleOperation(updatedOperation);
    }
  }
  
  /// Handle sync failures with exponential backoff
  Future<void> _handleSyncFailure(SyncOperation operation, String error) async {
    final newRetryCount = operation.retryCount + 1;
    
    if (newRetryCount >= maxRetries) {
      // Mark as permanently failed
      await _syncDao.updateOperationStatus(
        operation.id,
        SyncStatus.failed,
        error: 'Max retries exceeded: $error',
      );
      
      _eventController.add(SyncEvent.operationFailed(operation.id, operation.tableName, error));
      
      // Notify for manual intervention if critical
      if (ConflictResolver.getPriority(operation.tableName) >= 80) {
        _eventController.add(SyncEvent.criticalOperationFailed(operation.id, operation.tableName));
      }
      
    } else {
      // Schedule retry with exponential backoff
      final delayMs = math.min(
        baseDelay.inMilliseconds * math.pow(2, newRetryCount).toInt(),
        maxDelay.inMilliseconds,
      );
      
      await _syncDao.updateOperationStatus(
        operation.id,
        SyncStatus.pending,
        error: error,
      );
      
      _eventController.add(SyncEvent.operationRetrying(
        operation.id, 
        operation.tableName, 
        newRetryCount,
        Duration(milliseconds: delayMs),
      ));
      
      // Schedule retry
      Timer(Duration(milliseconds: delayMs), () {
        if (_networkMonitor.isOnline.value) {
          unawaited(_processSyncQueue());
        }
      });
    }
  }
  
  /// Start periodic sync
  void _startPeriodicSync() {
    _stopPeriodicSync(); // Ensure no duplicate timers
    
    _syncTimer = Timer.periodic(const Duration(minutes: 1), (_) {
      if (!_isSyncing && _networkMonitor.isOnline.value) {
        unawaited(_processSyncQueue());
      }
    });
  }
  
  /// Stop periodic sync
  void _stopPeriodicSync() {
    _syncTimer?.cancel();
    _syncTimer = null;
  }
  
  /// Force sync now (manual trigger)
  Future<void> forceSyncNow() async {
    if (!_networkMonitor.isOnline.value) {
      throw Exception('Cannot sync - device is offline');
    }
    
    await _processSyncQueue();
  }
  
  /// Get sync statistics
  Future<SyncStatistics> getStatistics() async {
    final stats = await _syncDao.getSyncStatistics();
    final stuckOps = await _syncDao.getStuckOperations();
    
    return SyncStatistics(
      pendingOperations: stats['operations_PENDING'] ?? 0,
      syncingOperations: stats['operations_SYNCING'] ?? 0,
      completedOperations: stats['operations_COMPLETED'] ?? 0,
      failedOperations: stats['operations_FAILED'] ?? 0,
      unresolvedConflicts: stats['unresolved_conflicts'] ?? 0,
      pendingTransactions: stats['pending_transactions'] ?? 0,
      stuckOperations: stuckOps.length,
      isOnline: _networkMonitor.isOnline.value,
      isSyncing: _isSyncing,
    );
  }
  
  /// Cleanup old completed operations
  Future<int> cleanupOldOperations({int olderThanDays = 7}) async {
    return await _syncDao.cleanupOldOperations(olderThanDays: olderThanDays);
  }
  
  /// Dispose resources
  void dispose() {
    _stopPeriodicSync();
    _eventController.close();
  }
}

/// Sync event types
sealed class SyncEvent {
  const SyncEvent();
  
  const factory SyncEvent.operationQueued(String operationId, String tableName) = OperationQueued;
  const factory SyncEvent.operationSynced(String operationId, String tableName) = OperationSynced;
  const factory SyncEvent.operationFailed(String operationId, String tableName, String error) = OperationFailed;
  const factory SyncEvent.operationRetrying(String operationId, String tableName, int retryCount, Duration delay) = OperationRetrying;
  const factory SyncEvent.conflictResolved(String operationId, String resolution) = ConflictResolved;
  const factory SyncEvent.conflictRequiresReview(String operationId, String tableName) = ConflictRequiresReview;
  const factory SyncEvent.criticalOperationFailed(String operationId, String tableName) = CriticalOperationFailed;
  const factory SyncEvent.syncStarted() = SyncStarted;
  const factory SyncEvent.syncCompleted() = SyncCompleted;
  const factory SyncEvent.syncError(String error) = SyncError;
}

class OperationQueued extends SyncEvent {
  final String operationId;
  final String tableName;
  const OperationQueued(this.operationId, this.tableName);
}

class OperationSynced extends SyncEvent {
  final String operationId;
  final String tableName;
  const OperationSynced(this.operationId, this.tableName);
}

class OperationFailed extends SyncEvent {
  final String operationId;
  final String tableName;
  final String error;
  const OperationFailed(this.operationId, this.tableName, this.error);
}

class OperationRetrying extends SyncEvent {
  final String operationId;
  final String tableName;
  final int retryCount;
  final Duration delay;
  const OperationRetrying(this.operationId, this.tableName, this.retryCount, this.delay);
}

class ConflictResolved extends SyncEvent {
  final String operationId;
  final String resolution;
  const ConflictResolved(this.operationId, this.resolution);
}

class ConflictRequiresReview extends SyncEvent {
  final String operationId;
  final String tableName;
  const ConflictRequiresReview(this.operationId, this.tableName);
}

class CriticalOperationFailed extends SyncEvent {
  final String operationId;
  final String tableName;
  const CriticalOperationFailed(this.operationId, this.tableName);
}

class SyncStarted extends SyncEvent {
  const SyncStarted();
}

class SyncCompleted extends SyncEvent {
  const SyncCompleted();
}

class SyncError extends SyncEvent {
  final String error;
  const SyncError(this.error);
}

/// Sync statistics
class SyncStatistics {
  final int pendingOperations;
  final int syncingOperations;
  final int completedOperations;
  final int failedOperations;
  final int unresolvedConflicts;
  final int pendingTransactions;
  final int stuckOperations;
  final bool isOnline;
  final bool isSyncing;
  
  const SyncStatistics({
    required this.pendingOperations,
    required this.syncingOperations,
    required this.completedOperations,
    required this.failedOperations,
    required this.unresolvedConflicts,
    required this.pendingTransactions,
    required this.stuckOperations,
    required this.isOnline,
    required this.isSyncing,
  });
  
  int get totalOperations => 
      pendingOperations + syncingOperations + completedOperations + failedOperations;
  
  double get successRate => 
      totalOperations > 0 ? completedOperations / totalOperations : 0.0;
}