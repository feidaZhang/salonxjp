// SalonX POS - Conflict Resolution Engine
// Advanced conflict detection and resolution for appointment synchronization

import 'dart:async';
import 'dart:convert';
import 'package:drift/drift.dart';
import '../database/drift_database.dart';
import '../database/tables/appointment_tables.dart';

/// Advanced conflict resolution engine for appointments
class ConflictResolutionEngine {
  static const Duration _conflictDetectionWindow = Duration(seconds: 5);
  static const int _maxAutoResolutionAttempts = 3;
  
  final AppDatabase _localDb;
  final String _salonId;
  
  // Conflict resolution strategies
  final Map<ConflictScenario, ConflictResolutionStrategy> _resolutionStrategies = {
    ConflictScenario.simultaneousStatusChange: ConflictResolutionStrategy.businessLogic,
    ConflictScenario.doubleBooking: ConflictResolutionStrategy.manualReview,
    ConflictScenario.staffReassignment: ConflictResolutionStrategy.lastWriteWins,
    ConflictScenario.timeRescheduling: ConflictResolutionStrategy.manualReview,
    ConflictScenario.serviceModification: ConflictResolutionStrategy.merge,
    ConflictScenario.paymentStatusChange: ConflictResolutionStrategy.businessLogic,
    ConflictScenario.clientNotesUpdate: ConflictResolutionStrategy.merge,
    ConflictScenario.appointmentCancellation: ConflictResolutionStrategy.businessLogic,
  };

  ConflictResolutionEngine({
    required AppDatabase localDb,
    required String salonId,
  }) : _localDb = localDb,
       _salonId = salonId;

  /// Detect conflicts between local and remote appointment data
  Future<List<ConflictDetectionResult>> detectConflicts(
    List<Appointment> localAppointments,
    List<Map<String, dynamic>> remoteAppointments,
  ) async {
    final conflicts = <ConflictDetectionResult>[];
    
    for (final local in localAppointments) {
      final remote = remoteAppointments
          .where((r) => r['id'] == local.id)
          .firstOrNull;
      
      if (remote != null) {
        final conflict = await _analyzeAppointmentConflict(local, remote);
        if (conflict != null) {
          conflicts.add(conflict);
        }
      }
    }
    
    // Check for double-booking conflicts
    final doubleBookingConflicts = await _detectDoubleBookingConflicts(
      localAppointments,
      remoteAppointments,
    );
    conflicts.addAll(doubleBookingConflicts);
    
    return conflicts;
  }

  /// Analyze conflict between local and remote appointment
  Future<ConflictDetectionResult?> _analyzeAppointmentConflict(
    Appointment local,
    Map<String, dynamic> remote,
  ) async {
    final remoteUpdatedAt = DateTime.parse(remote['updated_at']);
    final timeDifference = local.updatedAt.difference(remoteUpdatedAt).abs();
    
    // Only consider as conflict if updates happened within detection window
    if (timeDifference > _conflictDetectionWindow) {
      return null; // Not a conflict, just normal sync
    }

    final conflictAreas = <ConflictArea>[];
    final scenario = await _identifyConflictScenario(local, remote);
    
    // Analyze each field for conflicts
    if (local.status != remote['status']) {
      conflictAreas.add(ConflictArea.status);
    }
    
    if (local.staffId != remote['staff_id']) {
      conflictAreas.add(ConflictArea.staffAssignment);
    }
    
    if (local.scheduledAt != DateTime.parse(remote['scheduled_at'])) {
      conflictAreas.add(ConflictArea.scheduledTime);
    }
    
    if (local.durationMinutes != remote['duration_minutes']) {
      conflictAreas.add(ConflictArea.duration);
    }
    
    if (local.clientNotes != remote['client_notes']) {
      conflictAreas.add(ConflictArea.clientNotes);
    }
    
    if (local.staffNotes != remote['staff_notes']) {
      conflictAreas.add(ConflictArea.staffNotes);
    }
    
    if (local.totalPrice != (remote['total_price'] as num).toDouble()) {
      conflictAreas.add(ConflictArea.pricing);
    }
    
    if (local.paymentStatus != remote['payment_status']) {
      conflictAreas.add(ConflictArea.paymentStatus);
    }

    if (conflictAreas.isEmpty) {
      return null; // No actual conflicts found
    }

    return ConflictDetectionResult(
      conflictId: _generateConflictId(local.id),
      appointmentId: local.id,
      scenario: scenario,
      conflictAreas: conflictAreas,
      localData: _appointmentToMap(local),
      remoteData: remote,
      detectedAt: DateTime.now(),
      severity: _calculateConflictSeverity(scenario, conflictAreas),
      autoResolvable: _isAutoResolvable(scenario, conflictAreas),
    );
  }

  /// Identify the type of conflict scenario
  Future<ConflictScenario> _identifyConflictScenario(
    Appointment local,
    Map<String, dynamic> remote,
  ) async {
    // Status change conflict
    if (local.status != remote['status']) {
      if (_isTerminalStatus(local.status) || _isTerminalStatus(remote['status'])) {
        return ConflictScenario.appointmentCancellation;
      }
      return ConflictScenario.simultaneousStatusChange;
    }
    
    // Time/staff reassignment
    if (local.staffId != remote['staff_id']) {
      return ConflictScenario.staffReassignment;
    }
    
    // Time rescheduling
    if (local.scheduledAt != DateTime.parse(remote['scheduled_at'])) {
      return ConflictScenario.timeRescheduling;
    }
    
    // Payment status change
    if (local.paymentStatus != remote['payment_status']) {
      return ConflictScenario.paymentStatusChange;
    }
    
    // Service modifications (price/duration changes)
    if (local.totalPrice != (remote['total_price'] as num).toDouble() ||
        local.durationMinutes != remote['duration_minutes']) {
      return ConflictScenario.serviceModification;
    }
    
    // Notes updates
    if (local.clientNotes != remote['client_notes'] ||
        local.staffNotes != remote['staff_notes']) {
      return ConflictScenario.clientNotesUpdate;
    }
    
    return ConflictScenario.unknown;
  }

  /// Detect double-booking conflicts
  Future<List<ConflictDetectionResult>> _detectDoubleBookingConflicts(
    List<Appointment> localAppointments,
    List<Map<String, dynamic>> remoteAppointments,
  ) async {
    final conflicts = <ConflictDetectionResult>[];
    
    // Group appointments by staff and check for overlaps
    final staffAppointments = <String, List<dynamic>>{};
    
    // Group local appointments
    for (final appointment in localAppointments) {
      staffAppointments.putIfAbsent(appointment.staffId, () => []).add(appointment);
    }
    
    // Group remote appointments
    for (final appointment in remoteAppointments) {
      final staffId = appointment['staff_id'] as String;
      staffAppointments.putIfAbsent(staffId, () => []).add(appointment);
    }
    
    // Check for overlaps within each staff's appointments
    for (final staffId in staffAppointments.keys) {
      final appointments = staffAppointments[staffId]!;
      
      for (int i = 0; i < appointments.length; i++) {
        for (int j = i + 1; j < appointments.length; j++) {
          final conflict = await _checkAppointmentOverlap(appointments[i], appointments[j]);
          if (conflict != null) {
            conflicts.add(conflict);
          }
        }
      }
    }
    
    return conflicts;
  }

  /// Check if two appointments overlap
  Future<ConflictDetectionResult?> _checkAppointmentOverlap(
    dynamic appointment1,
    dynamic appointment2,
  ) async {
    final start1 = _getAppointmentStartTime(appointment1);
    final end1 = _getAppointmentEndTime(appointment1);
    final start2 = _getAppointmentStartTime(appointment2);
    final end2 = _getAppointmentEndTime(appointment2);
    
    final id1 = _getAppointmentId(appointment1);
    final id2 = _getAppointmentId(appointment2);
    
    // Skip if same appointment
    if (id1 == id2) return null;
    
    // Skip if either is cancelled/completed
    final status1 = _getAppointmentStatus(appointment1);
    final status2 = _getAppointmentStatus(appointment2);
    
    if (_isTerminalStatus(status1) || _isTerminalStatus(status2)) {
      return null;
    }
    
    // Check for overlap
    if (start1.isBefore(end2) && start2.isBefore(end1)) {
      return ConflictDetectionResult(
        conflictId: _generateConflictId('${id1}_${id2}'),
        appointmentId: id1,
        scenario: ConflictScenario.doubleBooking,
        conflictAreas: [ConflictArea.scheduledTime],
        localData: appointment1 is Appointment ? _appointmentToMap(appointment1) : null,
        remoteData: appointment1 is! Appointment ? appointment1 : appointment2,
        detectedAt: DateTime.now(),
        severity: ConflictSeverity.high,
        autoResolvable: false,
        conflictingAppointmentIds: [id1, id2],
      );
    }
    
    return null;
  }

  /// Resolve conflicts automatically where possible
  Future<ConflictResolutionResult> resolveConflict(
    ConflictDetectionResult conflict,
  ) async {
    final strategy = _resolutionStrategies[conflict.scenario] ?? 
                    ConflictResolutionStrategy.manualReview;
    
    if (!conflict.autoResolvable && strategy != ConflictResolutionStrategy.manualReview) {
      return ConflictResolutionResult(
        success: false,
        strategy: ConflictResolutionStrategy.manualReview,
        message: 'Conflict requires manual review',
        requiresManualReview: true,
      );
    }

    try {
      switch (strategy) {
        case ConflictResolutionStrategy.lastWriteWins:
          return await _resolveLastWriteWins(conflict);
          
        case ConflictResolutionStrategy.businessLogic:
          return await _resolveWithBusinessLogic(conflict);
          
        case ConflictResolutionStrategy.merge:
          return await _resolveMerge(conflict);
          
        case ConflictResolutionStrategy.manualReview:
          return await _flagForManualReview(conflict);
      }
    } catch (e) {
      return ConflictResolutionResult(
        success: false,
        strategy: strategy,
        message: 'Resolution failed: $e',
        requiresManualReview: true,
      );
    }
  }

  /// Resolve using last-write-wins strategy
  Future<ConflictResolutionResult> _resolveLastWriteWins(
    ConflictDetectionResult conflict,
  ) async {
    if (conflict.localData == null || conflict.remoteData == null) {
      return ConflictResolutionResult(
        success: false,
        strategy: ConflictResolutionStrategy.manualReview,
        message: 'Missing data for comparison',
        requiresManualReview: true,
      );
    }

    final localTime = DateTime.parse(conflict.localData!['updated_at']);
    final remoteTime = DateTime.parse(conflict.remoteData!['updated_at']);
    
    final useLocal = localTime.isAfter(remoteTime);
    
    if (useLocal) {
      // Local is newer - no action needed locally
      return ConflictResolutionResult(
        success: true,
        strategy: ConflictResolutionStrategy.lastWriteWins,
        message: 'Used local version (newer timestamp)',
        resolvedData: conflict.localData!,
      );
    } else {
      // Remote is newer - apply remote changes locally
      await _applyRemoteChanges(conflict.appointmentId, conflict.remoteData!);
      
      return ConflictResolutionResult(
        success: true,
        strategy: ConflictResolutionStrategy.lastWriteWins,
        message: 'Used remote version (newer timestamp)',
        resolvedData: conflict.remoteData!,
      );
    }
  }

  /// Resolve using business logic rules
  Future<ConflictResolutionResult> _resolveWithBusinessLogic(
    ConflictDetectionResult conflict,
  ) async {
    switch (conflict.scenario) {
      case ConflictScenario.simultaneousStatusChange:
        return await _resolveStatusConflict(conflict);
        
      case ConflictScenario.appointmentCancellation:
        return await _resolveCancellationConflict(conflict);
        
      case ConflictScenario.paymentStatusChange:
        return await _resolvePaymentConflict(conflict);
        
      default:
        return await _resolveLastWriteWins(conflict);
    }
  }

  /// Resolve status change conflicts using business rules
  Future<ConflictResolutionResult> _resolveStatusConflict(
    ConflictDetectionResult conflict,
  ) async {
    final localStatus = conflict.localData!['status'] as String;
    final remoteStatus = conflict.remoteData!['status'] as String;
    
    // Priority order: completed > in_progress > confirmed > scheduled
    const statusPriority = {
      'completed': 4,
      'in_progress': 3,
      'confirmed': 2,
      'scheduled': 1,
      'cancelled': 0,
      'no_show': 0,
    };
    
    final localPriority = statusPriority[localStatus] ?? 0;
    final remotePriority = statusPriority[remoteStatus] ?? 0;
    
    String resolvedStatus;
    String message;
    
    if (localPriority > remotePriority) {
      resolvedStatus = localStatus;
      message = 'Used local status ($localStatus) - higher priority than remote ($remoteStatus)';
    } else if (remotePriority > localPriority) {
      resolvedStatus = remoteStatus;
      message = 'Used remote status ($remoteStatus) - higher priority than local ($localStatus)';
      
      // Apply remote status locally
      await _updateAppointmentStatus(conflict.appointmentId, remoteStatus);
    } else {
      // Same priority, use timestamp
      return await _resolveLastWriteWins(conflict);
    }
    
    return ConflictResolutionResult(
      success: true,
      strategy: ConflictResolutionStrategy.businessLogic,
      message: message,
      resolvedData: {
        ...conflict.localData!,
        'status': resolvedStatus,
      },
    );
  }

  /// Resolve cancellation conflicts
  Future<ConflictResolutionResult> _resolveCancellationConflict(
    ConflictDetectionResult conflict,
  ) async {
    final localStatus = conflict.localData!['status'] as String;
    final remoteStatus = conflict.remoteData!['status'] as String;
    
    // Cancellation always wins over other statuses
    if (_isTerminalStatus(localStatus)) {
      return ConflictResolutionResult(
        success: true,
        strategy: ConflictResolutionStrategy.businessLogic,
        message: 'Used local cancellation status',
        resolvedData: conflict.localData!,
      );
    } else if (_isTerminalStatus(remoteStatus)) {
      await _applyRemoteChanges(conflict.appointmentId, conflict.remoteData!);
      
      return ConflictResolutionResult(
        success: true,
        strategy: ConflictResolutionStrategy.businessLogic,
        message: 'Applied remote cancellation',
        resolvedData: conflict.remoteData!,
      );
    }
    
    // No terminal status, use timestamp
    return await _resolveLastWriteWins(conflict);
  }

  /// Resolve payment conflicts
  Future<ConflictResolutionResult> _resolvePaymentConflict(
    ConflictDetectionResult conflict,
  ) async {
    final localPayment = conflict.localData!['payment_status'] as String;
    final remotePayment = conflict.remoteData!['payment_status'] as String;
    
    // Payment completion takes precedence
    const paymentPriority = {
      'completed': 3,
      'partial': 2,
      'pending': 1,
    };
    
    final localPriority = paymentPriority[localPayment] ?? 0;
    final remotePriority = paymentPriority[remotePayment] ?? 0;
    
    if (remotePriority > localPriority) {
      await _updateAppointmentPaymentStatus(conflict.appointmentId, remotePayment);
      
      return ConflictResolutionResult(
        success: true,
        strategy: ConflictResolutionStrategy.businessLogic,
        message: 'Used remote payment status - higher priority',
        resolvedData: {
          ...conflict.localData!,
          'payment_status': remotePayment,
        },
      );
    }
    
    return ConflictResolutionResult(
      success: true,
      strategy: ConflictResolutionStrategy.businessLogic,
      message: 'Kept local payment status - equal or higher priority',
      resolvedData: conflict.localData!,
    );
  }

  /// Resolve by merging non-conflicting changes
  Future<ConflictResolutionResult> _resolveMerge(
    ConflictDetectionResult conflict,
  ) async {
    final merged = Map<String, dynamic>.from(conflict.localData!);
    final remote = conflict.remoteData!;
    
    // Merge notes by combining them
    if (conflict.conflictAreas.contains(ConflictArea.clientNotes)) {
      final localNotes = conflict.localData!['client_notes'] as String? ?? '';
      final remoteNotes = remote['client_notes'] as String? ?? '';
      
      if (localNotes.isNotEmpty && remoteNotes.isNotEmpty && localNotes != remoteNotes) {
        merged['client_notes'] = '$localNotes\n[同時更新]: $remoteNotes';
      } else if (remoteNotes.isNotEmpty) {
        merged['client_notes'] = remoteNotes;
      }
    }
    
    if (conflict.conflictAreas.contains(ConflictArea.staffNotes)) {
      final localNotes = conflict.localData!['staff_notes'] as String? ?? '';
      final remoteNotes = remote['staff_notes'] as String? ?? '';
      
      if (localNotes.isNotEmpty && remoteNotes.isNotEmpty && localNotes != remoteNotes) {
        merged['staff_notes'] = '$localNotes\n[同時更新]: $remoteNotes';
      } else if (remoteNotes.isNotEmpty) {
        merged['staff_notes'] = remoteNotes;
      }
    }
    
    // For non-mergeable fields, use business logic or timestamp
    final localTime = DateTime.parse(conflict.localData!['updated_at']);
    final remoteTime = DateTime.parse(remote['updated_at']);
    
    if (remoteTime.isAfter(localTime)) {
      // Remote is newer for non-mergeable fields
      merged['total_price'] = remote['total_price'];
      merged['duration_minutes'] = remote['duration_minutes'];
    }
    
    // Apply merged data
    await _applyMergedData(conflict.appointmentId, merged);
    
    return ConflictResolutionResult(
      success: true,
      strategy: ConflictResolutionStrategy.merge,
      message: 'Merged conflicting changes',
      resolvedData: merged,
    );
  }

  /// Flag conflict for manual review
  Future<ConflictResolutionResult> _flagForManualReview(
    ConflictDetectionResult conflict,
  ) async {
    final conflictRecord = AppointmentConflict(
      id: conflict.conflictId,
      appointmentId: conflict.appointmentId,
      type: _mapScenarioToConflictType(conflict.scenario),
      localData: conflict.localData,
      remoteData: conflict.remoteData,
      conflictingAppointments: conflict.conflictingAppointmentIds,
      detectedAt: conflict.detectedAt,
    );
    
    await _localDb.syncDao.insertConflict(conflictRecord);
    
    return ConflictResolutionResult(
      success: true,
      strategy: ConflictResolutionStrategy.manualReview,
      message: 'Conflict flagged for manual review',
      requiresManualReview: true,
    );
  }

  /// Helper methods
  
  DateTime _getAppointmentStartTime(dynamic appointment) {
    if (appointment is Appointment) {
      return appointment.scheduledAt;
    } else {
      return DateTime.parse(appointment['scheduled_at']);
    }
  }
  
  DateTime _getAppointmentEndTime(dynamic appointment) {
    final start = _getAppointmentStartTime(appointment);
    final duration = appointment is Appointment 
        ? appointment.durationMinutes 
        : appointment['duration_minutes'] as int;
    return start.add(Duration(minutes: duration));
  }
  
  String _getAppointmentId(dynamic appointment) {
    return appointment is Appointment ? appointment.id : appointment['id'];
  }
  
  String _getAppointmentStatus(dynamic appointment) {
    return appointment is Appointment ? appointment.status : appointment['status'];
  }
  
  bool _isTerminalStatus(String status) {
    return ['cancelled', 'completed', 'no_show'].contains(status);
  }

  ConflictSeverity _calculateConflictSeverity(
    ConflictScenario scenario,
    List<ConflictArea> areas,
  ) {
    if (scenario == ConflictScenario.doubleBooking) {
      return ConflictSeverity.critical;
    }
    
    if (areas.contains(ConflictArea.scheduledTime) || 
        areas.contains(ConflictArea.staffAssignment)) {
      return ConflictSeverity.high;
    }
    
    if (areas.contains(ConflictArea.status) || 
        areas.contains(ConflictArea.paymentStatus)) {
      return ConflictSeverity.medium;
    }
    
    return ConflictSeverity.low;
  }

  bool _isAutoResolvable(ConflictScenario scenario, List<ConflictArea> areas) {
    // Double booking always needs manual review
    if (scenario == ConflictScenario.doubleBooking) {
      return false;
    }
    
    // Time changes need manual review
    if (areas.contains(ConflictArea.scheduledTime)) {
      return false;
    }
    
    // Staff reassignment needs manual review
    if (areas.contains(ConflictArea.staffAssignment)) {
      return false;
    }
    
    return true;
  }

  ConflictType _mapScenarioToConflictType(ConflictScenario scenario) {
    switch (scenario) {
      case ConflictScenario.doubleBooking:
        return ConflictType.doubleBooking;
      case ConflictScenario.staffReassignment:
        return ConflictType.staffUnavailable;
      case ConflictScenario.timeRescheduling:
        return ConflictType.timeSlotConflict;
      default:
        return ConflictType.dataConflict;
    }
  }

  Map<String, dynamic> _appointmentToMap(Appointment appointment) {
    return appointment.toJson();
  }

  String _generateConflictId(String appointmentId) {
    return 'conflict_${appointmentId}_${DateTime.now().millisecondsSinceEpoch}';
  }

  Future<void> _applyRemoteChanges(String appointmentId, Map<String, dynamic> remoteData) async {
    final companion = _mapToAppointmentCompanion(remoteData);
    await _localDb.appointmentsDao.updateAppointmentFromRemote(appointmentId, companion);
  }

  Future<void> _applyMergedData(String appointmentId, Map<String, dynamic> mergedData) async {
    final companion = _mapToAppointmentCompanion(mergedData);
    await _localDb.appointmentsDao.updateAppointmentFromRemote(appointmentId, companion);
  }

  Future<void> _updateAppointmentStatus(String appointmentId, String status) async {
    await _localDb.appointmentsDao.updateAppointment(
      appointmentId, 
      AppointmentsCompanion(status: Value(status)),
    );
  }

  Future<void> _updateAppointmentPaymentStatus(String appointmentId, String paymentStatus) async {
    await _localDb.appointmentsDao.updateAppointment(
      appointmentId, 
      AppointmentsCompanion(paymentStatus: Value(paymentStatus)),
    );
  }

  AppointmentsCompanion _mapToAppointmentCompanion(Map<String, dynamic> data) {
    return AppointmentsCompanion(
      status: Value(data['status'] as String),
      staffNotes: Value.absentIfNull(data['staff_notes'] as String?),
      clientNotes: Value.absentIfNull(data['client_notes'] as String?),
      totalPrice: Value(data['total_price'] as double),
      paymentStatus: Value(data['payment_status'] as String),
      updatedAt: Value(DateTime.now()),
    );
  }
}

/// Conflict detection result
class ConflictDetectionResult {
  final String conflictId;
  final String appointmentId;
  final ConflictScenario scenario;
  final List<ConflictArea> conflictAreas;
  final Map<String, dynamic>? localData;
  final Map<String, dynamic>? remoteData;
  final DateTime detectedAt;
  final ConflictSeverity severity;
  final bool autoResolvable;
  final List<String>? conflictingAppointmentIds;

  ConflictDetectionResult({
    required this.conflictId,
    required this.appointmentId,
    required this.scenario,
    required this.conflictAreas,
    this.localData,
    this.remoteData,
    required this.detectedAt,
    required this.severity,
    required this.autoResolvable,
    this.conflictingAppointmentIds,
  });
}

/// Conflict resolution result
class ConflictResolutionResult {
  final bool success;
  final ConflictResolutionStrategy strategy;
  final String message;
  final Map<String, dynamic>? resolvedData;
  final bool requiresManualReview;

  ConflictResolutionResult({
    required this.success,
    required this.strategy,
    required this.message,
    this.resolvedData,
    this.requiresManualReview = false,
  });
}

/// Conflict scenarios
enum ConflictScenario {
  simultaneousStatusChange,
  doubleBooking,
  staffReassignment,
  timeRescheduling,
  serviceModification,
  paymentStatusChange,
  clientNotesUpdate,
  appointmentCancellation,
  unknown,
}

/// Areas where conflicts can occur
enum ConflictArea {
  status,
  staffAssignment,
  scheduledTime,
  duration,
  clientNotes,
  staffNotes,
  pricing,
  paymentStatus,
}

/// Conflict severity levels
enum ConflictSeverity {
  low,
  medium,
  high,
  critical,
}

/// Resolution strategies
enum ConflictResolutionStrategy {
  lastWriteWins,
  businessLogic,
  merge,
  manualReview,
}