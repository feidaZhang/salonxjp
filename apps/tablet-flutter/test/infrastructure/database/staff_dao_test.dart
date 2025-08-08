// SalonX POS Staff DAO Tests
// Comprehensive tests for staff management operations

import 'package:flutter_test/flutter_test.dart';
import 'package:drift/native.dart';
import 'package:uuid/uuid.dart';

import 'package:salonx_pos/infrastructure/database/drift_database.dart';
import 'package:salonx_pos/infrastructure/database/tables/staff_tables.dart';

void main() {
  group('StaffDao', () {
    late AppDatabase database;
    late StaffDao staffDao;
    const uuid = Uuid();
    late String salonId;
    
    setUp(() async {
      database = AppDatabase.forTesting(NativeDatabase.memory());
      staffDao = StaffDao(database);
      salonId = uuid.v4();
    });

    tearDown(() async {
      await database.close();
    });

    group('Staff Management', () {
      test('should create staff with Japanese naming', () async {
        final staffId = uuid.v4();
        const employeeId = 'EMP001';
        
        final staff = StaffCompanion.insert(
          id: staffId,
          salonId: salonId,
          employeeId: employeeId,
          familyName: '佐藤',
          givenName: '美咲',
          familyNameFurigana: 'さとう',
          givenNameFurigana: 'みさき',
          displayName: 'みさき',
          position: 'stylist',
          department: 'hair',
          employmentStatus: 'full_time',
          hireDate: DateTime.now(),
          phoneNumber: const Value('090-1234-5678'),
          email: const Value('sato@example.com'),
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        final createdId = await staffDao.createStaff(staff);
        expect(createdId, equals(staffId));
        
        final savedStaff = await staffDao.getStaffById(staffId);
        expect(savedStaff, isNotNull);
        expect(savedStaff!.familyName, equals('佐藤'));
        expect(savedStaff.employeeId, equals(employeeId));
        expect(savedStaff.salonId, equals(salonId));
      });

      test('should validate employee ID uniqueness per salon', () async {
        const duplicateEmployeeId = 'EMP002';
        
        // Create first staff member
        await staffDao.createStaff(
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: duplicateEmployeeId,
            familyName: '田中',
            givenName: '太郎',
            familyNameFurigana: 'たなか',
            givenNameFurigana: 'たろう',
            displayName: '太郎',
            position: 'stylist',
            department: 'hair',
            employmentStatus: 'full_time',
            hireDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Try to create staff with duplicate employee ID
        await expectLater(
          staffDao.createStaff(
            StaffCompanion.insert(
              id: uuid.v4(),
              salonId: salonId,
              employeeId: duplicateEmployeeId, // Duplicate
              familyName: '山田',
              givenName: '花子',
              familyNameFurigana: 'やまだ',
              givenNameFurigana: 'はなこ',
              displayName: '花子',
              position: 'assistant',
              department: 'hair',
              employmentStatus: 'part_time',
              hireDate: DateTime.now(),
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          ),
          throwsA(isA<Exception>()),
        );
      });

      test('should allow same employee ID in different salons', () async {
        final salon2Id = uuid.v4();
        const sameEmployeeId = 'EMP003';
        
        // Create staff in first salon
        await staffDao.createStaff(
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: sameEmployeeId,
            familyName: '鈴木',
            givenName: '一郎',
            familyNameFurigana: 'すずき',
            givenNameFurigana: 'いちろう',
            displayName: '一郎',
            position: 'manager',
            department: 'management',
            employmentStatus: 'full_time',
            hireDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Create staff with same employee ID in different salon - should succeed
        await expectLater(
          staffDao.createStaff(
            StaffCompanion.insert(
              id: uuid.v4(),
              salonId: salon2Id,
              employeeId: sameEmployeeId,
              familyName: '高橋',
              givenName: '次郎',
              familyNameFurigana: 'たかはし',
              givenNameFurigana: 'じろう',
              displayName: '次郎',
              position: 'stylist',
              department: 'hair',
              employmentStatus: 'full_time',
              hireDate: DateTime.now(),
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          ),
          completes,
        );
      });
    });

    group('Staff Updates', () {
      late String staffId;

      setUp(() async {
        staffId = uuid.v4();
        
        await staffDao.createStaff(
          StaffCompanion.insert(
            id: staffId,
            salonId: salonId,
            employeeId: 'UPD001',
            familyName: '更新',
            givenName: 'テスト',
            familyNameFurigana: 'こうしん',
            givenNameFurigana: 'てすと',
            displayName: '更新テスト',
            position: 'assistant',
            department: 'hair',
            employmentStatus: 'part_time',
            hireDate: DateTime.now(),
            baseSalary: const Value(200000.0),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should update staff information', () async {
        await staffDao.updateStaff(
          staffId,
          const StaffCompanion(
            position: Value('senior_stylist'),
            employmentStatus: Value('full_time'),
            baseSalary: Value(300000.0),
            phoneNumber: Value('090-9876-5432'),
          ),
        );

        final updatedStaff = await staffDao.getStaffById(staffId);
        expect(updatedStaff!.position, equals('senior_stylist'));
        expect(updatedStaff.employmentStatus, equals('full_time'));
        expect(updatedStaff.baseSalary, equals(300000.0));
        expect(updatedStaff.phoneNumber, equals('090-9876-5432'));
      });

      test('should update staff status', () async {
        await staffDao.updateStaffStatus(staffId, 'inactive', '休職');
        
        final staff = await staffDao.getStaffById(staffId);
        expect(staff!.status, equals('inactive'));
        expect(staff.statusReason, equals('休職'));
        expect(staff.statusUpdatedAt, isNotNull);
      });

      test('should terminate staff', () async {
        final terminationDate = DateTime.now();
        const reason = '自己都合退職';
        
        await staffDao.terminateStaff(staffId, terminationDate, reason);
        
        final staff = await staffDao.getStaffById(staffId);
        expect(staff!.status, equals('terminated'));
        expect(staff.terminationDate, equals(terminationDate));
        expect(staff.terminationReason, equals(reason));
      });
    });

    group('Staff Search and Filtering', () {
      setUp(() async {
        // Create diverse staff members
        final staffMembers = [
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: 'STY001',
            familyName: '井上',
            givenName: '美穂',
            familyNameFurigana: 'いのうえ',
            givenNameFurigana: 'みほ',
            displayName: 'みほ',
            position: 'senior_stylist',
            department: 'hair',
            employmentStatus: 'full_time',
            hireDate: DateTime.now().subtract(const Duration(days: 365 * 2)),
            status: 'active',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: 'ASS001',
            familyName: '中村',
            givenName: '由美',
            familyNameFurigana: 'なかむら',
            givenNameFurigana: 'ゆみ',
            displayName: 'ゆみ',
            position: 'assistant',
            department: 'hair',
            employmentStatus: 'part_time',
            hireDate: DateTime.now().subtract(const Duration(days: 180)),
            status: 'active',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: 'MGR001',
            familyName: '小林',
            givenName: '健太',
            familyNameFurigana: 'こばやし',
            givenNameFurigana: 'けんた',
            displayName: 'けんた店長',
            position: 'manager',
            department: 'management',
            employmentStatus: 'full_time',
            hireDate: DateTime.now().subtract(const Duration(days: 365 * 5)),
            status: 'active',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: 'REC001',
            familyName: '松田',
            givenName: '彩',
            familyNameFurigana: 'まつだ',
            givenNameFurigana: 'あや',
            displayName: 'あや',
            position: 'receptionist',
            department: 'front_desk',
            employmentStatus: 'part_time',
            hireDate: DateTime.now().subtract(const Duration(days: 90)),
            status: 'inactive',
            statusReason: '産休',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final staff in staffMembers) {
          await staffDao.createStaff(staff);
        }
      });

      test('should search staff by name', () async {
        final results = await staffDao.searchStaff(salonId, '井上').first;
        expect(results.length, equals(1));
        expect(results.first.familyName, equals('井上'));
      });

      test('should search staff by furigana', () async {
        final results = await staffDao.searchStaff(salonId, 'なかむら').first;
        expect(results.length, equals(1));
        expect(results.first.familyName, equals('中村'));
      });

      test('should search staff by display name', () async {
        final results = await staffDao.searchStaff(salonId, 'けんた店長').first;
        expect(results.length, equals(1));
        expect(results.first.position, equals('manager'));
      });

      test('should search staff by employee ID', () async {
        final results = await staffDao.searchStaff(salonId, 'REC001').first;
        expect(results.length, equals(1));
        expect(results.first.position, equals('receptionist'));
      });

      test('should filter staff by position', () async {
        final stylists = await staffDao.filterStaffByPosition(salonId, 'senior_stylist').first;
        expect(stylists.length, equals(1));
        expect(stylists.first.position, equals('senior_stylist'));
      });

      test('should filter staff by department', () async {
        final hairStaff = await staffDao.filterStaffByDepartment(salonId, 'hair').first;
        expect(hairStaff.length, equals(2)); // senior_stylist + assistant
        expect(hairStaff.every((s) => s.department == 'hair'), isTrue);
      });

      test('should filter staff by employment status', () async {
        final fullTimeStaff = await staffDao.filterStaffByEmploymentStatus(salonId, 'full_time').first;
        expect(fullTimeStaff.length, equals(2)); // senior_stylist + manager
        expect(fullTimeStaff.every((s) => s.employmentStatus == 'full_time'), isTrue);
      });

      test('should get active staff only', () async {
        final activeStaff = await staffDao.watchActiveStaff(salonId).first;
        expect(activeStaff.length, equals(3)); // Excluding inactive receptionist
        expect(activeStaff.every((s) => s.status == 'active'), isTrue);
      });
    });

    group('Staff Schedules', () {
      late String staffId;

      setUp(() async {
        staffId = uuid.v4();
        
        await staffDao.createStaff(
          StaffCompanion.insert(
            id: staffId,
            salonId: salonId,
            employeeId: 'SCH001',
            familyName: 'スケジュール',
            givenName: 'テスト',
            familyNameFurigana: 'すけじゅーる',
            givenNameFurigana: 'てすと',
            displayName: 'スケジュールテスト',
            position: 'stylist',
            department: 'hair',
            employmentStatus: 'full_time',
            hireDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should create staff schedule', () async {
        final scheduleId = uuid.v4();
        final tomorrow = DateTime.now().add(const Duration(days: 1));
        
        final schedule = StaffSchedulesCompanion.insert(
          id: scheduleId,
          staffId: staffId,
          salonId: salonId,
          workDate: tomorrow,
          startTime: '09:00',
          endTime: '18:00',
          scheduleType: 'regular',
          status: 'scheduled',
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await staffDao.createSchedule(schedule);
        
        final schedules = await staffDao.watchStaffSchedules(staffId, tomorrow).first;
        expect(schedules.length, equals(1));
        expect(schedules.first.startTime, equals('09:00'));
        expect(schedules.first.endTime, equals('18:00'));
      });

      test('should handle schedule conflicts', () async {
        final tomorrow = DateTime.now().add(const Duration(days: 1));
        
        // Create first schedule
        await staffDao.createSchedule(
          StaffSchedulesCompanion.insert(
            id: uuid.v4(),
            staffId: staffId,
            salonId: salonId,
            workDate: tomorrow,
            startTime: '10:00',
            endTime: '16:00',
            scheduleType: 'regular',
            status: 'scheduled',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Try to create overlapping schedule
        await expectLater(
          staffDao.createSchedule(
            StaffSchedulesCompanion.insert(
              id: uuid.v4(),
              staffId: staffId,
              salonId: salonId,
              workDate: tomorrow,
              startTime: '14:00', // Overlaps with existing 10:00-16:00
              endTime: '20:00',
              scheduleType: 'overtime',
              status: 'scheduled',
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          ),
          throwsA(isA<ScheduleConflictException>()),
        );
      });

      test('should update schedule status', () async {
        final scheduleId = uuid.v4();
        final tomorrow = DateTime.now().add(const Duration(days: 1));
        
        await staffDao.createSchedule(
          StaffSchedulesCompanion.insert(
            id: scheduleId,
            staffId: staffId,
            salonId: salonId,
            workDate: tomorrow,
            startTime: '09:00',
            endTime: '17:00',
            scheduleType: 'regular',
            status: 'scheduled',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        await staffDao.updateScheduleStatus(scheduleId, 'completed', '正常終了');
        
        final schedules = await database.select(database.staffSchedules).get();
        final schedule = schedules.firstWhere((s) => s.id == scheduleId);
        
        expect(schedule.status, equals('completed'));
        expect(schedule.statusNotes, equals('正常終了'));
      });

      test('should get staff availability for date range', () async {
        final startDate = DateTime.now().add(const Duration(days: 1));
        final endDate = DateTime.now().add(const Duration(days: 7));
        
        // Create schedules for the week
        for (int i = 1; i <= 5; i++) { // Weekdays only
          await staffDao.createSchedule(
            StaffSchedulesCompanion.insert(
              id: uuid.v4(),
              staffId: staffId,
              salonId: salonId,
              workDate: DateTime.now().add(Duration(days: i)),
              startTime: '09:00',
              endTime: '18:00',
              scheduleType: 'regular',
              status: 'scheduled',
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          );
        }

        final availability = await staffDao.getStaffAvailability(
          staffId, 
          startDate, 
          endDate,
        );
        
        expect(availability.length, equals(5)); // 5 weekdays
        expect(availability.every((a) => a.staffId == staffId), isTrue);
      });
    });

    group('Staff Performance & Statistics', () {
      setUp(() async {
        // Create staff for performance testing
        final staffMembers = [
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: 'PERF001',
            familyName: '高橋',
            givenName: '美咲',
            familyNameFurigana: 'たかはし',
            givenNameFurigana: 'みさき',
            displayName: '美咲',
            position: 'senior_stylist',
            department: 'hair',
            employmentStatus: 'full_time',
            hireDate: DateTime.now().subtract(const Duration(days: 365 * 3)),
            totalSales: const Value(450000.0),
            totalClients: const Value(120),
            averageRating: const Value(4.8),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: 'PERF002',
            familyName: '加藤',
            givenName: '雅人',
            familyNameFurigana: 'かとう',
            givenNameFurigana: 'まさと',
            displayName: '雅人',
            position: 'stylist',
            department: 'hair',
            employmentStatus: 'full_time',
            hireDate: DateTime.now().subtract(const Duration(days: 365 * 1)),
            totalSales: const Value(280000.0),
            totalClients: const Value(85),
            averageRating: const Value(4.5),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            employeeId: 'PERF003',
            familyName: '木村',
            givenName: '咲',
            familyNameFurigana: 'きむら',
            givenNameFurigana: 'さき',
            displayName: '咲',
            position: 'assistant',
            department: 'hair',
            employmentStatus: 'part_time',
            hireDate: DateTime.now().subtract(const Duration(days: 180)),
            totalSales: const Value(65000.0),
            totalClients: const Value(30),
            averageRating: const Value(4.3),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final staff in staffMembers) {
          await staffDao.createStaff(staff);
        }
      });

      test('should get staff performance rankings', () async {
        final rankings = await staffDao.getStaffPerformanceRankings(
          salonId, 
          'total_sales',
          DateTime.now().subtract(const Duration(days: 30)),
          DateTime.now(),
        );
        
        expect(rankings.length, equals(3));
        // Should be ordered by total sales (descending)
        expect(rankings.first.totalSales, greaterThan(rankings.last.totalSales));
      });

      test('should calculate department statistics', () async {
        final hairDeptStats = await staffDao.getDepartmentStatistics(salonId, 'hair');
        
        expect(hairDeptStats.staffCount, equals(3));
        expect(hairDeptStats.totalSales, equals(795000.0)); // Sum of all sales
        expect(hairDeptStats.averageSalesPerStaff, equals(265000.0)); // 795000 / 3
        expect(hairDeptStats.totalClients, equals(235)); // Sum of all clients
        expect(hairDeptStats.averageRating, closeTo(4.53, 0.01)); // Weighted average
      });

      test('should update staff performance metrics', () async {
        final staffMembers = await database.select(database.staff).get();
        final staffId = staffMembers.first.id;
        
        await staffDao.updatePerformanceMetrics(
          staffId,
          additionalSales: 25000.0,
          additionalClients: 8,
          newRating: 4.9,
        );
        
        final updatedStaff = await staffDao.getStaffById(staffId);
        expect(updatedStaff!.totalSales, equals(475000.0)); // 450000 + 25000
        expect(updatedStaff.totalClients, equals(128)); // 120 + 8
      });
    });

    group('Staff Hierarchy & Permissions', () {
      test('should manage staff roles and permissions', () async {
        final managerId = uuid.v4();
        final stylistId = uuid.v4();
        
        // Create manager
        await staffDao.createStaff(
          StaffCompanion.insert(
            id: managerId,
            salonId: salonId,
            employeeId: 'MGR002',
            familyName: '店長',
            givenName: '太郎',
            familyNameFurigana: 'てんちょう',
            givenNameFurigana: 'たろう',
            displayName: '店長',
            position: 'manager',
            department: 'management',
            employmentStatus: 'full_time',
            hireDate: DateTime.now(),
            permissions: const Value('all'),
            canManageStaff: const Value(true),
            canViewReports: const Value(true),
            canProcessRefunds: const Value(true),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Create stylist under manager
        await staffDao.createStaff(
          StaffCompanion.insert(
            id: stylistId,
            salonId: salonId,
            employeeId: 'STY002',
            familyName: '部下',
            givenName: '花子',
            familyNameFurigana: 'ぶか',
            givenNameFurigana: 'はなこ',
            displayName: '花子',
            position: 'stylist',
            department: 'hair',
            employmentStatus: 'full_time',
            managerId: Value(managerId),
            hireDate: DateTime.now(),
            permissions: const Value('basic'),
            canManageStaff: const Value(false),
            canViewReports: const Value(false),
            canProcessRefunds: const Value(false),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Get staff hierarchy
        final managerStaff = await staffDao.getStaffUnderManager(managerId);
        expect(managerStaff.length, equals(1));
        expect(managerStaff.first.managerId, equals(managerId));

        // Verify permissions
        final manager = await staffDao.getStaffById(managerId);
        final stylist = await staffDao.getStaffById(stylistId);
        
        expect(manager!.canManageStaff, isTrue);
        expect(stylist!.canManageStaff, isFalse);
      });
    });

    group('Multi-tenant Isolation', () {
      test('should isolate staff by salon', () async {
        final salon1Id = uuid.v4();
        final salon2Id = uuid.v4();
        
        // Create staff for different salons
        await staffDao.createStaff(
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salon1Id,
            employeeId: 'S1_001',
            familyName: 'サロン１',
            givenName: 'スタッフ',
            familyNameFurigana: 'さろんいち',
            givenNameFurigana: 'すたっふ',
            displayName: 'サロン１スタッフ',
            position: 'stylist',
            department: 'hair',
            employmentStatus: 'full_time',
            hireDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        await staffDao.createStaff(
          StaffCompanion.insert(
            id: uuid.v4(),
            salonId: salon2Id,
            employeeId: 'S2_001',
            familyName: 'サロン２',
            givenName: 'スタッフ',
            familyNameFurigana: 'さろんに',
            givenNameFurigana: 'すたっふ',
            displayName: 'サロン２スタッフ',
            position: 'manager',
            department: 'management',
            employmentStatus: 'full_time',
            hireDate: DateTime.now(),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Verify isolation
        final salon1Staff = await staffDao.watchSalonStaff(salon1Id).first;
        final salon2Staff = await staffDao.watchSalonStaff(salon2Id).first;
        
        expect(salon1Staff.length, equals(1));
        expect(salon2Staff.length, equals(1));
        expect(salon1Staff.first.salonId, equals(salon1Id));
        expect(salon2Staff.first.salonId, equals(salon2Id));
      });
    });
  });
}

/// Custom exception for schedule conflicts
class ScheduleConflictException implements Exception {
  final String message;
  
  const ScheduleConflictException(this.message);
  
  @override
  String toString() => 'ScheduleConflictException: $message';
}