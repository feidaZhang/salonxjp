// SalonX POS Inventory DAO Tests
// Comprehensive tests for inventory management operations

import 'package:flutter_test/flutter_test.dart';
import 'package:drift/native.dart';
import 'package:uuid/uuid.dart';

import 'package:salonx_pos/infrastructure/database/drift_database.dart';
import 'package:salonx_pos/infrastructure/database/tables/inventory_tables.dart';

void main() {
  group('InventoryDao', () {
    late AppDatabase database;
    late InventoryDao inventoryDao;
    const uuid = Uuid();
    late String salonId;
    late String productId;
    late String categoryId;
    
    setUp(() async {
      database = AppDatabase.forTesting(NativeDatabase.memory());
      inventoryDao = InventoryDao(database);
      salonId = uuid.v4();
      productId = uuid.v4();
      categoryId = uuid.v4();
      
      // Create test data
      await _createTestData(database, salonId, categoryId);
    });

    tearDown(() async {
      await database.close();
    });

    group('Inventory Creation', () {
      test('should create inventory item successfully', () async {
        final inventoryItem = InventoryCompanion.insert(
          id: productId,
          salonId: salonId,
          name: 'シャンプー',
          nameKana: 'しゃんぷー',
          categoryId: categoryId,
          sku: 'SHP001',
          currentStock: 50,
          minimumStock: 10,
          maximumStock: 100,
          unitPrice: 2200.0,
          retailPrice: const Value(3300.0),
          supplierName: const Value('ビューティーサプライ'),
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        final createdId = await inventoryDao.createInventoryItem(inventoryItem);
        expect(createdId, equals(productId));
        
        final item = await inventoryDao.getInventoryItem(productId);
        expect(item, isNotNull);
        expect(item!.name, equals('シャンプー'));
        expect(item.currentStock, equals(50));
      });

      test('should validate SKU uniqueness per salon', () async {
        // Create first item
        await inventoryDao.createInventoryItem(
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: 'コンディショナー',
            nameKana: 'こんでぃしょなー',
            categoryId: categoryId,
            sku: 'CON001',
            currentStock: 30,
            minimumStock: 5,
            maximumStock: 50,
            unitPrice: 2500.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Try to create duplicate SKU - should throw
        await expectLater(
          inventoryDao.createInventoryItem(
            InventoryCompanion.insert(
              id: uuid.v4(),
              salonId: salonId,
              name: 'トリートメント',
              nameKana: 'とりーとめんと',
              categoryId: categoryId,
              sku: 'CON001', // Duplicate SKU
              currentStock: 20,
              minimumStock: 5,
              maximumStock: 40,
              unitPrice: 3000.0,
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          ),
          throwsA(isA<Exception>()),
        );
      });

      test('should allow same SKU in different salons', () async {
        final salon2Id = uuid.v4();
        const sameSku = 'SHARED001';
        
        // Create item in first salon
        await inventoryDao.createInventoryItem(
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: '製品A',
            nameKana: 'せいひんえー',
            categoryId: categoryId,
            sku: sameSku,
            currentStock: 10,
            minimumStock: 5,
            maximumStock: 20,
            unitPrice: 1000.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Create item with same SKU in different salon - should succeed
        await expectLater(
          inventoryDao.createInventoryItem(
            InventoryCompanion.insert(
              id: uuid.v4(),
              salonId: salon2Id,
              name: '製品B',
              nameKana: 'せいひんびー',
              categoryId: categoryId,
              sku: sameSku,
              currentStock: 15,
              minimumStock: 3,
              maximumStock: 25,
              unitPrice: 1200.0,
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          ),
          completes,
        );
      });
    });

    group('Stock Management', () {
      late String testProductId;

      setUp(() async {
        testProductId = uuid.v4();
        
        await inventoryDao.createInventoryItem(
          InventoryCompanion.insert(
            id: testProductId,
            salonId: salonId,
            name: 'カラー剤',
            nameKana: 'からーざい',
            categoryId: categoryId,
            sku: 'CLR001',
            currentStock: 25,
            minimumStock: 5,
            maximumStock: 50,
            unitPrice: 1800.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should update stock levels', () async {
        await inventoryDao.updateStock(testProductId, 35);
        
        final item = await inventoryDao.getInventoryItem(testProductId);
        expect(item!.currentStock, equals(35));
        expect(item.lastStockUpdate, isNotNull);
      });

      test('should handle stock adjustments', () async {
        // Positive adjustment (restocking)
        await inventoryDao.adjustStock(testProductId, 10, 'restock');
        
        var item = await inventoryDao.getInventoryItem(testProductId);
        expect(item!.currentStock, equals(35)); // 25 + 10

        // Negative adjustment (usage)
        await inventoryDao.adjustStock(testProductId, -5, 'service_usage');
        
        item = await inventoryDao.getInventoryItem(testProductId);
        expect(item!.currentStock, equals(30)); // 35 - 5
      });

      test('should prevent negative stock', () async {
        await expectLater(
          inventoryDao.adjustStock(testProductId, -30, 'oversale'),
          throwsA(isA<ArgumentError>()),
        );
      });

      test('should record stock movements', () async {
        const movementId = 'movement_001';
        final movement = InventoryMovementsCompanion.insert(
          id: movementId,
          inventoryId: testProductId,
          salonId: salonId,
          movementType: 'in',
          quantity: 20,
          unitCost: 1800.0,
          totalCost: 36000.0,
          reason: '定期仕入れ',
          staffId: const Value('staff_001'),
          createdAt: DateTime.now(),
        );

        await inventoryDao.recordStockMovement(movement);
        
        final movements = await inventoryDao.watchStockMovements(testProductId).first;
        expect(movements.length, equals(1));
        expect(movements.first.quantity, equals(20));
        expect(movements.first.reason, equals('定期仕入れ'));
      });
    });

    group('Low Stock Alerts', () {
      setUp(() async {
        // Create items with different stock levels
        final items = [
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: '在庫不足品',
            nameKana: 'ざいこぶそくひん',
            categoryId: categoryId,
            sku: 'LOW001',
            currentStock: 3, // Below minimum of 5
            minimumStock: 5,
            maximumStock: 30,
            unitPrice: 1500.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: '正常在庫品',
            nameKana: 'せいじょうざいこひん',
            categoryId: categoryId,
            sku: 'NORM001',
            currentStock: 20, // Above minimum
            minimumStock: 10,
            maximumStock: 50,
            unitPrice: 2000.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: '在庫切れ品',
            nameKana: 'ざいこぎれひん',
            categoryId: categoryId,
            sku: 'OUT001',
            currentStock: 0, // Out of stock
            minimumStock: 2,
            maximumStock: 20,
            unitPrice: 1200.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final item in items) {
          await inventoryDao.createInventoryItem(item);
        }
      });

      test('should identify low stock items', () async {
        final lowStockItems = await inventoryDao.watchLowStockItems(salonId).first;
        expect(lowStockItems.length, equals(2)); // Low stock + Out of stock
        
        final itemNames = lowStockItems.map((item) => item.name).toList();
        expect(itemNames, containsAll(['在庫不足品', '在庫切れ品']));
      });

      test('should identify out of stock items', () async {
        final outOfStockItems = await inventoryDao.watchOutOfStockItems(salonId).first;
        expect(outOfStockItems.length, equals(1));
        expect(outOfStockItems.first.name, equals('在庫切れ品'));
      });

      test('should generate reorder suggestions', () async {
        final suggestions = await inventoryDao.getReorderSuggestions(salonId);
        expect(suggestions.length, greaterThan(0));
        
        for (final suggestion in suggestions) {
          expect(suggestion.currentStock, lessThan(suggestion.minimumStock));
          expect(suggestion.suggestedOrderQuantity, greaterThan(0));
        }
      });
    });

    group('Inventory Search and Filtering', () {
      setUp(() async {
        // Create diverse inventory items
        final items = [
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: 'L\'Oréal シャンプー',
            nameKana: 'ろれある しゃんぷー',
            categoryId: categoryId,
            sku: 'LOR001',
            currentStock: 12,
            minimumStock: 5,
            maximumStock: 30,
            unitPrice: 2800.0,
            supplierName: const Value('ロレアル ジャパン'),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: 'ケラスターゼ マスク',
            nameKana: 'けらすたーぜ ますく',
            categoryId: categoryId,
            sku: 'KER002',
            currentStock: 8,
            minimumStock: 3,
            maximumStock: 20,
            unitPrice: 4500.0,
            supplierName: const Value('ロレアル ジャパン'),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: 'ミルボン オイル',
            nameKana: 'みるぼん おいる',
            categoryId: categoryId,
            sku: 'MIL003',
            currentStock: 15,
            minimumStock: 8,
            maximumStock: 40,
            unitPrice: 3200.0,
            supplierName: const Value('ミルボン'),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final item in items) {
          await inventoryDao.createInventoryItem(item);
        }
      });

      test('should search inventory by name', () async {
        final results = await inventoryDao.searchInventory(salonId, 'シャンプー').first;
        expect(results.length, equals(1));
        expect(results.first.name, contains('シャンプー'));
      });

      test('should search inventory by kana', () async {
        final results = await inventoryDao.searchInventory(salonId, 'みるぼん').first;
        expect(results.length, equals(1));
        expect(results.first.name, equals('ミルボン オイル'));
      });

      test('should search inventory by SKU', () async {
        final results = await inventoryDao.searchInventory(salonId, 'KER002').first;
        expect(results.length, equals(1));
        expect(results.first.sku, equals('KER002'));
      });

      test('should filter inventory by supplier', () async {
        final results = await inventoryDao.filterInventoryBySupplier(
          salonId, 
          'ロレアル ジャパン',
        ).first;
        
        expect(results.length, equals(2));
        expect(results.every((item) => item.supplierName == 'ロレアル ジャパン'), isTrue);
      });
    });

    group('Inventory Statistics', () {
      setUp(() async {
        // Create inventory with various values
        final items = [
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: '高価格商品',
            nameKana: 'こうかかくしょうひん',
            categoryId: categoryId,
            sku: 'HIGH001',
            currentStock: 5,
            minimumStock: 2,
            maximumStock: 15,
            unitPrice: 8000.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: '中価格商品',
            nameKana: 'ちゅうかかくしょうひん',
            categoryId: categoryId,
            sku: 'MID002',
            currentStock: 20,
            minimumStock: 10,
            maximumStock: 50,
            unitPrice: 3000.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            name: '低価格商品',
            nameKana: 'ていかかくしょうひん',
            categoryId: categoryId,
            sku: 'LOW003',
            currentStock: 100,
            minimumStock: 50,
            maximumStock: 200,
            unitPrice: 500.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final item in items) {
          await inventoryDao.createInventoryItem(item);
        }
      });

      test('should calculate inventory statistics', () async {
        final stats = await inventoryDao.getInventoryStatistics(salonId);
        
        expect(stats.totalItems, equals(3));
        expect(stats.totalValue, equals(145000.0)); // (5*8000) + (20*3000) + (100*500)
        expect(stats.lowStockItems, equals(0)); // All items are above minimum
        expect(stats.outOfStockItems, equals(0));
        expect(stats.averageItemValue, equals(48333.33)); // 145000 / 3 (rounded)
      });

      test('should calculate category-wise statistics', () async {
        final stats = await inventoryDao.getCategoryStatistics(salonId, categoryId);
        
        expect(stats.itemCount, equals(3));
        expect(stats.totalStockValue, equals(145000.0));
        expect(stats.averageStockLevel, equals(41.67)); // (5+20+100)/3 (rounded)
      });
    });

    group('Batch Operations', () {
      test('should handle bulk stock updates', () async {
        // Create multiple items
        final itemIds = <String>[];
        for (int i = 0; i < 5; i++) {
          final id = uuid.v4();
          await inventoryDao.createInventoryItem(
            InventoryCompanion.insert(
              id: id,
              salonId: salonId,
              name: 'バッチ商品$i',
              nameKana: 'ばっちしょうひん$i',
              categoryId: categoryId,
              sku: 'BATCH00$i',
              currentStock: 10,
              minimumStock: 5,
              maximumStock: 30,
              unitPrice: 1000.0,
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          );
          itemIds.add(id);
        }

        // Update all stocks in batch
        final updates = itemIds.map((id) => 
          StockUpdateItem(inventoryId: id, newStock: 25)
        ).toList();

        await inventoryDao.batchUpdateStock(updates);

        // Verify all items were updated
        for (final id in itemIds) {
          final item = await inventoryDao.getInventoryItem(id);
          expect(item!.currentStock, equals(25));
        }
      });

      test('should handle price updates in batch', () async {
        final itemIds = <String>[];
        
        // Create items with different prices
        for (int i = 0; i < 3; i++) {
          final id = uuid.v4();
          await inventoryDao.createInventoryItem(
            InventoryCompanion.insert(
              id: id,
              salonId: salonId,
              name: '価格更新商品$i',
              nameKana: 'かかくこうしんしょうひん$i',
              categoryId: categoryId,
              sku: 'PRICE00$i',
              currentStock: 15,
              minimumStock: 5,
              maximumStock: 30,
              unitPrice: 2000.0 + (i * 500), // 2000, 2500, 3000
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          );
          itemIds.add(id);
        }

        // Update prices with 10% increase
        final priceUpdates = itemIds.map((id) =>
          PriceUpdateItem(
            inventoryId: id, 
            newUnitPrice: (2000.0 + (itemIds.indexOf(id) * 500)) * 1.1,
          )
        ).toList();

        await inventoryDao.batchUpdatePrices(priceUpdates);

        // Verify prices were updated
        for (int i = 0; i < itemIds.length; i++) {
          final item = await inventoryDao.getInventoryItem(itemIds[i]);
          final expectedPrice = (2000.0 + (i * 500)) * 1.1;
          expect(item!.unitPrice, equals(expectedPrice));
        }
      });
    });

    group('Multi-tenant Isolation', () {
      test('should isolate inventory by salon', () async {
        final salon1Id = uuid.v4();
        final salon2Id = uuid.v4();
        
        // Create items for different salons
        await inventoryDao.createInventoryItem(
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salon1Id,
            name: 'サロン1商品',
            nameKana: 'さろんいちしょうひん',
            categoryId: categoryId,
            sku: 'S1_001',
            currentStock: 10,
            minimumStock: 5,
            maximumStock: 20,
            unitPrice: 1500.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        await inventoryDao.createInventoryItem(
          InventoryCompanion.insert(
            id: uuid.v4(),
            salonId: salon2Id,
            name: 'サロン2商品',
            nameKana: 'さろんにしょうひん',
            categoryId: categoryId,
            sku: 'S2_001',
            currentStock: 15,
            minimumStock: 8,
            maximumStock: 25,
            unitPrice: 2000.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Verify isolation
        final salon1Items = await inventoryDao.watchSalonInventory(salon1Id).first;
        final salon2Items = await inventoryDao.watchSalonInventory(salon2Id).first;
        
        expect(salon1Items.length, equals(1));
        expect(salon2Items.length, equals(1));
        expect(salon1Items.first.name, equals('サロン1商品'));
        expect(salon2Items.first.name, equals('サロン2商品'));
      });
    });
  });
}

/// Helper function to create test data
Future<void> _createTestData(
  AppDatabase database,
  String salonId,
  String categoryId,
) async {
  // Create inventory category
  await database.into(database.inventoryCategories).insert(
    InventoryCategoriesCompanion.insert(
      id: categoryId,
      name: 'ヘアケア',
      description: const Value('ヘアケア製品カテゴリ'),
      colorCode: '#4CAF50',
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );
}

// Helper classes for batch operations
class StockUpdateItem {
  final String inventoryId;
  final int newStock;
  
  StockUpdateItem({required this.inventoryId, required this.newStock});
}

class PriceUpdateItem {
  final String inventoryId;
  final double newUnitPrice;
  
  PriceUpdateItem({required this.inventoryId, required this.newUnitPrice});
}