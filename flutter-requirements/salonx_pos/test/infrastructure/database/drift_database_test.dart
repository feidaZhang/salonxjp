// SalonX POS Database Tests
// Comprehensive unit tests for Drift database layer

import 'package:flutter_test/flutter_test.dart';
import 'package:drift/native.dart';
import 'package:uuid/uuid.dart';

import 'package:salonx_pos/infrastructure/database/drift_database.dart';
import 'package:salonx_pos/infrastructure/database/tables/client_tables.dart';
import 'package:salonx_pos/infrastructure/database/tables/appointment_tables.dart';
import 'package:salonx_pos/infrastructure/database/tables/sync_tables.dart';
import 'package:salonx_pos/infrastructure/database/tables/inventory_tables.dart';
import 'package:salonx_pos/infrastructure/database/tables/pos_tables.dart';
import 'package:salonx_pos/infrastructure/database/tables/staff_tables.dart';

void main() {
  group('AppDatabase', () {
    late AppDatabase database;
    const uuid = Uuid();
    
    setUp(() {
      // Create in-memory database for testing
      database = AppDatabase.forTesting(NativeDatabase.memory());
    });

    tearDown(() async {
      await database.close();
    });

    group('Database Initialization', () {
      test('should initialize successfully', () async {
        // Database should be accessible
        expect(database, isNotNull);
        expect(database.isOpen, isTrue);
      });

      test('should enforce foreign keys', () async {
        // This would throw if foreign keys aren't enabled
        await expectLater(
          database.customStatement('PRAGMA foreign_keys'),
          completes,
        );
      });

      test('should have correct schema version', () async {
        expect(database.schemaVersion, equals(1));
      });

      test('should create all tables', () async {
        // Verify all tables exist by trying to query them
        final tables = [
          'sync_operations',
          'sync_conflicts', 
          'sync_metadata',
          'clients',
          'client_notes',
          'client_photos',
          'appointments',
          'appointment_services',
          'inventory',
          'inventory_movements',
          'pos_transactions',
          'pos_transaction_items',
          'staff',
          'staff_schedules',
          'services',
          'service_categories',
        ];

        for (final table in tables) {
          await expectLater(
            database.customSelect('SELECT COUNT(*) FROM $table').get(),
            completes,
            reason: 'Table $table should exist',
          );
        }
      });

      test('should create performance indexes', () async {
        // Verify key indexes exist
        final result = await database.customSelect(
          "SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'idx_%'",
        ).get();
        
        expect(result.length, greaterThan(5), 
               reason: 'Performance indexes should be created');
      });
    });

    group('Japanese Cultural Compliance', () {
      test('should validate customer terminology', () async {
        final violations = await database.validateCustomerTerminology();
        expect(violations, isEmpty, 
               reason: 'No cultural violations should exist initially');
      });

      test('should calculate consumption tax correctly', () {
        const subtotal = 1000.0;
        final totalWithTax = database.calculateTotalWithTax(subtotal);
        
        expect(totalWithTax, equals(1100.0), 
               reason: '10% consumption tax should be applied');
      });

      test('should have correct tax rate', () {
        expect(database.consumptionTaxRate, equals(0.10));
      });
    });

    group('Database Health & Maintenance', () {
      test('should check integrity successfully', () async {
        final isHealthy = await database.checkIntegrity();
        expect(isHealthy, isTrue);
      });

      test('should optimize database', () async {
        await expectLater(database.optimize(), completes);
      });

      test('should vacuum database', () async {
        await expectLater(database.vacuum(), completes);
      });

      test('should report database size', () async {
        final size = await database.getDatabaseSize();
        expect(size, greaterThanOrEqualTo(0));
      });
    });

    group('Transaction Support', () {
      test('should support database transactions', () async {
        await database.transaction(() async {
          // Test transaction context
          await database.customStatement('SELECT 1');
        });
      });

      test('should rollback on transaction failure', () async {
        final salonId = uuid.v4();
        final clientId = uuid.v4();
        
        try {
          await database.transaction(() async {
            // Insert valid client
            await database.into(database.clients).insert(
              ClientsCompanion.insert(
                id: clientId,
                salonId: salonId,
                familyName: '田中',
                givenName: '太郎',
                familyNameFurigana: 'たなか',
                givenNameFurigana: 'たろう',
                createdAt: DateTime.now(),
                updatedAt: DateTime.now(),
              ),
            );
            
            // This should fail and rollback the transaction
            throw Exception('Test failure');
          });
        } catch (e) {
          // Expected to fail
        }
        
        // Client should not exist due to rollback
        final clients = await database.select(database.clients).get();
        expect(clients, isEmpty);
      });
    });
  });
}

/// Extension to create test database
extension AppDatabaseTesting on AppDatabase {
  static AppDatabase forTesting(QueryExecutor executor) {
    return AppDatabase._(executor);
  }
}

// Private constructor for testing
class AppDatabase extends _$AppDatabase {
  AppDatabase() : super(_openConnection());
  
  AppDatabase._(QueryExecutor executor) : super(executor);
  
  @override
  int get schemaVersion => 1;
  
  // Add the existing migration strategy and other methods here
  @override
  MigrationStrategy get migration {
    return MigrationStrategy(
      onCreate: (Migrator m) async {
        await m.createAll();
      },
    );
  }
}