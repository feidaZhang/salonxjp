// SalonX POS - Appointment Detail Panel
// Panel for viewing and editing appointment details

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';
import 'appointment_data_source.dart';

class AppointmentDetailPanel extends ConsumerWidget {
  final dynamic appointment;
  final VoidCallback onAppointmentUpdated;

  const AppointmentDetailPanel({
    Key? key,
    required this.appointment,
    required this.onAppointmentUpdated,
  }) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final apt = appointment as CalendarAppointment;
    
    return Dialog(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
      ),
      child: Container(
        width: 500,
        constraints: const BoxConstraints(maxHeight: 600),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Header with status
            Container(
              padding: const EdgeInsets.all(AppSpacing.large),
              decoration: BoxDecoration(
                color: apt.color.withOpacity(0.1),
                borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(16),
                ),
              ),
              child: Row(
                children: [
                  Icon(
                    apt.statusIcon,
                    color: apt.color,
                    size: 24,
                  ),
                  const SizedBox(width: AppSpacing.medium),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          apt.formattedClientName,
                          style: AppTextStyles.titleLarge.copyWith(
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          apt.statusText,
                          style: AppTextStyles.bodyMedium.copyWith(
                            color: apt.color,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(Icons.close),
                    style: IconButton.styleFrom(
                      backgroundColor: AppColors.white,
                      foregroundColor: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),

            // Content
            Flexible(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(AppSpacing.large),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Date and time
                    _buildInfoSection(
                      icon: Icons.calendar_today,
                      title: '日時',
                      content: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _formatDate(apt.startTime),
                            style: AppTextStyles.bodyLarge.copyWith(
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            apt.timeRange,
                            style: AppTextStyles.bodyMedium,
                          ),
                          Text(
                            '所要時間: ${apt.durationMinutes}分',
                            style: AppTextStyles.bodySmall.copyWith(
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),

                    const SizedBox(height: AppSpacing.large),

                    // Staff
                    _buildInfoSection(
                      icon: Icons.person,
                      title: '担当スタッフ',
                      content: Text(
                        apt.staffName,
                        style: AppTextStyles.bodyLarge,
                      ),
                    ),

                    const SizedBox(height: AppSpacing.large),

                    // Services
                    _buildInfoSection(
                      icon: Icons.spa,
                      title: 'サービス',
                      content: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            apt.servicesText,
                            style: AppTextStyles.bodyLarge,
                          ),
                          const SizedBox(height: 4),
                          Text(
                            apt.formattedPrice,
                            style: AppTextStyles.titleMedium.copyWith(
                              color: AppColors.primary,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),

                    if (apt.notes != null && apt.notes!.isNotEmpty) ...[
                      const SizedBox(height: AppSpacing.large),
                      _buildInfoSection(
                        icon: Icons.note,
                        title: 'メモ',
                        content: Container(
                          padding: const EdgeInsets.all(AppSpacing.small),
                          decoration: BoxDecoration(
                            color: AppColors.surface,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            apt.notes!,
                            style: AppTextStyles.bodyMedium,
                          ),
                        ),
                      ),
                    ],

                    const SizedBox(height: AppSpacing.large),

                    // Quick actions
                    Wrap(
                      spacing: AppSpacing.small,
                      runSpacing: AppSpacing.small,
                      children: [
                        if (apt.needsConfirmation)
                          _buildActionChip(
                            icon: Icons.check_circle,
                            label: '確認',
                            color: AppColors.success,
                            onTap: () => _confirmAppointment(context),
                          ),
                        if (!apt.isPast && apt.status != AppointmentStatus.completed)
                          _buildActionChip(
                            icon: Icons.play_arrow,
                            label: '開始',
                            color: AppColors.info,
                            onTap: () => _startAppointment(context),
                          ),
                        if (apt.status == AppointmentStatus.inProgress)
                          _buildActionChip(
                            icon: Icons.stop,
                            label: '完了',
                            color: AppColors.success,
                            onTap: () => _completeAppointment(context),
                          ),
                        _buildActionChip(
                          icon: Icons.phone,
                          label: '電話',
                          color: AppColors.primary,
                          onTap: () => _callClient(context),
                        ),
                        _buildActionChip(
                          icon: Icons.message,
                          label: 'メッセージ',
                          color: AppColors.primary,
                          onTap: () => _messageClient(context),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            // Actions
            Container(
              padding: const EdgeInsets.all(AppSpacing.large),
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: const BorderRadius.vertical(
                  bottom: Radius.circular(16),
                ),
              ),
              child: Row(
                children: [
                  if (!apt.isPast && apt.status != AppointmentStatus.cancelled)
                    TextButton.icon(
                      onPressed: () => _cancelAppointment(context),
                      icon: const Icon(Icons.cancel),
                      label: const Text('キャンセル'),
                      style: TextButton.styleFrom(
                        foregroundColor: AppColors.error,
                      ),
                    ),
                  const Spacer(),
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    style: TextButton.styleFrom(
                      foregroundColor: AppColors.textSecondary,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 20,
                        vertical: 12,
                      ),
                    ),
                    child: const Text('閉じる'),
                  ),
                  if (!apt.isPast && apt.isDraggable) ...[
                    const SizedBox(width: AppSpacing.small),
                    FilledButton.icon(
                      onPressed: () => _editAppointment(context),
                      icon: const Icon(Icons.edit, size: 18),
                      label: const Text('編集'),
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 20,
                          vertical: 12,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoSection({
    required IconData icon,
    required String title,
    required Widget content,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: AppColors.primary.withOpacity(0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(
            icon,
            color: AppColors.primary,
            size: 20,
          ),
        ),
        const SizedBox(width: AppSpacing.medium),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: AppTextStyles.caption.copyWith(
                  color: AppColors.textSecondary,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 4),
              content,
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildActionChip({
    required IconData icon,
    required String label,
    required Color color,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.symmetric(
          horizontal: 12,
          vertical: 8,
        ),
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: color.withOpacity(0.3)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 16, color: color),
            const SizedBox(width: 6),
            Text(
              label,
              style: AppTextStyles.bodySmall.copyWith(
                color: color,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    final weekdays = ['日', '月', '火', '水', '木', '金', '土'];
    final weekday = weekdays[date.weekday % 7];
    return '${date.year}年${date.month}月${date.day}日 ($weekday)';
  }

  void _confirmAppointment(BuildContext context) {
    // TODO: Implement appointment confirmation
    onAppointmentUpdated();
    Navigator.pop(context);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('予約を確認しました')),
    );
  }

  void _startAppointment(BuildContext context) {
    // TODO: Implement appointment start
    onAppointmentUpdated();
    Navigator.pop(context);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('施術を開始しました')),
    );
  }

  void _completeAppointment(BuildContext context) {
    // TODO: Implement appointment completion
    onAppointmentUpdated();
    Navigator.pop(context);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('施術を完了しました')),
    );
  }

  void _cancelAppointment(BuildContext context) {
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
              onAppointmentUpdated();
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('予約をキャンセルしました')),
              );
            },
            style: FilledButton.styleFrom(backgroundColor: AppColors.error),
            child: const Text('キャンセル'),
          ),
        ],
      ),
    );
  }

  void _editAppointment(BuildContext context) {
    // TODO: Implement appointment editing
    Navigator.pop(context);
  }

  void _callClient(BuildContext context) {
    // TODO: Implement client calling
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('電話機能は開発中です')),
    );
  }

  void _messageClient(BuildContext context) {
    // TODO: Implement client messaging
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('メッセージ機能は開発中です')),
    );
  }
}