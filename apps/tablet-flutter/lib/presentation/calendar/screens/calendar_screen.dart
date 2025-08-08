// SalonX POS - Calendar Screen
// Main calendar view with month/week/day views and appointment management

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:syncfusion_flutter_calendar/calendar.dart';
import 'package:intl/intl.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';
import '../../../infrastructure/performance/performance_monitor.dart';
import '../providers/calendar_view_provider.dart';
import '../providers/selected_date_provider.dart';
import '../providers/staff_filter_provider.dart';
import '../providers/appointments_provider.dart';
import '../widgets/calendar_header.dart';
import '../widgets/appointment_data_source.dart';
import '../widgets/new_appointment_dialog.dart';
import '../widgets/appointment_detail_panel.dart';

class CalendarScreen extends ConsumerStatefulWidget {
  const CalendarScreen({Key? key}) : super(key: key);

  @override
  ConsumerState<CalendarScreen> createState() => _CalendarScreenState();
}

class _CalendarScreenState extends ConsumerState<CalendarScreen> {
  late CalendarController _calendarController;
  final GlobalKey<SfCalendarState> _calendarKey = GlobalKey();

  @override
  void initState() {
    super.initState();
    _calendarController = CalendarController();
    _calendarController.view = CalendarView.month;
    _calendarController.displayDate = DateTime.now();
  }

  @override
  void dispose() {
    _calendarController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final selectedDate = ref.watch(selectedDateProvider);
    final calendarView = ref.watch(calendarViewProvider);
    final selectedStaff = ref.watch(staffFilterProvider);
    final appointmentsAsync = ref.watch(appointmentsProvider(selectedDate));
    
    // Update calendar controller when view changes
    if (_calendarController.view != _mapCalendarView(calendarView)) {
      _calendarController.view = _mapCalendarView(calendarView);
    }

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Column(
        children: [
          // Calendar Header with controls
          CalendarHeader(
            selectedDate: selectedDate,
            currentView: calendarView,
            selectedStaff: selectedStaff,
            onDateChanged: (date) {
              ref.read(selectedDateProvider.notifier).state = date;
              _calendarController.displayDate = date;
            },
            onViewChanged: (view) {
              ref.read(calendarViewProvider.notifier).state = view;
            },
            onStaffFilterChanged: (staff) {
              ref.read(staffFilterProvider.notifier).updateFilter(staff);
            },
            onNewAppointment: _showNewAppointmentDialog,
          ),
          
          // Main Calendar View
          Expanded(
            child: Container(
              margin: const EdgeInsets.all(AppSpacing.medium),
              decoration: BoxDecoration(
                color: AppColors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.shadow.withOpacity(0.1),
                    offset: const Offset(0, 2),
                    blurRadius: 8,
                  ),
                ],
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(16),
                child: appointmentsAsync.when(
                  data: (appointments) => _buildCalendar(appointments),
                  loading: () => _buildLoadingState(),
                  error: (error, stack) => _buildErrorState(error),
                ),
              ),
            ),
          ),
        ],
      ),
      
      // Floating Action Button for quick appointment
      floatingActionButton: _buildFloatingActionButton(),
    );
  }

  Widget _buildCalendar(List<dynamic> appointments) {
    // Filter appointments based on selected staff
    final filteredAppointments = _filterAppointmentsByStaff(appointments);
    
    return SfCalendar(
      key: _calendarKey,
      controller: _calendarController,
      dataSource: AppointmentDataSource(filteredAppointments),
      
      // View settings
      view: _calendarController.view!,
      firstDayOfWeek: 1, // Monday as first day (common in Japan)
      showNavigationArrow: false, // We use custom navigation
      showDatePickerButton: false,
      
      // Japanese locale settings
      monthViewSettings: MonthViewSettings(
        appointmentDisplayMode: MonthAppointmentDisplayMode.appointment,
        showAgenda: true,
        agendaViewHeight: 200,
        monthCellStyle: MonthCellStyle(
          textStyle: AppTextStyles.bodyMedium,
          trailingDatesTextStyle: AppTextStyles.bodyMedium.copyWith(
            color: AppColors.textSecondary.withOpacity(0.5),
          ),
          leadingDatesTextStyle: AppTextStyles.bodyMedium.copyWith(
            color: AppColors.textSecondary.withOpacity(0.5),
          ),
        ),
        agendaStyle: AgendaStyle(
          appointmentTextStyle: AppTextStyles.bodyMedium,
          dateTextStyle: AppTextStyles.bodyMedium.copyWith(
            fontWeight: FontWeight.w600,
          ),
          dayTextStyle: AppTextStyles.caption,
        ),
      ),
      
      // Week view settings
      timeSlotViewSettings: TimeSlotViewSettings(
        startHour: 9, // Salon typically opens at 9 AM
        endHour: 21, // Closes at 9 PM
        timeInterval: const Duration(minutes: 30),
        timeIntervalHeight: 70,
        timeFormat: 'HH:mm', // 24-hour format for Japan
        timeTextStyle: AppTextStyles.caption,
        dateFormat: 'd',
        dayFormat: 'EEE',
      ),
      
      // Header style
      headerStyle: CalendarHeaderStyle(
        textAlign: TextAlign.center,
        backgroundColor: AppColors.primary.withOpacity(0.05),
        textStyle: AppTextStyles.titleLarge.copyWith(
          color: AppColors.primary,
          fontWeight: FontWeight.w600,
        ),
      ),
      
      // Cell styling
      cellBorderColor: AppColors.outline.withOpacity(0.2),
      todayHighlightColor: AppColors.primary,
      selectionDecoration: BoxDecoration(
        color: AppColors.primary.withOpacity(0.1),
        border: Border.all(color: AppColors.primary, width: 2),
        borderRadius: BorderRadius.circular(4),
      ),
      
      // Callbacks
      onTap: _handleCalendarTap,
      onLongPress: _handleCalendarLongPress,
      onViewChanged: _handleViewChanged,
      onSelectionChanged: _handleSelectionChanged,
      
      // Drag and drop settings
      allowDragAndDrop: true,
      dragAndDropSettings: DragAndDropSettings(
        allowNavigation: true,
        allowScroll: true,
        autoNavigateDelay: const Duration(seconds: 1),
        indicatorTimeFormat: 'HH:mm',
        showTimeIndicator: true,
      ),
      onDragStart: _handleDragStart,
      onDragUpdate: _handleDragUpdate,
      onDragEnd: _handleDragEnd,
      
      // Load more functionality for performance
      loadMoreWidgetBuilder: (BuildContext context, LoadMoreCallback loadMore) {
        return FutureBuilder<void>(
          future: loadMore(),
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return Container(
                height: 50,
                alignment: Alignment.center,
                child: const CircularProgressIndicator(),
              );
            }
            return Container();
          },
        );
      },
    );
  }

  Widget _buildLoadingState() {
    return const Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          CircularProgressIndicator(),
          SizedBox(height: AppSpacing.medium),
          Text(
            '予約データを読み込み中...',
            style: AppTextStyles.bodyMedium,
          ),
        ],
      ),
    );
  }

  Widget _buildErrorState(Object error) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.error_outline,
            size: 48,
            color: AppColors.error,
          ),
          const SizedBox(height: AppSpacing.medium),
          Text(
            '予約データの取得に失敗しました',
            style: AppTextStyles.titleMedium.copyWith(
              color: AppColors.error,
            ),
          ),
          const SizedBox(height: AppSpacing.small),
          Text(
            '申し訳ございません、後でもう一度お試しください',
            style: AppTextStyles.bodyMedium.copyWith(
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.large),
          FilledButton.icon(
            onPressed: () {
              ref.invalidate(appointmentsProvider);
            },
            icon: const Icon(Icons.refresh),
            label: const Text('再試行'),
          ),
        ],
      ),
    );
  }

  Widget _buildFloatingActionButton() {
    return FloatingActionButton.extended(
      onPressed: _showNewAppointmentDialog,
      backgroundColor: AppColors.primary,
      icon: const Icon(Icons.add),
      label: const Text('新規予約'),
      tooltip: '新規予約を作成',
    );
  }

  // Helper methods
  CalendarView _mapCalendarView(AppCalendarView view) {
    switch (view) {
      case AppCalendarView.month:
        return CalendarView.month;
      case AppCalendarView.week:
        return CalendarView.week;
      case AppCalendarView.day:
        return CalendarView.day;
    }
  }

  List<dynamic> _filterAppointmentsByStaff(List<dynamic> appointments) {
    final selectedStaff = ref.read(staffFilterProvider);
    if (selectedStaff.isEmpty) {
      return appointments;
    }
    return appointments.where((apt) => 
      selectedStaff.contains(apt.staffId)
    ).toList();
  }

  // Calendar event handlers
  void _handleCalendarTap(CalendarTapDetails details) {
    final timer = PerformanceMonitor().startTimer(
      'calendar_tap',
      category: 'ui',
      metadata: {
        'element': details.targetElement.name,
        'date': details.date?.toIso8601String() ?? 'null',
      },
    );

    try {
      if (details.targetElement == CalendarElement.calendarCell) {
        // Tapped on empty cell - show new appointment dialog
        if (details.appointments == null || details.appointments!.isEmpty) {
          _showNewAppointmentDialog(preselectedDate: details.date);
        }
      } else if (details.targetElement == CalendarElement.appointment) {
        // Tapped on appointment - show details
        if (details.appointments != null && details.appointments!.isNotEmpty) {
          _showAppointmentDetails(details.appointments!.first);
        }
      }
    } finally {
      timer.stop();
    }
  }

  void _handleCalendarLongPress(CalendarLongPressDetails details) {
    if (details.targetElement == CalendarElement.appointment && 
        details.appointments != null && 
        details.appointments!.isNotEmpty) {
      // Long press on appointment - show context menu
      _showAppointmentContextMenu(details.appointments!.first, details.globalPosition);
    }
  }

  void _handleViewChanged(ViewChangedDetails details) {
    // Update the selected date when view changes
    if (details.visibleDates.isNotEmpty) {
      final middleDate = details.visibleDates[details.visibleDates.length ~/ 2];
      ref.read(selectedDateProvider.notifier).state = middleDate;
    }
  }

  void _handleSelectionChanged(CalendarSelectionDetails details) {
    if (details.date != null) {
      ref.read(selectedDateProvider.notifier).state = details.date!;
    }
  }

  // Drag and drop handlers
  void _handleDragStart(AppointmentDragStartDetails details) {
    // Log drag start for performance monitoring
    PerformanceMonitor().startTimer(
      'appointment_drag',
      category: 'interaction',
      metadata: {
        'appointment_id': details.appointment?.id ?? 'unknown',
      },
    );
  }

  void _handleDragUpdate(AppointmentDragUpdateDetails details) {
    // Could show visual feedback during drag
  }

  void _handleDragEnd(AppointmentDragEndDetails details) {
    final timer = PerformanceMonitor().getTimer('appointment_drag');
    timer?.stop();

    if (details.appointment != null && details.droppingTime != null) {
      // Check for conflicts before confirming the reschedule
      _checkAndRescheduleAppointment(
        details.appointment!,
        details.droppingTime!,
        details.sourceResource,
        details.targetResource,
      );
    }
  }

  // Dialog and interaction methods
  void _showNewAppointmentDialog({DateTime? preselectedDate}) {
    showDialog(
      context: context,
      builder: (context) => NewAppointmentDialog(
        preselectedDate: preselectedDate ?? ref.read(selectedDateProvider),
        onAppointmentCreated: () {
          // Refresh appointments
          ref.invalidate(appointmentsProvider);
        },
      ),
    );
  }

  void _showAppointmentDetails(dynamic appointment) {
    showDialog(
      context: context,
      builder: (context) => AppointmentDetailPanel(
        appointment: appointment,
        onAppointmentUpdated: () {
          ref.invalidate(appointmentsProvider);
        },
      ),
    );
  }

  void _showAppointmentContextMenu(dynamic appointment, Offset position) {
    showMenu(
      context: context,
      position: RelativeRect.fromLTRB(
        position.dx,
        position.dy,
        position.dx,
        position.dy,
      ),
      items: [
        PopupMenuItem(
          child: ListTile(
            leading: const Icon(Icons.edit),
            title: const Text('編集'),
            onTap: () {
              Navigator.pop(context);
              _showAppointmentDetails(appointment);
            },
          ),
        ),
        PopupMenuItem(
          child: ListTile(
            leading: const Icon(Icons.content_copy),
            title: const Text('複製'),
            onTap: () {
              Navigator.pop(context);
              _duplicateAppointment(appointment);
            },
          ),
        ),
        PopupMenuItem(
          child: ListTile(
            leading: Icon(Icons.cancel, color: AppColors.error),
            title: Text('キャンセル', style: TextStyle(color: AppColors.error)),
            onTap: () {
              Navigator.pop(context);
              _cancelAppointment(appointment);
            },
          ),
        ),
      ],
    );
  }

  void _checkAndRescheduleAppointment(
    dynamic appointment,
    DateTime newTime,
    dynamic sourceResource,
    dynamic targetResource,
  ) async {
    // Check for conflicts
    final hasConflict = await ref.read(conflictDetectorProvider).checkConflict(
      appointment,
      newTime,
      targetResource,
    );

    if (hasConflict) {
      // Show conflict dialog
      showDialog(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('予約の競合'),
          content: const Text('この時間帯には既に予約があります。続行しますか？'),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('キャンセル'),
            ),
            FilledButton(
              onPressed: () {
                Navigator.pop(context);
                _confirmReschedule(appointment, newTime, targetResource);
              },
              child: const Text('続行'),
            ),
          ],
        ),
      );
    } else {
      _confirmReschedule(appointment, newTime, targetResource);
    }
  }

  void _confirmReschedule(dynamic appointment, DateTime newTime, dynamic targetResource) {
    // Update appointment with new time
    ref.read(appointmentServiceProvider).rescheduleAppointment(
      appointment.id,
      newTime,
      targetResource?.id,
    ).then((_) {
      ref.invalidate(appointmentsProvider);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('予約を変更しました')),
      );
    }).catchError((error) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('予約の変更に失敗しました: $error'),
          backgroundColor: AppColors.error,
        ),
      );
    });
  }

  void _duplicateAppointment(dynamic appointment) {
    // Implementation for duplicating appointment
    _showNewAppointmentDialog(preselectedDate: appointment.startTime);
  }

  void _cancelAppointment(dynamic appointment) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('予約のキャンセル'),
        content: const Text('この予約をキャンセルしてもよろしいですか？'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('戻る'),
          ),
          FilledButton(
            onPressed: () {
              Navigator.pop(context);
              ref.read(appointmentServiceProvider).cancelAppointment(
                appointment.id,
                'Staff cancelled',
              ).then((_) {
                ref.invalidate(appointmentsProvider);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('予約をキャンセルしました')),
                );
              });
            },
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.error,
            ),
            child: const Text('キャンセル'),
          ),
        ],
      ),
    );
  }
}

// View type enum
enum AppCalendarView {
  month,
  week,
  day,
}