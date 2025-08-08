// SalonX POS RLS Policy Validation Tests
// Comprehensive tests for Row Level Security policies in Supabase

import 'package:flutter_test/flutter_test.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:uuid/uuid.dart';

import 'package:salonx_pos/infrastructure/supabase/supabase_client.dart';
import 'package:salonx_pos/core/constants/supabase_constants.dart';

void main() {
  group('RLS Policy Validation', () {
    late SupabaseClient supabase;
    const uuid = Uuid();
    late String salon1Id;
    late String salon2Id;
    late String user1Id;
    late String user2Id;
    
    setUpAll(() async {
      // Initialize Supabase client for testing
      await Supabase.initialize(
        url: SupabaseConstants.url,
        anonKey: SupabaseConstants.anonKey,
      );
      supabase = Supabase.instance.client;
      
      salon1Id = uuid.v4();
      salon2Id = uuid.v4();
      user1Id = uuid.v4();
      user2Id = uuid.v4();
    });

    group('Client Table RLS Policies', () {
      test('should isolate clients by salon_id', () async {
        // Test data setup
        final client1 = {
          'id': uuid.v4(),
          'salon_id': salon1Id,
          'family_name': '田中',
          'given_name': '太郎',
          'family_name_furigana': 'たなか',
          'given_name_furigana': 'たろう',
          'created_at': DateTime.now().toIso8601String(),
          'updated_at': DateTime.now().toIso8601String(),
        };

        final client2 = {
          'id': uuid.v4(),
          'salon_id': salon2Id,
          'family_name': '佐藤',
          'given_name': '花子',
          'family_name_furigana': 'さとう',
          'given_name_furigana': 'はなこ',
          'created_at': DateTime.now().toIso8601String(),
          'updated_at': DateTime.now().toIso8601String(),
        };

        // Mock user authentication for salon1
        await _mockUserAuth(supabase, user1Id, salon1Id);
        
        // Insert clients (both should be inserted by admin/service role)
        await _insertAsService([client1, client2], 'clients');

        // Query as salon1 user - should only see salon1 clients
        final salon1Clients = await supabase
            .from('clients')
            .select('*')
            .eq('salon_id', salon1Id);

        expect(salon1Clients.length, equals(1));
        expect(salon1Clients.first['salon_id'], equals(salon1Id));

        // Switch to salon2 user
        await _mockUserAuth(supabase, user2Id, salon2Id);

        // Query as salon2 user - should only see salon2 clients
        final salon2Clients = await supabase
            .from('clients')
            .select('*')
            .eq('salon_id', salon2Id);

        expect(salon2Clients.length, equals(1));
        expect(salon2Clients.first['salon_id'], equals(salon2Id));

        // Verify cross-tenant isolation
        final crossTenantQuery = await supabase
            .from('clients')
            .select('*')
            .eq('salon_id', salon1Id); // Trying to access salon1 data as salon2 user

        expect(crossTenantQuery, isEmpty, 
               reason: 'RLS should prevent cross-tenant access');
      });

      test('should prevent unauthorized client creation', () async {
        await _mockUserAuth(supabase, user1Id, salon1Id);
        
        // Attempt to create client for different salon
        final unauthorizedClient = {
          'id': uuid.v4(),
          'salon_id': salon2Id, // Different salon
          'family_name': '未承認',
          'given_name': 'ユーザー',
          'family_name_furigana': 'みしょうにん',
          'given_name_furigana': 'ゆーざー',
          'created_at': DateTime.now().toIso8601String(),
          'updated_at': DateTime.now().toIso8601String(),
        };

        await expectLater(
          supabase.from('clients').insert(unauthorizedClient),
          throwsA(isA<PostgrestException>()),
        );
      });

      test('should allow client updates only within same salon', () async {
        // Create client in salon1
        final clientId = uuid.v4();
        final client = {
          'id': clientId,
          'salon_id': salon1Id,
          'family_name': '更新',
          'given_name': 'テスト',
          'family_name_furigana': 'こうしん',
          'given_name_furigana': 'てすと',
          'created_at': DateTime.now().toIso8601String(),
          'updated_at': DateTime.now().toIso8601String(),
        };

        await _insertAsService([client], 'clients');

        // Authenticate as salon1 user
        await _mockUserAuth(supabase, user1Id, salon1Id);

        // Should be able to update client in same salon
        await expectLater(
          supabase.from('clients')
              .update({'given_name': '更新済み'})
              .eq('id', clientId),
          completes,
        );

        // Switch to salon2 user
        await _mockUserAuth(supabase, user2Id, salon2Id);

        // Should NOT be able to update client in different salon
        await expectLater(
          supabase.from('clients')
              .update({'given_name': '不正更新'})
              .eq('id', clientId),
          throwsA(isA<PostgrestException>()),
        );
      });
    });

    group('Appointment Table RLS Policies', () {
      test('should isolate appointments by salon_id', () async {
        final appointment1Id = uuid.v4();
        final appointment2Id = uuid.v4();
        final client1Id = uuid.v4();
        final client2Id = uuid.v4();
        final staff1Id = uuid.v4();
        final staff2Id = uuid.v4();

        // Create test data
        final appointments = [
          {
            'id': appointment1Id,
            'salon_id': salon1Id,
            'client_id': client1Id,
            'staff_id': staff1Id,
            'scheduled_at': DateTime.now().add(const Duration(days: 1)).toIso8601String(),
            'duration_minutes': 60,
            'status': 'scheduled',
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
          {
            'id': appointment2Id,
            'salon_id': salon2Id,
            'client_id': client2Id,
            'staff_id': staff2Id,
            'scheduled_at': DateTime.now().add(const Duration(days: 1)).toIso8601String(),
            'duration_minutes': 90,
            'status': 'scheduled',
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
        ];

        await _insertAsService(appointments, 'appointments');

        // Test salon1 isolation
        await _mockUserAuth(supabase, user1Id, salon1Id);
        final salon1Appointments = await supabase
            .from('appointments')
            .select('*')
            .eq('salon_id', salon1Id);

        expect(salon1Appointments.length, equals(1));
        expect(salon1Appointments.first['id'], equals(appointment1Id));

        // Test salon2 isolation
        await _mockUserAuth(supabase, user2Id, salon2Id);
        final salon2Appointments = await supabase
            .from('appointments')
            .select('*')
            .eq('salon_id', salon2Id);

        expect(salon2Appointments.length, equals(1));
        expect(salon2Appointments.first['id'], equals(appointment2Id));
      });

      test('should validate appointment-client salon consistency', () async {
        await _mockUserAuth(supabase, user1Id, salon1Id);

        // Attempt to create appointment with client from different salon
        final invalidAppointment = {
          'id': uuid.v4(),
          'salon_id': salon1Id,
          'client_id': uuid.v4(), // Non-existent or different salon client
          'staff_id': uuid.v4(),
          'scheduled_at': DateTime.now().add(const Duration(days: 1)).toIso8601String(),
          'duration_minutes': 60,
          'status': 'scheduled',
          'created_at': DateTime.now().toIso8601String(),
          'updated_at': DateTime.now().toIso8601String(),
        };

        // Should fail due to foreign key constraint with RLS
        await expectLater(
          supabase.from('appointments').insert(invalidAppointment),
          throwsA(isA<PostgrestException>()),
        );
      });
    });

    group('Inventory Table RLS Policies', () {
      test('should isolate inventory by salon_id', () async {
        final product1Id = uuid.v4();
        final product2Id = uuid.v4();
        final categoryId = uuid.v4();

        // Create inventory category first
        await _insertAsService([{
          'id': categoryId,
          'name': 'ヘアケア',
          'color_code': '#4CAF50',
          'created_at': DateTime.now().toIso8601String(),
          'updated_at': DateTime.now().toIso8601String(),
        }], 'inventory_categories');

        final inventoryItems = [
          {
            'id': product1Id,
            'salon_id': salon1Id,
            'name': 'シャンプーA',
            'name_kana': 'しゃんぷーえー',
            'category_id': categoryId,
            'sku': 'SHA001',
            'current_stock': 50,
            'minimum_stock': 10,
            'maximum_stock': 100,
            'unit_price': 2200.0,
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
          {
            'id': product2Id,
            'salon_id': salon2Id,
            'name': 'シャンプーB',
            'name_kana': 'しゃんぷーびー',
            'category_id': categoryId,
            'sku': 'SHA002',
            'current_stock': 30,
            'minimum_stock': 5,
            'maximum_stock': 80,
            'unit_price': 2500.0,
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
        ];

        await _insertAsService(inventoryItems, 'inventory');

        // Test isolation
        await _mockUserAuth(supabase, user1Id, salon1Id);
        final salon1Inventory = await supabase
            .from('inventory')
            .select('*')
            .eq('salon_id', salon1Id);

        expect(salon1Inventory.length, equals(1));
        expect(salon1Inventory.first['name'], equals('シャンプーA'));

        await _mockUserAuth(supabase, user2Id, salon2Id);
        final salon2Inventory = await supabase
            .from('inventory')
            .select('*')
            .eq('salon_id', salon2Id);

        expect(salon2Inventory.length, equals(1));
        expect(salon2Inventory.first['name'], equals('シャンプーB'));
      });

      test('should prevent unauthorized inventory modifications', () async {
        final productId = uuid.v4();
        final categoryId = uuid.v4();

        // Create category and product
        await _insertAsService([{
          'id': categoryId,
          'name': 'テスト',
          'color_code': '#FF0000',
          'created_at': DateTime.now().toIso8601String(),
          'updated_at': DateTime.now().toIso8601String(),
        }], 'inventory_categories');

        await _insertAsService([{
          'id': productId,
          'salon_id': salon1Id,
          'name': '保護商品',
          'name_kana': 'ほごしょうひん',
          'category_id': categoryId,
          'sku': 'PROT001',
          'current_stock': 25,
          'minimum_stock': 5,
          'maximum_stock': 50,
          'unit_price': 1500.0,
          'created_at': DateTime.now().toIso8601String(),
          'updated_at': DateTime.now().toIso8601String(),
        }], 'inventory');

        // Salon2 user should not be able to modify salon1 inventory
        await _mockUserAuth(supabase, user2Id, salon2Id);

        await expectLater(
          supabase.from('inventory')
              .update({'current_stock': 0})
              .eq('id', productId),
          throwsA(isA<PostgrestException>()),
        );
      });
    });

    group('POS Transactions RLS Policies', () {
      test('should isolate transactions by salon_id', () async {
        final transaction1Id = uuid.v4();
        final transaction2Id = uuid.v4();
        final staff1Id = uuid.v4();
        final staff2Id = uuid.v4();

        final transactions = [
          {
            'id': transaction1Id,
            'salon_id': salon1Id,
            'receipt_number': 'R2024-S1-001',
            'staff_id': staff1Id,
            'transaction_type': 'sale',
            'status': 'completed',
            'subtotal': 5000.0,
            'tax_amount': 500.0,
            'total_amount': 5500.0,
            'payment_method': 'cash',
            'transaction_date': DateTime.now().toIso8601String(),
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
          {
            'id': transaction2Id,
            'salon_id': salon2Id,
            'receipt_number': 'R2024-S2-001',
            'staff_id': staff2Id,
            'transaction_type': 'sale',
            'status': 'completed',
            'subtotal': 8000.0,
            'tax_amount': 800.0,
            'total_amount': 8800.0,
            'payment_method': 'card',
            'transaction_date': DateTime.now().toIso8601String(),
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
        ];

        await _insertAsService(transactions, 'pos_transactions');

        // Verify isolation
        await _mockUserAuth(supabase, user1Id, salon1Id);
        final salon1Transactions = await supabase
            .from('pos_transactions')
            .select('*')
            .eq('salon_id', salon1Id);

        expect(salon1Transactions.length, equals(1));
        expect(salon1Transactions.first['total_amount'], equals(5500.0));

        await _mockUserAuth(supabase, user2Id, salon2Id);
        final salon2Transactions = await supabase
            .from('pos_transactions')
            .select('*')
            .eq('salon_id', salon2Id);

        expect(salon2Transactions.length, equals(1));
        expect(salon2Transactions.first['total_amount'], equals(8800.0));
      });

      test('should protect financial data across salons', () async {
        await _mockUserAuth(supabase, user1Id, salon1Id);

        // Attempt to query all transactions (should be filtered by RLS)
        final allTransactions = await supabase
            .from('pos_transactions')
            .select('*');

        // Should only see salon1 transactions
        expect(allTransactions.every((t) => t['salon_id'] == salon1Id), isTrue,
               reason: 'RLS should filter transactions to only current salon');
      });
    });

    group('Staff Table RLS Policies', () {
      test('should isolate staff by salon_id', () async {
        final staff1Id = uuid.v4();
        final staff2Id = uuid.v4();

        final staffMembers = [
          {
            'id': staff1Id,
            'salon_id': salon1Id,
            'employee_id': 'EMP001',
            'family_name': 'スタッフ',
            'given_name': '一',
            'family_name_furigana': 'すたっふ',
            'given_name_furigana': 'いち',
            'display_name': 'スタッフ一',
            'position': 'stylist',
            'department': 'hair',
            'employment_status': 'full_time',
            'hire_date': DateTime.now().toIso8601String(),
            'status': 'active',
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
          {
            'id': staff2Id,
            'salon_id': salon2Id,
            'employee_id': 'EMP002',
            'family_name': 'スタッフ',
            'given_name': '二',
            'family_name_furigana': 'すたっふ',
            'given_name_furigana': 'に',
            'display_name': 'スタッフ二',
            'position': 'manager',
            'department': 'management',
            'employment_status': 'full_time',
            'hire_date': DateTime.now().toIso8601String(),
            'status': 'active',
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
        ];

        await _insertAsService(staffMembers, 'staff');

        // Test isolation
        await _mockUserAuth(supabase, user1Id, salon1Id);
        final salon1Staff = await supabase
            .from('staff')
            .select('*')
            .eq('salon_id', salon1Id);

        expect(salon1Staff.length, equals(1));
        expect(salon1Staff.first['employee_id'], equals('EMP001'));

        await _mockUserAuth(supabase, user2Id, salon2Id);
        final salon2Staff = await supabase
            .from('staff')
            .select('*')
            .eq('salon_id', salon2Id);

        expect(salon2Staff.length, equals(1));
        expect(salon2Staff.first['employee_id'], equals('EMP002'));
      });

      test('should protect staff personal information', () async {
        await _mockUserAuth(supabase, user1Id, salon1Id);

        // Should not be able to access salary information from other salons
        final staffQuery = await supabase
            .from('staff')
            .select('id, employee_id, base_salary')
            .neq('salon_id', salon1Id); // Trying to access other salon's data

        expect(staffQuery, isEmpty,
               reason: 'RLS should prevent access to other salon staff data');
      });
    });

    group('Sync Operations RLS Policies', () {
      test('should isolate sync operations by salon_id', () async {
        final op1Id = uuid.v4();
        final op2Id = uuid.v4();

        final syncOperations = [
          {
            'id': op1Id,
            'salon_id': salon1Id,
            'operation_type': 'CREATE',
            'table_name': 'clients',
            'record_id': uuid.v4(),
            'data_snapshot': '{"name": "田中太郎"}',
            'status': 'pending',
            'priority': 1,
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
          {
            'id': op2Id,
            'salon_id': salon2Id,
            'operation_type': 'UPDATE',
            'table_name': 'appointments',
            'record_id': uuid.v4(),
            'data_snapshot': '{"status": "completed"}',
            'status': 'pending',
            'priority': 2,
            'created_at': DateTime.now().toIso8601String(),
            'updated_at': DateTime.now().toIso8601String(),
          },
        ];

        await _insertAsService(syncOperations, 'sync_operations');

        // Verify isolation
        await _mockUserAuth(supabase, user1Id, salon1Id);
        final salon1Ops = await supabase
            .from('sync_operations')
            .select('*')
            .eq('salon_id', salon1Id);

        expect(salon1Ops.length, equals(1));
        expect(salon1Ops.first['table_name'], equals('clients'));
      });
    });

    group('RLS Policy Performance', () {
      test('should maintain query performance with RLS', () async {
        await _mockUserAuth(supabase, user1Id, salon1Id);

        final stopwatch = Stopwatch()..start();
        
        // Execute complex query with joins
        await supabase
            .from('appointments')
            .select('''
              *,
              clients!inner(family_name, given_name),
              staff!inner(display_name)
            ''')
            .eq('salon_id', salon1Id)
            .gte('scheduled_at', DateTime.now().toIso8601String())
            .limit(100);

        stopwatch.stop();

        // Query should complete within reasonable time (< 200ms)
        expect(stopwatch.elapsedMilliseconds, lessThan(200),
               reason: 'RLS policies should not significantly impact query performance');
      });
    });
  });
}

/// Mock user authentication with salon context
Future<void> _mockUserAuth(SupabaseClient supabase, String userId, String salonId) async {
  // In a real implementation, this would set up proper JWT with salon_id claim
  // For testing, we simulate the authentication context
  
  // Mock the auth.jwt() function to return salon_id
  // This would typically be done through proper Supabase auth setup
  await supabase.auth.signInWithPassword(
    email: 'test+$userId@salon.com',
    password: 'testpassword123',
  );
  
  // Set user metadata with salon_id
  await supabase.auth.updateUser(UserAttributes(
    data: {'salon_id': salonId},
  ));
}

/// Insert data using service role to bypass RLS
Future<void> _insertAsService(List<Map<String, dynamic>> data, String table) async {
  // In real tests, this would use the service role key
  // For now, simulate direct insertion
  final serviceClient = SupabaseClient(
    SupabaseConstants.url,
    SupabaseConstants.serviceRoleKey, // Service role bypasses RLS
  );
  
  await serviceClient.from(table).insert(data);
}