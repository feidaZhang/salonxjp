// SalonX POS - Supabase Real-time Provider
// Multi-tenant appointment sync with automatic RLS filtering

import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../database/drift_database.dart';
import '../database/tables/appointment_tables.dart';

/// Real-time subscription manager for appointments with RLS isolation
class SupabaseRealtimeProvider {
  static const String _appointmentsTable = 'appointments';
  static const String _appointmentServicesTable = 'appointment_services';
  static const Duration _reconnectDelay = Duration(seconds: 5);
  
  final SupabaseClient _supabase;
  final AppDatabase _localDb;
  final String _salonId;
  
  // Real-time channels
  RealtimeChannel? _appointmentsChannel;
  RealtimeChannel? _servicesChannel;
  
  // Stream controllers for local providers
  final StreamController<List<Appointment>> _appointmentsController = 
      StreamController<List<Appointment>>.broadcast();
  
  final StreamController<AppointmentSyncEvent> _syncEventsController = 
      StreamController<AppointmentSyncEvent>.broadcast();
  
  // Connection state management
  bool _isConnected = false;
  Timer? _reconnectTimer;
  int _reconnectAttempts = 0;
  static const int _maxReconnectAttempts = 5;
  
  SupabaseRealtimeProvider({
    required SupabaseClient supabase,
    required AppDatabase localDb,
    required String salonId,
  }) : _supabase = supabase,
       _localDb = localDb,
       _salonId = salonId;

  /// Initialize real-time subscriptions with automatic RLS filtering
  Future<void> initialize() async {
    await _setupAppointmentsChannel();
    await _setupServicesChannel();
    await _startConnectionMonitoring();
    
    _logInfo('Real-time provider initialized for salon: $_salonId');
  }

  /// Setup appointments real-time channel
  Future<void> _setupAppointmentsChannel() async {
    _appointmentsChannel = _supabase
        .channel('appointments_$_salonId')
        ..onPostgresChanges(
          event: PostgresChangeEvent.all,
          schema: 'public',
          table: _appointmentsTable,
          filter: PostgresChangeFilter(
            type: PostgresChangeFilterType.eq,
            column: 'salon_id',
            value: _salonId,
          ),
          callback: _handleAppointmentChange,
        )
        ..onSubscribe((status, error) {
          if (status == 'SUBSCRIBED') {
            _isConnected = true;
            _reconnectAttempts = 0;
            _logInfo('Appointments channel subscribed successfully');
            _emitSyncEvent(AppointmentSyncEventType.connected, 'Connected to real-time');
          } else if (error != null) {
            _logError('Appointments subscription failed: $error');
            _scheduleReconnect();
          }
        })
        ..onError((error) {
          _logError('Appointments channel error: $error');
          _isConnected = false;
          _scheduleReconnect();
        })
        ..subscribe();
  }

  /// Setup appointment services real-time channel
  Future<void> _setupServicesChannel() async {
    _servicesChannel = _supabase
        .channel('appointment_services_$_salonId')
        ..onPostgresChanges(
          event: PostgresChangeEvent.all,
          schema: 'public',
          table: _appointmentServicesTable,
          callback: _handleServiceChange,
        )
        ..onSubscribe((status, error) {
          if (status == 'SUBSCRIBED') {
            _logInfo('Services channel subscribed successfully');
          } else if (error != null) {
            _logError('Services subscription failed: $error');
          }
        })
        ..subscribe();
  }

  /// Handle real-time appointment changes (RLS automatically filters)
  Future<void> _handleAppointmentChange(PostgresChangePayload payload) async {
    try {
      final appointmentId = payload.newRecord?['id'] ?? payload.oldRecord?['id'];
      if (appointmentId == null) return;

      switch (payload.eventType) {
        case PostgresChangeEvent.insert:
          await _handleRemoteInsert(payload.newRecord!);
          _emitSyncEvent(
            AppointmentSyncEventType.appointmentCreated,
            'New appointment: $appointmentId',
            appointmentId: appointmentId,
          );
          break;

        case PostgresChangeEvent.update:
          await _handleRemoteUpdate(payload.newRecord!, payload.oldRecord!);
          _emitSyncEvent(
            AppointmentSyncEventType.appointmentUpdated,
            'Updated appointment: $appointmentId',
            appointmentId: appointmentId,
          );
          break;

        case PostgresChangeEvent.delete:
          await _handleRemoteDelete(payload.oldRecord!);
          _emitSyncEvent(
            AppointmentSyncEventType.appointmentDeleted,
            'Deleted appointment: $appointmentId',
            appointmentId: appointmentId,
          );
          break;
      }

      // Refresh appointments stream
      await _refreshAppointmentsStream();
    } catch (e) {
      _logError('Failed to handle appointment change: $e');
      _emitSyncEvent(AppointmentSyncEventType.syncError, 'Sync error: $e');
    }
  }

  /// Handle remote appointment insert with conflict detection
  Future<void> _handleRemoteInsert(Map<String, dynamic> data) async {
    final appointmentId = data['id'] as String;
    
    // Check if appointment already exists locally
    final existing = await _localDb.appointmentsDao.getAppointmentById(appointmentId);
    
    if (existing != null) {
      // Conflict: appointment exists locally
      await _handleConflict(appointmentId, existing, data, ConflictType.duplicate);
      return;
    }

    // Convert and insert appointment
    final appointment = _convertToAppointmentCompanion(data);
    await _localDb.appointmentsDao.createAppointmentFromRemote(appointment);
    
    _logInfo('Inserted remote appointment: $appointmentId');
  }

  /// Handle remote appointment update with timestamp comparison
  Future<void> _handleRemoteUpdate(
    Map<String, dynamic> newData,
    Map<String, dynamic> oldData,
  ) async {
    final appointmentId = newData['id'] as String;
    final localAppointment = await _localDb.appointmentsDao.getAppointmentById(appointmentId);
    
    if (localAppointment == null) {
      // Appointment doesn't exist locally, treat as insert
      await _handleRemoteInsert(newData);
      return;
    }

    // Compare timestamps for conflict detection
    final remoteUpdatedAt = DateTime.parse(newData['updated_at']);
    final localUpdatedAt = localAppointment.updatedAt;
    
    // 5-second window for conflict detection
    const conflictWindow = Duration(seconds: 5);
    
    if (localUpdatedAt.isAfter(remoteUpdatedAt.add(conflictWindow))) {
      // Local version is newer - conflict detected
      await _handleConflict(appointmentId, localAppointment, newData, ConflictType.timestamp);
      return;
    }

    // Apply remote update
    final updates = _convertToAppointmentCompanion(newData);
    await _localDb.appointmentsDao.updateAppointmentFromRemote(appointmentId, updates);
    
    _logInfo('Updated appointment from remote: $appointmentId');
  }

  /// Handle remote appointment deletion
  Future<void> _handleRemoteDelete(Map<String, dynamic> data) async {
    final appointmentId = data['id'] as String;
    await _localDb.appointmentsDao.softDeleteAppointment(appointmentId);
    _logInfo('Deleted appointment from remote: $appointmentId');
  }

  /// Handle appointment services changes
  Future<void> _handleServiceChange(PostgresChangePayload payload) async {
    try {
      final serviceId = payload.newRecord?['id'] ?? payload.oldRecord?['id'];
      if (serviceId == null) return;

      switch (payload.eventType) {
        case PostgresChangeEvent.insert:
          final service = _convertToAppointmentServiceCompanion(payload.newRecord!);
          await _localDb.appointmentsDao.addAppointmentServiceFromRemote(service);
          break;

        case PostgresChangeEvent.update:
          final service = _convertToAppointmentServiceCompanion(payload.newRecord!);
          await _localDb.appointmentsDao.updateAppointmentServiceFromRemote(serviceId, service);
          break;

        case PostgresChangeEvent.delete:
          await _localDb.appointmentsDao.deleteAppointmentService(serviceId);
          break;
      }

      _logInfo('Handled service change: $serviceId');
    } catch (e) {
      _logError('Failed to handle service change: $e');
    }
  }

  /// Handle sync conflicts with business logic
  Future<void> _handleConflict(
    String appointmentId,
    Appointment localAppointment,
    Map<String, dynamic> remoteData,
    ConflictType type,
  ) async {
    final conflict = AppointmentConflict(
      id: '${appointmentId}_${DateTime.now().millisecondsSinceEpoch}',
      appointmentId: appointmentId,
      type: type,
      localData: localAppointment.toJson(),
      remoteData: remoteData,
      detectedAt: DateTime.now(),
    );

    // Store conflict for resolution
    await _localDb.syncDao.insertConflict(conflict);
    
    // Apply conflict resolution strategy
    final strategy = _determineResolutionStrategy(conflict);
    await _resolveConflict(conflict, strategy);
    
    _emitSyncEvent(
      AppointmentSyncEventType.conflictDetected,
      'Conflict resolved using ${strategy.toString()}',
      appointmentId: appointmentId,
    );
  }

  /// Determine conflict resolution strategy
  ConflictResolutionStrategy _determineResolutionStrategy(AppointmentConflict conflict) {
    final local = conflict.localData!;
    final remote = conflict.remoteData!;

    // If either is cancelled/completed, prefer that state
    if (remote['status'] == 'cancelled' || remote['status'] == 'completed') {
      return ConflictResolutionStrategy.useRemote;
    }
    
    if (local['status'] == 'cancelled' || local['status'] == 'completed') {
      return ConflictResolutionStrategy.useLocal;
    }

    // Time conflicts require manual review
    if (local['scheduled_at'] != remote['scheduled_at']) {
      return ConflictResolutionStrategy.manualReview;
    }

    // Use last-write-wins for other changes
    final localUpdated = DateTime.parse(local['updated_at']);
    final remoteUpdated = DateTime.parse(remote['updated_at']);
    
    return localUpdated.isAfter(remoteUpdated)
        ? ConflictResolutionStrategy.useLocal
        : ConflictResolutionStrategy.useRemote;
  }

  /// Resolve conflict using specified strategy
  Future<void> _resolveConflict(
    AppointmentConflict conflict,
    ConflictResolutionStrategy strategy,
  ) async {
    switch (strategy) {
      case ConflictResolutionStrategy.useLocal:
        // Push local version to remote
        await _syncLocalToRemote(conflict.appointmentId, conflict.localData!);
        break;
        
      case ConflictResolutionStrategy.useRemote:
        // Apply remote version locally
        final updates = _convertToAppointmentCompanion(conflict.remoteData!);
        await _localDb.appointmentsDao.updateAppointmentFromRemote(
          conflict.appointmentId, 
          updates,
        );
        break;
        
      case ConflictResolutionStrategy.merge:
        // Implement merge logic based on business rules
        final merged = await _mergeAppointmentData(
          conflict.localData!, 
          conflict.remoteData!,
        );
        await _applyMergedData(conflict.appointmentId, merged);
        break;
        
      case ConflictResolutionStrategy.manualReview:
        // Flag for staff review - don't auto-resolve
        _emitSyncEvent(
          AppointmentSyncEventType.manualReviewRequired,
          'Manual review required for appointment: ${conflict.appointmentId}',
          appointmentId: conflict.appointmentId,
        );
        break;
    }
  }

  /// Sync local appointment to remote
  Future<void> _syncLocalToRemote(String appointmentId, Map<String, dynamic> data) async {
    try {
      await _supabase
          .from(_appointmentsTable)
          .update(data)
          .eq('id', appointmentId)
          .eq('salon_id', _salonId); // RLS additional safety

      _logInfo('Synced local appointment to remote: $appointmentId');
    } catch (e) {
      _logError('Failed to sync local to remote: $e');
      rethrow;
    }
  }

  /// Refresh appointments stream with latest data
  Future<void> _refreshAppointmentsStream() async {
    try {
      final appointments = await _localDb.appointmentsDao
          .getTodaysAppointments(_salonId);
      _appointmentsController.add(appointments);
    } catch (e) {
      _logError('Failed to refresh appointments stream: $e');
    }
  }

  /// Connection monitoring and auto-reconnect
  Future<void> _startConnectionMonitoring() async {
    Timer.periodic(const Duration(seconds: 30), (timer) {
      if (!_isConnected && _reconnectAttempts < _maxReconnectAttempts) {
        _scheduleReconnect();
      }
    });
  }

  /// Schedule reconnection attempt
  void _scheduleReconnect() {
    if (_reconnectTimer?.isActive ?? false) return;
    
    _reconnectTimer = Timer(_reconnectDelay, () async {
      if (_reconnectAttempts < _maxReconnectAttempts) {
        _reconnectAttempts++;
        _logInfo('Reconnection attempt $_reconnectAttempts');
        
        try {
          await dispose();
          await initialize();
        } catch (e) {
          _logError('Reconnection failed: $e');
          _scheduleReconnect(); // Schedule next attempt
        }
      } else {
        _logError('Max reconnection attempts reached');
        _emitSyncEvent(
          AppointmentSyncEventType.disconnected,
          'Connection lost - manual reconnection required',
        );
      }
    });
  }

  /// Convert Supabase data to Drift companion
  AppointmentsCompanion _convertToAppointmentCompanion(Map<String, dynamic> data) {
    return AppointmentsCompanion(
      id: Value(data['id'] as String),
      salonId: Value(data['salon_id'] as String),
      clientId: Value(data['client_id'] as String),
      staffId: Value(data['staff_id'] as String),
      scheduledAt: Value(DateTime.parse(data['scheduled_at'])),
      durationMinutes: Value(data['duration_minutes'] as int),
      status: Value(data['status'] as String),
      appointmentType: Value(data['appointment_type'] as String? ?? 'regular'),
      clientNotes: Value.absentIfNull(data['client_notes'] as String?),
      staffNotes: Value.absentIfNull(data['staff_notes'] as String?),
      confirmationMethod: Value.absentIfNull(data['confirmation_method'] as String?),
      confirmedAt: Value.absentIfNull(
        data['confirmed_at'] != null ? DateTime.parse(data['confirmed_at']) : null,
      ),
      confirmedBy: Value.absentIfNull(data['confirmed_by'] as String?),
      totalPrice: Value(data['total_price'] as double? ?? 0.0),
      paymentStatus: Value(data['payment_status'] as String? ?? 'pending'),
      createdAt: Value(DateTime.parse(data['created_at'])),
      updatedAt: Value(DateTime.parse(data['updated_at'])),
    );
  }

  /// Convert service data to companion
  AppointmentServicesCompanion _convertToAppointmentServiceCompanion(
    Map<String, dynamic> data,
  ) {
    return AppointmentServicesCompanion(
      id: Value(data['id'] as String),
      appointmentId: Value(data['appointment_id'] as String),
      serviceId: Value(data['service_id'] as String),
      staffId: Value(data['staff_id'] as String),
      durationMinutes: Value(data['duration_minutes'] as int),
      price: Value(data['price'] as double),
      discount: Value(data['discount'] as double? ?? 0.0),
      status: Value(data['status'] as String? ?? 'pending'),
      sortOrder: Value(data['sort_order'] as int? ?? 0),
      createdAt: Value(DateTime.parse(data['created_at'])),
      updatedAt: Value(DateTime.parse(data['updated_at'])),
    );
  }

  /// Merge conflicting appointment data
  Future<Map<String, dynamic>> _mergeAppointmentData(
    Map<String, dynamic> local,
    Map<String, dynamic> remote,
  ) async {
    final merged = Map<String, dynamic>.from(local);
    
    // Use latest timestamp
    final localUpdated = DateTime.parse(local['updated_at']);
    final remoteUpdated = DateTime.parse(remote['updated_at']);
    
    if (remoteUpdated.isAfter(localUpdated)) {
      // Merge specific fields from remote
      merged['status'] = remote['status'];
      merged['staff_notes'] = remote['staff_notes'];
      merged['updated_at'] = remote['updated_at'];
    }
    
    return merged;
  }

  /// Apply merged data to local database
  Future<void> _applyMergedData(String appointmentId, Map<String, dynamic> merged) async {
    final updates = _convertToAppointmentCompanion(merged);
    await _localDb.appointmentsDao.updateAppointmentFromRemote(appointmentId, updates);
    
    // Also sync to remote
    await _syncLocalToRemote(appointmentId, merged);
  }

  /// Emit sync events for UI updates
  void _emitSyncEvent(
    AppointmentSyncEventType type,
    String message, {
    String? appointmentId,
  }) {
    final event = AppointmentSyncEvent(
      type: type,
      message: message,
      appointmentId: appointmentId,
      timestamp: DateTime.now(),
    );
    
    _syncEventsController.add(event);
  }

  /// Streams for providers
  Stream<List<Appointment>> get appointmentsStream => _appointmentsController.stream;
  Stream<AppointmentSyncEvent> get syncEventsStream => _syncEventsController.stream;
  
  bool get isConnected => _isConnected;

  /// Cleanup resources
  Future<void> dispose() async {
    await _appointmentsChannel?.unsubscribe();
    await _servicesChannel?.unsubscribe();
    _reconnectTimer?.cancel();
    
    await _appointmentsController.close();
    await _syncEventsController.close();
    
    _logInfo('Real-time provider disposed');
  }

  void _logInfo(String message) => print('[RealtimeProvider] $message');
  void _logError(String message) => print('[RealtimeProvider] ERROR: $message');
}

/// Sync event types for UI feedback
enum AppointmentSyncEventType {
  connected,
  disconnected,
  appointmentCreated,
  appointmentUpdated,
  appointmentDeleted,
  conflictDetected,
  manualReviewRequired,
  syncError,
  syncComplete,
}

/// Sync event data class
class AppointmentSyncEvent {
  final AppointmentSyncEventType type;
  final String message;
  final String? appointmentId;
  final DateTime timestamp;

  AppointmentSyncEvent({
    required this.type,
    required this.message,
    this.appointmentId,
    required this.timestamp,
  });
}

/// Conflict types for resolution
enum ConflictType {
  duplicate,
  timestamp,
  doubleBooking,
  staffUnavailable,
}

/// Available resolution strategies
enum ConflictResolutionStrategy {
  useLocal,
  useRemote,
  merge,
  manualReview,
}