// SalonX POS Database
// Drift database with sync tables and Japanese cultural compliance

import 'dart:io';
import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';
import 'package:path/path.dart' as p;
import 'package:sqlite3/sqlite3.dart';
import 'package:sqlite3_flutter_libs/sqlite3_flutter_libs.dart';

import '../../core/constants/app_constants.dart';
import 'tables/sync_tables.dart';
import 'tables/client_tables.dart';
import 'tables/appointment_tables.dart';
import 'tables/inventory_tables.dart';
import 'tables/pos_tables.dart';
import 'tables/staff_tables.dart';

part 'drift_database.g.dart';

@DriftDatabase(
  tables: [
    // Sync Infrastructure Tables
    SyncOperations,
    SyncConflicts,
    SyncMetadata,
    
    // Core Business Tables
    Clients,
    ClientNotes,
    ClientPhotos,
    Appointments,
    AppointmentServices,
    Inventory,
    InventoryMovements,
    PosTransactions,
    PosTransactionItems,
    Staff,
    StaffSchedules,
    Services,
    ServiceCategories,
  ],
  daos: [
    ClientsDao,
    AppointmentsDao,
    InventoryDao,
    PosDao,
    StaffDao,
    SyncDao,
  ],
)
class AppDatabase extends _$AppDatabase {
  AppDatabase() : super(_openConnection());

  @override
  int get schemaVersion => AppConstants.databaseVersion;

  @override
  MigrationStrategy get migration {
    return MigrationStrategy(
      onCreate: (Migrator m) async {
        await m.createAll();
        
        // Create indexes for performance
        await _createPerformanceIndexes();
        
        // Insert default data
        await _insertDefaultData();
      },
      onUpgrade: (Migrator m, int from, int to) async {
        // Handle database migrations here
        if (from < 1 && to >= 1) {
          // Migration logic for version 1
        }
      },
      beforeOpen: (QueryExecutor db) async {
        // Enable foreign keys
        await db.customStatement('PRAGMA foreign_keys = ON');
        
        // Optimize database performance
        await db.customStatement('PRAGMA journal_mode = WAL');
        await db.customStatement('PRAGMA synchronous = NORMAL');
        await db.customStatement('PRAGMA temp_store = MEMORY');
        await db.customStatement('PRAGMA mmap_size = 268435456'); // 256MB
        
        // Enable Japanese collation
        await db.customStatement('PRAGMA encoding = "UTF-8"');
      },
    );
  }

  /// Create performance-critical indexes
  Future<void> _createPerformanceIndexes() async {
    // Client search indexes
    await customStatement('''
      CREATE INDEX IF NOT EXISTS idx_clients_search 
      ON clients(family_name, given_name, phone_number);
    ''');
    
    await customStatement('''
      CREATE INDEX IF NOT EXISTS idx_clients_salon_id 
      ON clients(salon_id, created_at DESC);
    ''');

    // Appointment indexes
    await customStatement('''
      CREATE INDEX IF NOT EXISTS idx_appointments_date_range 
      ON appointments(salon_id, scheduled_at, status);
    ''');
    
    await customStatement('''
      CREATE INDEX IF NOT EXISTS idx_appointments_staff 
      ON appointments(staff_id, scheduled_at);
    ''');

    // Sync operation indexes  
    await customStatement('''
      CREATE INDEX IF NOT EXISTS idx_sync_operations_queue 
      ON sync_operations(salon_id, status, priority DESC, created_at);
    ''');
    
    await customStatement('''
      CREATE INDEX IF NOT EXISTS idx_sync_operations_retry 
      ON sync_operations(retry_count, last_attempt_at);
    ''');

    // POS transaction indexes
    await customStatement('''
      CREATE INDEX IF NOT EXISTS idx_pos_transactions_date 
      ON pos_transactions(salon_id, transaction_date DESC);
    ''');

    // Inventory movement indexes
    await customStatement('''
      CREATE INDEX IF NOT EXISTS idx_inventory_movements_product 
      ON inventory_movements(product_id, created_at DESC);
    ''');

    debugPrint('✅ Database performance indexes created');
  }

  /// Insert default data for new installations
  Future<void> _insertDefaultData() async {
    // Insert default service categories
    await batch((batch) {
      batch.insertAll(serviceCategories, [
        ServiceCategoriesCompanion.insert(
          name: 'カット',
          nameEn: 'Cut',
          colorCode: '#FF7F50',
          sortOrder: 1,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        ),
        ServiceCategoriesCompanion.insert(
          name: 'カラー',
          nameEn: 'Color', 
          colorCode: '#FF6B6B',
          sortOrder: 2,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        ),
        ServiceCategoriesCompanion.insert(
          name: 'パーマ',
          nameEn: 'Perm',
          colorCode: '#4ECDC4',
          sortOrder: 3,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        ),
        ServiceCategoriesCompanion.insert(
          name: 'トリートメント',
          nameEn: 'Treatment',
          colorCode: '#45B7D1',
          sortOrder: 4,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        ),
        ServiceCategoriesCompanion.insert(
          name: 'ヘッドスパ',
          nameEn: 'Head Spa',
          colorCode: '#96CEB4',
          sortOrder: 5,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        ),
      ]);
    });

    debugPrint('✅ Default data inserted');
  }

  /// Get database file path
  static Future<String> _getDatabasePath() async {
    final documentsDir = await getApplicationDocumentsDirectory();
    return p.join(documentsDir.path, AppConstants.databaseName);
  }

  /// Open database connection
  static LazyDatabase _openConnection() {
    return LazyDatabase(() async {
      // Initialize sqlite3 libraries for mobile platforms
      if (Platform.isAndroid) {
        await applyWorkaroundToOpenSqlite3OnOldAndroidVersions();
      }

      final dbFolder = await getApplicationDocumentsDirectory();
      final file = File(p.join(dbFolder.path, AppConstants.databaseName));
      
      // Log database location in debug mode
      if (kDebugMode) {
        debugPrint('📁 Database location: ${file.path}');
      }
      
      return NativeDatabase.createInBackground(
        file,
        logStatements: kDebugMode,
        setup: (database) {
          // Enable sqlite extensions if needed
          database.execute('PRAGMA foreign_keys = ON');
        },
      );
    });
  }

  /// Close database connection
  @override
  Future<void> close() async {
    if (kDebugMode) {
      debugPrint('🗑️ Closing database connection');
    }
    await super.close();
  }

  /// Vacuum database to optimize storage
  Future<void> vacuum() async {
    await customStatement('VACUUM');
    debugPrint('🧹 Database vacuumed');
  }

  /// Get database size in bytes
  Future<int> getDatabaseSize() async {
    final dbPath = await _getDatabasePath();
    final file = File(dbPath);
    if (await file.exists()) {
      return await file.length();
    }
    return 0;
  }

  /// Check database integrity
  Future<bool> checkIntegrity() async {
    try {
      final result = await customSelect('PRAGMA integrity_check').get();
      return result.isNotEmpty && result.first.data['integrity_check'] == 'ok';
    } catch (e) {
      debugPrint('❌ Database integrity check failed: $e');
      return false;
    }
  }

  /// Optimize database performance
  Future<void> optimize() async {
    await batch((batch) {
      // Update table statistics
      batch.customStatement('ANALYZE');
      
      // Optimize queries
      batch.customStatement('PRAGMA optimize');
    });
    
    debugPrint('⚡ Database optimized');
  }
}

/// Extension for Japanese cultural compliance
extension JapaneseCulturalCompliance on AppDatabase {
  /// Validate that all customer references use proper terminology
  Future<List<String>> validateCustomerTerminology() async {
    final violations = <String>[];
    
    // Check client notes for forbidden terms
    final notes = await select(clientNotes).get();
    for (final note in notes) {
      if (note.content.contains('顧客') || 
          note.content.toLowerCase().contains('customer') ||
          note.content.toLowerCase().contains('client')) {
        violations.add('Client note ${note.id} contains forbidden terminology');
      }
    }
    
    return violations;
  }
  
  /// Get consumption tax rate (10% in Japan)
  double get consumptionTaxRate => AppConstants.consumptionTaxRate;
  
  /// Calculate total with Japanese consumption tax
  double calculateTotalWithTax(double subtotal) {
    return subtotal * (1 + consumptionTaxRate);
  }
}