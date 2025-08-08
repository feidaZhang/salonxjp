// SalonX POS - Offline Sync Queue Manager
// Handles offline appointment operations with intelligent retry and conflict resolution

import 'dart:async';
import 'dart:convert';
import 'package:drift/drift.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import '../database/drift_database.dart';
import '../database/tables/appointment_tables.dart';

/// Offline sync queue manager for appointments
class OfflineSyncQueue {
  static const String _queueTable = 'sync_operations';
  static const int _maxRetryAttempts = 5;
  static const Duration _baseRetryDelay = Duration(seconds: 2);
  static const Duration _maxRetryDelay = Duration(minutes: 5);
  static const Duration _batchSyncInterval = Duration(seconds: 30);
  
  final AppDatabase _localDb;
  final SupabaseClient _supabase;
  final String _salonId;
  final Connectivity _connectivity;
  
  // Sync state management
  final StreamController<SyncQueueEvent> _eventController = 
      StreamController<SyncQueueEvent>.broadcast();
  
  Timer? _syncTimer;
  bool _isSyncing = false;
  int _pendingOperationsCount = 0;
  
  // Queue statistics
  final Map<SyncOperationType, int> _operationCounts = {
    for (var type in SyncOperationType.values) type: 0
  };

  OfflineSyncQueue({
    required AppDatabase localDb,
    required SupabaseClient supabase,
    required String salonId,
    Connectivity? connectivity,
  }) : _localDb = localDb,
       _supabase = supabase,
       _salonId = salonId,
       _connectivity = connectivity ?? Connectivity();

  /// Initialize sync queue with connectivity monitoring
  Future<void> initialize() async {
    await _setupConnectivityMonitoring();
    await _startPeriodicSync();
    await _loadQueueStatistics();
    
    _logInfo('Offline sync queue initialized');
    _emitEvent(SyncQueueEventType.initialized, 'Sync queue ready');
  }

  /// Queue appointment operation for later sync
  Future<void> queueOperation(SyncOperation operation) async {
    try {
      // Store operation in local database
      await _localDb.syncDao.insertSyncOperation(operation);
      
      // Update counters
      _operationCounts[operation.type] = 
          (_operationCounts[operation.type] ?? 0) + 1;
      _pendingOperationsCount++;
      
      _logInfo('Queued ${operation.type} operation for ${operation.recordId}');
      
      // Try immediate sync if online
      if (await _isOnline()) {
        await _processSingleOperation(operation);
      }
      
      _emitEvent(
        SyncQueueEventType.operationQueued,
        'Queued ${operation.type} operation',
        operationId: operation.id,
      );
    } catch (e) {
      _logError('Failed to queue operation: $e');
      _emitEvent(SyncQueueEventType.error, 'Failed to queue operation: $e');
    }
  }

  /// Queue appointment creation
  Future<void> queueAppointmentCreation(Appointment appointment) async {
    final operation = SyncOperation(
      id: _generateOperationId(),
      type: SyncOperationType.create,
      tableName: 'appointments',
      recordId: appointment.id,
      data: appointment.toJson(),
      salonId: _salonId,
      priority: SyncPriority.high,
      createdAt: DateTime.now(),
      retryCount: 0,
      status: SyncStatus.pending,
    );
    
    await queueOperation(operation);
  }

  /// Queue appointment update
  Future<void> queueAppointmentUpdate(Appointment appointment) async {
    final operation = SyncOperation(
      id: _generateOperationId(),
      type: SyncOperationType.update,
      tableName: 'appointments',
      recordId: appointment.id,
      data: appointment.toJson(),
      salonId: _salonId,
      priority: SyncPriority.medium,
      createdAt: DateTime.now(),
      retryCount: 0,
      status: SyncStatus.pending,
    );
    
    await queueOperation(operation);
  }

  /// Queue appointment deletion
  Future<void> queueAppointmentDeletion(String appointmentId) async {
    final operation = SyncOperation(
      id: _generateOperationId(),
      type: SyncOperationType.delete,
      tableName: 'appointments',
      recordId: appointmentId,
      data: {'deleted_at': DateTime.now().toIso8601String()},
      salonId: _salonId,
      priority: SyncPriority.medium,
      createdAt: DateTime.now(),
      retryCount: 0,
      status: SyncStatus.pending,
    );
    
    await queueOperation(operation);
  }

  /// Queue status update (high priority for real-time feel)
  Future<void> queueStatusUpdate(String appointmentId, String status) async {
    final operation = SyncOperation(
      id: _generateOperationId(),
      type: SyncOperationType.update,
      tableName: 'appointments',
      recordId: appointmentId,
      data: {
        'status': status,
        'updated_at': DateTime.now().toIso8601String(),
      },
      salonId: _salonId,
      priority: SyncPriority.high, // Status changes are high priority
      createdAt: DateTime.now(),
      retryCount: 0,
      status: SyncStatus.pending,
    );
    
    await queueOperation(operation);
  }

  /// Process all pending sync operations
  Future<void> syncPendingOperations() async {
    if (_isSyncing) {
      _logInfo('Sync already in progress, skipping');
      return;
    }

    if (!await _isOnline()) {
      _logInfo('Offline - sync delayed');
      return;
    }

    _isSyncing = true;
    
    try {
      _emitEvent(SyncQueueEventType.syncStarted, 'Starting sync process');
      
      // Get pending operations ordered by priority and timestamp
      final operations = await _localDb.syncDao.getPendingSyncOperations(_salonId);
      
      _logInfo('Processing ${operations.length} pending operations');
      
      int successCount = 0;
      int errorCount = 0;
      
      // Process operations in batches by priority
      final highPriority = operations.where((op) => op.priority == SyncPriority.high).toList();
      final mediumPriority = operations.where((op) => op.priority == SyncPriority.medium).toList();
      final lowPriority = operations.where((op) => op.priority == SyncPriority.low).toList();
      
      // Process high priority first
      for (final batch in [highPriority, mediumPriority, lowPriority]) {
        for (final operation in batch) {
          try {
            await _processSingleOperation(operation);
            successCount++;
          } catch (e) {
            errorCount++;
            _logError('Failed to process operation ${operation.id}: $e');
          }
        }
        
        // Small delay between priority batches
        if (batch.isNotEmpty) {
          await Future.delayed(const Duration(milliseconds: 100));
        }
      }
      
      _emitEvent(
        SyncQueueEventType.syncCompleted,
        'Sync completed - Success: $successCount, Errors: $errorCount',
      );
      
      await _updateQueueStatistics();
    } finally {
      _isSyncing = false;
    }
  }

  /// Process a single sync operation
  Future<void> _processSingleOperation(SyncOperation operation) async {
    try {
      await _localDb.syncDao.markOperationInProgress(operation.id);
      
      switch (operation.type) {
        case SyncOperationType.create:
          await _syncCreate(operation);
          break;
        case SyncOperationType.update:
          await _syncUpdate(operation);
          break;
        case SyncOperationType.delete:
          await _syncDelete(operation);
          break;
      }
      
      // Mark as completed and remove from queue
      await _localDb.syncDao.markOperationCompleted(operation.id);
      
      // Update counters
      _operationCounts[operation.type] = 
          (_operationCounts[operation.type] ?? 1) - 1;
      _pendingOperationsCount--;
      
      _logInfo('Successfully synced ${operation.type} for ${operation.recordId}');
      
    } catch (e) {
      await _handleSyncError(operation, e);
      rethrow;
    }
  }

  /// Sync create operation to Supabase
  Future<void> _syncCreate(SyncOperation operation) async {
    // Check for conflicts before creating
    final existingRecord = await _checkForExistingRecord(
      operation.tableName, 
      operation.recordId,
    );
    
    if (existingRecord != null) {
      // Record already exists, treat as update
      _logInfo('Record exists, converting create to update: ${operation.recordId}');
      await _syncUpdate(operation);
      return;
    }

    final response = await _supabase
        .from(operation.tableName)
        .insert(operation.data)
        .select()
        .single()
        .timeout(const Duration(seconds: 30));

    _logInfo('Created ${operation.tableName} record: ${operation.recordId}');
  }

  /// Sync update operation to Supabase
  Future<void> _syncUpdate(SyncOperation operation) async {
    // Check if record exists and get current version
    final currentRecord = await _checkForExistingRecord(
      operation.tableName, 
      operation.recordId,
    );
    
    if (currentRecord == null) {
      // Record doesn't exist, treat as create
      _logInfo('Record not found, converting update to create: ${operation.recordId}');
      await _syncCreate(operation);
      return;
    }

    // Check for conflicts
    if (await _hasUpdateConflict(operation, currentRecord)) {
      await _handleUpdateConflict(operation, currentRecord);
      return;
    }

    await _supabase
        .from(operation.tableName)
        .update(operation.data)
        .eq('id', operation.recordId)
        .eq('salon_id', _salonId) // RLS safety
        .timeout(const Duration(seconds: 30));

    _logInfo('Updated ${operation.tableName} record: ${operation.recordId}');
  }

  /// Sync delete operation to Supabase
  Future<void> _syncDelete(SyncOperation operation) async {
    // Soft delete by setting deleted_at timestamp
    await _supabase
        .from(operation.tableName)
        .update({'deleted_at': DateTime.now().toIso8601String()})
        .eq('id', operation.recordId)
        .eq('salon_id', _salonId)
        .timeout(const Duration(seconds: 30));

    _logInfo('Deleted ${operation.tableName} record: ${operation.recordId}');
  }

  /// Check if record exists in Supabase
  Future<Map<String, dynamic>?> _checkForExistingRecord(
    String tableName, 
    String recordId,
  ) async {
    try {
      final response = await _supabase
          .from(tableName)
          .select()
          .eq('id', recordId)
          .eq('salon_id', _salonId)
          .maybeSingle();

      return response;
    } catch (e) {
      _logError('Failed to check existing record: $e');
      return null;
    }
  }

  /// Check for update conflicts
  Future<bool> _hasUpdateConflict(
    SyncOperation operation, 
    Map<String, dynamic> currentRecord,
  ) async {
    if (operation.data['updated_at'] == null || currentRecord['updated_at'] == null) {
      return false;
    }

    final operationTime = DateTime.parse(operation.data['updated_at']);
    final currentTime = DateTime.parse(currentRecord['updated_at']);
    
    // Conflict if remote version is newer
    return currentTime.isAfter(operationTime);
  }

  /// Handle update conflicts
  Future<void> _handleUpdateConflict(
    SyncOperation operation,
    Map<String, dynamic> currentRecord,
  ) async {
    // Create conflict record for review
    final conflict = AppointmentConflict(
      id: '${operation.recordId}_sync_${DateTime.now().millisecondsSinceEpoch}',
      appointmentId: operation.recordId,
      type: ConflictType.timestamp,
      localData: operation.data,
      remoteData: currentRecord,
      detectedAt: DateTime.now(),
    );

    await _localDb.syncDao.insertConflict(conflict);
    
    // Use last-write-wins by default for sync operations
    final localTime = DateTime.parse(operation.data['updated_at']);
    final remoteTime = DateTime.parse(currentRecord['updated_at']);
    
    if (localTime.isAfter(remoteTime)) {
      // Local is newer, force update
      await _supabase
          .from(operation.tableName)
          .update(operation.data)
          .eq('id', operation.recordId)
          .eq('salon_id', _salonId);
      
      _logInfo('Resolved conflict - used local version: ${operation.recordId}');
    } else {
      // Remote is newer, update local
      if (operation.tableName == 'appointments') {
        final appointment = _convertToAppointment(currentRecord);
        await _localDb.appointmentsDao.updateAppointmentFromRemote(
          operation.recordId, 
          appointment,
        );
      }
      
      _logInfo('Resolved conflict - used remote version: ${operation.recordId}');
    }
    
    _emitEvent(
      SyncQueueEventType.conflictResolved,
      'Conflict resolved for ${operation.recordId}',
      operationId: operation.id,
    );
  }

  /// Handle sync errors with retry logic
  Future<void> _handleSyncError(SyncOperation operation, dynamic error) async {
    final newRetryCount = operation.retryCount + 1;
    
    if (newRetryCount >= _maxRetryAttempts) {
      // Max retries reached, mark as failed
      await _localDb.syncDao.markOperationFailed(
        operation.id, 
        error.toString(),
      );
      
      _emitEvent(
        SyncQueueEventType.operationFailed,
        'Operation failed after $newRetryCount attempts: $error',
        operationId: operation.id,
      );
      
      _logError('Operation failed permanently: ${operation.id}');
      return;
    }

    // Calculate exponential backoff delay
    final backoffDelay = Duration(
      milliseconds: (_baseRetryDelay.inMilliseconds * 
                    (1 << (newRetryCount - 1))).clamp(
                      _baseRetryDelay.inMilliseconds,
                      _maxRetryDelay.inMilliseconds,
                    ),
    );

    // Schedule retry
    await _localDb.syncDao.scheduleOperationRetry(
      operation.id,
      newRetryCount,
      DateTime.now().add(backoffDelay),
    );

    _logInfo('Scheduled retry $newRetryCount for ${operation.id} in ${backoffDelay.inSeconds}s');
    
    _emitEvent(
      SyncQueueEventType.operationRetry,
      'Retry scheduled for ${operation.recordId}',
      operationId: operation.id,
    );
  }

  /// Setup connectivity monitoring
  Future<void> _setupConnectivityMonitoring() async {
    _connectivity.onConnectivityChanged.listen((ConnectivityResult result) {
      final isOnline = result != ConnectivityResult.none;
      
      if (isOnline && _pendingOperationsCount > 0) {
        _logInfo('Connectivity restored, starting sync...');
        _emitEvent(SyncQueueEventType.connectivityRestored, 'Connection restored');
        
        // Trigger sync after short delay
        Timer(const Duration(seconds: 2), () {
          syncPendingOperations();
        });
      } else if (!isOnline) {
        _emitEvent(SyncQueueEventType.connectivityLost, 'Connection lost');
      }
    });
  }

  /// Start periodic sync timer
  Future<void> _startPeriodicSync() async {
    _syncTimer = Timer.periodic(_batchSyncInterval, (timer) {
      if (_pendingOperationsCount > 0 && !_isSyncing) {
        syncPendingOperations();
      }
    });
  }

  /// Check if device is online
  Future<bool> _isOnline() async {
    final result = await _connectivity.checkConnectivity();
    return result != ConnectivityResult.none;
  }

  /// Load queue statistics from database
  Future<void> _loadQueueStatistics() async {
    final stats = await _localDb.syncDao.getSyncStatistics(_salonId);
    
    _pendingOperationsCount = stats['pending_count'] ?? 0;
    _operationCounts[SyncOperationType.create] = stats['pending_creates'] ?? 0;
    _operationCounts[SyncOperationType.update] = stats['pending_updates'] ?? 0;
    _operationCounts[SyncOperationType.delete] = stats['pending_deletes'] ?? 0;
  }

  /// Update queue statistics
  Future<void> _updateQueueStatistics() async {
    await _loadQueueStatistics(); // Refresh from database
  }

  /// Convert Supabase data to appointment companion
  AppointmentsCompanion _convertToAppointment(Map<String, dynamic> data) {
    return AppointmentsCompanion(
      id: Value(data['id'] as String),
      salonId: Value(data['salon_id'] as String),
      clientId: Value(data['client_id'] as String),
      staffId: Value(data['staff_id'] as String),
      scheduledAt: Value(DateTime.parse(data['scheduled_at'])),
      durationMinutes: Value(data['duration_minutes'] as int),
      status: Value(data['status'] as String),
      appointmentType: Value(data['appointment_type'] as String? ?? 'regular'),
      updatedAt: Value(DateTime.parse(data['updated_at'])),
    );
  }

  /// Generate unique operation ID
  String _generateOperationId() {
    return 'sync_${DateTime.now().millisecondsSinceEpoch}_${_salonId.substring(0, 8)}';
  }

  /// Emit sync queue events
  void _emitEvent(
    SyncQueueEventType type, 
    String message, {
    String? operationId,
  }) {
    final event = SyncQueueEvent(
      type: type,
      message: message,
      operationId: operationId,
      timestamp: DateTime.now(),
      pendingCount: _pendingOperationsCount,
    );
    
    _eventController.add(event);
  }

  /// Public getters for queue status
  int get pendingOperationsCount => _pendingOperationsCount;
  bool get isSyncing => _isSyncing;
  Map<SyncOperationType, int> get operationCounts => Map.from(_operationCounts);
  
  /// Stream for queue events
  Stream<SyncQueueEvent> get eventStream => _eventController.stream;

  /// Force sync all operations (manual trigger)
  Future<void> forceSyncAll() async {
    _logInfo('Force sync requested');
    await syncPendingOperations();
  }

  /// Clear failed operations (admin function)
  Future<void> clearFailedOperations() async {
    await _localDb.syncDao.clearFailedOperations(_salonId);
    await _updateQueueStatistics();
    
    _emitEvent(SyncQueueEventType.queueCleared, 'Failed operations cleared');
    _logInfo('Failed operations cleared');
  }

  /// Get failed operations for manual review
  Future<List<SyncOperation>> getFailedOperations() async {
    return await _localDb.syncDao.getFailedSyncOperations(_salonId);
  }

  /// Retry specific failed operation
  Future<void> retryOperation(String operationId) async {
    await _localDb.syncDao.resetOperationForRetry(operationId);
    
    final operation = await _localDb.syncDao.getSyncOperation(operationId);
    if (operation != null) {
      await _processSingleOperation(operation);
    }
  }

  /// Cleanup old completed operations
  Future<void> cleanupOldOperations() async {
    final cutoffDate = DateTime.now().subtract(const Duration(days: 7));
    await _localDb.syncDao.cleanupOldOperations(_salonId, cutoffDate);
    
    _logInfo('Cleaned up old sync operations');
  }

  /// Dispose resources
  Future<void> dispose() async {
    _syncTimer?.cancel();
    await _eventController.close();
    
    _logInfo('Offline sync queue disposed');
  }

  void _logInfo(String message) => print('[SyncQueue] $message');
  void _logError(String message) => print('[SyncQueue] ERROR: $message');
}

/// Sync queue event types
enum SyncQueueEventType {
  initialized,
  operationQueued,
  syncStarted,
  syncCompleted,
  operationRetry,
  operationFailed,
  conflictResolved,
  connectivityRestored,
  connectivityLost,
  queueCleared,
  error,
}

/// Sync queue event data
class SyncQueueEvent {
  final SyncQueueEventType type;
  final String message;
  final String? operationId;
  final DateTime timestamp;
  final int pendingCount;

  SyncQueueEvent({
    required this.type,
    required this.message,
    this.operationId,
    required this.timestamp,
    required this.pendingCount,
  });
}

/// Sync operation types
enum SyncOperationType { create, update, delete }

/// Sync operation priorities
enum SyncPriority { low, medium, high }

/// Sync operation status
enum SyncStatus { pending, inProgress, completed, failed }

/// Sync operation data model
class SyncOperation {
  final String id;
  final SyncOperationType type;
  final String tableName;
  final String recordId;
  final Map<String, dynamic> data;
  final String salonId;
  final SyncPriority priority;
  final DateTime createdAt;
  final int retryCount;
  final SyncStatus status;
  final DateTime? scheduledAt;
  final String? lastError;

  SyncOperation({
    required this.id,
    required this.type,
    required this.tableName,
    required this.recordId,
    required this.data,
    required this.salonId,
    required this.priority,
    required this.createdAt,
    required this.retryCount,
    required this.status,
    this.scheduledAt,
    this.lastError,
  });
}