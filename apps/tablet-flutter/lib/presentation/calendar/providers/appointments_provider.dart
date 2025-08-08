// SalonX POS - Appointments Provider
// Manages appointment data fetching and caching for the calendar

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:collection/collection.dart';
import '../../../domain/appointments/entities/appointment_entity.dart';
import '../../../domain/appointments/services/appointment_service.dart';
import '../../../infrastructure/performance/performance_monitor.dart';
import 'selected_date_provider.dart';
import 'staff_filter_provider.dart';

/// Main appointments provider for a specific date
final appointmentsProvider = FutureProvider.family<List<AppointmentEntity>, DateTime>(
  (ref, date) async {
    final timer = PerformanceMonitor().startTimer(
      'fetch_appointments',
      category: 'data',
      metadata: {
        'date': date.toIso8601String(),
      },
    );

    try {
      // Get appointments from service
      final appointmentService = ref.read(appointmentServiceProvider);
      final appointments = await appointmentService.getAppointmentsForDate(date);
      
      // Apply staff filter if needed
      final staffFilter = ref.watch(staffFilterProvider);
      if (staffFilter.isNotEmpty) {
        return appointments.where((apt) => staffFilter.contains(apt.staffId)).toList();
      }
      
      return appointments;
    } finally {
      timer.stop();
    }
  },
);

/// Provider for appointments in a date range (for month/week views)
final appointmentsRangeProvider = FutureProvider.family<List<AppointmentEntity>, DateTimeRange>(
  (ref, range) async {
    final timer = PerformanceMonitor().startTimer(
      'fetch_appointments_range',
      category: 'data',
      metadata: {
        'start': range.start.toIso8601String(),
        'end': range.end.toIso8601String(),
      },
    );

    try {
      final appointmentService = ref.read(appointmentServiceProvider);
      final appointments = await appointmentService.getAppointmentsForRange(
        range.start,
        range.end,
      );
      
      // Apply staff filter
      final staffFilter = ref.watch(staffFilterProvider);
      if (staffFilter.isNotEmpty) {
        return appointments.where((apt) => staffFilter.contains(apt.staffId)).toList();
      }
      
      return appointments;
    } finally {
      timer.stop();
    }
  },
);

/// Provider for today's appointments
final todayAppointmentsProvider = FutureProvider<List<AppointmentEntity>>((ref) {
  final today = DateTime.now();
  final normalizedToday = DateTime(today.year, today.month, today.day);
  return ref.watch(appointmentsProvider(normalizedToday).future);
});

/// Provider for upcoming appointments (next 7 days)
final upcomingAppointmentsProvider = FutureProvider<List<AppointmentEntity>>((ref) async {
  final now = DateTime.now();
  final start = DateTime(now.year, now.month, now.day);
  final end = start.add(const Duration(days: 7));
  
  final range = DateTimeRange(start: start, end: end);
  final appointments = await ref.watch(appointmentsRangeProvider(range).future);
  
  // Sort by date and time
  appointments.sort((a, b) => a.scheduledAt.compareTo(b.scheduledAt));
  
  return appointments;
});

/// Provider for appointment statistics
final appointmentStatsProvider = Provider<AppointmentStats>((ref) {
  final selectedDate = ref.watch(selectedDateProvider);
  final appointmentsAsync = ref.watch(appointmentsProvider(selectedDate));
  
  return appointmentsAsync.when(
    data: (appointments) => AppointmentStats.fromAppointments(appointments),
    loading: () => AppointmentStats.empty(),
    error: (_, __) => AppointmentStats.empty(),
  );
});

/// Provider for conflict detection
final conflictDetectorProvider = Provider<ConflictDetector>((ref) {
  return ConflictDetector(ref);
});

/// Appointment statistics
class AppointmentStats {
  final int total;
  final int confirmed;
  final int pending;
  final int completed;
  final int cancelled;
  final double totalRevenue;
  final Duration totalDuration;

  AppointmentStats({
    required this.total,
    required this.confirmed,
    required this.pending,
    required this.completed,
    required this.cancelled,
    required this.totalRevenue,
    required this.totalDuration,
  });

  factory AppointmentStats.empty() {
    return AppointmentStats(
      total: 0,
      confirmed: 0,
      pending: 0,
      completed: 0,
      cancelled: 0,
      totalRevenue: 0,
      totalDuration: Duration.zero,
    );
  }

  factory AppointmentStats.fromAppointments(List<AppointmentEntity> appointments) {
    int confirmed = 0;
    int pending = 0;
    int completed = 0;
    int cancelled = 0;
    double totalRevenue = 0;
    int totalMinutes = 0;

    for (final apt in appointments) {
      switch (apt.status) {
        case AppointmentStatus.confirmed:
          confirmed++;
          break;
        case AppointmentStatus.scheduled:
        case AppointmentStatus.pending:
          pending++;
          break;
        case AppointmentStatus.completed:
          completed++;
          totalRevenue += apt.totalPrice;
          break;
        case AppointmentStatus.cancelled:
          cancelled++;
          break;
        case AppointmentStatus.inProgress:
        case AppointmentStatus.noShow:
          // Handle other statuses as needed
          break;
      }
      totalMinutes += apt.durationMinutes;
    }

    return AppointmentStats(
      total: appointments.length,
      confirmed: confirmed,
      pending: pending,
      completed: completed,
      cancelled: cancelled,
      totalRevenue: totalRevenue,
      totalDuration: Duration(minutes: totalMinutes),
    );
  }
}

/// Conflict detector service
class ConflictDetector {
  final Ref ref;

  ConflictDetector(this.ref);

  Future<bool> checkConflict(
    AppointmentEntity appointment,
    DateTime newStartTime,
    String? targetStaffId,
  ) async {
    final staffId = targetStaffId ?? appointment.staffId;
    final endTime = newStartTime.add(Duration(minutes: appointment.durationMinutes));
    
    // Get all appointments for the day
    final dateOnly = DateTime(newStartTime.year, newStartTime.month, newStartTime.day);
    final appointments = await ref.read(appointmentsProvider(dateOnly).future);
    
    // Check for conflicts with other appointments
    for (final other in appointments) {
      // Skip if it's the same appointment or different staff
      if (other.id == appointment.id || other.staffId != staffId) {
        continue;
      }
      
      // Skip cancelled appointments
      if (other.status == AppointmentStatus.cancelled) {
        continue;
      }
      
      final otherEnd = other.scheduledAt.add(Duration(minutes: other.durationMinutes));
      
      // Check for time overlap
      if (_hasOverlap(newStartTime, endTime, other.scheduledAt, otherEnd)) {
        return true; // Conflict found
      }
    }
    
    return false; // No conflicts
  }

  Future<List<DateTime>> findAvailableSlots(
    DateTime date,
    int durationMinutes,
    String staffId,
  ) async {
    final slots = <DateTime>[];
    final appointments = await ref.read(appointmentsProvider(date).future);
    
    // Get staff availability
    final availability = await ref.read(staffAvailabilityProvider(date).future);
    final staffAvail = availability[staffId];
    
    if (staffAvail == null) {
      return slots; // Staff not available on this date
    }
    
    // Generate potential time slots (every 30 minutes)
    final startHour = staffAvail.startTime.hour;
    final endHour = staffAvail.endTime.hour;
    
    for (int hour = startHour; hour < endHour; hour++) {
      for (int minute = 0; minute < 60; minute += 30) {
        final slotStart = DateTime(date.year, date.month, date.day, hour, minute);
        final slotEnd = slotStart.add(Duration(minutes: durationMinutes));
        
        // Check if slot is within working hours
        if (slotEnd.hour > endHour || 
            (slotEnd.hour == endHour && slotEnd.minute > 0)) {
          continue;
        }
        
        // Check if slot is during break time
        bool isDuringBreak = false;
        for (final breakTime in staffAvail.breakTimes) {
          final breakStart = DateTime(date.year, date.month, date.day, 
              breakTime.start.hour, breakTime.start.minute);
          final breakEnd = DateTime(date.year, date.month, date.day, 
              breakTime.end.hour, breakTime.end.minute);
          
          if (_hasOverlap(slotStart, slotEnd, breakStart, breakEnd)) {
            isDuringBreak = true;
            break;
          }
        }
        
        if (isDuringBreak) {
          continue;
        }
        
        // Check for conflicts with existing appointments
        bool hasConflict = false;
        for (final apt in appointments.where((a) => a.staffId == staffId)) {
          if (apt.status == AppointmentStatus.cancelled) {
            continue;
          }
          
          final aptEnd = apt.scheduledAt.add(Duration(minutes: apt.durationMinutes));
          
          if (_hasOverlap(slotStart, slotEnd, apt.scheduledAt, aptEnd)) {
            hasConflict = true;
            break;
          }
        }
        
        if (!hasConflict) {
          slots.add(slotStart);
        }
      }
    }
    
    return slots;
  }

  bool _hasOverlap(DateTime start1, DateTime end1, DateTime start2, DateTime end2) {
    return start1.isBefore(end2) && end1.isAfter(start2);
  }
}

/// Appointment entity
class AppointmentEntity {
  final String id;
  final String salonId;
  final String clientId;
  final String clientName; // For display
  final String staffId;
  final String staffName; // For display
  final DateTime scheduledAt;
  final int durationMinutes;
  final AppointmentStatus status;
  final double totalPrice;
  final List<String> serviceNames; // For display
  final String? notes;
  final String color; // For calendar display

  AppointmentEntity({
    required this.id,
    required this.salonId,
    required this.clientId,
    required this.clientName,
    required this.staffId,
    required this.staffName,
    required this.scheduledAt,
    required this.durationMinutes,
    required this.status,
    required this.totalPrice,
    required this.serviceNames,
    this.notes,
    required this.color,
  });

  /// Format client name with Japanese honorific
  String get formattedClientName => '$clientName 様';
  
  /// Get end time
  DateTime get endTime => scheduledAt.add(Duration(minutes: durationMinutes));
  
  /// Format time range for display
  String get timeRange {
    final start = '${scheduledAt.hour.toString().padLeft(2, '0')}:'
                  '${scheduledAt.minute.toString().padLeft(2, '0')}';
    final end = '${endTime.hour.toString().padLeft(2, '0')}:'
                '${endTime.minute.toString().padLeft(2, '0')}';
    return '$start - $end';
  }
}

/// Appointment status enum
enum AppointmentStatus {
  scheduled,
  confirmed,
  pending,
  inProgress,
  completed,
  cancelled,
  noShow,
}

/// Mock appointment service provider (to be replaced with real implementation)
final appointmentServiceProvider = Provider<AppointmentService>((ref) {
  return MockAppointmentService();
});

/// Mock appointment service for development
class MockAppointmentService implements AppointmentService {
  @override
  Future<List<AppointmentEntity>> getAppointmentsForDate(DateTime date) async {
    await Future.delayed(const Duration(milliseconds: 500));
    
    // Return mock appointments
    return [
      AppointmentEntity(
        id: 'apt-001',
        salonId: 'salon-001',
        clientId: 'client-001',
        clientName: '田中 花子',
        staffId: 'staff-001',
        staffName: '田中 美咲',
        scheduledAt: DateTime(date.year, date.month, date.day, 10, 0),
        durationMinutes: 60,
        status: AppointmentStatus.confirmed,
        totalPrice: 5500,
        serviceNames: ['カット', 'シャンプー'],
        color: '#FF6B6B',
      ),
      AppointmentEntity(
        id: 'apt-002',
        salonId: 'salon-001',
        clientId: 'client-002',
        clientName: '佐藤 明美',
        staffId: 'staff-002',
        staffName: '佐藤 健太',
        scheduledAt: DateTime(date.year, date.month, date.day, 11, 30),
        durationMinutes: 90,
        status: AppointmentStatus.scheduled,
        totalPrice: 8800,
        serviceNames: ['カラー', 'トリートメント'],
        color: '#4ECDC4',
      ),
      AppointmentEntity(
        id: 'apt-003',
        salonId: 'salon-001',
        clientId: 'client-003',
        clientName: '山田 太郎',
        staffId: 'staff-001',
        staffName: '田中 美咲',
        scheduledAt: DateTime(date.year, date.month, date.day, 14, 0),
        durationMinutes: 45,
        status: AppointmentStatus.confirmed,
        totalPrice: 3300,
        serviceNames: ['カット'],
        color: '#FF6B6B',
      ),
    ];
  }

  @override
  Future<List<AppointmentEntity>> getAppointmentsForRange(
    DateTime start,
    DateTime end,
  ) async {
    await Future.delayed(const Duration(milliseconds: 800));
    
    final appointments = <AppointmentEntity>[];
    
    // Generate mock appointments for each day in range
    for (var date = start;
         date.isBefore(end) || date.isAtSameMomentAs(end);
         date = date.add(const Duration(days: 1))) {
      final dayAppointments = await getAppointmentsForDate(date);
      appointments.addAll(dayAppointments);
    }
    
    return appointments;
  }

  @override
  Future<void> rescheduleAppointment(
    String appointmentId,
    DateTime newTime,
    String? newStaffId,
  ) async {
    await Future.delayed(const Duration(milliseconds: 500));
    // In production, this would update the database
  }

  @override
  Future<void> cancelAppointment(String appointmentId, String reason) async {
    await Future.delayed(const Duration(milliseconds: 300));
    // In production, this would update the database
  }
}

/// Date range helper
class DateTimeRange {
  final DateTime start;
  final DateTime end;

  const DateTimeRange({
    required this.start,
    required this.end,
  });
}

/// Appointment service interface
abstract class AppointmentService {
  Future<List<AppointmentEntity>> getAppointmentsForDate(DateTime date);
  Future<List<AppointmentEntity>> getAppointmentsForRange(DateTime start, DateTime end);
  Future<void> rescheduleAppointment(String appointmentId, DateTime newTime, String? newStaffId);
  Future<void> cancelAppointment(String appointmentId, String reason);
}