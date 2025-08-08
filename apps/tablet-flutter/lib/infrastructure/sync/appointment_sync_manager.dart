// SalonX Real-time Appointment Synchronization Manager
// Handles bi-directional sync between local Drift DB and Supabase with conflict resolution

import 'dart:async';
import 'dart:convert';
import 'package:drift/drift.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../database/drift_database.dart';
import '../database/tables/appointment_tables.dart';

/// Real-time appointment synchronization with conflict detection and resolution
class AppointmentSyncManager {
  static const String _channelName = 'appointment_sync';
  static const int _syncTimeoutSeconds = 30;
  static const int _maxRetryAttempts = 3;
  static const Duration _conflictDetectionWindow = Duration(seconds: 5);
  
  final AppDatabase _localDb;
  final SupabaseClient _supabase;
  final String _salonId;
  
  RealtimeChannel? _realtimeChannel;
  StreamSubscription? _appointmentSubscription;
  Timer? _conflictDetectionTimer;
  
  // Sync state management
  final Map<String, DateTime> _lastSyncAttempts = {};
  final Set<String> _syncingAppointments = {};
  final List<AppointmentConflict> _pendingConflicts = [];

  AppointmentSyncManager({
    required AppDatabase localDb,
    required SupabaseClient supabase,
    required String salonId,
  }) : _localDb = localDb,
       _supabase = supabase,
       _salonId = salonId;

  /// Initialize real-time synchronization
  Future<void> initialize() async {
    await _setupRealtimeChannel();
    await _setupLocalChangeListeners();
    await _startConflictDetection();
    
    // Initial sync on startup
    await performInitialSync();
  }

  /// Setup Supabase real-time channel with automatic salon filtering via RLS
  Future<void> _setupRealtimeChannel() async {
    _realtimeChannel = _supabase.channel('${_channelName}_$_salonId')
      ..onPostgresChanges(
        event: PostgresChangeEvent.all,
        schema: 'public',
        table: 'appointments',
        callback: _handleRemoteAppointmentChange,
      )
      ..onPostgresChanges(
        event: PostgresChangeEvent.all,
        schema: 'public', 
        table: 'appointment_services',
        callback: _handleRemoteServiceChange,
      )
      ..subscribe();
  }

  /// Handle incoming changes from Supabase (RLS ensures salon isolation)
  Future<void> _handleRemoteAppointmentChange(PostgresChangePayload payload) async {
    try {
      final appointmentId = payload.newRecord?['id'] ?? payload.oldRecord?['id'];
      if (appointmentId == null) return;

      // Skip if we're currently syncing this appointment
      if (_syncingAppointments.contains(appointmentId)) return;

      switch (payload.eventType) {
        case PostgresChangeEvent.insert:
          await _handleRemoteInsert(payload.newRecord!);
          break;
        case PostgresChangeEvent.update:
          await _handleRemoteUpdate(payload.newRecord!, payload.oldRecord!);
          break;
        case PostgresChangeEvent.delete:
          await _handleRemoteDelete(payload.oldRecord!);
          break;
      }
    } catch (e) {
      _logError('Failed to handle remote appointment change', e, payload);
    }
  }

  /// Handle remote appointment insertions
  Future<void> _handleRemoteInsert(Map<String, dynamic> remoteData) async {
    final appointmentId = remoteData['id'] as String;
    
    // Check if appointment already exists locally
    final localAppointment = await _localDb.appointmentsDao
        .getAppointmentById(appointmentId);
    
    if (localAppointment != null) {
      // Conflict: appointment exists locally but was inserted remotely
      await _detectAndResolveConflict(appointmentId, localAppointment, remoteData);
      return;
    }

    // Insert new appointment locally
    await _localDb.appointmentsDao.insertAppointmentFromRemote(remoteData);
    _logSync('Inserted remote appointment', appointmentId);
  }

  /// Handle remote appointment updates with conflict detection
  Future<void> _handleRemoteUpdate(
    Map<String, dynamic> remoteData, 
    Map<String, dynamic> oldRemoteData
  ) async {
    final appointmentId = remoteData['id'] as String;
    
    final localAppointment = await _localDb.appointmentsDao
        .getAppointmentById(appointmentId);
    
    if (localAppointment == null) {
      // Appointment doesn't exist locally, treat as insert
      await _handleRemoteInsert(remoteData);
      return;
    }

    // Check for conflicts based on updated_at timestamps
    final remoteUpdatedAt = DateTime.parse(remoteData['updated_at']);
    final localUpdatedAt = localAppointment.updatedAt;
    
    if (localUpdatedAt.isAfter(remoteUpdatedAt.add(_conflictDetectionWindow))) {
      // Local version is newer - potential conflict
      await _detectAndResolveConflict(appointmentId, localAppointment, remoteData);
      return;
    }

    // Apply remote update locally
    await _localDb.appointmentsDao.updateAppointmentFromRemote(remoteData);
    _logSync('Updated appointment from remote', appointmentId);
  }

  /// Handle remote appointment deletions
  Future<void> _handleRemoteDelete(Map<String, dynamic> remoteData) async {
    final appointmentId = remoteData['id'] as String;
    
    await _localDb.appointmentsDao.softDeleteAppointment(appointmentId);
    _logSync('Deleted appointment from remote', appointmentId);
  }

  /// Setup listeners for local database changes
  Future<void> _setupLocalChangeListeners() async {
    // Watch for local appointment changes
    _appointmentSubscription = _localDb.appointmentsDao
        .watchLocalChanges(_salonId)
        .listen(_handleLocalAppointmentChange);
  }

  /// Handle local appointment changes and sync to Supabase
  Future<void> _handleLocalAppointmentChange(LocalChangeEvent event) async {
    if (_syncingAppointments.contains(event.recordId)) return;

    try {
      _syncingAppointments.add(event.recordId);
      
      switch (event.type) {
        case LocalChangeType.insert:
          await _syncLocalInsert(event.recordId, event.data);
          break;
        case LocalChangeType.update:
          await _syncLocalUpdate(event.recordId, event.data);
          break;
        case LocalChangeType.delete:
          await _syncLocalDelete(event.recordId);
          break;
      }
    } catch (e) {
      _logError('Failed to sync local change', e, event);
      await _queueForRetry(event);
    } finally {
      _syncingAppointments.remove(event.recordId);
    }
  }

  /// Sync local insert to Supabase
  Future<void> _syncLocalInsert(String appointmentId, Map<String, dynamic> data) async {
    // Check for double-booking conflicts before inserting
    final conflicts = await _checkForDoubleBooking(data);
    if (conflicts.isNotEmpty) {
      await _handleDoubleBookingConflict(appointmentId, conflicts);
      return;
    }

    final response = await _supabase
        .from('appointments')
        .insert(data)
        .select()
        .single()
        .timeout(Duration(seconds: _syncTimeoutSeconds));

    _logSync('Synced local insert to remote', appointmentId);
  }

  /// Sync local update to Supabase
  Future<void> _syncLocalUpdate(String appointmentId, Map<String, dynamic> data) async {
    await _supabase
        .from('appointments')
        .update(data)
        .eq('id', appointmentId)
        .timeout(Duration(seconds: _syncTimeoutSeconds));

    _logSync('Synced local update to remote', appointmentId);
  }

  /// Sync local delete to Supabase
  Future<void> _syncLocalDelete(String appointmentId) async {
    await _supabase
        .from('appointments')
        .update({'deleted_at': DateTime.now().toIso8601String()})
        .eq('id', appointmentId)
        .timeout(Duration(seconds: _syncTimeoutSeconds));

    _logSync('Synced local delete to remote', appointmentId);
  }

  /// Detect and resolve appointment conflicts
  Future<void> _detectAndResolveConflict(
    String appointmentId,
    Appointment localAppointment,
    Map<String, dynamic> remoteData,
  ) async {
    final conflict = AppointmentConflict(
      id: '${appointmentId}_${DateTime.now().millisecondsSinceEpoch}',
      appointmentId: appointmentId,
      type: ConflictType.dataConflict,
      localData: localAppointment.toJson(),
      remoteData: remoteData,
      detectedAt: DateTime.now(),
    );

    _pendingConflicts.add(conflict);
    
    // Auto-resolve based on conflict resolution strategy
    await _resolveConflict(conflict);
  }

  /// Resolve appointment conflicts using last-write-wins with business logic
  Future<void> _resolveConflict(AppointmentConflict conflict) async {
    final strategy = await _determineResolutionStrategy(conflict);
    
    switch (strategy) {
      case ConflictResolutionStrategy.useLocal:
        await _applyLocalToRemote(conflict);
        break;
      case ConflictResolutionStrategy.useRemote:
        await _applyRemoteToLocal(conflict);
        break;
      case ConflictResolutionStrategy.merge:
        await _mergeConflict(conflict);
        break;
      case ConflictResolutionStrategy.manualReview:
        await _flagForManualReview(conflict);
        break;
    }

    _pendingConflicts.remove(conflict);
  }

  /// Determine conflict resolution strategy based on business rules
  Future<ConflictResolutionStrategy> _determineResolutionStrategy(
    AppointmentConflict conflict
  ) async {
    final local = conflict.localData;
    final remote = conflict.remoteData;

    // If appointment is cancelled/completed, prefer that state
    if (remote['status'] == 'cancelled' || remote['status'] == 'completed') {
      return ConflictResolutionStrategy.useRemote;
    }

    if (local['status'] == 'cancelled' || local['status'] == 'completed') {
      return ConflictResolutionStrategy.useLocal;
    }

    // If times conflict, require manual review
    if (local['scheduled_at'] != remote['scheduled_at']) {
      return ConflictResolutionStrategy.manualReview;
    }

    // Use most recent timestamp for other changes
    final localUpdated = DateTime.parse(local['updated_at']);
    final remoteUpdated = DateTime.parse(remote['updated_at']);
    
    return localUpdated.isAfter(remoteUpdated) 
        ? ConflictResolutionStrategy.useLocal 
        : ConflictResolutionStrategy.useRemote;
  }

  /// Check for double-booking conflicts
  Future<List<AppointmentConflict>> _checkForDoubleBooking(
    Map<String, dynamic> appointmentData
  ) async {
    final staffId = appointmentData['staff_id'] as String;
    final scheduledAt = DateTime.parse(appointmentData['scheduled_at']);
    final duration = appointmentData['duration_minutes'] as int;
    final endTime = scheduledAt.add(Duration(minutes: duration));

    // Query both local and remote for conflicts
    final localConflicts = await _localDb.appointmentsDao
        .getConflictingAppointments(staffId, scheduledAt, endTime);
    
    final remoteConflicts = await _supabase
        .from('appointments')
        .select('*')
        .eq('staff_id', staffId)
        .eq('salon_id', _salonId)
        .lt('scheduled_at', endTime.toIso8601String())
        .gte('scheduled_at', scheduledAt.toIso8601String())
        .neq('status', 'cancelled')
        .neq('status', 'no_show');

    return _buildConflictList(localConflicts, remoteConflicts.data ?? []);
  }

  /// Handle double-booking conflicts
  Future<void> _handleDoubleBookingConflict(
    String appointmentId,
    List<AppointmentConflict> conflicts,
  ) async {
    final conflict = AppointmentConflict(
      id: '${appointmentId}_double_booking_${DateTime.now().millisecondsSinceEpoch}',
      appointmentId: appointmentId,
      type: ConflictType.doubleBooking,
      conflictingAppointments: conflicts.map((c) => c.appointmentId).toList(),
      detectedAt: DateTime.now(),
    );

    // Double-booking requires manual intervention
    await _flagForManualReview(conflict);
  }

  /// Start conflict detection background process
  Future<void> _startConflictDetection() async {
    _conflictDetectionTimer = Timer.periodic(
      Duration(seconds: 30),
      (_) => _performConflictDetection(),
    );
  }

  /// Periodic conflict detection
  Future<void> _performConflictDetection() async {
    try {
      // Check for appointments that haven't synced within expected time
      final staleAppointments = await _localDb.appointmentsDao
          .getStaleUnsyncedAppointments(_salonId);

      for (final appointment in staleAppointments) {
        await _retrySync(appointment.id);
      }
    } catch (e) {
      _logError('Conflict detection failed', e);
    }
  }

  /// Perform initial sync on startup
  Future<void> performInitialSync() async {
    try {
      // Get last sync timestamp
      final lastSync = await _getLastSyncTimestamp();
      
      // Fetch remote changes since last sync
      final remoteChanges = await _supabase
          .from('appointments')
          .select('*')
          .eq('salon_id', _salonId)
          .gt('updated_at', lastSync.toIso8601String())
          .order('updated_at');

      // Apply remote changes to local database
      for (final remoteData in remoteChanges.data ?? []) {
        await _handleRemoteInsert(remoteData);
      }

      // Push pending local changes
      await _syncPendingLocalChanges();

      // Update last sync timestamp
      await _updateLastSyncTimestamp(DateTime.now());
      
      _logSync('Initial sync completed', 'success');
    } catch (e) {
      _logError('Initial sync failed', e);
      throw SyncException('Initial sync failed: $e');
    }
  }

  /// Sync pending local changes to Supabase
  Future<void> _syncPendingLocalChanges() async {
    final pendingChanges = await _localDb.appointmentsDao
        .getPendingSyncChanges(_salonId);

    for (final change in pendingChanges) {
      await _handleLocalAppointmentChange(change);
    }
  }

  /// Get last sync timestamp
  Future<DateTime> _getLastSyncTimestamp() async {
    // Implementation depends on your sync metadata storage
    return DateTime.now().subtract(Duration(hours: 24));
  }

  /// Update last sync timestamp
  Future<void> _updateLastSyncTimestamp(DateTime timestamp) async {
    // Implementation depends on your sync metadata storage
  }

  /// Retry failed sync operations
  Future<void> _retrySync(String appointmentId) async {
    final attempts = _lastSyncAttempts[appointmentId] ?? 0;
    if (attempts >= _maxRetryAttempts) return;

    try {
      final appointment = await _localDb.appointmentsDao
          .getAppointmentById(appointmentId);
      
      if (appointment != null) {
        await _syncLocalUpdate(appointmentId, appointment.toJson());
        _lastSyncAttempts.remove(appointmentId);
      }
    } catch (e) {
      _lastSyncAttempts[appointmentId] = attempts + 1;
      _logError('Retry sync failed', e, appointmentId);
    }
  }

  /// Queue appointment for retry
  Future<void> _queueForRetry(LocalChangeEvent event) async {
    // Add to local sync queue for later retry
    await _localDb.syncDao.queueSyncOperation(
      operation: SyncOperation.update,
      tableName: 'appointments',
      recordId: event.recordId,
      data: event.data,
      priority: SyncPriority.high,
    );
  }

  /// Flag conflict for manual review
  Future<void> _flagForManualReview(AppointmentConflict conflict) async {
    await _localDb.syncDao.insertConflict(conflict);
    _logError('Conflict flagged for manual review', null, conflict);
  }

  /// Logging utilities
  void _logSync(String message, String? appointmentId) {
    print('[AppointmentSync] $message ${appointmentId != null ? '($appointmentId)' : ''}');
  }

  void _logError(String message, dynamic error, [dynamic context]) {
    print('[AppointmentSync] ERROR: $message');
    if (error != null) print('[AppointmentSync] Error: $error');
    if (context != null) print('[AppointmentSync] Context: $context');
  }

  /// Cleanup resources
  Future<void> dispose() async {
    await _realtimeChannel?.unsubscribe();
    await _appointmentSubscription?.cancel();
    _conflictDetectionTimer?.cancel();
    _realtimeChannel = null;
    _appointmentSubscription = null;
    _conflictDetectionTimer = null;
  }
}

/// Sync-related data classes
class AppointmentConflict {
  final String id;
  final String appointmentId;
  final ConflictType type;
  final Map<String, dynamic>? localData;
  final Map<String, dynamic>? remoteData;
  final List<String>? conflictingAppointments;
  final DateTime detectedAt;

  AppointmentConflict({
    required this.id,
    required this.appointmentId,
    required this.type,
    this.localData,
    this.remoteData,
    this.conflictingAppointments,
    required this.detectedAt,
  });
}

enum ConflictType {
  dataConflict,
  doubleBooking,
  staffUnavailable,
  timeSlotConflict,
}

enum ConflictResolutionStrategy {
  useLocal,
  useRemote,
  merge,
  manualReview,
}

class LocalChangeEvent {
  final String recordId;
  final LocalChangeType type;
  final Map<String, dynamic> data;
  final DateTime timestamp;

  LocalChangeEvent({
    required this.recordId,
    required this.type,
    required this.data,
    required this.timestamp,
  });
}

enum LocalChangeType { insert, update, delete }

class SyncException implements Exception {
  final String message;
  SyncException(this.message);
  
  @override
  String toString() => 'SyncException: $message';
}

/// Extensions for appointment data conversion
extension AppointmentExtensions on Appointment {
  Map<String, dynamic> toJson() => {
    'id': id,
    'salon_id': salonId,
    'client_id': clientId,
    'staff_id': staffId,
    'scheduled_at': scheduledAt.toIso8601String(),
    'duration_minutes': durationMinutes,
    'status': status,
    'appointment_type': appointmentType,
    'client_notes': clientNotes,
    'staff_notes': staffNotes,
    'confirmation_method': confirmationMethod,
    'confirmed_at': confirmedAt?.toIso8601String(),
    'confirmed_by': confirmedBy,
    'reminder_sent_at': reminderSentAt?.toIso8601String(),
    'actual_start_at': actualStartAt?.toIso8601String(),
    'actual_end_at': actualEndAt?.toIso8601String(),
    'cancellation_reason': cancellationReason,
    'cancelled_at': cancelledAt?.toIso8601String(),
    'cancelled_by': cancelledBy,
    'total_price': totalPrice,
    'payment_status': paymentStatus,
    'recurring_id': recurringId,
    'special_requirements': specialRequirements,
    'transportation': transportation,
    'created_at': createdAt.toIso8601String(),
    'updated_at': updatedAt.toIso8601String(),
    'deleted_at': deletedAt?.toIso8601String(),
  };
}