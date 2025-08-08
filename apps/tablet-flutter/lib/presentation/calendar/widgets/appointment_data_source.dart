// SalonX POS - Appointment Data Source
// Data source adapter for Syncfusion calendar

import 'package:flutter/material.dart';
import 'package:syncfusion_flutter_calendar/calendar.dart';
import '../providers/appointments_provider.dart';

/// Custom appointment data source for Syncfusion calendar
class AppointmentDataSource extends CalendarDataSource {
  AppointmentDataSource(List<AppointmentEntity> appointments) {
    this.appointments = appointments
        .map((apt) => CalendarAppointment.fromEntity(apt))
        .toList();
  }

  @override
  DateTime getStartTime(int index) {
    return (appointments![index] as CalendarAppointment).startTime;
  }

  @override
  DateTime getEndTime(int index) {
    return (appointments![index] as CalendarAppointment).endTime;
  }

  @override
  String getSubject(int index) {
    return (appointments![index] as CalendarAppointment).subject;
  }

  @override
  Color getColor(int index) {
    return (appointments![index] as CalendarAppointment).color;
  }

  @override
  bool isAllDay(int index) {
    return (appointments![index] as CalendarAppointment).isAllDay;
  }

  @override
  String? getNotes(int index) {
    return (appointments![index] as CalendarAppointment).notes;
  }

  @override
  String? getLocation(int index) {
    return (appointments![index] as CalendarAppointment).location;
  }

  @override
  Object? getId(int index) {
    return (appointments![index] as CalendarAppointment).id;
  }

  @override
  Object? getRecurrenceId(int index) {
    return (appointments![index] as CalendarAppointment).recurrenceId;
  }
}

/// Calendar appointment model
class CalendarAppointment extends Appointment {
  final String appointmentId;
  final String clientId;
  final String clientName;
  final String staffId;
  final String staffName;
  final AppointmentStatus status;
  final double totalPrice;
  final List<String> serviceNames;
  final int durationMinutes;

  CalendarAppointment({
    required this.appointmentId,
    required this.clientId,
    required this.clientName,
    required this.staffId,
    required this.staffName,
    required this.status,
    required this.totalPrice,
    required this.serviceNames,
    required this.durationMinutes,
    required DateTime startTime,
    required DateTime endTime,
    required String subject,
    required Color color,
    String? notes,
    String? location,
    bool isAllDay = false,
    String? recurrenceId,
  }) : super(
          startTime: startTime,
          endTime: endTime,
          subject: subject,
          color: color,
          notes: notes,
          location: location,
          isAllDay: isAllDay,
          id: appointmentId,
          recurrenceId: recurrenceId,
        );

  /// Create from entity
  factory CalendarAppointment.fromEntity(AppointmentEntity entity) {
    final subject = _buildSubject(entity);
    final color = _getStatusColor(entity.status);
    final notes = _buildNotes(entity);
    
    return CalendarAppointment(
      appointmentId: entity.id,
      clientId: entity.clientId,
      clientName: entity.clientName,
      staffId: entity.staffId,
      staffName: entity.staffName,
      status: entity.status,
      totalPrice: entity.totalPrice,
      serviceNames: entity.serviceNames,
      durationMinutes: entity.durationMinutes,
      startTime: entity.scheduledAt,
      endTime: entity.endTime,
      subject: subject,
      color: color,
      notes: notes,
      location: entity.staffName,
      isAllDay: false,
    );
  }

  static String _buildSubject(AppointmentEntity entity) {
    // Format: "客様名 | サービス"
    final services = entity.serviceNames.take(2).join(', ');
    final suffix = entity.serviceNames.length > 2 ? '...' : '';
    return '${entity.formattedClientName} | $services$suffix';
  }

  static String _buildNotes(AppointmentEntity entity) {
    final buffer = StringBuffer();
    
    // Client name with honorific
    buffer.writeln('お客様: ${entity.formattedClientName}');
    
    // Staff name
    buffer.writeln('担当: ${entity.staffName}');
    
    // Services
    buffer.writeln('サービス: ${entity.serviceNames.join(', ')}');
    
    // Duration
    final hours = entity.durationMinutes ~/ 60;
    final minutes = entity.durationMinutes % 60;
    if (hours > 0 && minutes > 0) {
      buffer.writeln('所要時間: ${hours}時間${minutes}分');
    } else if (hours > 0) {
      buffer.writeln('所要時間: ${hours}時間');
    } else {
      buffer.writeln('所要時間: ${minutes}分');
    }
    
    // Price
    buffer.writeln('料金: ¥${_formatCurrency(entity.totalPrice)}');
    
    // Additional notes
    if (entity.notes != null && entity.notes!.isNotEmpty) {
      buffer.writeln('');
      buffer.writeln('メモ: ${entity.notes}');
    }
    
    return buffer.toString();
  }

  static Color _getStatusColor(AppointmentStatus status) {
    switch (status) {
      case AppointmentStatus.scheduled:
        return const Color(0xFF4ECDC4); // Teal
      case AppointmentStatus.confirmed:
        return const Color(0xFF45B7D1); // Blue
      case AppointmentStatus.pending:
        return const Color(0xFFFFA500); // Orange
      case AppointmentStatus.inProgress:
        return const Color(0xFF96CEB4); // Green
      case AppointmentStatus.completed:
        return const Color(0xFF90EE90); // Light green
      case AppointmentStatus.cancelled:
        return const Color(0xFFFF6B6B); // Red
      case AppointmentStatus.noShow:
        return const Color(0xFFD3D3D3); // Gray
    }
  }

  static String _formatCurrency(double amount) {
    return amount.toStringAsFixed(0).replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }

  /// Get display information for the appointment
  String get displayTitle => formattedClientName;
  
  String get formattedClientName => '$clientName 様';
  
  String get timeRange {
    final start = '${startTime.hour.toString().padLeft(2, '0')}:'
                  '${startTime.minute.toString().padLeft(2, '0')}';
    final end = '${endTime.hour.toString().padLeft(2, '0')}:'
                '${endTime.minute.toString().padLeft(2, '0')}';
    return '$start - $end';
  }
  
  String get servicesText => serviceNames.join(', ');
  
  String get formattedPrice => '¥${_formatCurrency(totalPrice)}';
  
  String get statusText {
    switch (status) {
      case AppointmentStatus.scheduled:
        return '予約済み';
      case AppointmentStatus.confirmed:
        return '確認済み';
      case AppointmentStatus.pending:
        return '保留中';
      case AppointmentStatus.inProgress:
        return '施術中';
      case AppointmentStatus.completed:
        return '完了';
      case AppointmentStatus.cancelled:
        return 'キャンセル';
      case AppointmentStatus.noShow:
        return '来店なし';
    }
  }
  
  IconData get statusIcon {
    switch (status) {
      case AppointmentStatus.scheduled:
        return Icons.schedule;
      case AppointmentStatus.confirmed:
        return Icons.check_circle_outline;
      case AppointmentStatus.pending:
        return Icons.hourglass_empty;
      case AppointmentStatus.inProgress:
        return Icons.play_circle_outline;
      case AppointmentStatus.completed:
        return Icons.check_circle;
      case AppointmentStatus.cancelled:
        return Icons.cancel_outlined;
      case AppointmentStatus.noShow:
        return Icons.person_off_outlined;
    }
  }
  
  /// Check if appointment can be dragged
  bool get isDraggable {
    // Can't drag completed or cancelled appointments
    return status != AppointmentStatus.completed && 
           status != AppointmentStatus.cancelled;
  }
  
  /// Check if appointment is in the past
  bool get isPast => endTime.isBefore(DateTime.now());
  
  /// Check if appointment is happening now
  bool get isNow {
    final now = DateTime.now();
    return startTime.isBefore(now) && endTime.isAfter(now);
  }
  
  /// Check if appointment needs confirmation
  bool get needsConfirmation {
    return status == AppointmentStatus.scheduled || 
           status == AppointmentStatus.pending;
  }
}