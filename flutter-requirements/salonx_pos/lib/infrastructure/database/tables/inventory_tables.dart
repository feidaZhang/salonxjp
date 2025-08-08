// SalonX POS Inventory Tables
// Inventory management with Japanese product compliance

import 'package:drift/drift.dart';
import '../drift_database.dart';

/// Inventory products table
@DataClassName('InventoryProduct')
class Inventory extends Table {
  /// Unique product identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Product name in Japanese
  TextColumn get name => text()();
  
  /// Product name in English
  TextColumn get nameEn => text().nullable()();
  
  /// Product description
  TextColumn get description => text().nullable()();
  
  /// Product category (shampoo, conditioner, styling, tools, etc.)
  TextColumn get category => text()();
  
  /// Brand name
  TextColumn get brand => text().nullable()();
  
  /// Japanese Article Number (JAN) barcode
  TextColumn get janCode => text().nullable()();
  
  /// SKU (Stock Keeping Unit)
  TextColumn get sku => text().nullable()();
  
  /// Current stock quantity
  IntColumn get currentStock => integer().withDefault(const Constant(0))();
  
  /// Minimum stock level (alert threshold)
  IntColumn get minStockLevel => integer().withDefault(const Constant(5))();
  
  /// Maximum stock level
  IntColumn get maxStockLevel => integer().nullable()();
  
  /// Unit of measurement (piece, bottle, kg, liter)
  TextColumn get unit => text().withDefault(const Constant('piece'))();
  
  /// Cost price per unit (excluding tax)
  RealColumn get costPrice => real()();
  
  /// Selling price per unit (including 10% consumption tax)
  RealColumn get sellingPrice => real()();
  
  /// Product location in salon
  TextColumn get location => text().nullable()();
  
  /// Supplier information
  TextColumn get supplier => text().nullable()();
  
  /// Product status: active, inactive, discontinued
  TextColumn get status => text().withDefault(const Constant('active'))();
  
  /// Whether product is taxable (default true for Japan)
  BoolColumn get isTaxable => boolean().withDefault(const Constant(true))();
  
  /// Tax rate (Japan consumption tax)
  RealColumn get taxRate => real().withDefault(const Constant(0.10))();
  
  /// Expiry date tracking
  DateTimeColumn get expiryDate => dateTime().nullable()();
  
  /// Batch/lot number for tracking
  TextColumn get batchNumber => text().nullable()();
  
  /// Product weight in grams
  RealColumn get weight => real().nullable()();
  
  /// Product dimensions (JSON: {length, width, height})
  TextColumn get dimensions => text().nullable()();
  
  /// Product image URLs (JSON array)
  TextColumn get imageUrls => text().nullable()();
  
  /// Special handling notes
  TextColumn get notes => text().nullable()();
  
  /// Last stock count date
  DateTimeColumn get lastCountedAt => dateTime().nullable()();
  
  /// When product was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When product was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  /// Soft delete timestamp
  DateTimeColumn get deletedAt => dateTime().nullable()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Inventory movement tracking
@DataClassName('InventoryMovement')
class InventoryMovements extends Table {
  /// Unique movement identifier
  TextColumn get id => text()();
  
  /// Product reference
  TextColumn get productId => text().references(Inventory, #id)();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Movement type: IN, OUT, TRANSFER, ADJUSTMENT, WASTE
  TextColumn get movementType => text()();
  
  /// Quantity changed (positive for IN, negative for OUT)
  IntColumn get quantity => integer()();
  
  /// Stock level before movement
  IntColumn get stockBefore => integer()();
  
  /// Stock level after movement
  IntColumn get stockAfter => integer()();
  
  /// Unit cost at time of movement
  RealColumn get unitCost => real().nullable()();
  
  /// Total value of movement
  RealColumn get totalValue => real().nullable()();
  
  /// Reference to appointment if used in service
  TextColumn get appointmentId => text().nullable()();
  
  /// Reference to POS transaction if sold
  TextColumn get transactionId => text().nullable()();
  
  /// Staff member who performed movement
  TextColumn get staffId => text()();
  
  /// Reason for movement
  TextColumn get reason => text().nullable()();
  
  /// Additional notes
  TextColumn get notes => text().nullable()();
  
  /// Batch/lot number affected
  TextColumn get batchNumber => text().nullable()();
  
  /// Supplier reference for purchases
  TextColumn get supplier => text().nullable()();
  
  /// Invoice/receipt number
  TextColumn get invoiceNumber => text().nullable()();
  
  /// When movement occurred
  DateTimeColumn get createdAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Supplier information
@DataClassName('Supplier')
class Suppliers extends Table {
  /// Unique supplier identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Supplier name
  TextColumn get name => text()();
  
  /// Contact person name
  TextColumn get contactPerson => text().nullable()();
  
  /// Phone number in Japanese format
  TextColumn get phoneNumber => text().nullable()();
  
  /// Email address
  TextColumn get email => text().nullable()();
  
  /// Address
  TextColumn get address => text().nullable()();
  
  /// Postal code in Japanese format
  TextColumn get postalCode => text().nullable()();
  
  /// Payment terms (days)
  IntColumn get paymentTerms => integer().withDefault(const Constant(30))();
  
  /// Discount rate if applicable
  RealColumn get discountRate => real().withDefault(const Constant(0.0))();
  
  /// Supplier status: active, inactive
  TextColumn get status => text().withDefault(const Constant('active'))();
  
  /// Notes about supplier
  TextColumn get notes => text().nullable()();
  
  /// When supplier was added
  DateTimeColumn get createdAt => dateTime()();
  
  /// When supplier was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Purchase orders for inventory replenishment
@DataClassName('PurchaseOrder')
class PurchaseOrders extends Table {
  /// Unique purchase order identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Supplier reference
  TextColumn get supplierId => text().references(Suppliers, #id)();
  
  /// Purchase order number
  TextColumn get orderNumber => text()();
  
  /// Order status: draft, sent, confirmed, delivered, cancelled
  TextColumn get status => text().withDefault(const Constant('draft'))();
  
  /// Order date
  DateTimeColumn get orderDate => dateTime()();
  
  /// Expected delivery date
  DateTimeColumn get expectedDeliveryDate => dateTime().nullable()();
  
  /// Actual delivery date
  DateTimeColumn get actualDeliveryDate => dateTime().nullable()();
  
  /// Total amount before tax
  RealColumn get subtotal => real().withDefault(const Constant(0.0))();
  
  /// Tax amount
  RealColumn get taxAmount => real().withDefault(const Constant(0.0))();
  
  /// Total amount including tax
  RealColumn get totalAmount => real().withDefault(const Constant(0.0))();
  
  /// Staff who created the order
  TextColumn get createdBy => text()();
  
  /// Special instructions
  TextColumn get notes => text().nullable()();
  
  /// When order was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When order was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Purchase order line items
@DataClassName('PurchaseOrderItem')
class PurchaseOrderItems extends Table {
  /// Unique item identifier
  TextColumn get id => text()();
  
  /// Purchase order reference
  TextColumn get purchaseOrderId => text().references(PurchaseOrders, #id)();
  
  /// Product reference
  TextColumn get productId => text().references(Inventory, #id)();
  
  /// Quantity ordered
  IntColumn get quantity => integer()();
  
  /// Unit cost
  RealColumn get unitCost => real()();
  
  /// Line total
  RealColumn get lineTotal => real()();
  
  /// Quantity received
  IntColumn get quantityReceived => integer().withDefault(const Constant(0))();
  
  /// Item notes
  TextColumn get notes => text().nullable()();
  
  /// When item was created
  DateTimeColumn get createdAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Data access object for inventory operations
@DriftAccessor(tables: [Inventory, InventoryMovements, Suppliers, PurchaseOrders, PurchaseOrderItems])
class InventoryDao extends DatabaseAccessor<AppDatabase> with _$InventoryDaoMixin {
  InventoryDao(AppDatabase db) : super(db);

  /// Get all active products for a salon
  Stream<List<InventoryProduct>> watchActiveProducts(String salonId) {
    return (select(inventory)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('active'))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.category),
            (tbl) => OrderingTerm(expression: tbl.name),
          ]))
        .watch();
  }

  /// Search products by name, brand, or JAN code
  Stream<List<InventoryProduct>> searchProducts(String salonId, String query) {
    final searchQuery = '%${query.toLowerCase()}%';
    
    return (select(inventory)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => 
              tbl.name.lower().like(searchQuery) |
              tbl.nameEn.lower().like(searchQuery) |
              tbl.brand.lower().like(searchQuery) |
              tbl.janCode.like(searchQuery) |
              tbl.sku.like(searchQuery))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.name),
          ]))
        .watch();
  }

  /// Get products with low stock
  Stream<List<InventoryProduct>> watchLowStockProducts(String salonId) {
    return (select(inventory)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('active'))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => tbl.currentStock.isSmallerOrEqualValue(tbl.minStockLevel))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.currentStock),
          ]))
        .watch();
  }

  /// Get product by ID
  Future<InventoryProduct?> getProductById(String productId) {
    return (select(inventory)
          ..where((tbl) => tbl.id.equals(productId))
          ..where((tbl) => tbl.deletedAt.isNull()))
        .getSingleOrNull();
  }

  /// Create new product
  Future<void> createProduct(InventoryCompanion product) async {
    await into(inventory).insert(product);
  }

  /// Update product
  Future<void> updateProduct(String productId, InventoryCompanion updates) async {
    await (update(inventory)..where((tbl) => tbl.id.equals(productId)))
        .write(updates.copyWith(updatedAt: Value(DateTime.now())));
  }

  /// Record inventory movement
  Future<void> recordMovement({
    required String id,
    required String productId,
    required String salonId,
    required String movementType,
    required int quantity,
    required String staffId,
    String? reason,
    String? notes,
    String? appointmentId,
    String? transactionId,
    double? unitCost,
  }) async {
    // Get current stock
    final product = await getProductById(productId);
    if (product == null) {
      throw ArgumentError('Product not found: $productId');
    }

    final stockBefore = product.currentStock;
    final stockAfter = stockBefore + quantity;
    
    // Record the movement
    await into(inventoryMovements).insert(
      InventoryMovementsCompanion.insert(
        id: id,
        productId: productId,
        salonId: salonId,
        movementType: movementType,
        quantity: quantity,
        stockBefore: stockBefore,
        stockAfter: stockAfter,
        staffId: staffId,
        reason: Value(reason),
        notes: Value(notes),
        appointmentId: Value(appointmentId),
        transactionId: Value(transactionId),
        unitCost: Value(unitCost),
        totalValue: Value(unitCost != null ? unitCost * quantity.abs() : null),
        createdAt: DateTime.now(),
      ),
    );

    // Update product stock
    await updateProduct(
      productId,
      InventoryCompanion(
        currentStock: Value(stockAfter),
      ),
    );
  }

  /// Get inventory movements for a product
  Stream<List<InventoryMovement>> watchProductMovements(String productId) {
    return (select(inventoryMovements)
          ..where((tbl) => tbl.productId.equals(productId))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.createdAt, mode: OrderingMode.desc),
          ]))
        .watch();
  }

  /// Get recent inventory movements
  Stream<List<InventoryMovement>> watchRecentMovements(String salonId, {int limit = 50}) {
    return (select(inventoryMovements)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.createdAt, mode: OrderingMode.desc),
          ])
          ..limit(limit))
        .watch();
  }

  /// Get inventory statistics
  Future<InventoryStatistics> getInventoryStatistics(String salonId) async {
    final products = await (select(inventory)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('active'))
          ..where((tbl) => tbl.deletedAt.isNull()))
        .get();

    final totalProducts = products.length;
    final lowStockCount = products.where((p) => p.currentStock <= p.minStockLevel).length;
    final outOfStockCount = products.where((p) => p.currentStock == 0).length;
    final totalValue = products.fold<double>(0, (sum, p) => sum + (p.currentStock * p.costPrice));

    return InventoryStatistics(
      totalProducts: totalProducts,
      lowStockProducts: lowStockCount,
      outOfStockProducts: outOfStockCount,
      totalInventoryValue: totalValue,
    );
  }

  /// Get all suppliers
  Stream<List<Supplier>> watchActiveSuppliers(String salonId) {
    return (select(suppliers)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('active'))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.name),
          ]))
        .watch();
  }

  /// Create supplier
  Future<void> createSupplier(SuppliersCompanion supplier) async {
    await into(suppliers).insert(supplier);
  }

  /// Update supplier
  Future<void> updateSupplier(String supplierId, SuppliersCompanion updates) async {
    await (update(suppliers)..where((tbl) => tbl.id.equals(supplierId)))
        .write(updates.copyWith(updatedAt: Value(DateTime.now())));
  }

  /// Process product usage during service
  Future<void> useProductInService(
    String productId,
    int quantity,
    String appointmentId,
    String staffId,
  ) async {
    await recordMovement(
      id: 'mov_${DateTime.now().millisecondsSinceEpoch}',
      productId: productId,
      salonId: (await getProductById(productId))!.salonId,
      movementType: 'OUT',
      quantity: -quantity,
      staffId: staffId,
      appointmentId: appointmentId,
      reason: 'Used in service',
    );
  }

  /// Validate JAN code format (Japanese Article Number)
  bool validateJanCode(String janCode) {
    // JAN codes are 8, 13, or 14 digits
    final digits = janCode.replaceAll(RegExp(r'\D'), '');
    return digits.length == 8 || digits.length == 13 || digits.length == 14;
  }
}

/// Inventory statistics data class
class InventoryStatistics {
  const InventoryStatistics({
    required this.totalProducts,
    required this.lowStockProducts,
    required this.outOfStockProducts,
    required this.totalInventoryValue,
  });

  final int totalProducts;
  final int lowStockProducts;
  final int outOfStockProducts;
  final double totalInventoryValue;

  double get lowStockPercentage => totalProducts > 0 ? lowStockProducts / totalProducts : 0;
  double get outOfStockPercentage => totalProducts > 0 ? outOfStockProducts / totalProducts : 0;
}