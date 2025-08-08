// SalonX POS Appointment Tables
// Appointment scheduling with Japanese business practices

import 'package:drift/drift.dart';
import '../drift_database.dart';

/// Appointments table with Japanese scheduling practices
@DataClassName('Appointment')
class Appointments extends Table {
  /// Unique appointment identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Client reference
  TextColumn get clientId => text().references(Clients, #id)();
  
  /// Staff member assigned to appointment
  TextColumn get staffId => text().references(Staff, #id)();
  
  /// Scheduled date and time
  DateTimeColumn get scheduledAt => dateTime()();
  
  /// Duration in minutes
  IntColumn get durationMinutes => integer()();
  
  /// Appointment status: scheduled, confirmed, in_progress, completed, cancelled, no_show
  TextColumn get status => text().withDefault(const Constant('scheduled'))();
  
  /// Appointment type: regular, walk_in, consultation
  TextColumn get appointmentType => text().withDefault(const Constant('regular'))();
  
  /// Special notes or requests from client
  TextColumn get clientNotes => text().nullable()();
  
  /// Internal staff notes
  TextColumn get staffNotes => text().nullable()();
  
  /// Confirmation method: phone, email, line, in_person
  TextColumn get confirmationMethod => text().nullable()();
  
  /// When appointment was confirmed
  DateTimeColumn get confirmedAt => dateTime().nullable()();
  
  /// Who confirmed the appointment
  TextColumn get confirmedBy => text().nullable()();
  
  /// Reminder sent timestamp
  DateTimeColumn get reminderSentAt => dateTime().nullable()();
  
  /// Actual start time (for tracking)
  DateTimeColumn get actualStartAt => dateTime().nullable()();
  
  /// Actual end time (for tracking)
  DateTimeColumn get actualEndAt => dateTime().nullable()();
  
  /// Cancellation reason
  TextColumn get cancellationReason => text().nullable()();
  
  /// When appointment was cancelled
  DateTimeColumn get cancelledAt => dateTime().nullable()();
  
  /// Who cancelled the appointment
  TextColumn get cancelledBy => text().nullable()();
  
  /// Total price for services
  RealColumn get totalPrice => real().withDefault(const Constant(0.0))();
  
  /// Payment status: pending, partial, completed
  TextColumn get paymentStatus => text().withDefault(const Constant('pending'))();
  
  /// Recurring appointment ID if part of series
  TextColumn get recurringId => text().nullable()();
  
  /// Special requirements or allergies
  TextColumn get specialRequirements => text().nullable()();
  
  /// Transportation method (for scheduling buffer)
  TextColumn get transportation => text().nullable()();
  
  /// When appointment was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When appointment was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  /// Soft delete timestamp
  DateTimeColumn get deletedAt => dateTime().nullable()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Services booked for each appointment
@DataClassName('AppointmentService')
class AppointmentServices extends Table {
  /// Unique appointment service identifier
  TextColumn get id => text()();
  
  /// Appointment reference
  TextColumn get appointmentId => text().references(Appointments, #id)();
  
  /// Service reference
  TextColumn get serviceId => text().references(Services, #id)();
  
  /// Staff member performing this service
  TextColumn get staffId => text().references(Staff, #id)();
  
  /// Service duration in minutes
  IntColumn get durationMinutes => integer()();
  
  /// Service price at time of booking
  RealColumn get price => real()();
  
  /// Discount applied
  RealColumn get discount => real().withDefault(const Constant(0.0))();
  
  /// Service notes or customizations
  TextColumn get notes => text().nullable()();
  
  /// Service status: pending, in_progress, completed, cancelled
  TextColumn get status => text().withDefault(const Constant('pending'))();
  
  /// Order of service in appointment
  IntColumn get sortOrder => integer().withDefault(const Constant(0))();
  
  /// Products used during service (JSON array)
  TextColumn get productsUsed => text().nullable()();
  
  /// When service was started
  DateTimeColumn get startedAt => dateTime().nullable()();
  
  /// When service was completed
  DateTimeColumn get completedAt => dateTime().nullable()();
  
  /// When service booking was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When service booking was updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Service definitions and pricing
@DataClassName('Service')
class Services extends Table {
  /// Unique service identifier
  TextColumn get id => text()();
  
  /// Service category reference
  TextColumn get categoryId => text().references(ServiceCategories, #id)();
  
  /// Service name in Japanese
  TextColumn get name => text()();
  
  /// Service name in English
  TextColumn get nameEn => text().nullable()();
  
  /// Service description
  TextColumn get description => text().nullable()();
  
  /// Default duration in minutes
  IntColumn get durationMinutes => integer()();
  
  /// Base price
  RealColumn get basePrice => real()();
  
  /// Service status: active, inactive
  TextColumn get status => text().withDefault(const Constant('active'))();
  
  /// Color code for calendar display
  TextColumn get colorCode => text().nullable()();
  
  /// Sort order in menus
  IntColumn get sortOrder => integer().withDefault(const Constant(0))();
  
  /// Required skill level (1-5)
  IntColumn get skillLevel => integer().withDefault(const Constant(1))();
  
  /// Buffer time after service (minutes)
  IntColumn get bufferTimeMinutes => integer().withDefault(const Constant(0))();
  
  /// Whether service can be booked online
  BoolColumn get onlineBookingEnabled => boolean().withDefault(const Constant(true))();
  
  /// Whether service requires consultation
  BoolColumn get requiresConsultation => boolean().withDefault(const Constant(false))();
  
  /// Age restrictions or requirements
  TextColumn get ageRestrictions => text().nullable()();
  
  /// Gender restrictions: any, female, male
  TextColumn get genderRestrictions => text().withDefault(const Constant('any'))();
  
  /// When service was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When service was updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Service categories for organization
@DataClassName('ServiceCategory')
class ServiceCategories extends Table {
  /// Unique category identifier
  TextColumn get id => text()();
  
  /// Category name in Japanese
  TextColumn get name => text()();
  
  /// Category name in English
  TextColumn get nameEn => text().nullable()();
  
  /// Category description
  TextColumn get description => text().nullable()();
  
  /// Color code for display
  TextColumn get colorCode => text()();
  
  /// Sort order in menus
  IntColumn get sortOrder => integer().withDefault(const Constant(0))();
  
  /// Category status: active, inactive
  TextColumn get status => text().withDefault(const Constant('active'))();
  
  /// When category was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When category was updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Data access object for appointment operations
@DriftAccessor(tables: [Appointments, AppointmentServices, Services, ServiceCategories])
class AppointmentsDao extends DatabaseAccessor<AppDatabase> with _$AppointmentsDaoMixin {
  AppointmentsDao(AppDatabase db) : super(db);

  /// Get appointments for a specific date range
  Stream<List<Appointment>> watchAppointmentsByDateRange(
    String salonId,
    DateTime startDate,
    DateTime endDate,
  ) {
    return (select(appointments)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => tbl.scheduledAt.isBetweenValues(startDate, endDate))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.scheduledAt),
          ]))
        .watch();
  }

  /// Get appointments for a specific staff member
  Stream<List<Appointment>> watchStaffAppointments(
    String staffId,
    DateTime date,
  ) {
    final dayStart = DateTime(date.year, date.month, date.day);
    final dayEnd = dayStart.add(const Duration(days: 1));
    
    return (select(appointments)
          ..where((tbl) => tbl.staffId.equals(staffId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => tbl.scheduledAt.isBetweenValues(dayStart, dayEnd))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.scheduledAt),
          ]))
        .watch();
  }

  /// Get today's appointments
  Stream<List<Appointment>> watchTodaysAppointments(String salonId) {
    final today = DateTime.now();
    final dayStart = DateTime(today.year, today.month, today.day);
    final dayEnd = dayStart.add(const Duration(days: 1));
    
    return watchAppointmentsByDateRange(salonId, dayStart, dayEnd);
  }

  /// Create new appointment with conflict checking
  Future<String> createAppointment(AppointmentsCompanion appointment) async {
    // Check for conflicts
    final hasConflict = await _checkAppointmentConflict(
      appointment.staffId.value,
      appointment.scheduledAt.value,
      appointment.durationMinutes.value,
    );
    
    if (hasConflict) {
      throw AppointmentConflictException('Appointment time conflicts with existing booking');
    }
    
    return await into(appointments).insertReturning(appointment).then((app) => app.id);
  }

  /// Update appointment
  Future<void> updateAppointment(String appointmentId, AppointmentsCompanion updates) async {
    await (update(appointments)..where((tbl) => tbl.id.equals(appointmentId)))
        .write(updates.copyWith(updatedAt: Value(DateTime.now())));
  }

  /// Cancel appointment
  Future<void> cancelAppointment(String appointmentId, String reason, String cancelledBy) async {
    await updateAppointment(
      appointmentId,
      AppointmentsCompanion(
        status: const Value('cancelled'),
        cancellationReason: Value(reason),
        cancelledAt: Value(DateTime.now()),
        cancelledBy: Value(cancelledBy),
      ),
    );
  }

  /// Mark appointment as completed
  Future<void> completeAppointment(String appointmentId) async {
    await updateAppointment(
      appointmentId,
      AppointmentsCompanion(
        status: const Value('completed'),
        actualEndAt: Value(DateTime.now()),
      ),
    );
  }

  /// Check for appointment conflicts
  Future<bool> _checkAppointmentConflict(
    String staffId,
    DateTime scheduledAt,
    int durationMinutes,
  ) async {
    final endTime = scheduledAt.add(Duration(minutes: durationMinutes));
    
    final conflicts = await (select(appointments)
          ..where((tbl) => tbl.staffId.equals(staffId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => tbl.status.isNotIn(['cancelled', 'no_show']))
          ..where((tbl) => 
              (tbl.scheduledAt.isSmallerThanValue(endTime)) &
              (tbl.scheduledAt.plus(
                  Variable(Duration(minutes: 1)) * tbl.durationMinutes
              ).isBiggerThanValue(scheduledAt))))
        .get();
    
    return conflicts.isNotEmpty;
  }

  /// Get appointment services
  Stream<List<AppointmentService>> watchAppointmentServices(String appointmentId) {
    return (select(appointmentServices)
          ..where((tbl) => tbl.appointmentId.equals(appointmentId))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.sortOrder),
          ]))
        .watch();
  }

  /// Add service to appointment
  Future<void> addAppointmentService(AppointmentServicesCompanion service) async {
    await into(appointmentServices).insert(service);
  }

  /// Get all active services
  Stream<List<Service>> watchActiveServices() {
    return (select(services)
          ..where((tbl) => tbl.status.equals('active'))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.sortOrder),
            (tbl) => OrderingTerm(expression: tbl.name),
          ]))
        .watch();
  }

  /// Get services by category
  Stream<List<Service>> watchServicesByCategory(String categoryId) {
    return (select(services)
          ..where((tbl) => tbl.categoryId.equals(categoryId))
          ..where((tbl) => tbl.status.equals('active'))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.sortOrder),
            (tbl) => OrderingTerm(expression: tbl.name),
          ]))
        .watch();
  }

  /// Get all service categories
  Stream<List<ServiceCategory>> watchServiceCategories() {
    return (select(serviceCategories)
          ..where((tbl) => tbl.status.equals('active'))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.sortOrder),
          ]))
        .watch();
  }

  /// Get upcoming appointments (next 24 hours)
  Stream<List<Appointment>> watchUpcomingAppointments(String salonId) {
    final now = DateTime.now();
    final tomorrow = now.add(const Duration(days: 1));
    
    return (select(appointments)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => tbl.status.isIn(['scheduled', 'confirmed']))
          ..where((tbl) => tbl.scheduledAt.isBetweenValues(now, tomorrow))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.scheduledAt),
          ]))
        .watch();
  }

  /// Get appointment statistics
  Future<AppointmentStatistics> getAppointmentStatistics(String salonId, DateTime date) async {
    final dayStart = DateTime(date.year, date.month, date.day);
    final dayEnd = dayStart.add(const Duration(days: 1));
    
    final dayAppointments = await (select(appointments)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => tbl.scheduledAt.isBetweenValues(dayStart, dayEnd)))
        .get();

    final total = dayAppointments.length;
    final completed = dayAppointments.where((a) => a.status == 'completed').length;
    final cancelled = dayAppointments.where((a) => a.status == 'cancelled').length;
    final noShow = dayAppointments.where((a) => a.status == 'no_show').length;
    final revenue = dayAppointments.fold<double>(0, (sum, a) => sum + a.totalPrice);

    return AppointmentStatistics(
      totalAppointments: total,
      completedAppointments: completed,
      cancelledAppointments: cancelled,
      noShowAppointments: noShow,
      totalRevenue: revenue,
      completionRate: total > 0 ? completed / total : 0,
    );
  }

  /// Get staff availability for scheduling
  Future<List<TimeSlot>> getStaffAvailability(
    String staffId,
    DateTime date,
    int durationMinutes,
  ) async {
    final dayStart = DateTime(date.year, date.month, date.day, 9); // 9 AM
    final dayEnd = DateTime(date.year, date.month, date.day, 18); // 6 PM
    
    final existingAppointments = await (select(appointments)
          ..where((tbl) => tbl.staffId.equals(staffId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => tbl.status.isNotIn(['cancelled', 'no_show']))
          ..where((tbl) => tbl.scheduledAt.isBetweenValues(dayStart, dayEnd))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.scheduledAt),
          ]))
        .get();

    return _calculateAvailableTimeSlots(dayStart, dayEnd, existingAppointments, durationMinutes);
  }

  /// Calculate available time slots
  List<TimeSlot> _calculateAvailableTimeSlots(
    DateTime dayStart,
    DateTime dayEnd,
    List<Appointment> existingAppointments,
    int durationMinutes,
  ) {
    final slots = <TimeSlot>[];
    final slotDuration = Duration(minutes: durationMinutes);
    
    var currentTime = dayStart;
    var appointmentIndex = 0;
    
    while (currentTime.add(slotDuration).isBefore(dayEnd)) {
      // Check if current time conflicts with existing appointments
      var hasConflict = false;
      
      for (var i = appointmentIndex; i < existingAppointments.length; i++) {
        final appointment = existingAppointments[i];
        final appointmentEnd = appointment.scheduledAt
            .add(Duration(minutes: appointment.durationMinutes));
        
        if (appointment.scheduledAt.isAfter(currentTime.add(slotDuration))) {
          break; // No more conflicts possible
        }
        
        if (currentTime.isBefore(appointmentEnd) &&
            currentTime.add(slotDuration).isAfter(appointment.scheduledAt)) {
          hasConflict = true;
          currentTime = appointmentEnd;
          appointmentIndex = i + 1;
          break;
        }
      }
      
      if (!hasConflict) {
        slots.add(TimeSlot(
          startTime: currentTime,
          endTime: currentTime.add(slotDuration),
          isAvailable: true,
        ));
        currentTime = currentTime.add(const Duration(minutes: 30)); // 30-minute intervals
      }
    }
    
    return slots;
  }
}

/// Custom exception for appointment conflicts
class AppointmentConflictException implements Exception {
  const AppointmentConflictException(this.message);
  final String message;
  
  @override
  String toString() => 'AppointmentConflictException: $message';
}

/// Appointment statistics data class
class AppointmentStatistics {
  const AppointmentStatistics({
    required this.totalAppointments,
    required this.completedAppointments,
    required this.cancelledAppointments,
    required this.noShowAppointments,
    required this.totalRevenue,
    required this.completionRate,
  });

  final int totalAppointments;
  final int completedAppointments;
  final int cancelledAppointments;
  final int noShowAppointments;
  final double totalRevenue;
  final double completionRate;
}

/// Time slot data class for availability
class TimeSlot {
  const TimeSlot({
    required this.startTime,
    required this.endTime,
    required this.isAvailable,
  });

  final DateTime startTime;
  final DateTime endTime;
  final bool isAvailable;
  
  int get durationMinutes => endTime.difference(startTime).inMinutes;
}