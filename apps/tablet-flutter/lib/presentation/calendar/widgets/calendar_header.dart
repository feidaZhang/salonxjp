// SalonX POS - Calendar Header Widget
// Navigation controls, view switcher, and staff filter for calendar

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';
import '../screens/calendar_screen.dart';
import '../providers/staff_filter_provider.dart';
import 'staff_filter_dialog.dart';

class CalendarHeader extends ConsumerWidget {
  final DateTime selectedDate;
  final AppCalendarView currentView;
  final Set<String> selectedStaff;
  final Function(DateTime) onDateChanged;
  final Function(AppCalendarView) onViewChanged;
  final Function(Set<String>) onStaffFilterChanged;
  final VoidCallback onNewAppointment;

  const CalendarHeader({
    Key? key,
    required this.selectedDate,
    required this.currentView,
    required this.selectedStaff,
    required this.onDateChanged,
    required this.onViewChanged,
    required this.onStaffFilterChanged,
    required this.onNewAppointment,
  }) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final staffFilterText = ref.watch(staffFilterDisplayTextProvider);
    
    return Container(
      padding: const EdgeInsets.all(AppSpacing.medium),
      decoration: BoxDecoration(
        color: AppColors.white,
        boxShadow: [
          BoxShadow(
            color: AppColors.shadow.withOpacity(0.05),
            offset: const Offset(0, 2),
            blurRadius: 4,
          ),
        ],
      ),
      child: Column(
        children: [
          // Top row: Date navigation and actions
          Row(
            children: [
              // Date navigation
              _buildDateNavigation(context),
              
              const Spacer(),
              
              // Today button
              TextButton.icon(
                onPressed: () => onDateChanged(DateTime.now()),
                icon: const Icon(Icons.today, size: 18),
                label: const Text('今日'),
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.primary,
                ),
              ),
              
              const SizedBox(width: AppSpacing.small),
              
              // New appointment button
              FilledButton.icon(
                onPressed: onNewAppointment,
                icon: const Icon(Icons.add, size: 18),
                label: const Text('新規予約'),
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 10,
                  ),
                ),
              ),
            ],
          ),
          
          const SizedBox(height: AppSpacing.medium),
          
          // Bottom row: View switcher and filters
          Row(
            children: [
              // View switcher
              _buildViewSwitcher(),
              
              const SizedBox(width: AppSpacing.large),
              
              // Staff filter
              _buildStaffFilter(context, staffFilterText),
              
              const Spacer(),
              
              // Additional filters/options
              _buildAdditionalOptions(context),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildDateNavigation(BuildContext context) {
    return Row(
      children: [
        // Previous button
        IconButton(
          onPressed: () => _navigatePrevious(),
          icon: const Icon(Icons.chevron_left),
          style: IconButton.styleFrom(
            backgroundColor: AppColors.surface,
            foregroundColor: AppColors.textPrimary,
          ),
        ),
        
        const SizedBox(width: AppSpacing.small),
        
        // Date display (clickable for date picker)
        InkWell(
          onTap: () => _showDatePicker(context),
          borderRadius: BorderRadius.circular(8),
          child: Container(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.medium,
              vertical: AppSpacing.small,
            ),
            decoration: BoxDecoration(
              border: Border.all(color: AppColors.outline.withOpacity(0.3)),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Row(
              children: [
                Icon(
                  Icons.calendar_today,
                  size: 18,
                  color: AppColors.textSecondary,
                ),
                const SizedBox(width: AppSpacing.small),
                Text(
                  _formatDateForView(),
                  style: AppTextStyles.titleMedium.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ),
        ),
        
        const SizedBox(width: AppSpacing.small),
        
        // Next button
        IconButton(
          onPressed: () => _navigateNext(),
          icon: const Icon(Icons.chevron_right),
          style: IconButton.styleFrom(
            backgroundColor: AppColors.surface,
            foregroundColor: AppColors.textPrimary,
          ),
        ),
      ],
    );
  }

  Widget _buildViewSwitcher() {
    return SegmentedButton<AppCalendarView>(
      segments: const [
        ButtonSegment(
          value: AppCalendarView.month,
          label: Text('月'),
          icon: Icon(Icons.calendar_view_month, size: 18),
        ),
        ButtonSegment(
          value: AppCalendarView.week,
          label: Text('週'),
          icon: Icon(Icons.view_week, size: 18),
        ),
        ButtonSegment(
          value: AppCalendarView.day,
          label: Text('日'),
          icon: Icon(Icons.calendar_view_day, size: 18),
        ),
      ],
      selected: {currentView},
      onSelectionChanged: (Set<AppCalendarView> selection) {
        if (selection.isNotEmpty) {
          onViewChanged(selection.first);
        }
      },
      style: ButtonStyle(
        backgroundColor: MaterialStateProperty.resolveWith((states) {
          if (states.contains(MaterialState.selected)) {
            return AppColors.primary.withOpacity(0.1);
          }
          return Colors.transparent;
        }),
        foregroundColor: MaterialStateProperty.resolveWith((states) {
          if (states.contains(MaterialState.selected)) {
            return AppColors.primary;
          }
          return AppColors.textSecondary;
        }),
      ),
    );
  }

  Widget _buildStaffFilter(BuildContext context, String filterText) {
    return OutlinedButton.icon(
      onPressed: () => _showStaffFilterDialog(context),
      icon: const Icon(Icons.filter_list, size: 18),
      label: Row(
        children: [
          Text(filterText),
          const SizedBox(width: 4),
          if (selectedStaff.isNotEmpty)
            Container(
              padding: const EdgeInsets.symmetric(
                horizontal: 6,
                vertical: 2,
              ),
              decoration: BoxDecoration(
                color: AppColors.primary,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Text(
                selectedStaff.length.toString(),
                style: AppTextStyles.caption.copyWith(
                  color: AppColors.white,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
        ],
      ),
      style: OutlinedButton.styleFrom(
        foregroundColor: AppColors.textPrimary,
        side: BorderSide(color: AppColors.outline.withOpacity(0.3)),
        padding: const EdgeInsets.symmetric(
          horizontal: 12,
          vertical: 8,
        ),
      ),
    );
  }

  Widget _buildAdditionalOptions(BuildContext context) {
    return Row(
      children: [
        // Service type filter
        IconButton(
          onPressed: () => _showServiceFilterDialog(context),
          icon: const Icon(Icons.spa),
          tooltip: 'サービスで絞り込み',
          style: IconButton.styleFrom(
            backgroundColor: AppColors.surface,
          ),
        ),
        
        const SizedBox(width: AppSpacing.small),
        
        // Status filter
        IconButton(
          onPressed: () => _showStatusFilterDialog(context),
          icon: const Icon(Icons.flag),
          tooltip: 'ステータスで絞り込み',
          style: IconButton.styleFrom(
            backgroundColor: AppColors.surface,
          ),
        ),
        
        const SizedBox(width: AppSpacing.small),
        
        // Settings/preferences
        IconButton(
          onPressed: () => _showCalendarSettings(context),
          icon: const Icon(Icons.settings),
          tooltip: 'カレンダー設定',
          style: IconButton.styleFrom(
            backgroundColor: AppColors.surface,
          ),
        ),
      ],
    );
  }

  String _formatDateForView() {
    switch (currentView) {
      case AppCalendarView.month:
        return '${selectedDate.year}年${selectedDate.month}月';
      case AppCalendarView.week:
        final weekStart = _getWeekStart(selectedDate);
        final weekEnd = weekStart.add(const Duration(days: 6));
        if (weekStart.month == weekEnd.month) {
          return '${weekStart.year}年${weekStart.month}月'
                 ' ${weekStart.day}日～${weekEnd.day}日';
        } else {
          return '${weekStart.month}/${weekStart.day}～'
                 '${weekEnd.month}/${weekEnd.day}';
        }
      case AppCalendarView.day:
        final weekdays = ['日', '月', '火', '水', '木', '金', '土'];
        final weekday = weekdays[selectedDate.weekday % 7];
        return '${selectedDate.year}年${selectedDate.month}月'
               '${selectedDate.day}日 ($weekday)';
    }
  }

  DateTime _getWeekStart(DateTime date) {
    final weekday = date.weekday;
    final daysToMonday = (weekday - 1) % 7;
    return date.subtract(Duration(days: daysToMonday));
  }

  void _navigatePrevious() {
    switch (currentView) {
      case AppCalendarView.month:
        final prevMonth = DateTime(
          selectedDate.month == 1 ? selectedDate.year - 1 : selectedDate.year,
          selectedDate.month == 1 ? 12 : selectedDate.month - 1,
          1,
        );
        onDateChanged(prevMonth);
        break;
      case AppCalendarView.week:
        onDateChanged(selectedDate.subtract(const Duration(days: 7)));
        break;
      case AppCalendarView.day:
        onDateChanged(selectedDate.subtract(const Duration(days: 1)));
        break;
    }
  }

  void _navigateNext() {
    switch (currentView) {
      case AppCalendarView.month:
        final nextMonth = DateTime(
          selectedDate.month == 12 ? selectedDate.year + 1 : selectedDate.year,
          selectedDate.month == 12 ? 1 : selectedDate.month + 1,
          1,
        );
        onDateChanged(nextMonth);
        break;
      case AppCalendarView.week:
        onDateChanged(selectedDate.add(const Duration(days: 7)));
        break;
      case AppCalendarView.day:
        onDateChanged(selectedDate.add(const Duration(days: 1)));
        break;
    }
  }

  void _showDatePicker(BuildContext context) async {
    final picked = await showDatePicker(
      context: context,
      initialDate: selectedDate,
      firstDate: DateTime(2020),
      lastDate: DateTime(2030),
      locale: const Locale('ja', 'JP'),
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: ColorScheme.light(
              primary: AppColors.primary,
              onPrimary: AppColors.white,
              surface: AppColors.white,
              onSurface: AppColors.textPrimary,
            ),
          ),
          child: child!,
        );
      },
    );
    
    if (picked != null) {
      onDateChanged(picked);
    }
  }

  void _showStaffFilterDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => StaffFilterDialog(
        selectedStaff: selectedStaff,
        onFilterChanged: onStaffFilterChanged,
      ),
    );
  }

  void _showServiceFilterDialog(BuildContext context) {
    // Implementation for service filter dialog
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('サービスで絞り込み'),
        content: const Text('開発中...'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('閉じる'),
          ),
        ],
      ),
    );
  }

  void _showStatusFilterDialog(BuildContext context) {
    // Implementation for status filter dialog
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('ステータスで絞り込み'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            CheckboxListTile(
              title: const Text('確認済み'),
              value: true,
              onChanged: (_) {},
            ),
            CheckboxListTile(
              title: const Text('未確認'),
              value: true,
              onChanged: (_) {},
            ),
            CheckboxListTile(
              title: const Text('施術中'),
              value: true,
              onChanged: (_) {},
            ),
            CheckboxListTile(
              title: const Text('完了'),
              value: false,
              onChanged: (_) {},
            ),
            CheckboxListTile(
              title: const Text('キャンセル'),
              value: false,
              onChanged: (_) {},
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('キャンセル'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('適用'),
          ),
        ],
      ),
    );
  }

  void _showCalendarSettings(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('カレンダー設定'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              title: const Text('営業時間'),
              subtitle: const Text('9:00 - 21:00'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () {},
            ),
            ListTile(
              title: const Text('時間間隔'),
              subtitle: const Text('30分'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () {},
            ),
            ListTile(
              title: const Text('週の開始曜日'),
              subtitle: const Text('月曜日'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () {},
            ),
            SwitchListTile(
              title: const Text('週番号を表示'),
              value: false,
              onChanged: (_) {},
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('閉じる'),
          ),
        ],
      ),
    );
  }
}