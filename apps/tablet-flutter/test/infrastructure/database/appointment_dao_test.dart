// SalonX POS Appointment DAO Tests
// Comprehensive tests for appointment scheduling operations

import 'package:flutter_test/flutter_test.dart';
import 'package:drift/native.dart';
import 'package:uuid/uuid.dart';

import 'package:salonx_pos/infrastructure/database/drift_database.dart';
import 'package:salonx_pos/infrastructure/database/tables/appointment_tables.dart';

void main() {
  group('AppointmentsDao', () {
    late AppDatabase database;
    late AppointmentsDao appointmentsDao;
    const uuid = Uuid();
    late String salonId;
    late String clientId;
    late String staffId;
    
    setUp(() async {
      database = AppDatabase.forTesting(NativeDatabase.memory());
      appointmentsDao = AppointmentsDao(database);
      salonId = uuid.v4();
      clientId = uuid.v4();
      staffId = uuid.v4();
      
      // Create test data
      await _createTestData(database, salonId, clientId, staffId);
    });

    tearDown(() async {
      await database.close();
    });

    group('Appointment Creation', () {
      test('should create appointment successfully', () async {
        final appointmentId = uuid.v4();
        final scheduledAt = DateTime.now().add(const Duration(days: 1, hours: 10));
        
        final appointment = AppointmentsCompanion.insert(
          id: appointmentId,
          salonId: salonId,
          clientId: clientId,
          staffId: staffId,
          scheduledAt: scheduledAt,
          durationMinutes: 60,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        final createdId = await appointmentsDao.createAppointment(appointment);
        expect(createdId, equals(appointmentId));
        
        final appointments = await appointmentsDao.watchTodaysAppointments(salonId).first;
        expect(appointments, isNotEmpty);
      });

      test('should detect appointment conflicts', () async {
        final scheduledAt = DateTime.now().add(const Duration(days: 1, hours: 14));
        
        // Create first appointment
        await appointmentsDao.createAppointment(
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: scheduledAt,
            durationMinutes: 90,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Try to create conflicting appointment (overlapping time)
        final conflictingAppointment = AppointmentsCompanion.insert(
          id: uuid.v4(),
          salonId: salonId,
          clientId: clientId,
          staffId: staffId,
          scheduledAt: scheduledAt.add(const Duration(minutes: 30)), // Overlaps with first
          durationMinutes: 60,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await expectLater(
          appointmentsDao.createAppointment(conflictingAppointment),
          throwsA(isA<AppointmentConflictException>()),
        );
      });
    });

    group('Appointment Queries', () {
      late DateTime testDate;
      
      setUp(() async {
        testDate = DateTime(2024, 12, 15);
        
        // Create test appointments
        final appointments = [
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: testDate.copyWith(hour: 9),
            durationMinutes: 60,
            status: 'confirmed',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: testDate.copyWith(hour: 14),
            durationMinutes: 90,
            status: 'completed',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final appointment in appointments) {
          await appointmentsDao.createAppointment(appointment);
        }
      });

      test('should get appointments by date range', () async {
        final startDate = testDate.copyWith(hour: 0);
        final endDate = testDate.add(const Duration(days: 1));
        
        final appointments = await appointmentsDao
            .watchAppointmentsByDateRange(salonId, startDate, endDate)
            .first;
        
        expect(appointments.length, equals(2));
        expect(appointments.first.scheduledAt.hour, equals(9));
        expect(appointments.last.scheduledAt.hour, equals(14));
      });

      test('should get staff appointments for specific date', () async {
        final appointments = await appointmentsDao
            .watchStaffAppointments(staffId, testDate)
            .first;
        
        expect(appointments.length, equals(2));
        expect(appointments.every((a) => a.staffId == staffId), isTrue);
      });

      test('should get upcoming appointments', () async {
        // Create future appointments
        final futureTime = DateTime.now().add(const Duration(hours: 2));
        
        await appointmentsDao.createAppointment(
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: futureTime,
            durationMinutes: 45,
            status: 'scheduled',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        final upcoming = await appointmentsDao.watchUpcomingAppointments(salonId).first;
        expect(upcoming.length, greaterThan(0));
        expect(upcoming.every((a) => ['scheduled', 'confirmed'].contains(a.status)), isTrue);
      });
    });

    group('Appointment Updates', () {
      late String appointmentId;
      
      setUp(() async {
        appointmentId = uuid.v4();
        
        await appointmentsDao.createAppointment(
          AppointmentsCompanion.insert(
            id: appointmentId,
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: DateTime.now().add(const Duration(days: 1)),
            durationMinutes: 60,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should update appointment details', () async {
        await appointmentsDao.updateAppointment(
          appointmentId,
          const AppointmentsCompanion(
            durationMinutes: Value(90),
            clientNotes: Value('アレルギー確認済み'),
            status: Value('confirmed'),
          ),
        );

        final appointments = await database.select(database.appointments).get();
        final updated = appointments.firstWhere((a) => a.id == appointmentId);
        
        expect(updated.durationMinutes, equals(90));
        expect(updated.clientNotes, equals('アレルギー確認済み'));
        expect(updated.status, equals('confirmed'));
      });

      test('should cancel appointment', () async {
        const reason = 'お客様都合により';
        const cancelledBy = 'staff_user';
        
        await appointmentsDao.cancelAppointment(appointmentId, reason, cancelledBy);
        
        final appointments = await database.select(database.appointments).get();
        final cancelled = appointments.firstWhere((a) => a.id == appointmentId);
        
        expect(cancelled.status, equals('cancelled'));
        expect(cancelled.cancellationReason, equals(reason));
        expect(cancelled.cancelledBy, equals(cancelledBy));
        expect(cancelled.cancelledAt, isNotNull);
      });

      test('should complete appointment', () async {
        await appointmentsDao.completeAppointment(appointmentId);
        
        final appointments = await database.select(database.appointments).get();
        final completed = appointments.firstWhere((a) => a.id == appointmentId);
        
        expect(completed.status, equals('completed'));
        expect(completed.actualEndAt, isNotNull);
      });
    });

    group('Staff Availability', () {
      test('should calculate staff availability for scheduling', () async {
        final testDate = DateTime.now().add(const Duration(days: 1));
        
        // Create existing appointments
        await appointmentsDao.createAppointment(
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: testDate.copyWith(hour: 10, minute: 0),
            durationMinutes: 60,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        await appointmentsDao.createAppointment(
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: testDate.copyWith(hour: 14, minute: 0),
            durationMinutes: 90,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        final availability = await appointmentsDao.getStaffAvailability(
          staffId,
          testDate,
          60, // 60-minute service
        );

        expect(availability, isNotEmpty);
        
        // Should have slots before 10 AM and between 11 AM - 2 PM
        final morningSlots = availability.where((slot) => slot.startTime.hour < 10).toList();
        final afternoonSlots = availability.where((slot) => 
            slot.startTime.hour >= 11 && slot.startTime.hour < 14).toList();
        
        expect(morningSlots, isNotEmpty);
        expect(afternoonSlots, isNotEmpty);
      });

      test('should respect service duration in availability calculation', () async {
        final testDate = DateTime.now().add(const Duration(days: 1));
        
        final availability120 = await appointmentsDao.getStaffAvailability(
          staffId,
          testDate,
          120, // 2-hour service
        );

        final availability30 = await appointmentsDao.getStaffAvailability(
          staffId,
          testDate,
          30, // 30-minute service
        );

        // Shorter services should have more available slots
        expect(availability30.length, greaterThan(availability120.length));
      });
    });

    group('Appointment Statistics', () {
      setUp(() async {
        final testDate = DateTime.now();
        
        // Create appointments with different statuses
        final appointments = [
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: testDate.copyWith(hour: 9),
            durationMinutes: 60,
            status: 'completed',
            totalPrice: 5500.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: testDate.copyWith(hour: 11),
            durationMinutes: 90,
            status: 'completed',
            totalPrice: 8800.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: testDate.copyWith(hour: 14),
            durationMinutes: 45,
            status: 'cancelled',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          AppointmentsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: testDate.copyWith(hour: 16),
            durationMinutes: 30,
            status: 'no_show',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final appointment in appointments) {
          await appointmentsDao.createAppointment(appointment);
        }
      });

      test('should calculate appointment statistics', () async {
        final stats = await appointmentsDao.getAppointmentStatistics(
          salonId,
          DateTime.now(),
        );

        expect(stats.totalAppointments, equals(4));
        expect(stats.completedAppointments, equals(2));
        expect(stats.cancelledAppointments, equals(1));
        expect(stats.noShowAppointments, equals(1));
        expect(stats.totalRevenue, equals(14300.0)); // 5500 + 8800
        expect(stats.completionRate, equals(0.5)); // 2/4
      });
    });

    group('Appointment Services', () {
      late String appointmentId;
      late String serviceId;
      
      setUp(() async {
        appointmentId = uuid.v4();
        serviceId = uuid.v4();
        
        // Create service category first
        await database.into(database.serviceCategories).insert(
          ServiceCategoriesCompanion.insert(
            id: uuid.v4(),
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
            categoryId: serviceId, // Using same ID for simplicity
            name: 'カット',
            durationMinutes: 45,
            basePrice: 4400.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Create appointment
        await appointmentsDao.createAppointment(
          AppointmentsCompanion.insert(
            id: appointmentId,
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: DateTime.now().add(const Duration(days: 1)),
            durationMinutes: 45,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should add service to appointment', () async {
        final appointmentService = AppointmentServicesCompanion.insert(
          id: uuid.v4(),
          appointmentId: appointmentId,
          serviceId: serviceId,
          staffId: staffId,
          durationMinutes: 45,
          price: 4400.0,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await appointmentsDao.addAppointmentService(appointmentService);
        
        final services = await appointmentsDao.watchAppointmentServices(appointmentId).first;
        expect(services.length, equals(1));
        expect(services.first.price, equals(4400.0));
      });

      test('should handle multiple services per appointment', () async {
        final services = [
          AppointmentServicesCompanion.insert(
            id: uuid.v4(),
            appointmentId: appointmentId,
            serviceId: serviceId,
            staffId: staffId,
            durationMinutes: 45,
            price: 4400.0,
            sortOrder: 1,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          AppointmentServicesCompanion.insert(
            id: uuid.v4(),
            appointmentId: appointmentId,
            serviceId: serviceId,
            staffId: staffId,
            durationMinutes: 30,
            price: 2200.0,
            sortOrder: 2,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final service in services) {
          await appointmentsDao.addAppointmentService(service);
        }

        final appointmentServices = await appointmentsDao
            .watchAppointmentServices(appointmentId)
            .first;
        
        expect(appointmentServices.length, equals(2));
        
        // Should be ordered by sortOrder
        expect(appointmentServices.first.sortOrder, equals(1));
        expect(appointmentServices.last.sortOrder, equals(2));
      });
    });
  });
}

/// Helper function to create test data
Future<void> _createTestData(
  AppDatabase database,
  String salonId,
  String clientId,
  String staffId,
) async {
  // Create client
  await database.into(database.clients).insert(
    ClientsCompanion.insert(
      id: clientId,
      salonId: salonId,
      familyName: 'テスト',
      givenName: 'ユーザー',
      familyNameFurigana: 'てすと',
      givenNameFurigana: 'ゆーざー',
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );

  // Create staff
  await database.into(database.staff).insert(
    StaffCompanion.insert(
      id: staffId,
      salonId: salonId,
      employeeId: 'EMP001',
      familyName: 'スタッフ',
      givenName: '太郎',
      familyNameFurigana: 'すたっふ',
      givenNameFurigana: 'たろう',
      displayName: 'スタッフ太郎',
      position: 'stylist',
      department: 'hair',
      employmentStatus: 'full_time',
      hireDate: DateTime.now(),
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ),
  );
}