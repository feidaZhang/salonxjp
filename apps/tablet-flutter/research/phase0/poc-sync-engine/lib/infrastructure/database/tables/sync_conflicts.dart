// Sync Conflicts Table - Handles data conflicts during synchronization
// Stores conflicting data versions for manual or automatic resolution

import 'package:drift/drift.dart';
import 'sync_operations.dart';

/// Table for managing sync conflicts
/// When local and server data differ, conflicts are stored here for resolution
@DataClassName('SyncConflict')
class SyncConflicts extends Table {
  /// Unique identifier for the conflict
  TextColumn get id => text()();
  
  /// Reference to the sync operation that caused the conflict
  TextColumn get syncOperationId => text().references(SyncOperations, #id)();
  
  /// Local version of the data (JSON)
  TextColumn get localData => text()();
  
  /// Server version of the data (JSON)
  TextColumn get serverData => text()();
  
  /// Strategy used for resolution: AUTO, MANUAL, MERGE
  TextColumn get resolutionStrategy => text()();
  
  /// Timestamp when conflict was resolved
  IntColumn get resolvedAt => integer().nullable()();
  
  /// ID of user/system that resolved the conflict
  TextColumn get resolvedBy => text().nullable()();
  
  /// Whether the conflict was resolved automatically
  BoolColumn get autoResolved => boolean().withDefault(const Constant(false))();
  
  /// Final resolved data (JSON)
  TextColumn get resolvedData => text().nullable()();
  
  /// Reason for the resolution choice
  TextColumn get resolutionReason => text().nullable()();
  
  /// Metadata about the conflict (field differences, etc.)
  TextColumn get conflictMetadata => text().nullable()();
  
  /// Timestamp when conflict was created
  IntColumn get createdAt => integer()();
  
  @override
  Set<Column> get primaryKey => {id};
  
  @override
  List<String> get customConstraints => [
    'CHECK (resolution_strategy IN ("AUTO", "MANUAL", "MERGE", "LAST_WRITE_WINS", "FIRST_WRITE_WINS"))',
  ];
}

/// Enum for conflict resolution strategies
enum ConflictResolutionStrategy {
  auto('AUTO'),                    // Automatic based on table rules
  manual('MANUAL'),               // Requires human intervention
  merge('MERGE'),                 // Field-level merge
  lastWriteWins('LAST_WRITE_WINS'), // Most recent change wins
  firstWriteWins('FIRST_WRITE_WINS'); // First change wins
  
  const ConflictResolutionStrategy(this.value);
  final String value;
  
  static ConflictResolutionStrategy fromString(String value) {
    return values.firstWhere((e) => e.value == value);
  }
}

/// Conflict metadata structure for detailed analysis
class ConflictMetadata {
  final List<String> conflictingFields;
  final Map<String, dynamic> fieldDifferences;
  final DateTime localTimestamp;
  final DateTime serverTimestamp;
  final String conflictReason;
  
  const ConflictMetadata({
    required this.conflictingFields,
    required this.fieldDifferences,
    required this.localTimestamp,
    required this.serverTimestamp,
    required this.conflictReason,
  });
  
  Map<String, dynamic> toJson() => {
    'conflicting_fields': conflictingFields,
    'field_differences': fieldDifferences,
    'local_timestamp': localTimestamp.toIso8601String(),
    'server_timestamp': serverTimestamp.toIso8601String(),
    'conflict_reason': conflictReason,
  };
  
  factory ConflictMetadata.fromJson(Map<String, dynamic> json) {
    return ConflictMetadata(
      conflictingFields: List<String>.from(json['conflicting_fields']),
      fieldDifferences: json['field_differences'],
      localTimestamp: DateTime.parse(json['local_timestamp']),
      serverTimestamp: DateTime.parse(json['server_timestamp']),
      conflictReason: json['conflict_reason'],
    );
  }
}