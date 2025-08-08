// SalonX POS Transaction DAO Tests
// Comprehensive tests for POS transaction operations

import 'package:flutter_test/flutter_test.dart';
import 'package:drift/native.dart';
import 'package:uuid/uuid.dart';

import 'package:salonx_pos/infrastructure/database/drift_database.dart';
import 'package:salonx_pos/infrastructure/database/tables/pos_tables.dart';

void main() {
  group('POSDao', () {
    late AppDatabase database;
    late POSDao posDao;
    const uuid = Uuid();
    late String salonId;
    late String staffId;
    late String clientId;
    late String serviceId;
    late String inventoryId;
    
    setUp(() async {
      database = AppDatabase.forTesting(NativeDatabase.memory());
      posDao = POSDao(database);
      salonId = uuid.v4();
      staffId = uuid.v4();
      clientId = uuid.v4();
      serviceId = uuid.v4();
      inventoryId = uuid.v4();
      
      // Create test data
      await _createTestData(database, salonId, staffId, clientId, serviceId, inventoryId);
    });

    tearDown(() async {
      await database.close();
    });

    group('Transaction Creation', () {
      test('should create POS transaction successfully', () async {
        final transactionId = uuid.v4();
        const receiptNumber = 'R2024-001';
        
        final transaction = POSTransactionsCompanion.insert(
          id: transactionId,
          salonId: salonId,
          receiptNumber: receiptNumber,
          staffId: staffId,
          clientId: const Value(clientId),
          transactionType: 'sale',
          status: 'pending',
          subtotal: 5000.0,
          taxAmount: 500.0,
          discountAmount: const Value(0.0),
          totalAmount: 5500.0,
          paymentMethod: const Value('cash'),
          transactionDate: DateTime.now(),
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        final createdId = await posDao.createTransaction(transaction);
        expect(createdId, equals(transactionId));
        
        final savedTransaction = await posDao.getTransaction(transactionId);
        expect(savedTransaction, isNotNull);
        expect(savedTransaction!.receiptNumber, equals(receiptNumber));
        expect(savedTransaction.totalAmount, equals(5500.0));
      });

      test('should generate unique receipt numbers', () async {
        final today = DateTime.now();
        final datePrefix = '${today.year}${today.month.toString().padLeft(2, '0')}${today.day.toString().padLeft(2, '0')}';
        
        // Create multiple transactions
        final transactionIds = <String>[];
        for (int i = 0; i < 3; i++) {
          final id = uuid.v4();
          final transaction = POSTransactionsCompanion.insert(
            id: id,
            salonId: salonId,
            receiptNumber: 'AUTO_GENERATE',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 3000.0,
            taxAmount: 300.0,
            totalAmount: 3300.0,
            transactionDate: today,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          );
          
          await posDao.createTransaction(transaction);
          transactionIds.add(id);
        }

        // Verify unique receipt numbers
        final receiptNumbers = <String>[];
        for (final id in transactionIds) {
          final transaction = await posDao.getTransaction(id);
          receiptNumbers.add(transaction!.receiptNumber);
        }

        expect(receiptNumbers.toSet().length, equals(3), 
               reason: 'All receipt numbers should be unique');
        
        // Verify format (should include date and sequence)
        for (final receiptNumber in receiptNumbers) {
          expect(receiptNumber, contains(datePrefix));
        }
      });

      test('should validate transaction data', () async {
        // Test invalid total amount
        final invalidTransaction = POSTransactionsCompanion.insert(
          id: uuid.v4(),
          salonId: salonId,
          receiptNumber: 'R2024-INVALID',
          staffId: staffId,
          transactionType: 'sale',
          status: 'pending',
          subtotal: 1000.0,
          taxAmount: 100.0,
          totalAmount: 900.0, // Invalid: less than subtotal + tax
          transactionDate: DateTime.now(),
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await expectLater(
          posDao.createTransaction(invalidTransaction),
          throwsA(isA<ArgumentError>()),
        );
      });
    });

    group('Transaction Items Management', () {
      late String transactionId;

      setUp(() async {
        transactionId = uuid.v4();
        
        // Create base transaction
        await posDao.createTransaction(
          POSTransactionsCompanion.insert(
            id: transactionId,
            salonId: salonId,
            receiptNumber: 'R2024-ITEMS',
            staffId: staffId,
            clientId: Value(clientId),
            transactionType: 'sale',
            status: 'pending',
            subtotal: 0.0,
            taxAmount: 0.0,
            totalAmount: 0.0,
            transactionDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should add service item to transaction', () async {
        final itemId = uuid.v4();
        final serviceItem = POSTransactionItemsCompanion.insert(
          id: itemId,
          transactionId: transactionId,
          salonId: salonId,
          itemType: 'service',
          serviceId: Value(serviceId),
          staffId: Value(staffId),
          itemName: 'カット',
          quantity: 1,
          unitPrice: 4400.0,
          totalPrice: 4400.0,
          discountAmount: const Value(0.0),
          taxRate: 0.10,
          taxAmount: 400.0,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await posDao.addTransactionItem(serviceItem);
        
        final items = await posDao.watchTransactionItems(transactionId).first;
        expect(items.length, equals(1));
        expect(items.first.itemName, equals('カット'));
        expect(items.first.totalPrice, equals(4400.0));
      });

      test('should add product item to transaction', () async {
        final itemId = uuid.v4();
        final productItem = POSTransactionItemsCompanion.insert(
          id: itemId,
          transactionId: transactionId,
          salonId: salonId,
          itemType: 'product',
          inventoryId: Value(inventoryId),
          itemName: 'シャンプー',
          quantity: 2,
          unitPrice: 3300.0,
          totalPrice: 6600.0,
          discountAmount: const Value(0.0),
          taxRate: 0.10,
          taxAmount: 600.0,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await posDao.addTransactionItem(productItem);
        
        final items = await posDao.watchTransactionItems(transactionId).first;
        expect(items.length, equals(1));
        expect(items.first.itemName, equals('シャンプー'));
        expect(items.first.quantity, equals(2));
        expect(items.first.totalPrice, equals(6600.0));
      });

      test('should calculate transaction totals automatically', () async {
        // Add multiple items
        final items = [
          POSTransactionItemsCompanion.insert(
            id: uuid.v4(),
            transactionId: transactionId,
            salonId: salonId,
            itemType: 'service',
            serviceId: Value(serviceId),
            itemName: 'カット',
            quantity: 1,
            unitPrice: 4400.0,
            totalPrice: 4400.0,
            taxRate: 0.10,
            taxAmount: 400.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          POSTransactionItemsCompanion.insert(
            id: uuid.v4(),
            transactionId: transactionId,
            salonId: salonId,
            itemType: 'product',
            inventoryId: Value(inventoryId),
            itemName: 'トリートメント',
            quantity: 1,
            unitPrice: 2200.0,
            totalPrice: 2200.0,
            taxRate: 0.10,
            taxAmount: 200.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final item in items) {
          await posDao.addTransactionItem(item);
        }

        await posDao.recalculateTransactionTotals(transactionId);
        
        final transaction = await posDao.getTransaction(transactionId);
        expect(transaction!.subtotal, equals(6000.0)); // 4400 + 2200 (excluding tax)
        expect(transaction.taxAmount, equals(600.0)); // 400 + 200
        expect(transaction.totalAmount, equals(6600.0)); // 6000 + 600
      });

      test('should apply discounts correctly', () async {
        final itemId = uuid.v4();
        final itemWithDiscount = POSTransactionItemsCompanion.insert(
          id: itemId,
          transactionId: transactionId,
          salonId: salonId,
          itemType: 'service',
          serviceId: Value(serviceId),
          itemName: 'パーマ',
          quantity: 1,
          unitPrice: 8000.0,
          totalPrice: 7200.0, // 10% discount applied
          discountAmount: const Value(800.0),
          discountReason: const Value('新規お客様割引'),
          taxRate: 0.10,
          taxAmount: 720.0, // Tax on discounted amount
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await posDao.addTransactionItem(itemWithDiscount);
        
        final items = await posDao.watchTransactionItems(transactionId).first;
        final item = items.first;
        
        expect(item.discountAmount, equals(800.0));
        expect(item.totalPrice, equals(7200.0));
        expect(item.taxAmount, equals(720.0));
      });
    });

    group('Payment Processing', () {
      late String transactionId;

      setUp(() async {
        transactionId = uuid.v4();
        
        await posDao.createTransaction(
          POSTransactionsCompanion.insert(
            id: transactionId,
            salonId: salonId,
            receiptNumber: 'R2024-PAY',
            staffId: staffId,
            transactionType: 'sale',
            status: 'pending',
            subtotal: 5000.0,
            taxAmount: 500.0,
            totalAmount: 5500.0,
            transactionDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should process cash payment', () async {
        const amountReceived = 6000.0;
        const changeAmount = 500.0;
        
        await posDao.processPayment(
          transactionId, 
          'cash', 
          amountReceived: amountReceived,
        );
        
        final transaction = await posDao.getTransaction(transactionId);
        expect(transaction!.status, equals('completed'));
        expect(transaction.paymentMethod, equals('cash'));
        expect(transaction.amountReceived, equals(amountReceived));
        expect(transaction.changeAmount, equals(changeAmount));
      });

      test('should process card payment', () async {
        const cardLast4 = '1234';
        const authCode = 'AUTH123456';
        
        await posDao.processPayment(
          transactionId,
          'card',
          cardLast4: cardLast4,
          authorizationCode: authCode,
        );
        
        final transaction = await posDao.getTransaction(transactionId);
        expect(transaction!.status, equals('completed'));
        expect(transaction.paymentMethod, equals('card'));
        expect(transaction.cardLast4, equals(cardLast4));
        expect(transaction.authorizationCode, equals(authCode));
      });

      test('should handle split payment', () async {
        await posDao.processSplitPayment(
          transactionId,
          cashAmount: 3000.0,
          cardAmount: 2500.0,
        );
        
        final transaction = await posDao.getTransaction(transactionId);
        expect(transaction!.status, equals('completed'));
        expect(transaction.paymentMethod, equals('split'));
        expect(transaction.cashAmount, equals(3000.0));
        expect(transaction.cardAmount, equals(2500.0));
      });

      test('should void transaction', () async {
        const voidReason = 'お客様都合によるキャンセル';
        
        await posDao.voidTransaction(transactionId, voidReason, staffId);
        
        final transaction = await posDao.getTransaction(transactionId);
        expect(transaction!.status, equals('voided'));
        expect(transaction.voidReason, equals(voidReason));
        expect(transaction.voidedBy, equals(staffId));
        expect(transaction.voidedAt, isNotNull);
      });
    });

    group('Transaction Queries', () {
      setUp(() async {
        // Create transactions for different time periods
        final today = DateTime.now();
        final yesterday = today.subtract(const Duration(days: 1));
        final lastWeek = today.subtract(const Duration(days: 7));
        
        final transactions = [
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            receiptNumber: 'R2024-TODAY-1',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 4000.0,
            taxAmount: 400.0,
            totalAmount: 4400.0,
            transactionDate: today,
            createdAt: today,
            updatedAt: today,
          ),
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            receiptNumber: 'R2024-TODAY-2',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 6000.0,
            taxAmount: 600.0,
            totalAmount: 6600.0,
            transactionDate: today,
            createdAt: today,
            updatedAt: today,
          ),
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            receiptNumber: 'R2024-YESTERDAY',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 5000.0,
            taxAmount: 500.0,
            totalAmount: 5500.0,
            transactionDate: yesterday,
            createdAt: yesterday,
            updatedAt: yesterday,
          ),
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            receiptNumber: 'R2024-WEEK',
            staffId: staffId,
            transactionType: 'sale',
            status: 'voided',
            subtotal: 3000.0,
            taxAmount: 300.0,
            totalAmount: 3300.0,
            transactionDate: lastWeek,
            createdAt: lastWeek,
            updatedAt: lastWeek,
          ),
        ];

        for (final transaction in transactions) {
          await posDao.createTransaction(transaction);
        }
      });

      test('should get daily transactions', () async {
        final today = DateTime.now();
        final dailyTransactions = await posDao.watchDailyTransactions(
          salonId, 
          today,
        ).first;
        
        expect(dailyTransactions.length, equals(2));
        expect(dailyTransactions.every((t) => t.status == 'completed'), isTrue);
      });

      test('should get transactions by date range', () async {
        final startDate = DateTime.now().subtract(const Duration(days: 2));
        final endDate = DateTime.now().add(const Duration(days: 1));
        
        final rangeTransactions = await posDao.watchTransactionsByDateRange(
          salonId, 
          startDate, 
          endDate,
        ).first;
        
        expect(rangeTransactions.length, equals(4)); // All transactions
      });

      test('should filter transactions by status', () async {
        final completedTransactions = await posDao.watchTransactionsByStatus(
          salonId, 
          'completed',
        ).first;
        
        expect(completedTransactions.length, equals(3));
        expect(completedTransactions.every((t) => t.status == 'completed'), isTrue);
      });

      test('should get staff transactions', () async {
        final staffTransactions = await posDao.watchStaffTransactions(
          staffId, 
          DateTime.now(),
        ).first;
        
        expect(staffTransactions.length, equals(2)); // Today's transactions
        expect(staffTransactions.every((t) => t.staffId == staffId), isTrue);
      });
    });

    group('Sales Statistics', () {
      setUp(() async {
        // Create transactions with various amounts and dates
        final today = DateTime.now();
        final transactions = [
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            receiptNumber: 'R2024-STAT-1',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 5000.0,
            taxAmount: 500.0,
            totalAmount: 5500.0,
            paymentMethod: const Value('cash'),
            transactionDate: today,
            createdAt: today,
            updatedAt: today,
          ),
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            receiptNumber: 'R2024-STAT-2',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 8000.0,
            taxAmount: 800.0,
            totalAmount: 8800.0,
            paymentMethod: const Value('card'),
            transactionDate: today,
            createdAt: today,
            updatedAt: today,
          ),
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            receiptNumber: 'R2024-STAT-VOID',
            staffId: staffId,
            transactionType: 'sale',
            status: 'voided',
            subtotal: 3000.0,
            taxAmount: 300.0,
            totalAmount: 3300.0,
            transactionDate: today,
            createdAt: today,
            updatedAt: today,
          ),
        ];

        for (final transaction in transactions) {
          await posDao.createTransaction(transaction);
        }
      });

      test('should calculate daily sales statistics', () async {
        final stats = await posDao.getDailySalesStatistics(
          salonId, 
          DateTime.now(),
        );
        
        expect(stats.totalSales, equals(14300.0)); // 5500 + 8800 (excluding voided)
        expect(stats.totalTransactions, equals(2));
        expect(stats.averageTransactionValue, equals(7150.0)); // 14300 / 2
        expect(stats.cashSales, equals(5500.0));
        expect(stats.cardSales, equals(8800.0));
        expect(stats.voidedTransactions, equals(1));
      });

      test('should calculate staff performance', () async {
        final performance = await posDao.getStaffPerformance(
          staffId, 
          DateTime.now(),
        );
        
        expect(performance.totalSales, equals(14300.0));
        expect(performance.transactionCount, equals(2));
        expect(performance.averageSaleValue, equals(7150.0));
      });

      test('should get payment method breakdown', () async {
        final breakdown = await posDao.getPaymentMethodBreakdown(
          salonId, 
          DateTime.now(),
        );
        
        expect(breakdown['cash'], equals(5500.0));
        expect(breakdown['card'], equals(8800.0));
        expect(breakdown.containsKey('split'), isFalse);
      });
    });

    group('End of Day Processing', () {
      test('should calculate end of day totals', () async {
        final today = DateTime.now();
        
        // Create various transactions
        await posDao.createTransaction(
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            receiptNumber: 'R2024-EOD-1',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 10000.0,
            taxAmount: 1000.0,
            totalAmount: 11000.0,
            paymentMethod: const Value('cash'),
            transactionDate: today,
            createdAt: today,
            updatedAt: today,
          ),
        );

        final eodTotals = await posDao.getEndOfDayTotals(salonId, today);
        
        expect(eodTotals.totalCashSales, greaterThan(0));
        expect(eodTotals.totalCardSales, greaterThanOrEqualTo(0));
        expect(eodTotals.totalSales, equals(eodTotals.totalCashSales + eodTotals.totalCardSales));
        expect(eodTotals.transactionCount, greaterThan(0));
      });

      test('should handle cash drawer reconciliation', () async {
        final today = DateTime.now();
        const openingCash = 10000.0;
        const actualCash = 25500.0;
        
        final reconciliation = await posDao.reconcileCashDrawer(
          salonId, 
          staffId,
          today,
          openingCash,
          actualCash,
        );
        
        expect(reconciliation.openingAmount, equals(openingCash));
        expect(reconciliation.actualAmount, equals(actualCash));
        expect(reconciliation.variance, isNotNull);
        expect(reconciliation.isBalanced, isNotNull);
      });
    });

    group('Multi-tenant Isolation', () {
      test('should isolate transactions by salon', () async {
        final salon1Id = uuid.v4();
        final salon2Id = uuid.v4();
        
        // Create transactions for different salons
        await posDao.createTransaction(
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salon1Id,
            receiptNumber: 'R2024-S1-001',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 3000.0,
            taxAmount: 300.0,
            totalAmount: 3300.0,
            transactionDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        await posDao.createTransaction(
          POSTransactionsCompanion.insert(
            id: uuid.v4(),
            salonId: salon2Id,
            receiptNumber: 'R2024-S2-001',
            staffId: staffId,
            transactionType: 'sale',
            status: 'completed',
            subtotal: 5000.0,
            taxAmount: 500.0,
            totalAmount: 5500.0,
            transactionDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Verify isolation
        final salon1Transactions = await posDao.watchDailyTransactions(
          salon1Id, 
          DateTime.now(),
        ).first;
        final salon2Transactions = await posDao.watchDailyTransactions(
          salon2Id, 
          DateTime.now(),
        ).first;
        
        expect(salon1Transactions.length, equals(1));
        expect(salon2Transactions.length, equals(1));
        expect(salon1Transactions.first.salonId, equals(salon1Id));
        expect(salon2Transactions.first.salonId, equals(salon2Id));
      });
    });
  });
}

/// Helper function to create test data
Future<void> _createTestData(
  AppDatabase database,
  String salonId,
  String staffId,
  String clientId,
  String serviceId,
  String inventoryId,
) async {
  // Create staff
  await database.into(database.staff).insert(
    StaffCompanion.insert(
      id: staffId,
      salonId: salonId,
      employeeId: 'EMP001',
      familyName: 'テスト',
      givenName: 'スタッフ',
      familyNameFurigana: 'てすと',
      givenNameFurigana: 'すたっふ',
      displayName: 'テストスタッフ',
      position: 'stylist',
      department: 'hair',
      employmentStatus: 'full_time',
      hireDate: DateTime.now(),
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );

  // Create client
  await database.into(database.clients).insert(
    ClientsCompanion.insert(
      id: clientId,
      salonId: salonId,
      familyName: 'テスト',
      givenName: 'お客様',
      familyNameFurigana: 'てすと',
      givenNameFurigana: 'おきゃくさま',
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );

  // Create service category
  final categoryId = uuid.v4();
  await database.into(database.serviceCategories).insert(
    ServiceCategoriesCompanion.insert(
      id: categoryId,
      name: 'カット',
      colorCode: '#FF7F50',
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );

  // Create service
  await database.into(database.services).insert(
    ServicesCompanion.insert(
      id: serviceId,
      categoryId: categoryId,
      name: 'カット',
      durationMinutes: 45,
      basePrice: 4000.0,
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );

  // Create inventory category
  final inventoryCategoryId = uuid.v4();
  await database.into(database.inventoryCategories).insert(
    InventoryCategoriesCompanion.insert(
      id: inventoryCategoryId,
      name: 'ヘアケア',
      colorCode: '#4CAF50',
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );

  // Create inventory item
  await database.into(database.inventory).insert(
    InventoryCompanion.insert(
      id: inventoryId,
      salonId: salonId,
      name: 'シャンプー',
      nameKana: 'しゃんぷー',
      categoryId: inventoryCategoryId,
      sku: 'SHP001',
      currentStock: 50,
      minimumStock: 10,
      maximumStock: 100,
      unitPrice: 2200.0,
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );
}