// SalonX POS - Calendar View Provider
// Manages the current calendar view state (month/week/day)

import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../screens/calendar_screen.dart';

/// Provider for the current calendar view
final calendarViewProvider = StateProvider<AppCalendarView>((ref) {
  // Default to month view
  return AppCalendarView.month;
});

/// Provider to track if calendar is in compact mode
final isCalendarCompactModeProvider = StateProvider<bool>((ref) {
  return false;
});

/// Provider for calendar view preferences
final calendarPreferencesProvider = StateNotifierProvider<CalendarPreferencesNotifier, CalendarPreferences>((ref) {
  return CalendarPreferencesNotifier();
});

/// Calendar view preferences
class CalendarPreferences {
  final bool showWeekNumbers;
  final bool showAgenda;
  final int firstDayOfWeek; // 0 = Sunday, 1 = Monday
  final int startHour;
  final int endHour;
  final Duration timeInterval;

  const CalendarPreferences({
    this.showWeekNumbers = false,
    this.showAgenda = true,
    this.firstDayOfWeek = 1, // Monday as default for Japan
    this.startHour = 9,
    this.endHour = 21,
    this.timeInterval = const Duration(minutes: 30),
  });

  CalendarPreferences copyWith({
    bool? showWeekNumbers,
    bool? showAgenda,
    int? firstDayOfWeek,
    int? startHour,
    int? endHour,
    Duration? timeInterval,
  }) {
    return CalendarPreferences(
      showWeekNumbers: showWeekNumbers ?? this.showWeekNumbers,
      showAgenda: showAgenda ?? this.showAgenda,
      firstDayOfWeek: firstDayOfWeek ?? this.firstDayOfWeek,
      startHour: startHour ?? this.startHour,
      endHour: endHour ?? this.endHour,
      timeInterval: timeInterval ?? this.timeInterval,
    );
  }
}

/// Notifier for calendar preferences
class CalendarPreferencesNotifier extends StateNotifier<CalendarPreferences> {
  CalendarPreferencesNotifier() : super(const CalendarPreferences());

  void updateShowWeekNumbers(bool show) {
    state = state.copyWith(showWeekNumbers: show);
  }

  void updateShowAgenda(bool show) {
    state = state.copyWith(showAgenda: show);
  }

  void updateFirstDayOfWeek(int day) {
    if (day >= 0 && day <= 6) {
      state = state.copyWith(firstDayOfWeek: day);
    }
  }

  void updateBusinessHours(int startHour, int endHour) {
    if (startHour >= 0 && startHour < 24 && endHour > startHour && endHour <= 24) {
      state = state.copyWith(startHour: startHour, endHour: endHour);
    }
  }

  void updateTimeInterval(Duration interval) {
    // Only allow 15, 30, or 60 minute intervals
    if (interval.inMinutes == 15 || interval.inMinutes == 30 || interval.inMinutes == 60) {
      state = state.copyWith(timeInterval: interval);
    }
  }
}