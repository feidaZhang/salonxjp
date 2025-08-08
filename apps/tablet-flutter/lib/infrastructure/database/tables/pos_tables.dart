// SalonX POS Transaction Tables
// Point of sale system with Japanese business practices

import 'package:drift/drift.dart';
import '../drift_database.dart';

/// POS transactions table
@DataClassName('PosTransaction')
class PosTransactions extends Table {
  /// Unique transaction identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Transaction number (human-readable)
  TextColumn get transactionNumber => text()();
  
  /// Client reference (can be null for walk-ins)
  TextColumn get clientId => text().references(Clients, #id).nullable()();
  
  /// Associated appointment (can be null for retail sales)
  TextColumn get appointmentId => text().references(Appointments, #id).nullable()();
  
  /// Staff member who processed the transaction
  TextColumn get staffId => text().references(Staff, #id)();
  
  /// Transaction type: service, retail, mixed
  TextColumn get transactionType => text().withDefault(const Constant('mixed'))();
  
  /// Transaction status: in_progress, completed, cancelled, refunded
  TextColumn get status => text().withDefault(const Constant('in_progress'))();
  
  /// Subtotal before tax
  RealColumn get subtotal => real().withDefault(const Constant(0.0))();
  
  /// Discount amount
  RealColumn get discountAmount => real().withDefault(const Constant(0.0))();
  
  /// Tax amount (10% consumption tax in Japan)
  RealColumn get taxAmount => real().withDefault(const Constant(0.0))();
  
  /// Total amount including tax
  RealColumn get totalAmount => real().withDefault(const Constant(0.0))();
  
  /// Amount tendered by customer
  RealColumn get tenderedAmount => real().nullable()();
  
  /// Change given to customer
  RealColumn get changeAmount => real().withDefault(const Constant(0.0))();
  
  /// Payment method: cash, card, mobile_pay, mixed
  TextColumn get paymentMethod => text()();
  
  /// Payment status: pending, completed, failed
  TextColumn get paymentStatus => text().withDefault(const Constant('pending'))();
  
  /// Receipt number
  TextColumn get receiptNumber => text().nullable()();
  
  /// Customer notes or special requests
  TextColumn get customerNotes => text().nullable()();
  
  /// Internal transaction notes
  TextColumn get internalNotes => text().nullable()();
  
  /// Refund reason if applicable
  TextColumn get refundReason => text().nullable()();
  
  /// Original transaction ID for refunds
  TextColumn get originalTransactionId => text().nullable()();
  
  /// Tips amount
  RealColumn get tipsAmount => real().withDefault(const Constant(0.0))();
  
  /// Points earned by customer
  IntColumn get pointsEarned => integer().withDefault(const Constant(0))();
  
  /// Points redeemed by customer
  IntColumn get pointsRedeemed => integer().withDefault(const Constant(0))();
  
  /// When transaction was started
  DateTimeColumn get createdAt => dateTime()();
  
  /// When transaction was completed
  DateTimeColumn get completedAt => dateTime().nullable()();
  
  /// When transaction was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  /// Transaction date (for daily reporting)
  DateTimeColumn get transactionDate => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Individual items in a POS transaction
@DataClassName('PosTransactionItem')
class PosTransactionItems extends Table {
  /// Unique item identifier
  TextColumn get id => text()();
  
  /// Transaction reference
  TextColumn get transactionId => text().references(PosTransactions, #id)();
  
  /// Item type: service, product
  TextColumn get itemType => text()();
  
  /// Service reference (for services)
  TextColumn get serviceId => text().references(Services, #id).nullable()();
  
  /// Product reference (for retail items)
  TextColumn get productId => text().references(Inventory, #id).nullable()();
  
  /// Staff member who performed the service
  TextColumn get staffId => text().references(Staff, #id).nullable()();
  
  /// Item name (captured at time of sale)
  TextColumn get itemName => text()();
  
  /// Item category
  TextColumn get category => text().nullable()();
  
  /// Quantity
  IntColumn get quantity => integer().withDefault(const Constant(1))();
  
  /// Unit price (excluding tax)
  RealColumn get unitPrice => real()();
  
  /// Discount per unit
  RealColumn get unitDiscount => real().withDefault(const Constant(0.0))();
  
  /// Line subtotal (quantity * (unitPrice - unitDiscount))
  RealColumn get lineSubtotal => real()();
  
  /// Tax rate applied
  RealColumn get taxRate => real().withDefault(const Constant(0.10))();
  
  /// Line tax amount
  RealColumn get lineTax => real()();
  
  /// Line total including tax
  RealColumn get lineTotal => real()();
  
  /// Commission rate for staff
  RealColumn get commissionRate => real().withDefault(const Constant(0.0))();
  
  /// Commission amount for staff
  RealColumn get commissionAmount => real().withDefault(const Constant(0.0))();
  
  /// Service duration in minutes (for services)
  IntColumn get serviceDuration => integer().nullable()();
  
  /// Item notes or customizations
  TextColumn get notes => text().nullable()();
  
  /// When item was added to transaction
  DateTimeColumn get createdAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Payment details for transactions
@DataClassName('PaymentDetail')
class PaymentDetails extends Table {
  /// Unique payment identifier
  TextColumn get id => text()();
  
  /// Transaction reference
  TextColumn get transactionId => text().references(PosTransactions, #id)();
  
  /// Payment method: cash, credit_card, debit_card, mobile_pay, points
  TextColumn get paymentMethod => text()();
  
  /// Payment amount
  RealColumn get amount => real()();
  
  /// Card last 4 digits (for card payments)
  TextColumn get cardLast4 => text().nullable()();
  
  /// Card type (Visa, MasterCard, JCB, etc.)
  TextColumn get cardType => text().nullable()();
  
  /// Authorization code (for card payments)
  TextColumn get authorizationCode => text().nullable()();
  
  /// Transaction reference from payment processor
  TextColumn get processorTransactionId => text().nullable()();
  
  /// Payment status: pending, approved, declined, cancelled
  TextColumn get status => text().withDefault(const Constant('pending'))();
  
  /// Mobile payment type (PayPay, LinePay, etc.)
  TextColumn get mobilePayType => text().nullable()();
  
  /// Points account used (for points payment)
  TextColumn get pointsAccountId => text().nullable()();
  
  /// When payment was processed
  DateTimeColumn get createdAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Cash drawer operations
@DataClassName('CashDrawerOperation')
class CashDrawerOperations extends Table {
  /// Unique operation identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Staff member who performed operation
  TextColumn get staffId => text().references(Staff, #id)();
  
  /// Operation type: open, close, add, remove, sale, refund
  TextColumn get operationType => text()();
  
  /// Amount involved in operation
  RealColumn get amount => real()();
  
  /// Balance before operation
  RealColumn get balanceBefore => real()();
  
  /// Balance after operation
  RealColumn get balanceAfter => real()();
  
  /// Associated transaction (for sales/refunds)
  TextColumn get transactionId => text().references(PosTransactions, #id).nullable()();
  
  /// Reason for operation
  TextColumn get reason => text().nullable()();
  
  /// Operation notes
  TextColumn get notes => text().nullable()();
  
  /// When operation was performed
  DateTimeColumn get createdAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// End-of-day reconciliation records
@DataClassName('EndOfDayReconciliation')
class EndOfDayReconciliations extends Table {
  /// Unique reconciliation identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Staff member who performed reconciliation
  TextColumn get staffId => text().references(Staff, #id)();
  
  /// Reconciliation date
  DateTimeColumn get reconciliationDate => dateTime()();
  
  /// Expected cash amount based on transactions
  RealColumn get expectedCashAmount => real()();
  
  /// Actual cash counted
  RealColumn get actualCashAmount => real()();
  
  /// Cash difference (variance)
  RealColumn get cashVariance => real()();
  
  /// Total card payments
  RealColumn get totalCardPayments => real()();
  
  /// Total mobile payments
  RealColumn get totalMobilePayments => real()();
  
  /// Total transactions count
  IntColumn get totalTransactions => integer()();
  
  /// Total sales amount
  RealColumn get totalSales => real()();
  
  /// Total refunds amount
  RealColumn get totalRefunds => real()();
  
  /// Net sales (sales - refunds)
  RealColumn get netSales => real()();
  
  /// Total tax collected
  RealColumn get totalTax => real()();
  
  /// Total tips
  RealColumn get totalTips => real()();
  
  /// Status: in_progress, completed, reviewed
  TextColumn get status => text().withDefault(const Constant('in_progress'))();
  
  /// Reconciliation notes
  TextColumn get notes => text().nullable()();
  
  /// When reconciliation was started
  DateTimeColumn get createdAt => dateTime()();
  
  /// When reconciliation was completed
  DateTimeColumn get completedAt => dateTime().nullable()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Data access object for POS operations
@DriftAccessor(tables: [PosTransactions, PosTransactionItems, PaymentDetails, CashDrawerOperations, EndOfDayReconciliations])
class PosDao extends DatabaseAccessor<AppDatabase> with _$PosDaoMixin {
  PosDao(AppDatabase db) : super(db);

  /// Create new transaction
  Future<String> createTransaction({
    required String salonId,
    String? clientId,
    String? appointmentId,
    required String staffId,
    required String transactionType,
  }) async {
    final now = DateTime.now();
    final transactionNumber = _generateTransactionNumber(now);
    
    final transaction = PosTransactionsCompanion.insert(
      salonId: salonId,
      transactionNumber: transactionNumber,
      clientId: Value(clientId),
      appointmentId: Value(appointmentId),
      staffId: staffId,
      transactionType: transactionType,
      createdAt: now,
      transactionDate: now,
      updatedAt: now,
    );
    
    return await into(posTransactions).insertReturning(transaction).then((t) => t.id);
  }

  /// Add item to transaction
  Future<void> addTransactionItem({
    required String transactionId,
    required String itemType,
    String? serviceId,
    String? productId,
    String? staffId,
    required String itemName,
    String? category,
    int quantity = 1,
    required double unitPrice,
    double unitDiscount = 0.0,
    double taxRate = 0.10,
    double commissionRate = 0.0,
    int? serviceDuration,
    String? notes,
  }) async {
    final lineSubtotal = quantity * (unitPrice - unitDiscount);
    final lineTax = lineSubtotal * taxRate;
    final lineTotal = lineSubtotal + lineTax;
    final commissionAmount = lineSubtotal * commissionRate;
    
    await into(posTransactionItems).insert(
      PosTransactionItemsCompanion.insert(
        transactionId: transactionId,
        itemType: itemType,
        serviceId: Value(serviceId),
        productId: Value(productId),
        staffId: Value(staffId),
        itemName: itemName,
        category: Value(category),
        quantity: quantity,
        unitPrice: unitPrice,
        unitDiscount: unitDiscount,
        lineSubtotal: lineSubtotal,
        taxRate: taxRate,
        lineTax: lineTax,
        lineTotal: lineTotal,
        commissionRate: commissionRate,
        commissionAmount: commissionAmount,
        serviceDuration: Value(serviceDuration),
        notes: Value(notes),
        createdAt: DateTime.now(),
      ),
    );
    
    // Update transaction totals
    await _updateTransactionTotals(transactionId);
  }

  /// Complete transaction with payment
  Future<void> completeTransaction({
    required String transactionId,
    required List<PaymentDetailData> payments,
    double tenderedAmount = 0.0,
    double tipsAmount = 0.0,
    String? customerNotes,
  }) async {
    // Add payment details
    for (final payment in payments) {
      await into(paymentDetails).insert(
        PaymentDetailsCompanion.insert(
          transactionId: transactionId,
          paymentMethod: payment.paymentMethod,
          amount: payment.amount,
          cardLast4: Value(payment.cardLast4),
          cardType: Value(payment.cardType),
          authorizationCode: Value(payment.authorizationCode),
          processorTransactionId: Value(payment.processorTransactionId),
          status: 'approved',
          mobilePayType: Value(payment.mobilePayType),
          pointsAccountId: Value(payment.pointsAccountId),
          createdAt: DateTime.now(),
        ),
      );
    }

    // Update transaction
    final transaction = await getTransactionById(transactionId);
    final changeAmount = tenderedAmount > transaction!.totalAmount 
        ? tenderedAmount - transaction.totalAmount 
        : 0.0;
    
    await updateTransaction(
      transactionId,
      PosTransactionsCompanion(
        status: const Value('completed'),
        tenderedAmount: Value(tenderedAmount),
        changeAmount: Value(changeAmount),
        tipsAmount: Value(tipsAmount),
        customerNotes: Value(customerNotes),
        completedAt: Value(DateTime.now()),
        updatedAt: Value(DateTime.now()),
        receiptNumber: Value(_generateReceiptNumber()),
      ),
    );
  }

  /// Get transaction by ID
  Future<PosTransaction?> getTransactionById(String transactionId) {
    return (select(posTransactions)
          ..where((tbl) => tbl.id.equals(transactionId)))
        .getSingleOrNull();
  }

  /// Get transaction items
  Stream<List<PosTransactionItem>> watchTransactionItems(String transactionId) {
    return (select(posTransactionItems)
          ..where((tbl) => tbl.transactionId.equals(transactionId))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.createdAt),
          ]))
        .watch();
  }

  /// Get today's transactions
  Stream<List<PosTransaction>> watchTodaysTransactions(String salonId) {
    final today = DateTime.now();
    final dayStart = DateTime(today.year, today.month, today.day);
    final dayEnd = dayStart.add(const Duration(days: 1));
    
    return (select(posTransactions)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.transactionDate.isBetweenValues(dayStart, dayEnd))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.createdAt, mode: OrderingMode.desc),
          ]))
        .watch();
  }

  /// Update transaction
  Future<void> updateTransaction(String transactionId, PosTransactionsCompanion updates) async {
    await (update(posTransactions)..where((tbl) => tbl.id.equals(transactionId)))
        .write(updates.copyWith(updatedAt: Value(DateTime.now())));
  }

  /// Update transaction totals
  Future<void> _updateTransactionTotals(String transactionId) async {
    final items = await (select(posTransactionItems)
          ..where((tbl) => tbl.transactionId.equals(transactionId)))
        .get();
    
    final subtotal = items.fold<double>(0, (sum, item) => sum + item.lineSubtotal);
    final taxAmount = items.fold<double>(0, (sum, item) => sum + item.lineTax);
    final totalAmount = subtotal + taxAmount;
    
    await updateTransaction(
      transactionId,
      PosTransactionsCompanion(
        subtotal: Value(subtotal),
        taxAmount: Value(taxAmount),
        totalAmount: Value(totalAmount),
      ),
    );
  }

  /// Generate transaction number
  String _generateTransactionNumber(DateTime date) {
    final dateStr = date.toString().substring(0, 10).replaceAll('-', '');
    final timeStr = date.millisecondsSinceEpoch.toString().substring(8);
    return 'TXN$dateStr$timeStr';
  }

  /// Generate receipt number
  String _generateReceiptNumber() {
    final now = DateTime.now();
    final dateStr = now.toString().substring(2, 10).replaceAll('-', '');
    final timeStr = now.millisecondsSinceEpoch.toString().substring(8);
    return 'R$dateStr$timeStr';
  }

  /// Get daily sales summary
  Future<DailySalesSummary> getDailySalesSummary(String salonId, DateTime date) async {
    final dayStart = DateTime(date.year, date.month, date.day);
    final dayEnd = dayStart.add(const Duration(days: 1));
    
    final transactions = await (select(posTransactions)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('completed'))
          ..where((tbl) => tbl.transactionDate.isBetweenValues(dayStart, dayEnd)))
        .get();

    final totalTransactions = transactions.length;
    final totalSales = transactions.fold<double>(0, (sum, t) => sum + t.totalAmount);
    final totalTax = transactions.fold<double>(0, (sum, t) => sum + t.taxAmount);
    final totalTips = transactions.fold<double>(0, (sum, t) => sum + t.tipsAmount);
    
    // Get payment method breakdown
    final cashPayments = await _getPaymentsByMethod('cash', transactions.map((t) => t.id).toList());
    final cardPayments = await _getPaymentsByMethod('credit_card', transactions.map((t) => t.id).toList()) +
                         await _getPaymentsByMethod('debit_card', transactions.map((t) => t.id).toList());
    final mobilePayments = await _getPaymentsByMethod('mobile_pay', transactions.map((t) => t.id).toList());

    return DailySalesSummary(
      date: date,
      totalTransactions: totalTransactions,
      totalSales: totalSales,
      totalTax: totalTax,
      totalTips: totalTips,
      cashPayments: cashPayments,
      cardPayments: cardPayments,
      mobilePayments: mobilePayments,
    );
  }

  /// Get payments by method
  Future<double> _getPaymentsByMethod(String paymentMethod, List<String> transactionIds) async {
    if (transactionIds.isEmpty) return 0.0;
    
    final payments = await (select(paymentDetails)
          ..where((tbl) => tbl.paymentMethod.equals(paymentMethod))
          ..where((tbl) => tbl.transactionId.isIn(transactionIds)))
        .get();
    
    return payments.fold<double>(0, (sum, p) => sum + p.amount);
  }

  /// Record cash drawer operation
  Future<void> recordCashDrawerOperation({
    required String salonId,
    required String staffId,
    required String operationType,
    required double amount,
    required double balanceBefore,
    String? transactionId,
    String? reason,
    String? notes,
  }) async {
    await into(cashDrawerOperations).insert(
      CashDrawerOperationsCompanion.insert(
        salonId: salonId,
        staffId: staffId,
        operationType: operationType,
        amount: amount,
        balanceBefore: balanceBefore,
        balanceAfter: balanceBefore + amount,
        transactionId: Value(transactionId),
        reason: Value(reason),
        notes: Value(notes),
        createdAt: DateTime.now(),
      ),
    );
  }

  /// Calculate total consumption tax (10% in Japan)
  double calculateConsumptionTax(double subtotal) {
    return subtotal * 0.10;
  }

  /// Calculate line total with tax
  double calculateLineTotal(double unitPrice, int quantity, double discount, double taxRate) {
    final lineSubtotal = (unitPrice * quantity) - discount;
    final lineTax = lineSubtotal * taxRate;
    return lineSubtotal + lineTax;
  }
}

/// Payment detail data class
class PaymentDetailData {
  const PaymentDetailData({
    required this.paymentMethod,
    required this.amount,
    this.cardLast4,
    this.cardType,
    this.authorizationCode,
    this.processorTransactionId,
    this.mobilePayType,
    this.pointsAccountId,
  });

  final String paymentMethod;
  final double amount;
  final String? cardLast4;
  final String? cardType;
  final String? authorizationCode;
  final String? processorTransactionId;
  final String? mobilePayType;
  final String? pointsAccountId;
}

/// Daily sales summary data class
class DailySalesSummary {
  const DailySalesSummary({
    required this.date,
    required this.totalTransactions,
    required this.totalSales,
    required this.totalTax,
    required this.totalTips,
    required this.cashPayments,
    required this.cardPayments,
    required this.mobilePayments,
  });

  final DateTime date;
  final int totalTransactions;
  final double totalSales;
  final double totalTax;
  final double totalTips;
  final double cashPayments;
  final double cardPayments;
  final double mobilePayments;

  double get netSales => totalSales - totalTax;
  double get averageTransactionValue => totalTransactions > 0 ? totalSales / totalTransactions : 0;
}