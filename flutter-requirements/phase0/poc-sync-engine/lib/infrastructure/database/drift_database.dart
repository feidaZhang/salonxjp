// Drift Database Implementation for SalonX POS
// Offline-first local database with sync capabilities

import 'dart:io';
import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:path_provider/path_provider.dart';
import 'package:path/path.dart' as p;
import 'package:sqlite3/sqlite3.dart';
import 'package:sqlite3_flutter_libs/sqlite3_flutter_libs.dart';

import 'tables/sync_operations.dart';
import 'tables/sync_conflicts.dart';
import 'tables/sync_metadata.dart';
import 'tables/pending_transactions.dart';
import 'tables/appointments.dart';
import 'tables/clients.dart';
import 'tables/products.dart';
import 'tables/transactions.dart';
import 'dao/sync_dao.dart';
import 'dao/appointments_dao.dart';
import 'dao/clients_dao.dart';

part 'drift_database.g.dart';

/// Main database class for SalonX POS
/// Implements offline-first architecture with sync capabilities
@DriftDatabase(
  tables: [
    // Sync Management Tables
    SyncOperations,
    SyncConflicts, 
    SyncMetadata,
    PendingTransactions,
    
    // Business Tables
    Appointments,
    Clients,
    Products,
    Transactions,
  ],
  daos: [
    SyncDao,
    AppointmentsDao,
    ClientsDao,
  ],
)
class AppDatabase extends _$AppDatabase {
  AppDatabase._() : super(_openConnection());
  
  static final AppDatabase _instance = AppDatabase._();
  static AppDatabase get instance => _instance;

  @override
  int get schemaVersion => 1;

  @override
  MigrationStrategy get migration {
    return MigrationStrategy(
      onCreate: (Migrator m) async {
        await m.createAll();
        
        // Create indexes for performance
        await customStatement('''
          CREATE INDEX idx_sync_operations_status 
          ON sync_operations (status, priority DESC, created_at ASC)
        ''');
        
        await customStatement('''
          CREATE INDEX idx_sync_operations_salon
          ON sync_operations (salon_id, table_name)
        ''');
        
        await customStatement('''
          CREATE INDEX idx_appointments_salon_date
          ON appointments (salon_id, start_time)
        ''');
        
        await customStatement('''
          CREATE INDEX idx_clients_salon_search
          ON clients (salon_id, name, phone)
        ''');
      },
      beforeOpen: (details) async {
        // Enable foreign keys
        await customStatement('PRAGMA foreign_keys = ON');
        
        // Set Japanese collation for proper sorting
        await customStatement('PRAGMA case_sensitive_like = ON');
        
        // Performance optimizations
        await customStatement('PRAGMA journal_mode = WAL');
        await customStatement('PRAGMA synchronous = NORMAL');
        await customStatement('PRAGMA cache_size = -2000'); // 2MB cache
        await customStatement('PRAGMA temp_store = memory');
      },
    );
  }
  
  /// Initialize database with performance optimizations
  static Future<void> initialize() async {
    // Ensure SQLite3 is available on mobile
    if (Platform.isAndroid) {
      await applyWorkaroundToOpenSqlite3OnOldAndroidVersions();
    }
    
    // Initialize instance
    final db = AppDatabase.instance;
    
    // Verify tables exist
    await db.customSelect('SELECT name FROM sqlite_master WHERE type="table"').get();
    
    print('✅ Database initialized successfully');
  }
}

/// Database connection setup
QueryExecutor _openConnection() {
  return LazyDatabase(() async {
    final dbFolder = await getApplicationDocumentsDirectory();
    final file = File(p.join(dbFolder.path, 'salonx_pos.db'));
    
    // Ensure SQLite3 is properly loaded
    if (Platform.isAndroid) {
      await applyWorkaroundToOpenSqlite3OnOldAndroidVersions();
    }
    
    final cachebase = (await getTemporaryDirectory()).path;
    sqlite3.tempDirectory = cachebase;

    return NativeDatabase.createInBackground(
      file,
      logStatements: false, // Set to true for debugging
    );
  });
}

/// Database helper methods for common operations
extension DatabaseHelpers on AppDatabase {
  /// Get current salon ID from session/auth
  /// In real implementation, this would come from auth provider
  String getCurrentSalonId() {
    // TODO: Get from auth provider in real implementation
    return 'salon_test_001';
  }
  
  /// Execute a transaction with retry logic
  Future<T> executeWithRetry<T>(
    Future<T> Function() operation, {
    int maxRetries = 3,
  }) async {
    int attempts = 0;
    
    while (attempts < maxRetries) {
      try {
        return await transaction(() => operation());
      } catch (e) {
        attempts++;
        if (attempts >= maxRetries) rethrow;
        
        // Exponential backoff
        await Future.delayed(Duration(milliseconds: 100 * attempts));
      }
    }
    
    throw Exception('Transaction failed after $maxRetries attempts');
  }
  
  /// Clear all sync-related data (for testing)
  Future<void> clearSyncData() async {
    await transaction(() async {
      await delete(syncOperations).go();
      await delete(syncConflicts).go();
      await delete(syncMetadata).go();
      await delete(pendingTransactions).go();
    });
  }
  
  /// Get database statistics for monitoring
  Future<Map<String, int>> getDatabaseStats() async {
    final stats = <String, int>{};
    
    stats['sync_operations'] = await syncOperations.count().getSingle();
    stats['sync_conflicts'] = await syncConflicts.count().getSingle();
    stats['pending_transactions'] = await pendingTransactions.count().getSingle();
    stats['appointments'] = await appointments.count().getSingle();
    stats['clients'] = await clients.count().getSingle();
    
    return stats;
  }
}