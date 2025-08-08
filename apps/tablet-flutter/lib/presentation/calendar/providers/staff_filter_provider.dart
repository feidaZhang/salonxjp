// SalonX POS - Staff Filter Provider
// Manages staff filtering for calendar appointments

import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../domain/staff/entities/staff_member.dart';
import '../../../infrastructure/database/drift_database.dart';

/// Provider for the selected staff filter
final staffFilterProvider = StateNotifierProvider<StaffFilterNotifier, Set<String>>((ref) {
  return StaffFilterNotifier();
});

/// Notifier for staff filter state
class StaffFilterNotifier extends StateNotifier<Set<String>> {
  StaffFilterNotifier() : super({});

  /// Toggle a staff member in the filter
  void toggleStaff(String staffId) {
    if (state.contains(staffId)) {
      state = {...state}..remove(staffId);
    } else {
      state = {...state, staffId};
    }
  }

  /// Select all staff members
  void selectAll(List<String> allStaffIds) {
    state = Set.from(allStaffIds);
  }

  /// Clear all filters (show all)
  void clearFilter() {
    state = {};
  }

  /// Update filter with specific staff IDs
  void updateFilter(Set<String> staffIds) {
    state = staffIds;
  }

  /// Check if a staff member is selected
  bool isSelected(String staffId) {
    // If no filter is set, all staff are considered selected
    return state.isEmpty || state.contains(staffId);
  }
}

/// Provider for available staff members
final availableStaffProvider = FutureProvider<List<StaffMember>>((ref) async {
  // In production, this would fetch from the database
  // For now, returning mock data
  await Future.delayed(const Duration(milliseconds: 500)); // Simulate network delay
  
  return [
    StaffMember(
      id: 'staff-001',
      familyName: '田中',
      givenName: '美咲',
      familyNameKana: 'タナカ',
      givenNameKana: 'ミサキ',
      role: StaffRole.stylist,
      isActive: true,
      color: '#FF6B6B', // Color for calendar display
    ),
    StaffMember(
      id: 'staff-002',
      familyName: '佐藤',
      givenName: '健太',
      familyNameKana: 'サトウ',
      givenNameKana: 'ケンタ',
      role: StaffRole.stylist,
      isActive: true,
      color: '#4ECDC4',
    ),
    StaffMember(
      id: 'staff-003',
      familyName: '山田',
      givenName: '花子',
      familyNameKana: 'ヤマダ',
      givenNameKana: 'ハナコ',
      role: StaffRole.assistant,
      isActive: true,
      color: '#45B7D1',
    ),
    StaffMember(
      id: 'staff-004',
      familyName: '鈴木',
      givenName: '太郎',
      familyNameKana: 'スズキ',
      givenNameKana: 'タロウ',
      role: StaffRole.manager,
      isActive: true,
      color: '#96CEB4',
    ),
  ];
});

/// Provider for filtered staff display text
final staffFilterDisplayTextProvider = Provider<String>((ref) {
  final selectedStaff = ref.watch(staffFilterProvider);
  final availableStaffAsync = ref.watch(availableStaffProvider);
  
  return availableStaffAsync.when(
    data: (staffList) {
      if (selectedStaff.isEmpty) {
        return '全てのスタッフ';
      } else if (selectedStaff.length == staffList.length) {
        return '全てのスタッフ';
      } else if (selectedStaff.length == 1) {
        final staff = staffList.firstWhere(
          (s) => s.id == selectedStaff.first,
          orElse: () => staffList.first,
        );
        return '${staff.familyName} ${staff.givenName}';
      } else {
        return '${selectedStaff.length}名のスタッフ';
      }
    },
    loading: () => '読み込み中...',
    error: (_, __) => 'スタッフ',
  );
});

/// Provider for checking if all staff are selected
final allStaffSelectedProvider = Provider<bool>((ref) {
  final selectedStaff = ref.watch(staffFilterProvider);
  final availableStaffAsync = ref.watch(availableStaffProvider);
  
  return availableStaffAsync.maybeWhen(
    data: (staffList) {
      return selectedStaff.isEmpty || selectedStaff.length == staffList.length;
    },
    orElse: () => true,
  );
});

/// Provider for staff availability on a specific date
final staffAvailabilityProvider = FutureProvider.family<Map<String, StaffAvailability>, DateTime>(
  (ref, date) async {
    // In production, this would check staff schedules
    await Future.delayed(const Duration(milliseconds: 300));
    
    // Mock availability data
    return {
      'staff-001': StaffAvailability(
        staffId: 'staff-001',
        date: date,
        startTime: const TimeOfDay(hour: 9, minute: 0),
        endTime: const TimeOfDay(hour: 18, minute: 0),
        breakTimes: [
          TimeRange(
            start: const TimeOfDay(hour: 12, minute: 0),
            end: const TimeOfDay(hour: 13, minute: 0),
          ),
        ],
      ),
      'staff-002': StaffAvailability(
        staffId: 'staff-002',
        date: date,
        startTime: const TimeOfDay(hour: 10, minute: 0),
        endTime: const TimeOfDay(hour: 19, minute: 0),
        breakTimes: [
          TimeRange(
            start: const TimeOfDay(hour: 13, minute: 0),
            end: const TimeOfDay(hour: 14, minute: 0),
          ),
        ],
      ),
      'staff-003': StaffAvailability(
        staffId: 'staff-003',
        date: date,
        startTime: const TimeOfDay(hour: 11, minute: 0),
        endTime: const TimeOfDay(hour: 20, minute: 0),
        breakTimes: [
          TimeRange(
            start: const TimeOfDay(hour: 14, minute: 0),
            end: const TimeOfDay(hour: 15, minute: 0),
          ),
        ],
      ),
      'staff-004': StaffAvailability(
        staffId: 'staff-004',
        date: date,
        startTime: const TimeOfDay(hour: 9, minute: 0),
        endTime: const TimeOfDay(hour: 21, minute: 0),
        breakTimes: [
          TimeRange(
            start: const TimeOfDay(hour: 12, minute: 30),
            end: const TimeOfDay(hour: 13, minute: 30),
          ),
        ],
      ),
    };
  },
);

/// Staff member entity
class StaffMember {
  final String id;
  final String familyName;
  final String givenName;
  final String familyNameKana;
  final String givenNameKana;
  final StaffRole role;
  final bool isActive;
  final String color;

  StaffMember({
    required this.id,
    required this.familyName,
    required this.givenName,
    required this.familyNameKana,
    required this.givenNameKana,
    required this.role,
    required this.isActive,
    required this.color,
  });

  String get fullName => '$familyName $givenName';
  String get fullNameKana => '$familyNameKana $givenNameKana';
}

/// Staff roles
enum StaffRole {
  manager,
  stylist,
  assistant,
  trainee,
}

/// Staff availability for a specific date
class StaffAvailability {
  final String staffId;
  final DateTime date;
  final TimeOfDay startTime;
  final TimeOfDay endTime;
  final List<TimeRange> breakTimes;

  StaffAvailability({
    required this.staffId,
    required this.date,
    required this.startTime,
    required this.endTime,
    this.breakTimes = const [],
  });

  bool isAvailableAt(TimeOfDay time) {
    // Check if time is within working hours
    if (!_isTimeBetween(time, startTime, endTime)) {
      return false;
    }
    
    // Check if time is during a break
    for (final breakTime in breakTimes) {
      if (_isTimeBetween(time, breakTime.start, breakTime.end)) {
        return false;
      }
    }
    
    return true;
  }

  bool _isTimeBetween(TimeOfDay time, TimeOfDay start, TimeOfDay end) {
    final timeMinutes = time.hour * 60 + time.minute;
    final startMinutes = start.hour * 60 + start.minute;
    final endMinutes = end.hour * 60 + end.minute;
    
    return timeMinutes >= startMinutes && timeMinutes < endMinutes;
  }
}

/// Time range for breaks
class TimeRange {
  final TimeOfDay start;
  final TimeOfDay end;

  TimeRange({
    required this.start,
    required this.end,
  });
}

/// Time of day helper
class TimeOfDay {
  final int hour;
  final int minute;

  const TimeOfDay({
    required this.hour,
    required this.minute,
  });

  String format24Hour() {
    return '${hour.toString().padLeft(2, '0')}:${minute.toString().padLeft(2, '0')}';
  }
}