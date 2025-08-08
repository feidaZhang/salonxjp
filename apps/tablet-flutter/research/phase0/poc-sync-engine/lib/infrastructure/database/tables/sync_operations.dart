// Sync Operations Table - Core of offline sync system
// Tracks all operations that need to be synchronized to Supabase

import 'package:drift/drift.dart';

/// Table for tracking sync operations
/// Each row represents a single operation (CREATE, UPDATE, DELETE) that needs to be synced
@DataClassName('SyncOperation')
class SyncOperations extends Table {
  /// Unique identifier for the sync operation
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Table name that the operation affects
  TextColumn get tableName => text()();
  
  /// Type of operation: CREATE, UPDATE, DELETE
  TextColumn get operationType => text()();
  
  /// ID of the record being operated on
  TextColumn get recordId => text()();
  
  /// JSON snapshot of the data at the time of operation
  TextColumn get dataSnapshot => text()();
  
  /// Timestamp when operation was created (client time)
  IntColumn get createdAt => integer()();
  
  /// Number of retry attempts
  IntColumn get retryCount => integer().withDefault(const Constant(0))();
  
  /// Last error message if sync failed
  TextColumn get lastError => text().nullable()();
  
  /// Status: PENDING, SYNCING, COMPLETED, FAILED
  TextColumn get status => text().withDefault(const Constant('PENDING'))();
  
  /// Priority for sync queue (higher = more important)
  IntColumn get priority => integer().withDefault(const Constant(0))();
  
  /// ID of operation this depends on (for ordering)
  TextColumn get dependsOn => text().nullable()();
  
  /// Client timestamp when operation was created
  IntColumn get clientTimestamp => integer()();
  
  /// Server timestamp when sync completed
  IntColumn get serverTimestamp => integer().nullable()();
  
  /// Optional metadata for operation
  TextColumn get metadata => text().nullable()();
  
  @override
  Set<Column> get primaryKey => {id};
  
  @override
  List<String> get customConstraints => [
    'CHECK (operation_type IN ("CREATE", "UPDATE", "DELETE"))',
    'CHECK (status IN ("PENDING", "SYNCING", "COMPLETED", "FAILED"))',
    'CHECK (priority >= 0 AND priority <= 100)',
  ];
}

/// Enum for operation types
enum SyncOperationType {
  create('CREATE'),
  update('UPDATE'),
  delete('DELETE');
  
  const SyncOperationType(this.value);
  final String value;
  
  static SyncOperationType fromString(String value) {
    return values.firstWhere((e) => e.value == value);
  }
}

/// Enum for sync status
enum SyncStatus {
  pending('PENDING'),
  syncing('SYNCING'), 
  completed('COMPLETED'),
  failed('FAILED');
  
  const SyncStatus(this.value);
  final String value;
  
  static SyncStatus fromString(String value) {
    return values.firstWhere((e) => e.value == value);
  }
}