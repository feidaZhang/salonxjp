// SalonX POS - Dashboard Screen
// Main dashboard with metrics, appointments, and quick actions

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';
import '../../auth/providers/auth_provider.dart';
import '../widgets/metric_card.dart';
import '../widgets/appointment_list_item.dart';
import '../widgets/staff_capacity_widget.dart';
import '../widgets/quick_action_button.dart';
import '../providers/dashboard_metrics_provider.dart';
import '../providers/appointments_provider.dart';
import '../providers/staff_capacity_provider.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({Key? key}) : super(key: key);

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  final ScrollController _scrollController = ScrollController();

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final currentUser = ref.watch(authStateProvider).value;
    
    return Scaffold(
      backgroundColor: AppColors.background,
      body: RefreshIndicator(
        onRefresh: _handleRefresh,
        child: CustomScrollView(
          controller: _scrollController,
          slivers: [
            // App Bar
            _buildAppBar(currentUser),
            
            // Main content
            SliverPadding(
              padding: const EdgeInsets.all(AppSpacing.large),
              sliver: SliverList(
                delegate: SliverChildListDelegate([
                  // Welcome section
                  _buildWelcomeSection(currentUser),
                  
                  const SizedBox(height: AppSpacing.extraLarge),
                  
                  // Metrics cards
                  _buildMetricsSection(),
                  
                  const SizedBox(height: AppSpacing.extraLarge),
                  
                  // Content sections
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Left column - Upcoming appointments
                      Expanded(
                        flex: 2,
                        child: _buildUpcomingAppointments(),
                      ),
                      
                      const SizedBox(width: AppSpacing.large),
                      
                      // Right column - Staff capacity
                      Expanded(
                        flex: 1,
                        child: _buildStaffCapacity(),
                      ),
                    ],
                  ),
                  
                  const SizedBox(height: AppSpacing.extraLarge),
                  
                  // Quick actions
                  _buildQuickActions(),
                  
                  // Bottom padding
                  const SizedBox(height: AppSpacing.extraLarge),
                ]),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAppBar(dynamic currentUser) {
    return SliverAppBar(
      floating: true,
      backgroundColor: AppColors.white,
      elevation: 0,
      automaticallyImplyLeading: false,
      flexibleSpace: Container(
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.large,
          AppSpacing.large,
          AppSpacing.large,
          AppSpacing.medium,
        ),
        child: SafeArea(
          child: Row(
            children: [
              Expanded(
                child: Text(
                  'ダッシュボード',
                  style: AppTextStyles.h1.copyWith(
                    color: AppColors.textPrimary,
                  ),
                ),
              ),
              
              // Language selector
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  border: Border.all(color: AppColors.outline),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      Icons.language,
                      size: 16,
                      color: AppColors.textSecondary,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      'EN',
                      style: AppTextStyles.bodySmall.copyWith(
                        color: AppColors.textSecondary,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ),
              
              const SizedBox(width: AppSpacing.medium),
              
              // New Booking button
              FilledButton.icon(
                onPressed: _handleNewBooking,
                icon: const Icon(Icons.add, size: 18),
                label: const Text('New Booking'),
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 12,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildWelcomeSection(dynamic currentUser) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Welcome Back',
          style: AppTextStyles.h2.copyWith(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.w700,
          ),
        ),
        const SizedBox(height: AppSpacing.small),
        Text(
          'Here\'s what\'s happening at your salon today',
          style: AppTextStyles.bodyMedium.copyWith(
            color: AppColors.textSecondary,
          ),
        ),
      ],
    );
  }

  Widget _buildMetricsSection() {
    final metricsAsync = ref.watch(dashboardMetricsProvider);
    
    return metricsAsync.when(
      data: (metrics) => Row(
        children: [
          Expanded(
            child: MetricCard(
              title: 'Today\'s Sales',
              value: '¥${_formatCurrency(metrics.todaysSales)}',
              change: '+12.5%',
              changeColor: AppColors.success,
              icon: Icons.attach_money,
              iconColor: AppColors.success,
            ),
          ),
          const SizedBox(width: AppSpacing.medium),
          Expanded(
            child: MetricCard(
              title: 'Today\'s Bookings',
              value: '${metrics.todaysBookings}',
              change: '+3',
              changeColor: AppColors.info,
              icon: Icons.calendar_today,
              iconColor: AppColors.info,
            ),
          ),
          const SizedBox(width: AppSpacing.medium),
          Expanded(
            child: MetricCard(
              title: 'New Clients',
              value: '${metrics.newClients}',
              change: '+2',
              changeColor: AppColors.warning,
              icon: Icons.person_add,
              iconColor: AppColors.warning,
            ),
          ),
          const SizedBox(width: AppSpacing.medium),
          Expanded(
            child: MetricCard(
              title: 'Average Spend',
              value: '¥${_formatCurrency(metrics.averageSpend)}',
              change: '+8.2%',
              changeColor: AppColors.primary,
              icon: Icons.trending_up,
              iconColor: AppColors.primary,
            ),
          ),
        ],
      ),
      loading: () => Row(
        children: List.generate(4, (index) => 
          const Expanded(
            child: Padding(
              padding: EdgeInsets.only(right: AppSpacing.medium),
              child: MetricCardSkeleton(),
            ),
          ),
        ),
      ),
      error: (error, stack) => Container(
        padding: const EdgeInsets.all(AppSpacing.large),
        decoration: BoxDecoration(
          color: AppColors.error.withOpacity(0.1),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppColors.error.withOpacity(0.3)),
        ),
        child: Row(
          children: [
            Icon(Icons.error_outline, color: AppColors.error),
            const SizedBox(width: AppSpacing.medium),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'メトリクス取得エラー',
                    style: AppTextStyles.bodyMedium.copyWith(
                      color: AppColors.error,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  Text(
                    '申し訳ございません、データの取得に失敗しました',
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.error,
                    ),
                  ),
                ],
              ),
            ),
            TextButton(
              onPressed: () => ref.refresh(dashboardMetricsProvider),
              child: const Text('再試行'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildUpcomingAppointments() {
    final appointmentsAsync = ref.watch(todayAppointmentsProvider);
    
    return Container(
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
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header
          Padding(
            padding: const EdgeInsets.all(AppSpacing.large),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppColors.warning.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(
                    Icons.schedule,
                    color: AppColors.warning,
                    size: 20,
                  ),
                ),
                const SizedBox(width: AppSpacing.medium),
                Text(
                  'Upcoming Appointments',
                  style: AppTextStyles.titleMedium.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ),
          
          // Appointments list
          appointmentsAsync.when(
            data: (appointments) => appointments.isEmpty
                ? _buildEmptyAppointments()
                : Column(
                    children: appointments.take(4).map((appointment) => 
                      AppointmentListItem(
                        appointment: appointment,
                        onTap: () => _handleAppointmentTap(appointment),
                      ),
                    ).toList(),
                  ),
            loading: () => Column(
              children: List.generate(3, (index) => 
                const AppointmentListItemSkeleton(),
              ),
            ),
            error: (error, stack) => _buildAppointmentsError(),
          ),
          
          // View all button
          Padding(
            padding: const EdgeInsets.all(AppSpacing.large),
            child: Center(
              child: TextButton.icon(
                onPressed: _handleViewAllAppointments,
                icon: const Icon(Icons.expand_more, size: 18),
                label: const Text('View All'),
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.primary,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStaffCapacity() {
    final staffCapacityAsync = ref.watch(staffCapacityProvider);
    
    return Container(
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
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header
          Padding(
            padding: const EdgeInsets.all(AppSpacing.large),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppColors.info.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(
                    Icons.people,
                    color: AppColors.info,
                    size: 20,
                  ),
                ),
                const SizedBox(width: AppSpacing.medium),
                Text(
                  'Staff Capacity',
                  style: AppTextStyles.titleMedium.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ),
          
          // Staff capacity list
          staffCapacityAsync.when(
            data: (staffList) => Column(
              children: staffList.map((staff) => 
                StaffCapacityWidget(
                  staff: staff,
                  onTap: () => _handleStaffTap(staff),
                ),
              ).toList(),
            ),
            loading: () => Column(
              children: List.generate(3, (index) => 
                const StaffCapacityWidgetSkeleton(),
              ),
            ),
            error: (error, stack) => _buildStaffCapacityError(),
          ),
        ],
      ),
    );
  }

  Widget _buildQuickActions() {
    return Container(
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
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.large),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Quick Actions',
              style: AppTextStyles.titleMedium.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: AppSpacing.large),
            Row(
              children: [
                Expanded(
                  child: QuickActionButton(
                    icon: Icons.event,
                    label: 'New Appointment',
                    onTap: _handleNewAppointment,
                  ),
                ),
                const SizedBox(width: AppSpacing.medium),
                Expanded(
                  child: QuickActionButton(
                    icon: Icons.person_add,
                    label: '新規お客様',
                    onTap: _handleNewCustomer,
                  ),
                ),
                const SizedBox(width: AppSpacing.medium),
                Expanded(
                  child: QuickActionButton(
                    icon: Icons.point_of_sale,
                    label: 'Sales Entry',
                    onTap: _handleSalesEntry,
                  ),
                ),
                const SizedBox(width: AppSpacing.medium),
                Expanded(
                  child: QuickActionButton(
                    icon: Icons.group,
                    label: 'Staff',
                    onTap: _handleStaffManagement,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyAppointments() {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.extraLarge),
      child: Center(
        child: Column(
          children: [
            Icon(
              Icons.calendar_today_outlined,
              size: 48,
              color: AppColors.textSecondary.withOpacity(0.5),
            ),
            const SizedBox(height: AppSpacing.medium),
            Text(
              '本日の予約はありません',
              style: AppTextStyles.bodyMedium.copyWith(
                color: AppColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAppointmentsError() {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.large),
      child: Center(
        child: Column(
          children: [
            Icon(Icons.error_outline, color: AppColors.error),
            const SizedBox(height: AppSpacing.medium),
            Text(
              '予約データの取得に失敗しました',
              style: AppTextStyles.bodyMedium.copyWith(
                color: AppColors.error,
              ),
            ),
            const SizedBox(height: AppSpacing.medium),
            TextButton(
              onPressed: () => ref.refresh(todayAppointmentsProvider),
              child: const Text('再試行'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStaffCapacityError() {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.large),
      child: Center(
        child: Column(
          children: [
            Icon(Icons.error_outline, color: AppColors.error),
            const SizedBox(height: AppSpacing.medium),
            Text(
              'スタッフデータの取得に失敗しました',
              style: AppTextStyles.bodyMedium.copyWith(
                color: AppColors.error,
              ),
            ),
            const SizedBox(height: AppSpacing.medium),
            TextButton(
              onPressed: () => ref.refresh(staffCapacityProvider),
              child: const Text('再試行'),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _handleRefresh() async {
    final timer = PerformanceMonitor().startTimer('ui_dashboard_refresh');
    
    try {
      await Future.wait([
        ref.refresh(dashboardMetricsProvider.future),
        ref.refresh(todayAppointmentsProvider.future),
        ref.refresh(staffCapacityProvider.future),
      ]);
    } finally {
      timer.stop();
    }
  }

  void _handleNewBooking() {
    // TODO: Navigate to new booking screen
    print('Navigate to new booking');
  }

  void _handleAppointmentTap(dynamic appointment) {
    // TODO: Navigate to appointment details
    print('View appointment: ${appointment.id}');
  }

  void _handleViewAllAppointments() {
    // TODO: Navigate to appointments screen
    print('Navigate to appointments');
  }

  void _handleStaffTap(dynamic staff) {
    // TODO: Navigate to staff details
    print('View staff: ${staff.id}');
  }

  void _handleNewAppointment() {
    // TODO: Navigate to new appointment
    print('Navigate to new appointment');
  }

  void _handleNewCustomer() {
    // TODO: Navigate to new customer
    print('Navigate to new customer');
  }

  void _handleSalesEntry() {
    // TODO: Navigate to POS
    print('Navigate to POS');
  }

  void _handleStaffManagement() {
    // TODO: Navigate to staff management
    print('Navigate to staff management');
  }

  String _formatCurrency(double amount) {
    return amount.toStringAsFixed(0).replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }
}

// Skeleton loading widgets
class MetricCardSkeleton extends StatelessWidget {
  const MetricCardSkeleton({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.large),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: AppColors.shadow.withOpacity(0.1),
            offset: const Offset(0, 2),
            blurRadius: 8,
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 100,
            height: 16,
            decoration: BoxDecoration(
              color: AppColors.surfaceVariant,
              borderRadius: BorderRadius.circular(4),
            ),
          ),
          const SizedBox(height: AppSpacing.medium),
          Container(
            width: 80,
            height: 24,
            decoration: BoxDecoration(
              color: AppColors.surfaceVariant,
              borderRadius: BorderRadius.circular(4),
            ),
          ),
        ],
      ),
    );
  }
}

class AppointmentListItemSkeleton extends StatelessWidget {
  const AppointmentListItemSkeleton({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.large),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: AppColors.surfaceVariant,
              borderRadius: BorderRadius.circular(8),
            ),
          ),
          const SizedBox(width: AppSpacing.medium),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: double.infinity,
                  height: 16,
                  decoration: BoxDecoration(
                    color: AppColors.surfaceVariant,
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
                const SizedBox(height: 4),
                Container(
                  width: 150,
                  height: 14,
                  decoration: BoxDecoration(
                    color: AppColors.surfaceVariant,
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class StaffCapacityWidgetSkeleton extends StatelessWidget {
  const StaffCapacityWidgetSkeleton({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.large),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 100,
                  height: 16,
                  decoration: BoxDecoration(
                    color: AppColors.surfaceVariant,
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
                const SizedBox(height: 4),
                Container(
                  width: 60,
                  height: 14,
                  decoration: BoxDecoration(
                    color: AppColors.surfaceVariant,
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
              ],
            ),
          ),
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: AppColors.surfaceVariant,
              shape: BoxShape.circle,
            ),
          ),
        ],
      ),
    );
  }
}