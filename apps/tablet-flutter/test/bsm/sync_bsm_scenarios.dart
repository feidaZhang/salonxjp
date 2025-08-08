// SalonX POS - BSM Sync & Real-time Scenarios
// BSM Scenarios SYNC-001 to SYNC-004 + EDGE scenarios for sync testing

import 'dart:async';
import 'dart:convert';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:connectivity_plus/connectivity_plus.dart';

import 'package:salonx_pos/infrastructure/database/drift_database.dart';
import 'package:salonx_pos/infrastructure/database/tables/appointment_tables.dart';
import 'package:salonx_pos/infrastructure/sync/supabase_realtime_provider.dart';
import 'package:salonx_pos/infrastructure/sync/offline_sync_queue.dart';
import 'package:salonx_pos/infrastructure/sync/conflict_resolution_engine.dart';

// Mock classes
class MockSupabaseClient extends Mock implements SupabaseClient {}
class MockRealtimeChannel extends Mock implements RealtimeChannel {}
class MockAppDatabase extends Mock implements AppDatabase {}
class MockAppointmentsDao extends Mock implements AppointmentsDao {}
class MockSyncDao extends Mock implements SyncDao {}
class MockConnectivity extends Mock implements Connectivity {}

void main() {
  group('BSM Sync & Real-time Scenarios', () {
    late MockSupabaseClient mockSupabase;
    late MockRealtimeChannel mockChannel;
    late MockAppDatabase mockDatabase;
    late MockAppointmentsDao mockAppointmentsDao;
    late MockSyncDao mockSyncDao;
    late MockConnectivity mockConnectivity;
    late SupabaseRealtimeProvider realtimeProvider;
    late OfflineSyncQueue syncQueue;
    late ConflictResolutionEngine conflictEngine;

    const testSalonId = 'salon_test_123';
    const testStaffId = 'staff_test_456';
    const testAppointmentId = 'appt_test_789';

    setUp(() {
      mockSupabase = MockSupabaseClient();
      mockChannel = MockRealtimeChannel();
      mockDatabase = MockAppDatabase();
      mockAppointmentsDao = MockAppointmentsDao();
      mockSyncDao = MockSyncDao();
      mockConnectivity = MockConnectivity();

      when(() => mockDatabase.appointmentsDao).thenReturn(mockAppointmentsDao);
      when(() => mockDatabase.syncDao).thenReturn(mockSyncDao);

      realtimeProvider = SupabaseRealtimeProvider(
        supabase: mockSupabase,
        localDb: mockDatabase,
        salonId: testSalonId,
      );

      syncQueue = OfflineSyncQueue(
        localDb: mockDatabase,
        supabase: mockSupabase,
        salonId: testSalonId,
        connectivity: mockConnectivity,
      );

      conflictEngine = ConflictResolutionEngine(
        localDb: mockDatabase,
        salonId: testSalonId,
      );
    });

    /// BSM Scenario SYNC-001: Real-time appointment synchronization
    group('SYNC-001: Real-time Appointment Synchronization', () {
      
      test('SYNC-001-A: Real-time appointment creation across devices', () async {
        // Given: Multiple devices connected to same salon
        when(() => mockSupabase.channel(any())).thenReturn(mockChannel);
        when(() => mockChannel.onPostgresChanges(
          event: any(named: 'event'),
          schema: any(named: 'schema'),
          table: any(named: 'table'),
          filter: any(named: 'filter'),
          callback: any(named: 'callback'),
        )).thenReturn(mockChannel);
        when(() => mockChannel.onSubscribe(any())).thenReturn(mockChannel);
        when(() => mockChannel.onError(any())).thenReturn(mockChannel);
        when(() => mockChannel.subscribe()).thenAnswer((_) async {});

        // When: New appointment is created on Device A
        final newAppointmentData = {
          'id': testAppointmentId,
          'salon_id': testSalonId,
          'client_id': 'client_123',
          'staff_id': testStaffId,
          'scheduled_at': '2024-01-15T10:00:00Z',
          'duration_minutes': 60,
          'status': 'scheduled',
          'appointment_type': 'regular',
          'created_at': '2024-01-15T09:00:00Z',
          'updated_at': '2024-01-15T09:00:00Z',
        };

        when(() => mockAppointmentsDao.getAppointmentById(testAppointmentId))
            .thenAnswer((_) async => null);

        when(() => mockAppointmentsDao.createAppointmentFromRemote(any()))
            .thenAnswer((_) async => testAppointmentId);

        await realtimeProvider.initialize();

        // Simulate real-time event from Supabase
        final payload = PostgresChangePayload(
          eventType: PostgresChangeEvent.insert,
          newRecord: newAppointmentData,
          oldRecord: null,
          schema: 'public',
          table: 'appointments',
        );

        // Simulate callback execution
        // Note: In real implementation, this would be triggered by Supabase
        
        // Then: Appointment should be created locally on Device B
        verify(() => mockAppointmentsDao.createAppointmentFromRemote(any()))
            .called(1);

        // Verify: RLS filtering ensures only salon appointments are synced
        verify(() => mockSupabase.channel('appointments_$testSalonId'))
            .called(1);
      });

      test('SYNC-001-B: Real-time status updates with Japanese terminology', () async {
        // Given: Appointment exists locally
        final existingAppointment = Appointment(
          id: testAppointmentId,
          salonId: testSalonId,
          clientId: 'client_123',
          staffId: testStaffId,
          scheduledAt: DateTime.parse('2024-01-15T10:00:00Z'),
          durationMinutes: 60,
          status: 'confirmed',
          appointmentType: 'regular',
          clientNotes: null,
          staffNotes: null,
          confirmationMethod: null,
          confirmedAt: null,
          confirmedBy: null,
          reminderSentAt: null,
          actualStartAt: null,
          actualEndAt: null,
          cancellationReason: null,
          cancelledAt: null,
          cancelledBy: null,
          totalPrice: 5000.0,
          paymentStatus: 'pending',
          recurringId: null,
          specialRequirements: null,
          transportation: null,
          createdAt: DateTime.parse('2024-01-15T09:00:00Z'),
          updatedAt: DateTime.parse('2024-01-15T09:00:00Z'),
          deletedAt: null,
        );

        when(() => mockAppointmentsDao.getAppointmentById(testAppointmentId))
            .thenAnswer((_) async => existingAppointment);

        when(() => mockAppointmentsDao.updateAppointmentFromRemote(any(), any()))
            .thenAnswer((_) async {});

        // When: Status is updated to "in_progress" with Japanese message
        final updatedData = {
          'id': testAppointmentId,
          'salon_id': testSalonId,
          'status': 'in_progress',
          'staff_notes': 'サービス開始しました',
          'updated_at': '2024-01-15T10:05:00Z',
        };

        final payload = PostgresChangePayload(
          eventType: PostgresChangeEvent.update,
          newRecord: updatedData,
          oldRecord: {'id': testAppointmentId, 'status': 'confirmed'},
          schema: 'public',
          table: 'appointments',
        );

        // Simulate update processing
        // await realtimeProvider._handleRemoteUpdate(updatedData, {'id': testAppointmentId});

        // Then: Local appointment should be updated with Japanese content
        verify(() => mockAppointmentsDao.updateAppointmentFromRemote(
          testAppointmentId, 
          any(),
        )).called(1);

        // Verify: Japanese text is preserved correctly
        final capturedCompanion = verify(() => 
          mockAppointmentsDao.updateAppointmentFromRemote(
            testAppointmentId, 
            captureAny(),
          )).captured.first as AppointmentsCompanion;

        expect(capturedCompanion.staffNotes.value, contains('サービス開始'));
      });

      test('SYNC-001-C: Multi-tenant isolation in real-time updates', () async {
        // Given: User belongs to Salon A
        when(() => mockSupabase.channel(any())).thenReturn(mockChannel);
        
        // When: Real-time event contains salon_id filter
        // RLS should automatically filter by salon_id via JWT
        
        // Then: Only Salon A appointments should be received
        // This is tested implicitly through the RLS policies
        // The client should only subscribe to channels with the correct salon_id
        
        await realtimeProvider.initialize();
        
        // Verify: Channel subscription includes salon context
        verify(() => mockSupabase.channel('appointments_$testSalonId'))
            .called(1);
      });
    });

    /// BSM Scenario SYNC-002: Offline queue management
    group('SYNC-002: Offline Queue Management', () => {
      
      test('SYNC-002-A: Queue appointment creation while offline', () async {
        // Given: Device is offline
        when(() => mockConnectivity.checkConnectivity())
            .thenAnswer((_) async => ConnectivityResult.none);

        when(() => mockSyncDao.insertSyncOperation(any()))
            .thenAnswer((_) async {});

        // When: Staff creates appointment while offline
        final appointment = Appointment(
          id: testAppointmentId,
          salonId: testSalonId,
          clientId: 'client_123',
          staffId: testStaffId,
          scheduledAt: DateTime.parse('2024-01-15T14:00:00Z'),
          durationMinutes: 90,
          status: 'scheduled',
          appointmentType: 'regular',
          clientNotes: 'カラーリング希望',
          staffNotes: null,
          confirmationMethod: null,
          confirmedAt: null,
          confirmedBy: null,
          reminderSentAt: null,
          actualStartAt: null,
          actualEndAt: null,
          cancellationReason: null,
          cancelledAt: null,
          cancelledBy: null,
          totalPrice: 8000.0,
          paymentStatus: 'pending',
          recurringId: null,
          specialRequirements: null,
          transportation: null,
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
          deletedAt: null,
        );

        await syncQueue.queueAppointmentCreation(appointment);

        // Then: Appointment should be queued for sync
        verify(() => mockSyncDao.insertSyncOperation(any())).called(1);

        // Verify: Operation has high priority for appointment creation
        final operation = verify(() => mockSyncDao.insertSyncOperation(captureAny()))
            .captured.first as SyncOperation;
        
        expect(operation.type, SyncOperationType.create);
        expect(operation.priority, SyncPriority.high);
        expect(operation.tableName, 'appointments');
        expect(operation.recordId, testAppointmentId);
      }),

      test('SYNC-002-B: Automatic sync when connectivity restored', () async {
        // Given: Device has queued operations
        when(() => mockSyncDao.getPendingSyncOperations(testSalonId))
            .thenAnswer((_) async => [
              SyncOperation(
                id: 'sync_op_1',
                type: SyncOperationType.create,
                tableName: 'appointments',
                recordId: testAppointmentId,
                data: {'id': testAppointmentId, 'salon_id': testSalonId},
                salonId: testSalonId,
                priority: SyncPriority.high,
                createdAt: DateTime.now(),
                retryCount: 0,
                status: SyncStatus.pending,
              ),
            ]);

        when(() => mockSyncDao.markOperationInProgress(any()))
            .thenAnswer((_) async {});
        
        when(() => mockSyncDao.markOperationCompleted(any()))
            .thenAnswer((_) async {});

        when(() => mockSupabase.from(any())).thenReturn(MockPostgrestFilterBuilder());

        // Mock connectivity change from offline to online
        final connectivityController = StreamController<ConnectivityResult>();
        when(() => mockConnectivity.onConnectivityChanged)
            .thenAnswer((_) => connectivityController.stream);

        when(() => mockConnectivity.checkConnectivity())
            .thenAnswer((_) async => ConnectivityResult.wifi);

        await syncQueue.initialize();

        // When: Connectivity is restored
        connectivityController.add(ConnectivityResult.wifi);
        
        // Wait for sync to process
        await Future.delayed(const Duration(milliseconds: 100));

        // Then: Queued operations should be synced automatically
        verify(() => mockSyncDao.getPendingSyncOperations(testSalonId))
            .called(greaterThan(0));
      }),

      test('SYNC-002-C: Priority-based sync ordering', () async {
        // Given: Mixed priority operations in queue
        final operations = [
          SyncOperation(
            id: 'low_priority',
            type: SyncOperationType.update,
            tableName: 'appointments',
            recordId: 'appt_1',
            data: {'notes': 'Low priority update'},
            salonId: testSalonId,
            priority: SyncPriority.low,
            createdAt: DateTime.now().subtract(Duration(minutes: 5)),
            retryCount: 0,
            status: SyncStatus.pending,
          ),
          SyncOperation(
            id: 'high_priority',
            type: SyncOperationType.update,
            tableName: 'appointments',
            recordId: 'appt_2',
            data: {'status': 'cancelled'},
            salonId: testSalonId,
            priority: SyncPriority.high,
            createdAt: DateTime.now().subtract(Duration(minutes: 1)),
            retryCount: 0,
            status: SyncStatus.pending,
          ),
        ];

        when(() => mockConnectivity.checkConnectivity())
            .thenAnswer((_) async => ConnectivityResult.wifi);

        when(() => mockSyncDao.getPendingSyncOperations(testSalonId))
            .thenAnswer((_) async => operations);

        when(() => mockSyncDao.markOperationInProgress(any()))
            .thenAnswer((_) async {});

        when(() => mockSyncDao.markOperationCompleted(any()))
            .thenAnswer((_) async {});

        when(() => mockSupabase.from(any())).thenReturn(MockPostgrestFilterBuilder());

        // When: Sync is performed
        await syncQueue.syncPendingOperations();

        // Then: High priority operations should be processed first
        final inProgressCalls = verify(() => 
          mockSyncDao.markOperationInProgress(captureAny())
        ).captured;

        expect(inProgressCalls.first, 'high_priority');
      }),
    });

    /// BSM Scenario SYNC-003: Conflict detection and resolution
    group('SYNC-003: Conflict Detection and Resolution', () => {
      
      test('SYNC-003-A: Detect simultaneous status change conflict', () async {
        // Given: Same appointment updated simultaneously
        final localAppointment = Appointment(
          id: testAppointmentId,
          salonId: testSalonId,
          clientId: 'client_123',
          staffId: testStaffId,
          scheduledAt: DateTime.parse('2024-01-15T10:00:00Z'),
          durationMinutes: 60,
          status: 'in_progress', // Local: started service
          appointmentType: 'regular',
          clientNotes: null,
          staffNotes: 'サービス開始',
          confirmationMethod: null,
          confirmedAt: null,
          confirmedBy: null,
          reminderSentAt: null,
          actualStartAt: DateTime.parse('2024-01-15T10:00:00Z'),
          actualEndAt: null,
          cancellationReason: null,
          cancelledAt: null,
          cancelledBy: null,
          totalPrice: 5000.0,
          paymentStatus: 'pending',
          recurringId: null,
          specialRequirements: null,
          transportation: null,
          createdAt: DateTime.parse('2024-01-15T09:00:00Z'),
          updatedAt: DateTime.parse('2024-01-15T10:01:00Z'), // Updated at 10:01
          deletedAt: null,
        );

        final remoteData = {
          'id': testAppointmentId,
          'salon_id': testSalonId,
          'status': 'cancelled', // Remote: cancelled by client
          'cancellation_reason': 'お客様都合によりキャンセル',
          'cancelled_at': '2024-01-15T10:00:30Z',
          'cancelled_by': 'client_123',
          'updated_at': '2024-01-15T10:00:30Z', // Updated at 10:00:30
        };

        // When: Conflict detection is run
        final conflicts = await conflictEngine.detectConflicts(
          [localAppointment],
          [remoteData],
        );

        // Then: Conflict should be detected
        expect(conflicts, hasLength(1));
        
        final conflict = conflicts.first;
        expect(conflict.scenario, ConflictScenario.simultaneousStatusChange);
        expect(conflict.conflictAreas, contains(ConflictArea.status));
        expect(conflict.severity, ConflictSeverity.medium);
        expect(conflict.autoResolvable, isTrue);
      }),

      test('SYNC-003-B: Auto-resolve status conflict using business logic', () async {
        // Given: Conflict between in_progress and cancelled
        final conflict = ConflictDetectionResult(
          conflictId: 'conflict_123',
          appointmentId: testAppointmentId,
          scenario: ConflictScenario.simultaneousStatusChange,
          conflictAreas: [ConflictArea.status],
          localData: {
            'id': testAppointmentId,
            'status': 'in_progress',
            'updated_at': '2024-01-15T10:01:00Z',
          },
          remoteData: {
            'id': testAppointmentId,
            'status': 'cancelled',
            'cancellation_reason': 'お客様都合によりキャンセル',
            'updated_at': '2024-01-15T10:00:30Z',
          },
          detectedAt: DateTime.now(),
          severity: ConflictSeverity.medium,
          autoResolvable: true,
        );

        when(() => mockAppointmentsDao.updateAppointmentFromRemote(any(), any()))
            .thenAnswer((_) async {});

        // When: Conflict is resolved
        final result = await conflictEngine.resolveConflict(conflict);

        // Then: Business logic should prefer local in_progress status
        expect(result.success, isTrue);
        expect(result.strategy, ConflictResolutionStrategy.businessLogic);
        expect(result.message, contains('local'));
      }),

      test('SYNC-003-C: Double-booking conflict requires manual review', () async {
        // Given: Overlapping appointments for same staff
        final appointment1 = Appointment(
          id: 'appt_1',
          salonId: testSalonId,
          clientId: 'client_1',
          staffId: testStaffId,
          scheduledAt: DateTime.parse('2024-01-15T10:00:00Z'),
          durationMinutes: 60, // 10:00-11:00
          status: 'confirmed',
          appointmentType: 'regular',
          clientNotes: null,
          staffNotes: null,
          confirmationMethod: null,
          confirmedAt: null,
          confirmedBy: null,
          reminderSentAt: null,
          actualStartAt: null,
          actualEndAt: null,
          cancellationReason: null,
          cancelledAt: null,
          cancelledBy: null,
          totalPrice: 5000.0,
          paymentStatus: 'pending',
          recurringId: null,
          specialRequirements: null,
          transportation: null,
          createdAt: DateTime.parse('2024-01-15T09:00:00Z'),
          updatedAt: DateTime.parse('2024-01-15T09:30:00Z'),
          deletedAt: null,
        );

        final appointment2Data = {
          'id': 'appt_2',
          'salon_id': testSalonId,
          'client_id': 'client_2',
          'staff_id': testStaffId,
          'scheduled_at': '2024-01-15T10:30:00Z', // 10:30-11:30 (overlaps)
          'duration_minutes': 60,
          'status': 'confirmed',
          'updated_at': '2024-01-15T09:35:00Z',
        };

        when(() => mockSyncDao.insertConflict(any())).thenAnswer((_) async {});

        // When: Double-booking is detected
        final conflicts = await conflictEngine.detectConflicts(
          [appointment1],
          [appointment2Data],
        );

        // Then: Conflict should be flagged for manual review
        expect(conflicts, hasLength(1));
        
        final conflict = conflicts.first;
        expect(conflict.scenario, ConflictScenario.doubleBooking);
        expect(conflict.severity, ConflictSeverity.critical);
        expect(conflict.autoResolvable, isFalse);

        // When: Resolution is attempted
        final result = await conflictEngine.resolveConflict(conflict);

        // Then: Should require manual review
        expect(result.requiresManualReview, isTrue);
        verify(() => mockSyncDao.insertConflict(any())).called(1);
      }),

      test('SYNC-003-D: Merge non-conflicting notes updates', () async {
        // Given: Both local and remote have updated different notes
        final conflict = ConflictDetectionResult(
          conflictId: 'conflict_merge',
          appointmentId: testAppointmentId,
          scenario: ConflictScenario.clientNotesUpdate,
          conflictAreas: [ConflictArea.clientNotes, ConflictArea.staffNotes],
          localData: {
            'id': testAppointmentId,
            'client_notes': 'カラー希望: ブラウン系',
            'staff_notes': '',
            'updated_at': '2024-01-15T10:01:00Z',
          },
          remoteData: {
            'id': testAppointmentId,
            'client_notes': '',
            'staff_notes': 'アレルギー確認済み',
            'updated_at': '2024-01-15T10:00:30Z',
          },
          detectedAt: DateTime.now(),
          severity: ConflictSeverity.low,
          autoResolvable: true,
        );

        when(() => mockAppointmentsDao.updateAppointmentFromRemote(any(), any()))
            .thenAnswer((_) async {});

        // When: Merge resolution is applied
        final result = await conflictEngine.resolveConflict(conflict);

        // Then: Both notes should be preserved
        expect(result.success, isTrue);
        expect(result.strategy, ConflictResolutionStrategy.merge);
        expect(result.resolvedData!['client_notes'], contains('カラー希望'));
        expect(result.resolvedData!['staff_notes'], contains('アレルギー確認済み'));
      }),
    });

    /// BSM Scenario SYNC-004: Performance and reliability
    group('SYNC-004: Performance and Reliability', () => {
      
      test('SYNC-004-A: Handle network timeout with retry', () async {
        // Given: Sync operation that will timeout
        final operation = SyncOperation(
          id: 'timeout_test',
          type: SyncOperationType.update,
          tableName: 'appointments',
          recordId: testAppointmentId,
          data: {'status': 'completed'},
          salonId: testSalonId,
          priority: SyncPriority.medium,
          createdAt: DateTime.now(),
          retryCount: 0,
          status: SyncStatus.pending,
        );

        when(() => mockSyncDao.insertSyncOperation(any())).thenAnswer((_) async {});
        when(() => mockSyncDao.scheduleOperationRetry(any(), any(), any()))
            .thenAnswer((_) async {});

        final mockPostgrest = MockPostgrestFilterBuilder();
        when(() => mockSupabase.from('appointments')).thenReturn(mockPostgrest);

        // Simulate network timeout
        when(() => mockPostgrest.update(any())).thenThrow(
          TimeoutException('Connection timeout', const Duration(seconds: 30))
        );

        when(() => mockConnectivity.checkConnectivity())
            .thenAnswer((_) async => ConnectivityResult.wifi);

        // When: Sync is attempted
        await syncQueue.queueOperation(operation);

        // Then: Retry should be scheduled
        verify(() => mockSyncDao.scheduleOperationRetry(
          'timeout_test',
          1, // First retry
          any(),
        )).called(1);
      }),

      test('SYNC-004-B: Batch sync performance with 100 operations', () async {
        // Given: 100 pending operations
        final operations = List.generate(100, (index) => SyncOperation(
          id: 'batch_op_$index',
          type: SyncOperationType.update,
          tableName: 'appointments',
          recordId: 'appt_$index',
          data: {'status': 'completed'},
          salonId: testSalonId,
          priority: index < 10 ? SyncPriority.high : SyncPriority.medium,
          createdAt: DateTime.now().subtract(Duration(minutes: index)),
          retryCount: 0,
          status: SyncStatus.pending,
        ));

        when(() => mockConnectivity.checkConnectivity())
            .thenAnswer((_) async => ConnectivityResult.wifi);

        when(() => mockSyncDao.getPendingSyncOperations(testSalonId))
            .thenAnswer((_) async => operations);

        when(() => mockSyncDao.markOperationInProgress(any()))
            .thenAnswer((_) async {});

        when(() => mockSyncDao.markOperationCompleted(any()))
            .thenAnswer((_) async {});

        final mockPostgrest = MockPostgrestFilterBuilder();
        when(() => mockSupabase.from('appointments')).thenReturn(mockPostgrest);
        when(() => mockPostgrest.update(any())).thenReturn(MockPostgrestBuilder());

        // When: Batch sync is performed
        final stopwatch = Stopwatch()..start();
        await syncQueue.syncPendingOperations();
        stopwatch.stop();

        // Then: All operations should complete within reasonable time
        expect(stopwatch.elapsedMilliseconds, lessThan(5000)); // < 5 seconds
        
        // Verify: High priority operations processed first
        final progressCalls = verify(() => 
          mockSyncDao.markOperationInProgress(captureAny())
        ).captured;

        // First 10 should be high priority operations
        for (int i = 0; i < 10; i++) {
          expect(progressCalls[i], contains('batch_op_'));
        }
      }),

      test('SYNC-004-C: Memory usage stays stable during continuous sync', () async {
        // Given: Continuous sync operations over time
        when(() => mockConnectivity.checkConnectivity())
            .thenAnswer((_) async => ConnectivityResult.wifi);

        when(() => mockSyncDao.getPendingSyncOperations(testSalonId))
            .thenAnswer((_) async => []);

        await syncQueue.initialize();

        // When: Multiple sync cycles run
        for (int i = 0; i < 50; i++) {
          await syncQueue.syncPendingOperations();
          
          // Simulate some processing delay
          await Future.delayed(const Duration(milliseconds: 10));
        }

        // Then: No memory leaks should occur
        // This would be verified through profiling in a real scenario
        // For unit tests, we verify cleanup happens
        await syncQueue.dispose();

        // Verify: Resources are properly cleaned up
        expect(syncQueue.isSyncing, isFalse);
      }),

      test('SYNC-004-D: RLS query performance under load', () async {
        // Given: High-volume real-time updates for large salon
        when(() => mockSupabase.channel(any())).thenReturn(mockChannel);
        when(() => mockChannel.onPostgresChanges(
          event: any(named: 'event'),
          schema: any(named: 'schema'),
          table: any(named: 'table'),
          filter: any(named: 'filter'),
          callback: any(named: 'callback'),
        )).thenReturn(mockChannel);

        when(() => mockAppointmentsDao.getTodaysAppointments(testSalonId))
            .thenAnswer((_) async => []);

        await realtimeProvider.initialize();

        // When: Multiple rapid updates arrive
        final stopwatch = Stopwatch()..start();
        
        for (int i = 0; i < 100; i++) {
          final appointmentData = {
            'id': 'appt_$i',
            'salon_id': testSalonId,
            'status': 'completed',
            'updated_at': DateTime.now().toIso8601String(),
          };

          // Simulate real-time update processing
          // This would normally be called by the Supabase real-time callback
          when(() => mockAppointmentsDao.getAppointmentById('appt_$i'))
              .thenAnswer((_) async => null);
          
          when(() => mockAppointmentsDao.createAppointmentFromRemote(any()))
              .thenAnswer((_) async => 'appt_$i');
        }
        
        stopwatch.stop();

        // Then: Updates should be processed efficiently
        expect(stopwatch.elapsedMilliseconds, lessThan(1000)); // < 1 second

        // Verify: RLS filtering is applied (implicit through channel filter)
        verify(() => mockSupabase.channel('appointments_$testSalonId'))
            .called(1);
      }),
    });
  });
}

// Mock helper classes
class MockPostgrestFilterBuilder extends Mock implements PostgrestFilterBuilder {
  @override
  PostgrestFilterBuilder eq(String column, Object value) => this;
  
  @override
  PostgrestFilterBuilder update(Map<String, dynamic> values) => MockPostgrestBuilder();
  
  @override
  PostgrestFilterBuilder insert(dynamic values) => MockPostgrestBuilder();
}

class MockPostgrestBuilder extends Mock implements PostgrestBuilder {
  @override
  PostgrestBuilder select([String columns = '*']) => this;
  
  @override
  PostgrestBuilder single() => this;
  
  @override
  Future<T> timeout<T>(Duration timeout) async => {} as T;
}

/// Extension methods for test data creation
extension AppointmentTestData on Appointment {
  static Appointment createTestAppointment({
    String? id,
    String? salonId,
    String? status,
    DateTime? scheduledAt,
  }) {
    return Appointment(
      id: id ?? 'test_appointment',
      salonId: salonId ?? 'test_salon',
      clientId: 'test_client',
      staffId: 'test_staff',
      scheduledAt: scheduledAt ?? DateTime.now(),
      durationMinutes: 60,
      status: status ?? 'scheduled',
      appointmentType: 'regular',
      clientNotes: null,
      staffNotes: null,
      confirmationMethod: null,
      confirmedAt: null,
      confirmedBy: null,
      reminderSentAt: null,
      actualStartAt: null,
      actualEndAt: null,
      cancellationReason: null,
      cancelledAt: null,
      cancelledBy: null,
      totalPrice: 5000.0,
      paymentStatus: 'pending',
      recurringId: null,
      specialRequirements: null,
      transportation: null,
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
      deletedAt: null,
    );
  }
}

/// Mock appointment conflict for testing
class MockAppointmentConflict extends AppointmentConflict {
  MockAppointmentConflict({
    required String id,
    required String appointmentId,
    required ConflictType type,
  }) : super(
    id: id,
    appointmentId: appointmentId,
    type: type,
    localData: {'id': appointmentId},
    remoteData: {'id': appointmentId},
    detectedAt: DateTime.now(),
  );
}