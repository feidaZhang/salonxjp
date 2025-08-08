// SalonX POS - Real-time Appointments Provider
// Riverpod integration for Supabase real-time appointment synchronization

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../infrastructure/database/drift_database.dart';
import '../../../infrastructure/database/tables/appointment_tables.dart';
import '../../../infrastructure/sync/supabase_realtime_provider.dart';
import '../../../infrastructure/sync/offline_sync_queue.dart';
import '../../../infrastructure/sync/conflict_resolution_engine.dart';
import '../../auth/providers/auth_provider.dart';

/// Supabase client provider
final supabaseClientProvider = Provider<SupabaseClient>((ref) {
  return Supabase.instance.client;
});

/// Local database provider
final localDatabaseProvider = Provider<AppDatabase>((ref) {
  return AppDatabase();
});

/// Real-time provider for appointments sync
final realtimeProviderProvider = Provider.autoDispose<SupabaseRealtimeProvider>((ref) {
  final supabase = ref.watch(supabaseClientProvider);
  final database = ref.watch(localDatabaseProvider);
  final authState = ref.watch(authStateProvider);

  return authState.when(
    data: (user) {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }

      final provider = SupabaseRealtimeProvider(
        supabase: supabase,
        localDb: database,
        salonId: user!.salonId,
      );

      // Initialize and cleanup
      ref.onDispose(() => provider.dispose());
      provider.initialize();

      return provider;
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

/// Offline sync queue provider
final syncQueueProvider = Provider.autoDispose<OfflineSyncQueue>((ref) {
  final supabase = ref.watch(supabaseClientProvider);
  final database = ref.watch(localDatabaseProvider);
  final authState = ref.watch(authStateProvider);

  return authState.when(
    data: (user) {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }

      final queue = OfflineSyncQueue(
        localDb: database,
        supabase: supabase,
        salonId: user!.salonId,
      );

      // Initialize and cleanup
      ref.onDispose(() => queue.dispose());
      queue.initialize();

      return queue;
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

/// Conflict resolution engine provider
final conflictEngineProvider = Provider.autoDispose<ConflictResolutionEngine>((ref) {
  final database = ref.watch(localDatabaseProvider);
  final authState = ref.watch(authStateProvider);

  return authState.when(
    data: (user) {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }

      return ConflictResolutionEngine(
        localDb: database,
        salonId: user!.salonId,
      );
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

/// Real-time appointments stream provider
final realTimeAppointmentsProvider = StreamProvider.autoDispose<List<Appointment>>((ref) {
  final realtimeProvider = ref.watch(realtimeProviderProvider);
  final database = ref.watch(localDatabaseProvider);
  final authState = ref.watch(authStateProvider);

  return authState.when(
    data: (user) {
      if (user?.salonId == null) {
        return Stream.error('No salon context available');
      }

      // Combine real-time updates with local database stream
      return database.appointmentsDao
          .watchTodaysAppointments(user.salonId)
          .asyncMap((appointments) async {
        // Ensure real-time provider is connected
        if (!realtimeProvider.isConnected) {
          await realtimeProvider.initialize();
        }
        return appointments;
      });
    },
    loading: () => Stream.error('Authentication loading'),
    error: (error, stack) => Stream.error('Authentication error: $error'),
  );
});

/// Sync events stream provider
final syncEventsProvider = StreamProvider.autoDispose<AppointmentSyncEvent>((ref) {
  final realtimeProvider = ref.watch(realtimeProviderProvider);
  return realtimeProvider.syncEventsStream;
});

/// Sync queue events stream provider
final syncQueueEventsProvider = StreamProvider.autoDispose<SyncQueueEvent>((ref) {
  final syncQueue = ref.watch(syncQueueProvider);
  return syncQueue.eventStream;
});

/// Sync status provider
final syncStatusProvider = Provider.autoDispose<SyncStatus>((ref) {
  final syncQueue = ref.watch(syncQueueProvider);
  final realtimeProvider = ref.watch(realtimeProviderProvider);

  return SyncStatus(
    isOnline: realtimeProvider.isConnected,
    isSyncing: syncQueue.isSyncing,
    pendingOperations: syncQueue.pendingOperationsCount,
    operationCounts: syncQueue.operationCounts,
  );
});

/// Appointments controller for CRUD operations with real-time sync
final appointmentsControllerProvider = StateNotifierProvider.autoDispose<
    AppointmentsController, AppointmentsControllerState>((ref) {
  final database = ref.watch(localDatabaseProvider);
  final syncQueue = ref.watch(syncQueueProvider);
  final authState = ref.watch(authStateProvider);

  return authState.when(
    data: (user) {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }

      return AppointmentsController(
        database: database,
        syncQueue: syncQueue,
        salonId: user!.salonId,
      );
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

/// Today's appointments with real-time updates
final todaysAppointmentsProvider = StreamProvider.autoDispose<List<AppointmentInfo>>((ref) {
  final realTimeAppointments = ref.watch(realTimeAppointmentsProvider);

  return realTimeAppointments.when(
    data: (appointments) {
      return Stream.value(appointments.map((appointment) => AppointmentInfo(
        id: appointment.id,
        clientName: '${appointment.clientId} 様', // Add honorific
        staffName: appointment.staffId, // Would be resolved with join
        scheduledTime: appointment.scheduledAt,
        serviceName: 'サービス', // Would be resolved from services
        status: appointment.status,
        duration: Duration(minutes: appointment.durationMinutes),
        price: appointment.totalPrice,
      )).toList());
    },
    loading: () => const Stream.empty(),
    error: (error, stack) => Stream.error(error),
  );
});

/// Appointment conflicts provider
final appointmentConflictsProvider = FutureProvider.autoDispose<List<AppointmentConflict>>((ref) async {
  final database = ref.watch(localDatabaseProvider);
  final authState = ref.watch(authStateProvider);

  return authState.when(
    data: (user) async {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }

      return await database.syncDao.getPendingConflicts(user.salonId);
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

/// Manual conflict resolution controller
final conflictResolutionControllerProvider = StateNotifierProvider.autoDispose<
    ConflictResolutionController, ConflictResolutionState>((ref) {
  final conflictEngine = ref.watch(conflictEngineProvider);
  final database = ref.watch(localDatabaseProvider);

  return ConflictResolutionController(
    conflictEngine: conflictEngine,
    database: database,
  );
});

/// Appointments controller state notifier
class AppointmentsController extends StateNotifier<AppointmentsControllerState> {
  final AppDatabase _database;
  final OfflineSyncQueue _syncQueue;
  final String _salonId;

  AppointmentsController({
    required AppDatabase database,
    required OfflineSyncQueue syncQueue,
    required String salonId,
  }) : _database = database,
       _syncQueue = syncQueue,
       _salonId = salonId,
       super(const AppointmentsControllerState());

  /// Create new appointment
  Future<void> createAppointment(AppointmentsCompanion appointment) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      // Create locally first for immediate UI feedback
      final appointmentId = await _database.appointmentsDao
          .createAppointment(appointment);

      // Queue for sync to Supabase
      final createdAppointment = await _database.appointmentsDao
          .getAppointmentById(appointmentId);
      
      if (createdAppointment != null) {
        await _syncQueue.queueAppointmentCreation(createdAppointment);
      }

      state = state.copyWith(
        isLoading: false,
        lastCreatedId: appointmentId,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Update appointment
  Future<void> updateAppointment(String appointmentId, AppointmentsCompanion updates) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      // Update locally first
      await _database.appointmentsDao.updateAppointment(appointmentId, updates);

      // Queue for sync
      final updatedAppointment = await _database.appointmentsDao
          .getAppointmentById(appointmentId);
      
      if (updatedAppointment != null) {
        await _syncQueue.queueAppointmentUpdate(updatedAppointment);
      }

      state = state.copyWith(isLoading: false);
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Update appointment status (high priority sync)
  Future<void> updateAppointmentStatus(String appointmentId, String status) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      // Update locally first
      await _database.appointmentsDao.updateAppointment(
        appointmentId,
        AppointmentsCompanion(
          status: Value(status),
          updatedAt: Value(DateTime.now()),
        ),
      );

      // Queue for high-priority sync
      await _syncQueue.queueStatusUpdate(appointmentId, status);

      state = state.copyWith(isLoading: false);
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Cancel appointment
  Future<void> cancelAppointment(String appointmentId, String reason) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      // Cancel locally
      await _database.appointmentsDao.cancelAppointment(
        appointmentId,
        reason,
        'current_user', // Would get from auth context
      );

      // Queue for sync
      await _syncQueue.queueStatusUpdate(appointmentId, 'cancelled');

      state = state.copyWith(isLoading: false);
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Delete appointment
  Future<void> deleteAppointment(String appointmentId) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      // Soft delete locally
      await _database.appointmentsDao.updateAppointment(
        appointmentId,
        AppointmentsCompanion(
          deletedAt: Value(DateTime.now()),
          updatedAt: Value(DateTime.now()),
        ),
      );

      // Queue for sync
      await _syncQueue.queueAppointmentDeletion(appointmentId);

      state = state.copyWith(isLoading: false);
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Force sync all pending operations
  Future<void> forceSyncAll() async {
    try {
      await _syncQueue.forceSyncAll();
    } catch (e) {
      state = state.copyWith(error: 'Sync failed: $e');
    }
  }
}

/// Conflict resolution controller
class ConflictResolutionController extends StateNotifier<ConflictResolutionState> {
  final ConflictResolutionEngine _conflictEngine;
  final AppDatabase _database;

  ConflictResolutionController({
    required ConflictResolutionEngine conflictEngine,
    required AppDatabase database,
  }) : _conflictEngine = conflictEngine,
       _database = database,
       super(const ConflictResolutionState());

  /// Resolve conflict manually
  Future<void> resolveConflict(
    String conflictId,
    ConflictResolutionStrategy strategy, {
    Map<String, dynamic>? customData,
  }) async {
    state = state.copyWith(isResolving: true, error: null);

    try {
      final conflict = await _database.syncDao.getConflictById(conflictId);
      if (conflict == null) {
        throw Exception('Conflict not found');
      }

      // Create detection result from stored conflict
      final detectionResult = ConflictDetectionResult(
        conflictId: conflict.id,
        appointmentId: conflict.appointmentId,
        scenario: _mapConflictTypeToScenario(conflict.type),
        conflictAreas: [ConflictArea.status], // Would be parsed from stored data
        localData: conflict.localData,
        remoteData: conflict.remoteData,
        detectedAt: conflict.detectedAt,
        severity: ConflictSeverity.medium,
        autoResolvable: false,
      );

      final result = await _conflictEngine.resolveConflict(detectionResult);
      
      if (result.success) {
        // Mark conflict as resolved in database
        await _database.syncDao.markConflictResolved(
          conflictId,
          strategy.toString(),
          result.resolvedData ?? {},
        );

        state = state.copyWith(
          isResolving: false,
          resolvedConflictId: conflictId,
        );
      } else {
        throw Exception(result.message);
      }
    } catch (e) {
      state = state.copyWith(
        isResolving: false,
        error: e.toString(),
      );
    }
  }

  ConflictScenario _mapConflictTypeToScenario(ConflictType type) {
    switch (type) {
      case ConflictType.doubleBooking:
        return ConflictScenario.doubleBooking;
      case ConflictType.dataConflict:
        return ConflictScenario.simultaneousStatusChange;
      case ConflictType.staffUnavailable:
        return ConflictScenario.staffReassignment;
      case ConflictType.timeSlotConflict:
        return ConflictScenario.timeRescheduling;
    }
  }
}

/// Controller states
class AppointmentsControllerState {
  final bool isLoading;
  final String? error;
  final String? lastCreatedId;

  const AppointmentsControllerState({
    this.isLoading = false,
    this.error,
    this.lastCreatedId,
  });

  AppointmentsControllerState copyWith({
    bool? isLoading,
    String? error,
    String? lastCreatedId,
  }) {
    return AppointmentsControllerState(
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      lastCreatedId: lastCreatedId ?? this.lastCreatedId,
    );
  }
}

class ConflictResolutionState {
  final bool isResolving;
  final String? error;
  final String? resolvedConflictId;

  const ConflictResolutionState({
    this.isResolving = false,
    this.error,
    this.resolvedConflictId,
  });

  ConflictResolutionState copyWith({
    bool? isResolving,
    String? error,
    String? resolvedConflictId,
  }) {
    return ConflictResolutionState(
      isResolving: isResolving ?? this.isResolving,
      error: error,
      resolvedConflictId: resolvedConflictId ?? this.resolvedConflictId,
    );
  }
}

/// Sync status data class
class SyncStatus {
  final bool isOnline;
  final bool isSyncing;
  final int pendingOperations;
  final Map<SyncOperationType, int> operationCounts;

  const SyncStatus({
    required this.isOnline,
    required this.isSyncing,
    required this.pendingOperations,
    required this.operationCounts,
  });

  bool get hasIssues => !isOnline || pendingOperations > 10;
  
  String get statusMessage {
    if (!isOnline) return 'オフライン';
    if (isSyncing) return '同期中...';
    if (pendingOperations > 0) return '同期待ち: $pendingOperations件';
    return '同期完了';
  }
}

/// Appointment info for UI display
class AppointmentInfo {
  final String id;
  final String clientName;
  final String staffName;
  final DateTime scheduledTime;
  final String serviceName;
  final String status;
  final Duration duration;
  final double price;

  const AppointmentInfo({
    required this.id,
    required this.clientName,
    required this.staffName,
    required this.scheduledTime,
    required this.serviceName,
    required this.status,
    required this.duration,
    required this.price,
  });

  String get statusDisplayName {
    switch (status) {
      case 'scheduled':
        return '予約済み';
      case 'confirmed':
        return '確認済み';
      case 'in_progress':
        return '施術中';
      case 'completed':
        return '完了';
      case 'cancelled':
        return 'キャンセル';
      case 'no_show':
        return '来店なし';
      default:
        return status;
    }
  }

  String get formattedTime {
    return '${scheduledTime.hour.toString().padLeft(2, '0')}:'
           '${scheduledTime.minute.toString().padLeft(2, '0')}';
  }

  String get formattedPrice {
    return '¥${price.toInt().toString().replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), 
      (Match m) => '${m[1]},',
    )}';
  }
}