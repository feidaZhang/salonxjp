// SalonX POS - Selected Date Provider
// Manages the currently selected date in the calendar

import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Provider for the currently selected date
final selectedDateProvider = StateProvider<DateTime>((ref) {
  // Default to today
  final now = DateTime.now();
  // Normalize to start of day for consistency
  return DateTime(now.year, now.month, now.day);
});

/// Provider for the selected date range (for week/month views)
final selectedDateRangeProvider = StateProvider<DateTimeRange?>((ref) {
  return null;
});

/// Provider for tracking if we're viewing today
final isViewingTodayProvider = Provider<bool>((ref) {
  final selectedDate = ref.watch(selectedDateProvider);
  final today = DateTime.now();
  return selectedDate.year == today.year &&
         selectedDate.month == today.month &&
         selectedDate.day == today.day;
});

/// Provider for the formatted Japanese date string
final formattedJapaneseDateProvider = Provider<String>((ref) {
  final date = ref.watch(selectedDateProvider);
  return formatJapaneseDate(date);
});

/// Provider for the calendar display month
final displayMonthProvider = Provider<DateTime>((ref) {
  final selectedDate = ref.watch(selectedDateProvider);
  // Return first day of the month for the selected date
  return DateTime(selectedDate.year, selectedDate.month, 1);
});

/// Provider for the calendar display week
final displayWeekProvider = Provider<List<DateTime>>((ref) {
  final selectedDate = ref.watch(selectedDateProvider);
  return getWeekDates(selectedDate);
});

// Helper functions
String formatJapaneseDate(DateTime date) {
  final weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  final weekday = weekdays[date.weekday % 7];
  return '${date.year}年${date.month.toString().padLeft(2, '0')}月'
         '${date.day.toString().padLeft(2, '0')}日 ($weekday)';
}

List<DateTime> getWeekDates(DateTime date) {
  // Get the start of the week (Monday)
  final weekday = date.weekday;
  final daysToMonday = (weekday - 1) % 7;
  final monday = date.subtract(Duration(days: daysToMonday));
  
  // Generate all 7 days of the week
  return List.generate(7, (index) {
    final day = monday.add(Duration(days: index));
    return DateTime(day.year, day.month, day.day);
  });
}

/// Date navigation helper provider
final dateNavigationProvider = Provider<DateNavigationHelper>((ref) {
  return DateNavigationHelper(ref);
});

class DateNavigationHelper {
  final Ref ref;
  
  DateNavigationHelper(this.ref);
  
  void goToToday() {
    final now = DateTime.now();
    ref.read(selectedDateProvider.notifier).state = 
        DateTime(now.year, now.month, now.day);
  }
  
  void goToNextDay() {
    final current = ref.read(selectedDateProvider);
    ref.read(selectedDateProvider.notifier).state = 
        current.add(const Duration(days: 1));
  }
  
  void goToPreviousDay() {
    final current = ref.read(selectedDateProvider);
    ref.read(selectedDateProvider.notifier).state = 
        current.subtract(const Duration(days: 1));
  }
  
  void goToNextWeek() {
    final current = ref.read(selectedDateProvider);
    ref.read(selectedDateProvider.notifier).state = 
        current.add(const Duration(days: 7));
  }
  
  void goToPreviousWeek() {
    final current = ref.read(selectedDateProvider);
    ref.read(selectedDateProvider.notifier).state = 
        current.subtract(const Duration(days: 7));
  }
  
  void goToNextMonth() {
    final current = ref.read(selectedDateProvider);
    final nextMonth = DateTime(
      current.month == 12 ? current.year + 1 : current.year,
      current.month == 12 ? 1 : current.month + 1,
      1,
    );
    // Try to maintain the same day of month if possible
    final daysInNextMonth = DateTime(nextMonth.year, nextMonth.month + 1, 0).day;
    final targetDay = current.day > daysInNextMonth ? daysInNextMonth : current.day;
    ref.read(selectedDateProvider.notifier).state = 
        DateTime(nextMonth.year, nextMonth.month, targetDay);
  }
  
  void goToPreviousMonth() {
    final current = ref.read(selectedDateProvider);
    final prevMonth = DateTime(
      current.month == 1 ? current.year - 1 : current.year,
      current.month == 1 ? 12 : current.month - 1,
      1,
    );
    // Try to maintain the same day of month if possible
    final daysInPrevMonth = DateTime(prevMonth.year, prevMonth.month + 1, 0).day;
    final targetDay = current.day > daysInPrevMonth ? daysInPrevMonth : current.day;
    ref.read(selectedDateProvider.notifier).state = 
        DateTime(prevMonth.year, prevMonth.month, targetDay);
  }
  
  void goToDate(DateTime date) {
    ref.read(selectedDateProvider.notifier).state = 
        DateTime(date.year, date.month, date.day);
  }
}

/// Japanese national holidays provider
final japaneseHolidaysProvider = Provider<List<DateTime>>((ref) {
  final year = ref.watch(selectedDateProvider).year;
  return getJapaneseHolidays(year);
});

List<DateTime> getJapaneseHolidays(int year) {
  // Simplified list of major Japanese holidays
  // In production, this would use a comprehensive holiday library
  return [
    DateTime(year, 1, 1),   // New Year's Day
    DateTime(year, 1, 2),   // Bank Holiday
    DateTime(year, 1, 3),   // Bank Holiday
    DateTime(year, 2, 11),  // National Foundation Day
    DateTime(year, 2, 23),  // Emperor's Birthday
    DateTime(year, 3, 20),  // Vernal Equinox Day (approx)
    DateTime(year, 4, 29),  // Showa Day
    DateTime(year, 5, 3),   // Constitution Memorial Day
    DateTime(year, 5, 4),   // Greenery Day
    DateTime(year, 5, 5),   // Children's Day
    DateTime(year, 7, 15),  // Marine Day (3rd Monday)
    DateTime(year, 8, 11),  // Mountain Day
    DateTime(year, 9, 15),  // Respect for the Aged Day (3rd Monday)
    DateTime(year, 9, 23),  // Autumnal Equinox Day (approx)
    DateTime(year, 10, 10), // Sports Day (2nd Monday)
    DateTime(year, 11, 3),  // Culture Day
    DateTime(year, 11, 23), // Labor Thanksgiving Day
  ];
}