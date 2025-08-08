// SalonX POS Staff Tables
// Staff management with Japanese employment practices

import 'package:drift/drift.dart';
import '../drift_database.dart';

/// Staff members table
@DataClassName('StaffMember')
class Staff extends Table {
  /// Unique staff identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Staff employee ID or number
  TextColumn get employeeId => text()();
  
  /// Family name (姓) - Japanese naming convention
  TextColumn get familyName => text()();
  
  /// Given name (名) - Japanese naming convention
  TextColumn get givenName => text()();
  
  /// Furigana for family name
  TextColumn get familyNameFurigana => text()();
  
  /// Furigana for given name
  TextColumn get givenNameFurigana => text()();
  
  /// Display name for schedule and customer-facing areas
  TextColumn get displayName => text()();
  
  /// Phone number in Japanese format
  TextColumn get phoneNumber => text().nullable()();
  
  /// Email address
  TextColumn get email => text().nullable()();
  
  /// Birth date (for age verification and benefits)
  DateTimeColumn get birthDate => dateTime().nullable()();
  
  /// Gender: male, female, other, prefer_not_to_say
  TextColumn get gender => text().nullable()();
  
  /// Address
  TextColumn get address => text().nullable()();
  
  /// Postal code in Japanese format
  TextColumn get postalCode => text().nullable()();
  
  /// Emergency contact name
  TextColumn get emergencyContactName => text().nullable()();
  
  /// Emergency contact phone
  TextColumn get emergencyContactPhone => text().nullable()();
  
  /// Job role/position
  TextColumn get position => text()();
  
  /// Department (hair, nail, spa, reception, management)
  TextColumn get department => text()();
  
  /// Employment status: full_time, part_time, contract, intern
  TextColumn get employmentStatus => text()();
  
  /// Staff level/rank (junior, senior, manager, owner)
  TextColumn get staffLevel => text().withDefault(const Constant('junior'))();
  
  /// Hire date
  DateTimeColumn get hireDate => dateTime()();
  
  /// Hourly rate (for hourly employees)
  RealColumn get hourlyRate => real().nullable()();
  
  /// Monthly salary (for salaried employees)
  RealColumn get monthlySalary => real().nullable()();
  
  /// Commission rate (percentage)
  RealColumn get commissionRate => real().withDefault(const Constant(0.0))();
  
  /// Skills and certifications (JSON array)
  TextColumn get skills => text().nullable()();
  
  /// Services this staff member can perform (JSON array of service IDs)
  TextColumn get availableServices => text().nullable()();
  
  /// Staff photo URL
  TextColumn get photoUrl => text().nullable()();
  
  /// Staff bio or description
  TextColumn get bio => text().nullable()();
  
  /// Work status: active, inactive, on_leave, terminated
  TextColumn get workStatus => text().withDefault(const Constant('active'))();
  
  /// Login pin for POS system (encrypted)
  TextColumn get loginPin => text().nullable()();
  
  /// Permissions (JSON object)
  TextColumn get permissions => text().nullable()();
  
  /// Preferred language: ja, en
  TextColumn get preferredLanguage => text().withDefault(const Constant('ja'))();
  
  /// Notification preferences (JSON)
  TextColumn get notificationSettings => text().nullable()();
  
  /// Performance notes
  TextColumn get performanceNotes => text().nullable()();
  
  /// Last login timestamp
  DateTimeColumn get lastLoginAt => dateTime().nullable()();
  
  /// When staff record was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When staff record was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  /// Soft delete timestamp
  DateTimeColumn get deletedAt => dateTime().nullable()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Staff work schedules
@DataClassName('StaffSchedule')
class StaffSchedules extends Table {
  /// Unique schedule identifier
  TextColumn get id => text()();
  
  /// Staff reference
  TextColumn get staffId => text().references(Staff, #id)();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Schedule date
  DateTimeColumn get scheduleDate => dateTime()();
  
  /// Day of week (0=Sunday, 1=Monday, etc.)
  IntColumn get dayOfWeek => integer()();
  
  /// Shift start time
  DateTimeColumn get startTime => dateTime()();
  
  /// Shift end time  
  DateTimeColumn get endTime => dateTime()();
  
  /// Break start time
  DateTimeColumn get breakStartTime => dateTime().nullable()();
  
  /// Break end time
  DateTimeColumn get breakEndTime => dateTime().nullable()();
  
  /// Whether staff is available for appointments
  BoolColumn get isAvailable => boolean().withDefault(const Constant(true))();
  
  /// Schedule status: scheduled, confirmed, cancelled, completed
  TextColumn get status => text().withDefault(const Constant('scheduled'))();
  
  /// Schedule type: regular, overtime, holiday, training
  TextColumn get scheduleType => text().withDefault(const Constant('regular'))();
  
  /// Location/station assignment
  TextColumn get location => text().nullable()();
  
  /// Special notes for the day
  TextColumn get notes => text().nullable()();
  
  /// Overtime hours (if applicable)
  RealColumn get overtimeHours => real().withDefault(const Constant(0.0))();
  
  /// Actual clock-in time
  DateTimeColumn get actualStartTime => dateTime().nullable()();
  
  /// Actual clock-out time
  DateTimeColumn get actualEndTime => dateTime().nullable()();
  
  /// Late minutes (if any)
  IntColumn get lateMinutes => integer().withDefault(const Constant(0))();
  
  /// Who created this schedule entry
  TextColumn get createdBy => text()();
  
  /// When schedule was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When schedule was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Staff time tracking
@DataClassName('StaffTimeEntry')
class StaffTimeEntries extends Table {
  /// Unique time entry identifier
  TextColumn get id => text()();
  
  /// Staff reference
  TextColumn get staffId => text().references(Staff, #id)();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Entry type: clock_in, clock_out, break_start, break_end
  TextColumn get entryType => text()();
  
  /// Timestamp of entry
  DateTimeColumn get timestamp => dateTime()();
  
  /// Entry method: manual, pin, biometric, nfc
  TextColumn get entryMethod => text()();
  
  /// Location where entry was made
  TextColumn get location => text().nullable()();
  
  /// IP address (for audit trail)
  TextColumn get ipAddress => text().nullable()();
  
  /// Device identifier
  TextColumn get deviceId => text().nullable()();
  
  /// Notes or reason (especially for manual entries)
  TextColumn get notes => text().nullable()();
  
  /// GPS coordinates (if location tracking enabled)
  TextColumn get gpsCoordinates => text().nullable()();
  
  /// Photo taken during clock in/out
  TextColumn get photoUrl => text().nullable()();
  
  /// Manager approval for manual entries
  TextColumn get approvedBy => text().nullable()();
  
  /// Approval timestamp
  DateTimeColumn get approvedAt => dateTime().nullable()();
  
  /// When entry was recorded
  DateTimeColumn get createdAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Staff performance and commission tracking
@DataClassName('StaffPerformance')
class StaffPerformances extends Table {
  /// Unique performance record identifier
  TextColumn get id => text()();
  
  /// Staff reference
  TextColumn get staffId => text().references(Staff, #id)();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Performance period (month/year)
  TextColumn get period => text()(); // Format: YYYY-MM
  
  /// Number of appointments completed
  IntColumn get appointmentsCompleted => integer().withDefault(const Constant(0))();
  
  /// Number of clients served
  IntColumn get clientsServed => integer().withDefault(const Constant(0))();
  
  /// Total service revenue generated
  RealColumn get serviceRevenue => real().withDefault(const Constant(0.0))();
  
  /// Total product sales
  RealColumn get productSales => real().withDefault(const Constant(0.0))();
  
  /// Total commission earned
  RealColumn get commissionEarned => real().withDefault(const Constant(0.0))();
  
  /// Tips received
  RealColumn get tipsReceived => real().withDefault(const Constant(0.0))();
  
  /// Hours worked
  RealColumn get hoursWorked => real().withDefault(const Constant(0.0))();
  
  /// Overtime hours
  RealColumn get overtimeHours => real().withDefault(const Constant(0.0))();
  
  /// No-show appointments
  IntColumn get noShowAppointments => integer().withDefault(const Constant(0))();
  
  /// Cancelled appointments
  IntColumn get cancelledAppointments => integer().withDefault(const Constant(0))();
  
  /// Average service rating (1-5)
  RealColumn get averageRating => real().nullable()();
  
  /// Customer retention rate
  RealColumn get retentionRate => real().withDefault(const Constant(0.0))();
  
  /// Upselling success rate
  RealColumn get upsellRate => real().withDefault(const Constant(0.0))();
  
  /// Performance goals achieved
  IntColumn get goalsAchieved => integer().withDefault(const Constant(0))();
  
  /// Performance goals total
  IntColumn get totalGoals => integer().withDefault(const Constant(0))();
  
  /// Performance notes
  TextColumn get notes => text().nullable()();
  
  /// Manager feedback
  TextColumn get managerFeedback => text().nullable()();
  
  /// Self-evaluation notes
  TextColumn get selfEvaluation => text().nullable()();
  
  /// Performance score (calculated)
  RealColumn get performanceScore => real().nullable()();
  
  /// Ranking within salon
  IntColumn get salonRanking => integer().nullable()();
  
  /// When performance record was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When performance record was updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Data access object for staff operations
@DriftAccessor(tables: [Staff, StaffSchedules, StaffTimeEntries, StaffPerformances])
class StaffDao extends DatabaseAccessor<AppDatabase> with _$StaffDaoMixin {
  StaffDao(AppDatabase db) : super(db);

  /// Get all active staff members
  Stream<List<StaffMember>> watchActiveStaff(String salonId) {
    return (select(staff)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.workStatus.equals('active'))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.staffLevel),
            (tbl) => OrderingTerm(expression: tbl.familyName),
          ]))
        .watch();
  }

  /// Search staff by name
  Stream<List<StaffMember>> searchStaff(String salonId, String query) {
    final searchQuery = '%${query.toLowerCase()}%';
    
    return (select(staff)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => 
              tbl.familyName.lower().like(searchQuery) |
              tbl.givenName.lower().like(searchQuery) |
              tbl.displayName.lower().like(searchQuery) |
              tbl.familyNameFurigana.lower().like(searchQuery) |
              tbl.givenNameFurigana.lower().like(searchQuery)))
        .watch();
  }

  /// Get staff member by ID
  Future<StaffMember?> getStaffById(String staffId) {
    return (select(staff)
          ..where((tbl) => tbl.id.equals(staffId))
          ..where((tbl) => tbl.deletedAt.isNull()))
        .getSingleOrNull();
  }

  /// Get staff by employee ID
  Future<StaffMember?> getStaffByEmployeeId(String salonId, String employeeId) {
    return (select(staff)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.employeeId.equals(employeeId))
          ..where((tbl) => tbl.deletedAt.isNull()))
        .getSingleOrNull();
  }

  /// Authenticate staff with PIN
  Future<StaffMember?> authenticateStaff(String salonId, String employeeId, String pin) async {
    final staffMember = await getStaffByEmployeeId(salonId, employeeId);
    if (staffMember != null && staffMember.loginPin == _hashPin(pin)) {
      // Update last login
      await updateStaff(
        staffMember.id,
        StaffCompanion(
          lastLoginAt: Value(DateTime.now()),
        ),
      );
      return staffMember;
    }
    return null;
  }

  /// Create staff member
  Future<void> createStaff(StaffCompanion staffMember) async {
    await into(staff).insert(staffMember);
  }

  /// Update staff member
  Future<void> updateStaff(String staffId, StaffCompanion updates) async {
    await (update(staff)..where((tbl) => tbl.id.equals(staffId)))
        .write(updates.copyWith(updatedAt: Value(DateTime.now())));
  }

  /// Get staff schedule for date range
  Stream<List<StaffSchedule>> watchStaffSchedule(
    String staffId,
    DateTime startDate,
    DateTime endDate,
  ) {
    return (select(staffSchedules)
          ..where((tbl) => tbl.staffId.equals(staffId))
          ..where((tbl) => tbl.scheduleDate.isBetweenValues(startDate, endDate))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.scheduleDate),
            (tbl) => OrderingTerm(expression: tbl.startTime),
          ]))
        .watch();
  }

  /// Get today's staff schedule for salon
  Stream<List<StaffSchedule>> watchTodaysSchedule(String salonId) {
    final today = DateTime.now();
    final dayStart = DateTime(today.year, today.month, today.day);
    final dayEnd = dayStart.add(const Duration(days: 1));
    
    return (select(staffSchedules)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.scheduleDate.isBetweenValues(dayStart, dayEnd))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.startTime),
          ]))
        .watch();
  }

  /// Create schedule entry
  Future<void> createSchedule(StaffSchedulesCompanion schedule) async {
    await into(staffSchedules).insert(schedule);
  }

  /// Update schedule entry
  Future<void> updateSchedule(String scheduleId, StaffSchedulesCompanion updates) async {
    await (update(staffSchedules)..where((tbl) => tbl.id.equals(scheduleId)))
        .write(updates.copyWith(updatedAt: Value(DateTime.now())));
  }

  /// Clock in/out staff
  Future<void> recordTimeEntry({
    required String staffId,
    required String salonId,
    required String entryType,
    required String entryMethod,
    String? location,
    String? notes,
  }) async {
    await into(staffTimeEntries).insert(
      StaffTimeEntriesCompanion.insert(
        staffId: staffId,
        salonId: salonId,
        entryType: entryType,
        timestamp: DateTime.now(),
        entryMethod: entryMethod,
        location: Value(location),
        notes: Value(notes),
        createdAt: DateTime.now(),
      ),
    );
  }

  /// Get staff working status
  Future<StaffWorkingStatus> getStaffWorkingStatus(String staffId) async {
    final today = DateTime.now();
    final dayStart = DateTime(today.year, today.month, today.day);
    final dayEnd = dayStart.add(const Duration(days: 1));
    
    final timeEntries = await (select(staffTimeEntries)
          ..where((tbl) => tbl.staffId.equals(staffId))
          ..where((tbl) => tbl.timestamp.isBetweenValues(dayStart, dayEnd))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.timestamp, mode: OrderingMode.desc),
          ]))
        .get();
    
    if (timeEntries.isEmpty) {
      return StaffWorkingStatus.notWorking;
    }
    
    final lastEntry = timeEntries.first;
    switch (lastEntry.entryType) {
      case 'clock_in':
        return StaffWorkingStatus.working;
      case 'clock_out':
        return StaffWorkingStatus.notWorking;
      case 'break_start':
        return StaffWorkingStatus.onBreak;
      case 'break_end':
        return StaffWorkingStatus.working;
      default:
        return StaffWorkingStatus.unknown;
    }
  }

  /// Get staff available for service
  Stream<List<StaffMember>> watchAvailableStaffForService(
    String salonId,
    String serviceId,
    DateTime dateTime,
  ) {
    // This would typically join with schedules and check availability
    // Simplified for now - returns active staff
    return watchActiveStaff(salonId);
  }

  /// Calculate staff commission
  Future<double> calculateStaffCommission(
    String staffId,
    DateTime startDate,
    DateTime endDate,
  ) async {
    final staffMember = await getStaffById(staffId);
    if (staffMember == null) return 0.0;
    
    // Get all completed transactions for the period
    // This would need to join with POS transactions
    // Simplified calculation for now
    return 0.0; // TODO: Implement commission calculation
  }

  /// Update staff performance metrics
  Future<void> updatePerformanceMetrics(
    String staffId,
    String period, {
    int? appointmentsCompleted,
    int? clientsServed,
    double? serviceRevenue,
    double? productSales,
    double? commissionEarned,
    double? hoursWorked,
  }) async {
    final existingPerformance = await (select(staffPerformances)
          ..where((tbl) => tbl.staffId.equals(staffId))
          ..where((tbl) => tbl.period.equals(period)))
        .getSingleOrNull();
    
    if (existingPerformance != null) {
      // Update existing record
      await (update(staffPerformances)
            ..where((tbl) => tbl.id.equals(existingPerformance.id)))
          .write(StaffPerformancesCompanion(
            appointmentsCompleted: Value(appointmentsCompleted ?? existingPerformance.appointmentsCompleted),
            clientsServed: Value(clientsServed ?? existingPerformance.clientsServed),
            serviceRevenue: Value(serviceRevenue ?? existingPerformance.serviceRevenue),
            productSales: Value(productSales ?? existingPerformance.productSales),
            commissionEarned: Value(commissionEarned ?? existingPerformance.commissionEarned),
            hoursWorked: Value(hoursWorked ?? existingPerformance.hoursWorked),
            updatedAt: Value(DateTime.now()),
          ));
    } else {
      // Create new record
      final staffMember = await getStaffById(staffId);
      if (staffMember != null) {
        await into(staffPerformances).insert(
          StaffPerformancesCompanion.insert(
            staffId: staffId,
            salonId: staffMember.salonId,
            period: period,
            appointmentsCompleted: appointmentsCompleted ?? 0,
            clientsServed: clientsServed ?? 0,
            serviceRevenue: serviceRevenue ?? 0.0,
            productSales: productSales ?? 0.0,
            commissionEarned: commissionEarned ?? 0.0,
            hoursWorked: hoursWorked ?? 0.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      }
    }
  }

  /// Get staff performance for period
  Future<StaffPerformance?> getStaffPerformance(String staffId, String period) {
    return (select(staffPerformances)
          ..where((tbl) => tbl.staffId.equals(staffId))
          ..where((tbl) => tbl.period.equals(period)))
        .getSingleOrNull();
  }

  /// Hash PIN for secure storage
  String _hashPin(String pin) {
    // In a real implementation, use proper password hashing like bcrypt
    // This is simplified for demo purposes
    return pin.split('').reversed.join(); // Simple reversal - DO NOT use in production
  }

  /// Validate Japanese phone number
  bool validateJapanesePhoneNumber(String phoneNumber) {
    final digits = phoneNumber.replaceAll(RegExp(r'\D'), '');
    // Mobile: 070/080/090-XXXX-XXXX (11 digits)
    if (digits.length == 11 && digits.startsWith(RegExp(r'0[789]0'))) {
      return true;
    }
    // Landline: 0X-XXXX-XXXX or 0XX-XXX-XXXX (10 digits)
    if (digits.length == 10 && digits.startsWith('0')) {
      return true;
    }
    return false;
  }

  /// Generate employee ID
  String generateEmployeeId(String salonId) {
    final timestamp = DateTime.now().millisecondsSinceEpoch.toString();
    return 'EMP${salonId.substring(0, 3).toUpperCase()}${timestamp.substring(timestamp.length - 6)}';
  }
}

/// Staff working status enum
enum StaffWorkingStatus {
  working,
  notWorking,
  onBreak,
  unknown,
}

/// Staff statistics data class
class StaffStatistics {
  const StaffStatistics({
    required this.totalStaff,
    required this.activeStaff,
    required this.workingStaff,
    required this.onBreakStaff,
    required this.averageHoursWorked,
    required this.totalCommissionsEarned,
  });

  final int totalStaff;
  final int activeStaff;
  final int workingStaff;
  final int onBreakStaff;
  final double averageHoursWorked;
  final double totalCommissionsEarned;
  
  double get activeStaffPercentage => totalStaff > 0 ? activeStaff / totalStaff : 0;
  double get workingStaffPercentage => activeStaff > 0 ? workingStaff / activeStaff : 0;
}