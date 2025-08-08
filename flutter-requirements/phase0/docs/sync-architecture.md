# Offline Sync Engine Architecture

## Overview

The offline sync engine is the most critical component for the SalonX POS system, enabling full functionality during network outages while maintaining data consistency across multiple tablets.

## Core Components

### 1. Drift Database Schema

#### Sync Operations Table

```dart
@DataClassName('SyncOperation')
class SyncOperations extends Table {
  TextColumn get id => text()();
  TextColumn get salonId => text()();
  TextColumn get tableName => text()();
  TextColumn get operationType => text()(); // CREATE, UPDATE, DELETE
  TextColumn get recordId => text()();
  TextColumn get dataSnapshot => text()(); // JSON
  IntColumn get createdAt => integer()();
  IntColumn get retryCount => integer().withDefault(const Constant(0))();
  TextColumn get lastError => text().nullable()();
  TextColumn get status => text().withDefault(const Constant('PENDING'))();
  IntColumn get priority => integer().withDefault(const Constant(0))();
  TextColumn get dependsOn => text().nullable()(); // FK to other sync operations
  IntColumn get clientTimestamp => integer()();
  IntColumn get serverTimestamp => integer().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}
```

#### Sync Conflicts Table

```dart
@DataClassName('SyncConflict')
class SyncConflicts extends Table {
  TextColumn get id => text()();
  TextColumn get syncOperationId => text().references(SyncOperations, #id)();
  TextColumn get localData => text()(); // JSON snapshot
  TextColumn get serverData => text()(); // JSON snapshot
  TextColumn get resolutionStrategy => text()();
  IntColumn get resolvedAt => integer().nullable()();
  TextColumn get resolvedBy => text().nullable()();
  BoolColumn get autoResolved => boolean().withDefault(const Constant(false))();

  @override
  Set<Column> get primaryKey => {id};
}
```

#### Sync Metadata Table

```dart
@DataClassName('SyncMetadata')
class SyncMetadataTable extends Table {
  TextColumn get tableName => text()();
  IntColumn get lastSyncTimestamp => integer()();
  TextColumn get syncToken => text().nullable()();
  BoolColumn get fullSyncRequired => boolean().withDefault(const Constant(false))();

  @override
  Set<Column> get primaryKey => {tableName};
}
```

#### Pending Transactions Table

```dart
@DataClassName('PendingTransaction')
class PendingTransactions extends Table {
  TextColumn get id => text()();
  TextColumn get transactionType => text()(); // 'POS_SALE', 'APPOINTMENT_BOOKING'
  TextColumn get operations => text()(); // JSON array of operation IDs
  IntColumn get createdAt => integer()();
  BoolColumn get completed => boolean().withDefault(const Constant(false))();

  @override
  Set<Column> get primaryKey => {id};
}
```

### 2. Conflict Resolution Strategy

```dart
enum ConflictResolution {
  lastWriteWins,
  firstWriteWins,
  manualReview,
  fieldLevelMerge
}

class ConflictResolver {
  static final Map<String, ConflictResolution> tableStrategies = {
    'appointments': ConflictResolution.manualReview, // Critical business data
    'clients': ConflictResolution.fieldLevelMerge,   // Safe to merge most fields
    'inventory': ConflictResolution.lastWriteWins,   // Stock levels need latest
    'pos_transactions': ConflictResolution.firstWriteWins, // Immutable once created
    'staff_schedules': ConflictResolution.manualReview, // Avoid double bookings
  };

  // Priority levels for sync queue
  static final Map<String, int> syncPriorities = {
    'pos_transactions': 100,  // Highest priority
    'appointments': 80,
    'clients': 60,
    'inventory': 40,
    'staff_schedules': 30,
    'settings': 10,
  };

  Future<ConflictResolutionResult> resolveConflict({
    required String tableName,
    required Map<String, dynamic> localData,
    required Map<String, dynamic> serverData,
    required DateTime localTimestamp,
    required DateTime serverTimestamp,
  }) async {
    final strategy = tableStrategies[tableName] ?? ConflictResolution.lastWriteWins;

    switch (strategy) {
      case ConflictResolution.lastWriteWins:
        return _resolveByTimestamp(localData, serverData, localTimestamp, serverTimestamp);

      case ConflictResolution.fieldLevelMerge:
        return _mergeFields(localData, serverData, localTimestamp, serverTimestamp);

      case ConflictResolution.manualReview:
        return _flagForManualReview(localData, serverData);

      case ConflictResolution.firstWriteWins:
        return ConflictResolutionResult.useServer(serverData);
    }
  }
}
```

### 3. Sync Engine Implementation

```dart
class OfflineSyncEngine {
  final AppDatabase _localDb;
  final SupabaseClient _supabase;
  final ConflictResolver _conflictResolver;

  static const int maxRetries = 5;
  static const Duration baseDelay = Duration(seconds: 2);
  static const Duration maxDelay = Duration(minutes: 5);

  Future<void> queueOperation({
    required String tableName,
    required String operationType,
    required String recordId,
    required Map<String, dynamic> data,
    int priority = 0,
  }) async {
    final operation = SyncOperationsCompanion(
      id: Value(const Uuid().v4()),
      salonId: Value(await _getCurrentSalonId()),
      tableName: Value(tableName),
      operationType: Value(operationType),
      recordId: Value(recordId),
      dataSnapshot: Value(jsonEncode(data)),
      createdAt: Value(DateTime.now().millisecondsSinceEpoch),
      priority: Value(priority),
      clientTimestamp: Value(DateTime.now().millisecondsSinceEpoch),
    );

    await _localDb.into(_localDb.syncOperations).insert(operation);

    // Try immediate sync if online
    if (await _isOnline()) {
      _processSyncQueue();
    }
  }

  Future<void> _processSyncQueue() async {
    // Get pending operations sorted by priority and creation time
    final pendingOps = await (_localDb.select(_localDb.syncOperations)
          ..where((t) => t.status.equals('PENDING') | t.status.equals('FAILED'))
          ..orderBy([
            (t) => OrderingTerm.desc(t.priority),
            (t) => OrderingTerm.asc(t.createdAt),
          ])
          ..limit(50))
        .get();

    for (final op in pendingOps) {
      await _processSingleOperation(op);
    }
  }

  Future<void> _processSingleOperation(SyncOperation operation) async {
    try {
      // Update status to SYNCING
      await (_localDb.update(_localDb.syncOperations)
            ..where((t) => t.id.equals(operation.id)))
          .write(const SyncOperationsCompanion(status: Value('SYNCING')));

      final result = await _syncToSupabase(operation);

      if (result.success) {
        // Mark as completed
        await (_localDb.update(_localDb.syncOperations)
              ..where((t) => t.id.equals(operation.id)))
            .write(SyncOperationsCompanion(
              status: const Value('COMPLETED'),
              serverTimestamp: Value(DateTime.now().millisecondsSinceEpoch),
            ));
      } else {
        await _handleSyncFailure(operation, result.error);
      }
    } catch (e) {
      await _handleSyncFailure(operation, e.toString());
    }
  }

  Future<SyncResult> _syncToSupabase(SyncOperation operation) async {
    final data = jsonDecode(operation.dataSnapshot) as Map<String, dynamic>;

    try {
      switch (operation.operationType) {
        case 'CREATE':
          await _supabase.from(operation.tableName).insert(data);
          break;
        case 'UPDATE':
          await _supabase.from(operation.tableName)
            .update(data)
            .eq('id', operation.recordId);
          break;
        case 'DELETE':
          await _supabase.from(operation.tableName)
            .delete()
            .eq('id', operation.recordId);
          break;
      }
      return SyncResult.success();
    } on PostgrestException catch (e) {
      if (e.code == '409') {
        // Conflict detected - need to resolve
        return await _handleConflict(operation, e);
      }
      return SyncResult.failure(e.message);
    }
  }

  Future<void> _handleSyncFailure(SyncOperation operation, String error) async {
    final newRetryCount = operation.retryCount + 1;

    if (newRetryCount >= maxRetries) {
      // Mark as permanently failed
      await (_localDb.update(_localDb.syncOperations)
            ..where((t) => t.id.equals(operation.id)))
          .write(SyncOperationsCompanion(
            status: const Value('FAILED'),
            lastError: Value(error),
            retryCount: Value(newRetryCount),
          ));

      // Notify for manual intervention
      _notifyManualIntervention(operation, error);
    } else {
      // Calculate exponential backoff delay
      final delayMs = math.min(
        baseDelay.inMilliseconds * math.pow(2, newRetryCount),
        maxDelay.inMilliseconds,
      );

      await (_localDb.update(_localDb.syncOperations)
            ..where((t) => t.id.equals(operation.id)))
          .write(SyncOperationsCompanion(
            status: const Value('PENDING'),
            lastError: Value(error),
            retryCount: Value(newRetryCount),
          ));

      // Schedule retry
      Timer(Duration(milliseconds: delayMs.toInt()), () {
        _processSingleOperation(operation);
      });
    }
  }
}
```

### 4. Real-time Integration

```dart
class RealtimeManager {
  final SupabaseClient _supabase;
  final OfflineSyncEngine _syncEngine;
  final Map<String, RealtimeChannel> _channels = {};

  void subscribeToTable({
    required String tableName,
    required String salonId,
  }) {
    final channelName = '$tableName:$salonId';

    if (_channels.containsKey(channelName)) return;

    final channel = _supabase
      .channel(channelName)
      .onPostgresChanges(
        event: PostgresChangeEvent.all,
        schema: 'public',
        table: tableName,
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salonId,
        ),
        callback: (payload) {
          _handleRealtimeChange(tableName, payload);
        },
      )
      .subscribe();

    _channels[channelName] = channel;
  }

  void _handleRealtimeChange(String tableName, PostgresChangePayload payload) {
    // Update local database with server changes
    switch (payload.eventType) {
      case PostgresChangeEvent.insert:
        _updateLocalRecord(tableName, payload.newRecord);
        break;
      case PostgresChangeEvent.update:
        _updateLocalRecord(tableName, payload.newRecord);
        break;
      case PostgresChangeEvent.delete:
        _deleteLocalRecord(tableName, payload.oldRecord['id']);
        break;
    }

    // Notify UI of changes
    _notifyDataChanged(tableName, payload);
  }
}
```

## Testing Strategy

### Multi-tenant Isolation Test

```dart
Future<void> testMultiTenantIsolation() async {
  // Create two test salons
  final salon1 = await createTestSalon('salon1');
  final salon2 = await createTestSalon('salon2');

  // Create clients for each salon offline
  await createClientOffline(salon1.id, 'Client 1');
  await createClientOffline(salon2.id, 'Client 2');

  // Sync and verify isolation
  await syncEngine.processQueue();

  // Verify salon1 cannot see salon2's data
  final salon1Clients = await getClientsForSalon(salon1.id);
  final salon2Clients = await getClientsForSalon(salon2.id);

  expect(salon1Clients.length, equals(1));
  expect(salon2Clients.length, equals(1));
  expect(salon1Clients.first.name, equals('Client 1'));
  expect(salon2Clients.first.name, equals('Client 2'));
}
```

### Conflict Resolution Test

```dart
Future<void> testConflictResolution() async {
  final clientId = 'test-client-1';

  // Two tablets update same client simultaneously
  await tablet1.updateClient(clientId, {'phone': '090-1111-1111'});
  await tablet2.updateClient(clientId, {'email': 'new@example.com'});

  // Go offline to prevent immediate sync
  networkSimulator.disconnect();

  // Both tablets queue their updates
  await tablet1.syncEngine.queueOperation(/* ... */);
  await tablet2.syncEngine.queueOperation(/* ... */);

  // Come online and process conflicts
  networkSimulator.connect();
  await syncEngine.processQueue();

  // Verify field-level merge worked
  final mergedClient = await getClient(clientId);
  expect(mergedClient.phone, equals('090-1111-1111'));
  expect(mergedClient.email, equals('new@example.com'));
}
```

### Network Resilience Test

```dart
Future<void> testNetworkResilience() async {
  // Create operations while online
  final operationId = await createAppointmentOffline();

  // Simulate 5-minute network outage
  networkSimulator.disconnect();
  await Future.delayed(Duration(minutes: 5));

  // Verify operation is still queued
  final queuedOps = await syncEngine.getPendingOperations();
  expect(queuedOps.any((op) => op.id == operationId), isTrue);

  // Reconnect and verify sync
  networkSimulator.connect();
  await syncEngine.processQueue();

  // Verify operation completed
  final completedOps = await syncEngine.getCompletedOperations();
  expect(completedOps.any((op) => op.id == operationId), isTrue);
}
```

## Performance Benchmarks

- **Sync Latency**: < 500ms for single operation
- **Batch Sync**: < 2s for 100 operations
- **Conflict Resolution**: < 100ms per conflict
- **Queue Processing**: 50 operations/second
- **Memory Usage**: < 50MB for sync engine
- **Storage Growth**: < 1MB per 1000 operations

## Success Criteria

- ✅ Zero data loss during offline periods
- ✅ 100% multi-tenant isolation
- ✅ Atomic transaction integrity
- ✅ Reliable conflict resolution
- ✅ Performance targets met
- ✅ Network resilience proven
