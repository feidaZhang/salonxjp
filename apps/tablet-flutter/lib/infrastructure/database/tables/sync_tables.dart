// SalonX POS Sync Tables
// Offline-first sync infrastructure with conflict resolution

import 'package:drift/drift.dart';

/// Sync operations queue for offline-first architecture
@DataClassName('SyncOperation')
class SyncOperations extends Table {
  /// Unique identifier for sync operation
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Type of operation (CREATE, UPDATE, DELETE)
  TextColumn get operationType => text()();
  
  /// Target table name
  TextColumn get tableName => text()();
  
  /// ID of the record being synced
  TextColumn get recordId => text()();
  
  /// JSON snapshot of the data
  TextColumn get dataSnapshot => text()();
  
  /// When this operation was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When this operation was last attempted
  DateTimeColumn get lastAttemptAt => dateTime().nullable()();
  
  /// Number of retry attempts
  IntColumn get retryCount => integer().withDefault(const Constant(0))();
  
  /// Last error message if any
  TextColumn get lastError => text().nullable()();
  
  /// Status: PENDING, IN_PROGRESS, COMPLETED, FAILED
  TextColumn get status => text().withDefault(const Constant('PENDING'))();
  
  /// Priority for processing order (higher = more priority)
  IntColumn get priority => integer().withDefault(const Constant(0))();
  
  /// Whether this operation needs manual review
  BoolColumn get needsReview => boolean().withDefault(const Constant(false))();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Conflict resolution data for sync operations
@DataClassName('SyncConflict')
class SyncConflicts extends Table {
  /// Unique identifier for conflict
  TextColumn get id => text()();
  
  /// Reference to sync operation
  TextColumn get syncOperationId => text().references(SyncOperations, #id)();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Table name where conflict occurred
  TextColumn get tableName => text()();
  
  /// Record ID with conflict
  TextColumn get recordId => text()();
  
  /// Local data snapshot (JSON)
  TextColumn get localData => text()();
  
  /// Remote data snapshot (JSON)
  TextColumn get remoteData => text()();
  
  /// Conflict type: UPDATE_UPDATE, UPDATE_DELETE, DELETE_UPDATE
  TextColumn get conflictType => text()();
  
  /// Resolution strategy: LAST_WRITE_WINS, MANUAL_REVIEW, FIELD_LEVEL_MERGE
  TextColumn get resolutionStrategy => text()();
  
  /// Resolved data snapshot (JSON)
  TextColumn get resolvedData => text().nullable()();
  
  /// When conflict was detected
  DateTimeColumn get detectedAt => dateTime()();
  
  /// When conflict was resolved
  DateTimeColumn get resolvedAt => dateTime().nullable()();
  
  /// Whether conflict was auto-resolved
  BoolColumn get autoResolved => boolean().withDefault(const Constant(false))();
  
  /// User who resolved conflict manually
  TextColumn get resolvedBy => text().nullable()();
  
  /// Resolution notes
  TextColumn get resolutionNotes => text().nullable()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Sync metadata and state tracking
@DataClassName('SyncMetadata')
class SyncMetadata extends Table {
  /// Metadata key
  TextColumn get key => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Table name this metadata applies to
  TextColumn get tableName => text().nullable()();
  
  /// Metadata value (JSON or string)
  TextColumn get value => text()();
  
  /// Last sync timestamp for this key
  DateTimeColumn get lastSyncAt => dateTime().nullable()();
  
  /// When this metadata was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When this metadata was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {key, salonId};
}

/// Data access object for sync operations
@DriftAccessor(tables: [SyncOperations, SyncConflicts, SyncMetadata])
class SyncDao extends DatabaseAccessor<AppDatabase> with _$SyncDaoMixin {
  SyncDao(AppDatabase db) : super(db);

  /// Get pending sync operations ordered by priority and creation time
  Stream<List<SyncOperation>> watchPendingSyncOperations(String salonId) {
    return (select(syncOperations)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('PENDING'))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.priority, mode: OrderingMode.desc),
            (tbl) => OrderingTerm(expression: tbl.createdAt, mode: OrderingMode.asc),
          ]))
        .watch();
  }

  /// Get sync operations needing retry
  Stream<List<SyncOperation>> watchRetryableSyncOperations(String salonId) {
    return (select(syncOperations)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('FAILED'))
          ..where((tbl) => tbl.retryCount.isSmallerThanValue(5)) // Max 5 retries
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.lastAttemptAt, mode: OrderingMode.asc),
          ]))
        .watch();
  }

  /// Add sync operation to queue
  Future<void> addSyncOperation({
    required String id,
    required String salonId,
    required String operationType,
    required String tableName,
    required String recordId,
    required String dataSnapshot,
    int priority = 0,
  }) async {
    await into(syncOperations).insert(
      SyncOperationsCompanion.insert(
        id: id,
        salonId: salonId,
        operationType: operationType,
        tableName: tableName,
        recordId: recordId,
        dataSnapshot: dataSnapshot,
        priority: priority,
        createdAt: DateTime.now(),
      ),
    );
  }

  /// Update sync operation status
  Future<void> updateSyncOperationStatus({
    required String id,
    required String status,
    String? error,
    bool incrementRetry = false,
  }) async {
    final updates = SyncOperationsCompanion(
      status: Value(status),
      lastAttemptAt: Value(DateTime.now()),
      lastError: Value(error),
    );

    if (incrementRetry) {
      final operation = await (select(syncOperations)
            ..where((tbl) => tbl.id.equals(id)))
          .getSingle();
      
      await (update(syncOperations)..where((tbl) => tbl.id.equals(id)))
          .write(updates.copyWith(retryCount: Value(operation.retryCount + 1)));
    } else {
      await (update(syncOperations)..where((tbl) => tbl.id.equals(id)))
          .write(updates);
    }
  }

  /// Record sync conflict
  Future<void> recordSyncConflict({
    required String id,
    required String syncOperationId,
    required String salonId,
    required String tableName,
    required String recordId,
    required String localData,
    required String remoteData,
    required String conflictType,
    required String resolutionStrategy,
  }) async {
    await into(syncConflicts).insert(
      SyncConflictsCompanion.insert(
        id: id,
        syncOperationId: syncOperationId,
        salonId: salonId,
        tableName: tableName,
        recordId: recordId,
        localData: localData,
        remoteData: remoteData,
        conflictType: conflictType,
        resolutionStrategy: resolutionStrategy,
        detectedAt: DateTime.now(),
      ),
    );
  }

  /// Get unresolved conflicts
  Stream<List<SyncConflict>> watchUnresolvedConflicts(String salonId) {
    return (select(syncConflicts)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.resolvedAt.isNull())
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.detectedAt, mode: OrderingMode.desc),
          ]))
        .watch();
  }

  /// Resolve sync conflict
  Future<void> resolveSyncConflict({
    required String conflictId,
    required String resolvedData,
    required String resolvedBy,
    String? resolutionNotes,
  }) async {
    await (update(syncConflicts)..where((tbl) => tbl.id.equals(conflictId)))
        .write(
      SyncConflictsCompanion(
        resolvedData: Value(resolvedData),
        resolvedAt: Value(DateTime.now()),
        resolvedBy: Value(resolvedBy),
        resolutionNotes: Value(resolutionNotes),
        autoResolved: const Value(false),
      ),
    );
  }

  /// Get/Set sync metadata
  Future<String?> getSyncMetadata(String key, String salonId, [String? tableName]) async {
    try {
      final result = await (select(syncMetadata)
            ..where((tbl) => tbl.key.equals(key))
            ..where((tbl) => tbl.salonId.equals(salonId))
            ..where((tbl) => tableName != null 
                ? tbl.tableName.equals(tableName) 
                : tbl.tableName.isNull()))
          .getSingle();
      return result.value;
    } catch (e) {
      return null;
    }
  }

  /// Set sync metadata
  Future<void> setSyncMetadata({
    required String key,
    required String salonId,
    required String value,
    String? tableName,
  }) async {
    await into(syncMetadata).insertOnConflictUpdate(
      SyncMetadataCompanion.insert(
        key: key,
        salonId: salonId,
        tableName: Value(tableName),
        value: value,
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      ),
    );
  }

  /// Clean up completed sync operations (keep last 1000)
  Future<void> cleanupCompletedOperations(String salonId) async {
    // Keep only the most recent 1000 completed operations
    final completedOps = await (select(syncOperations)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('COMPLETED'))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.createdAt, mode: OrderingMode.desc),
          ])
          ..limit(1000, offset: 1000))
        .get();

    if (completedOps.isNotEmpty) {
      final idsToDelete = completedOps.map((op) => op.id).toList();
      await (delete(syncOperations)
            ..where((tbl) => tbl.id.isIn(idsToDelete)))
          .go();
    }
  }

  /// Get sync statistics
  Future<SyncStatistics> getSyncStatistics(String salonId) async {
    final pending = await (select(syncOperations)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('PENDING')))
        .get();

    final failed = await (select(syncOperations)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('FAILED')))
        .get();

    final conflicts = await (select(syncConflicts)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.resolvedAt.isNull()))
        .get();

    return SyncStatistics(
      pendingOperations: pending.length,
      failedOperations: failed.length,
      unresolvedConflicts: conflicts.length,
      lastSyncAt: await getSyncMetadata('last_sync_at', salonId),
    );
  }
}

/// Sync statistics data class
class SyncStatistics {
  const SyncStatistics({
    required this.pendingOperations,
    required this.failedOperations,
    required this.unresolvedConflicts,
    required this.lastSyncAt,
  });

  final int pendingOperations;
  final int failedOperations;
  final int unresolvedConflicts;
  final String? lastSyncAt;

  bool get hasIssues => failedOperations > 0 || unresolvedConflicts > 0;
  bool get isHealthy => !hasIssues && pendingOperations < 10;
}