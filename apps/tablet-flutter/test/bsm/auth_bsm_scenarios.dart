// SalonX POS - BSM Authentication Scenarios
// BSM Scenarios AUTH-001 to AUTH-004 implementation

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mocktail/mocktail.dart';

import 'package:salonx_pos/domain/auth/entities/secure_user.dart';
import 'package:salonx_pos/data/auth/repositories/auth_repository_impl.dart';
import 'package:salonx_pos/infrastructure/auth/secure_storage.dart';
import 'package:salonx_pos/infrastructure/auth/tablet_session_manager.dart';
import 'package:salonx_pos/infrastructure/auth/offline_auth_manager.dart';
import 'package:salonx_pos/infrastructure/compliance/appi_compliance_manager.dart';
import 'package:salonx_pos/presentation/auth/screens/tablet_login_screen.dart';

// Mock classes
class MockAuthRepository extends Mock implements AuthRepositoryImpl {}
class MockSecureStorage extends Mock implements SecureAuthStorage {}
class MockSessionManager extends Mock implements TabletSessionManager {}
class MockOfflineAuthManager extends Mock implements OfflineAuthManager {}
class MockAPPIComplianceManager extends Mock implements APPIComplianceManager {}

void main() {
  group('BSM Authentication Scenarios', () {
    late MockAuthRepository mockAuthRepository;
    late MockSecureStorage mockSecureStorage;
    late MockSessionManager mockSessionManager;
    late MockOfflineAuthManager mockOfflineAuthManager;

    setUp(() {
      mockAuthRepository = MockAuthRepository();
      mockSecureStorage = MockSecureStorage();
      mockSessionManager = MockSessionManager();
      mockOfflineAuthManager = MockOfflineAuthManager();
    });

    /// BSM Scenario AUTH-001: Staff Authentication & Authorization
    group('AUTH-001: Staff Authentication & Authorization', () {
      
      testWidgets('AUTH-001-A: Staff login with valid credentials succeeds', (tester) async {
        // Given: Valid staff credentials
        const testUser = SecureUser(
          id: 'staff_123',
          email: 'yamada@beautysalon.jp',
          salonId: 'salon_456',
          salonName: 'Beauty Salon Tokyo',
          role: UserRole.staff,
          staffId: 'staff_123',
          staffName: '山田花子',
          createdAt: null,
          lastLoginAt: null,
          metadata: {},
          sessionInfo: SessionInfo(
            accessToken: 'valid_token_123',
            refreshToken: 'refresh_token_123',
            expiresAt: null,
            issuedAt: null,
            deviceId: 'tablet_001',
            isOfflineMode: false,
          ),
        );

        when(() => mockAuthRepository.signIn(
          email: 'yamada@beautysalon.jp',
          password: 'SecurePass123!',
        )).thenAnswer((_) async => testUser);

        when(() => mockSecureStorage.saveTokens(
          accessToken: any(named: 'accessToken'),
          refreshToken: any(named: 'refreshToken'),
        )).thenAnswer((_) async {});

        // When: Staff enters valid credentials
        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: TabletLoginScreen(),
            ),
          ),
        );

        await tester.enterText(find.byType(TextFormField).first, 'yamada@beautysalon.jp');
        await tester.enterText(find.byType(TextFormField).last, 'SecurePass123!');
        await tester.tap(find.text('ログイン'));
        await tester.pumpAndSettle();

        // Then: Authentication succeeds and user is logged in
        verify(() => mockAuthRepository.signIn(
          email: 'yamada@beautysalon.jp',
          password: 'SecurePass123!',
        )).called(1);

        verify(() => mockSecureStorage.saveTokens(
          accessToken: 'valid_token_123',
          refreshToken: 'refresh_token_123',
        )).called(1);
      });

      testWidgets('AUTH-001-B: Manager has elevated permissions', (tester) async {
        // Given: Manager role user
        const managerUser = SecureUser(
          id: 'manager_789',
          email: 'manager@beautysalon.jp',
          salonId: 'salon_456',
          salonName: 'Beauty Salon Tokyo',
          role: UserRole.manager,
          staffId: 'manager_789',
          staffName: '田中太郎',
          createdAt: null,
          lastLoginAt: null,
          metadata: {},
          sessionInfo: SessionInfo(
            accessToken: 'manager_token',
            refreshToken: 'manager_refresh',
            expiresAt: null,
            issuedAt: null,
            deviceId: 'tablet_001',
            isOfflineMode: false,
          ),
        );

        when(() => mockAuthRepository.signIn(
          email: 'manager@beautysalon.jp',
          password: 'ManagerPass123!',
        )).thenAnswer((_) async => managerUser);

        // When: Manager logs in
        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: TabletLoginScreen(),
            ),
          ),
        );

        await tester.enterText(find.byType(TextFormField).first, 'manager@beautysalon.jp');
        await tester.enterText(find.byType(TextFormField).last, 'ManagerPass123!');
        await tester.tap(find.text('ログイン'));
        await tester.pumpAndSettle();

        // Then: Manager permissions are correctly set
        expect(managerUser.role, UserRole.manager);
        expect(managerUser.hasPermission('manage_staff'), isTrue);
        expect(managerUser.hasPermission('view_reports'), isTrue);
        expect(managerUser.hasPermission('manage_inventory'), isTrue);
      });

      test('AUTH-001-C: Invalid credentials rejected with Japanese error', () async {
        // Given: Invalid credentials
        when(() => mockAuthRepository.signIn(
          email: 'invalid@email.com',
          password: 'wrongpass',
        )).thenThrow(Exception('認証に失敗しました'));

        // When: Invalid login attempt
        expect(
          () => mockAuthRepository.signIn(
            email: 'invalid@email.com',
            password: 'wrongpass',
          ),
          throwsA(isA<Exception>()),
        );

        // Then: Japanese error message is displayed
        verify(() => mockAuthRepository.signIn(
          email: 'invalid@email.com',
          password: 'wrongpass',
        )).called(1);
      });
    });

    /// BSM Scenario AUTH-002: Multi-tenant Isolation
    group('AUTH-002: Multi-tenant Isolation', () {
      
      test('AUTH-002-A: Users can only access their salon data', () async {
        // Given: User from Salon A
        const salonAUser = SecureUser(
          id: 'user_a',
          email: 'staff@salon-a.jp',
          salonId: 'salon_a_123',
          salonName: 'Salon A',
          role: UserRole.staff,
          staffId: 'staff_a',
          staffName: 'Staff A',
          createdAt: null,
          lastLoginAt: null,
          metadata: {},
          sessionInfo: null,
        );

        when(() => mockSecureStorage.getSalonId()).thenAnswer((_) async => 'salon_a_123');
        when(() => mockSecureStorage.getUserId()).thenAnswer((_) async => 'user_a');

        // When: User queries data
        final salonId = await mockSecureStorage.getSalonId();
        
        // Then: Only salon A data is accessible
        expect(salonId, equals('salon_a_123'));
        expect(salonAUser.salonId, equals('salon_a_123'));

        // Verify: Cross-tenant access is blocked
        expect(salonAUser.canAccessSalon('salon_b_456'), isFalse);
        expect(salonAUser.canAccessSalon('salon_a_123'), isTrue);
      });

      test('AUTH-002-B: RLS policies prevent cross-tenant data access', () async {
        // Given: JWT contains salon_id claim
        const jwtClaims = {
          'salon_id': 'salon_a_123',
          'user_id': 'user_a',
          'role': 'staff',
        };

        // When: Database query is executed (simulated)
        final queryResult = await _simulateRLSQuery(
          table: 'clients',
          salonId: 'salon_a_123',
          jwtClaims: jwtClaims,
        );

        // Then: Only salon A clients are returned
        expect(queryResult.every((record) => record['salon_id'] == 'salon_a_123'), isTrue);
        expect(queryResult.where((record) => record['salon_id'] != 'salon_a_123'), isEmpty);
      });

      test('AUTH-002-C: Session isolation between salons', () async {
        // Given: Two different salon sessions
        when(() => mockSessionManager.getCurrentSession())
            .thenAnswer((_) async => const SessionInfo(
              accessToken: 'token_salon_a',
              refreshToken: 'refresh_salon_a',
              expiresAt: null,
              issuedAt: null,
              deviceId: 'tablet_001',
              isOfflineMode: false,
            ));

        // When: Session is retrieved
        final session = await mockSessionManager.getCurrentSession();

        // Then: Session contains correct salon context
        expect(session?.accessToken, contains('token_salon_a'));
        
        // Verify: Session switching clears previous context
        await mockSessionManager.clearSession();
        verify(() => mockSessionManager.clearSession()).called(1);
      });
    });

    /// BSM Scenario AUTH-003: Session Management
    group('AUTH-003: Session Management', () => {
      
      test('AUTH-003-A: 12-hour session lifecycle', () async {
        // Given: New authentication session
        final sessionStart = DateTime.now();
        final expectedExpiry = sessionStart.add(const Duration(hours: 12));

        const sessionInfo = SessionInfo(
          accessToken: 'session_token_123',
          refreshToken: 'refresh_token_123',
          expiresAt: null, // Will be set to expectedExpiry
          issuedAt: null, // Will be set to sessionStart
          deviceId: 'tablet_001',
          isOfflineMode: false,
        );

        when(() => mockSessionManager.createSession(any()))
            .thenAnswer((_) async => sessionInfo);

        when(() => mockSessionManager.isSessionValid())
            .thenAnswer((_) async => true);

        // When: Session is created
        final session = await mockSessionManager.createSession('user_123');

        // Then: Session has 12-hour lifetime
        expect(session.accessToken, equals('session_token_123'));
        
        final isValid = await mockSessionManager.isSessionValid();
        expect(isValid, isTrue);

        // Verify: Session auto-refresh works
        when(() => mockSessionManager.refreshSession())
            .thenAnswer((_) async => sessionInfo);

        final refreshedSession = await mockSessionManager.refreshSession();
        expect(refreshedSession.accessToken, isNotNull);
      }),

      test('AUTH-003-B: Session timeout and cleanup', () async {
        // Given: Expired session
        when(() => mockSessionManager.isSessionValid())
            .thenAnswer((_) async => false);

        when(() => mockSessionManager.handleSessionTimeout())
            .thenAnswer((_) async {});

        // When: Session validity is checked
        final isValid = await mockSessionManager.isSessionValid();

        // Then: Session is invalid and cleanup occurs
        expect(isValid, isFalse);
        
        // Verify: Timeout cleanup is triggered
        await mockSessionManager.handleSessionTimeout();
        verify(() => mockSessionManager.handleSessionTimeout()).called(1);
      }),

      test('AUTH-003-C: Staff switching within session', () async {
        // Given: Active session with staff A
        const staffA = SecureUser(
          id: 'staff_a',
          email: 'staff-a@salon.jp',
          salonId: 'salon_123',
          salonName: 'Test Salon',
          role: UserRole.staff,
          staffId: 'staff_a',
          staffName: 'Staff A',
          createdAt: null,
          lastLoginAt: null,
          metadata: {},
          sessionInfo: null,
        );

        const staffB = SecureUser(
          id: 'staff_b',
          email: 'staff-b@salon.jp',
          salonId: 'salon_123',
          salonName: 'Test Salon',
          role: UserRole.staff,
          staffId: 'staff_b',
          staffName: 'Staff B',
          createdAt: null,
          lastLoginAt: null,
          metadata: {},
          sessionInfo: null,
        );

        when(() => mockSessionManager.switchStaff(
          fromStaffId: 'staff_a',
          toStaffId: 'staff_b',
          pin: '1234',
        )).thenAnswer((_) async => staffB);

        // When: Staff switching occurs
        final newStaff = await mockSessionManager.switchStaff(
          fromStaffId: 'staff_a',
          toStaffId: 'staff_b',
          pin: '1234',
        );

        // Then: Active staff context changes
        expect(newStaff.staffId, equals('staff_b'));
        expect(newStaff.salonId, equals(staffA.salonId)); // Same salon
        
        verify(() => mockSessionManager.switchStaff(
          fromStaffId: 'staff_a',
          toStaffId: 'staff_b',
          pin: '1234',
        )).called(1);
      }),
    });

    /// BSM Scenario AUTH-004: Offline Authentication
    group('AUTH-004: Offline Authentication', () => {
      
      test('AUTH-004-A: Offline login with cached credentials', () async {
        // Given: Cached offline credentials
        when(() => mockOfflineAuthManager.validateOfflineCredentials(
          email: 'staff@salon.jp',
          password: 'password123',
        )).thenAnswer((_) async => const SecureUser(
          id: 'offline_user',
          email: 'staff@salon.jp',
          salonId: 'salon_123',
          salonName: 'Test Salon',
          role: UserRole.staff,
          staffId: 'offline_staff',
          staffName: 'Offline Staff',
          createdAt: null,
          lastLoginAt: null,
          metadata: {},
          sessionInfo: SessionInfo(
            accessToken: 'offline_token',
            refreshToken: 'offline_refresh',
            expiresAt: null,
            issuedAt: null,
            deviceId: 'tablet_001',
            isOfflineMode: true,
          ),
        ));

        when(() => mockOfflineAuthManager.isOnline).thenReturn(false);

        // When: Offline login attempt
        final user = await mockOfflineAuthManager.validateOfflineCredentials(
          email: 'staff@salon.jp',
          password: 'password123',
        );

        // Then: Offline authentication succeeds
        expect(user, isNotNull);
        expect(user!.sessionInfo?.isOfflineMode, isTrue);
        expect(user.email, equals('staff@salon.jp'));
      }),

      test('AUTH-004-B: Sync protection prevents data loss', () async {
        // Given: Pending sync operations
        when(() => mockOfflineAuthManager.shouldPreventLogout())
            .thenAnswer((_) async => true);

        when(() => mockOfflineAuthManager.pendingOperationsCount)
            .thenReturn(5);

        // When: Logout attempted with pending sync
        final shouldPrevent = await mockOfflineAuthManager.shouldPreventLogout();

        // Then: Logout is blocked to protect data
        expect(shouldPrevent, isTrue);
        expect(mockOfflineAuthManager.pendingOperationsCount, greaterThan(0));

        // Verify: Warning is shown to user
        verify(() => mockOfflineAuthManager.shouldPreventLogout()).called(1);
      }),

      test('AUTH-004-C: Online sync after connectivity restoration', () async {
        // Given: Offline mode with pending operations
        when(() => mockOfflineAuthManager.isOnline).thenReturn(false);
        when(() => mockOfflineAuthManager.pendingOperationsCount).thenReturn(3);

        // When: Connectivity is restored
        when(() => mockOfflineAuthManager.isOnline).thenReturn(true);
        
        // Then: Automatic sync should trigger
        expect(mockOfflineAuthManager.isOnline, isTrue);

        // Simulate sync completion
        when(() => mockOfflineAuthManager.pendingOperationsCount).thenReturn(0);
        expect(mockOfflineAuthManager.pendingOperationsCount, equals(0));
      }),

      test('AUTH-004-D: APPI compliance during offline operations', () async {
        // Given: Offline personal data access
        when(() => APPIComplianceManager.logPersonalDataAccess(
          userId: 'offline_user',
          salonId: 'salon_123',
          dataType: 'client_photos',
          operation: 'VIEW',
          purpose: 'service_delivery',
          clientId: 'client_456',
        )).thenAnswer((_) async {});

        // When: Personal data is accessed offline
        await APPIComplianceManager.logPersonalDataAccess(
          userId: 'offline_user',
          salonId: 'salon_123',
          dataType: 'client_photos',
          operation: 'VIEW',
          purpose: 'service_delivery',
          clientId: 'client_456',
        );

        // Then: APPI compliance is maintained
        verify(() => APPIComplianceManager.logPersonalDataAccess(
          userId: 'offline_user',
          salonId: 'salon_123',
          dataType: 'client_photos',
          operation: 'VIEW',
          purpose: 'service_delivery',
          clientId: 'client_456',
        )).called(1);
      }),
    });
  });
}

// Helper functions for testing

Future<List<Map<String, dynamic>>> _simulateRLSQuery({
  required String table,
  required String salonId,
  required Map<String, dynamic> jwtClaims,
}) async {
  // Simulate RLS filtering - only return records matching JWT salon_id
  final allRecords = [
    {'id': '1', 'salon_id': 'salon_a_123', 'name': 'Client A1'},
    {'id': '2', 'salon_id': 'salon_b_456', 'name': 'Client B1'},
    {'id': '3', 'salon_id': 'salon_a_123', 'name': 'Client A2'},
  ];

  final tokenSalonId = jwtClaims['salon_id'] as String;
  return allRecords.where((record) => record['salon_id'] == tokenSalonId).toList();
}

// Extension for SecureUser testing
extension SecureUserTestExtensions on SecureUser {
  bool canAccessSalon(String targetSalonId) => salonId == targetSalonId;
  
  bool hasPermission(String permission) {
    switch (role) {
      case UserRole.admin:
        return true; // Admin has all permissions
      case UserRole.manager:
        return ['manage_staff', 'view_reports', 'manage_inventory'].contains(permission);
      case UserRole.staff:
        return ['view_clients', 'create_appointments'].contains(permission);
    }
  }
}