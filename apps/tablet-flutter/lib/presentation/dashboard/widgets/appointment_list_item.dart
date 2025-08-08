// SalonX POS - Appointment List Item Widget
// Displays appointment information with Japanese status labels

import 'package:flutter/material.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';

// Appointment data model
class AppointmentInfo {
  final String id;
  final String clientName;
  final String staffName;
  final DateTime scheduledTime;
  final String serviceName;
  final String status;
  final Duration? duration;
  final double? price;

  const AppointmentInfo({
    required this.id,
    required this.clientName,
    required this.staffName,
    required this.scheduledTime,
    required this.serviceName,
    required this.status,
    this.duration,
    this.price,
  });
}

class AppointmentListItem extends StatefulWidget {
  final AppointmentInfo appointment;
  final VoidCallback? onTap;
  final bool showDate;
  final EdgeInsets? padding;

  const AppointmentListItem({
    Key? key,
    required this.appointment,
    this.onTap,
    this.showDate = false,
    this.padding,
  }) : super(key: key);

  @override
  State<AppointmentListItem> createState() => _AppointmentListItemState();
}

class _AppointmentListItemState extends State<AppointmentListItem>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;
  bool _isPressed = false;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 150),
      vsync: this,
    );

    _scaleAnimation = Tween<double>(
      begin: 1.0,
      end: 0.99,
    ).animate(CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    ));
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  void _handleTapDown(TapDownDetails details) {
    if (widget.onTap == null) return;
    setState(() => _isPressed = true);
    _animationController.forward();
  }

  void _handleTapUp(TapUpDetails details) {
    if (widget.onTap == null) return;
    setState(() => _isPressed = false);
    _animationController.reverse();
  }

  void _handleTapCancel() {
    setState(() => _isPressed = false);
    _animationController.reverse();
  }

  @override
  Widget build(BuildContext context) {
    final statusInfo = _getJapaneseStatusInfo(widget.appointment.status);
    
    return AnimatedBuilder(
      animation: _scaleAnimation,
      builder: (context, child) {
        return Transform.scale(
          scale: _scaleAnimation.value,
          child: GestureDetector(
            onTapDown: _handleTapDown,
            onTapUp: _handleTapUp,
            onTapCancel: _handleTapCancel,
            onTap: widget.onTap,
            child: Container(
              padding: widget.padding ?? const EdgeInsets.all(AppSpacing.large),
              decoration: BoxDecoration(
                color: widget.onTap != null && _isPressed
                    ? AppColors.surfaceVariant.withOpacity(0.5)
                    : Colors.transparent,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                children: [
                  // Time display
                  Container(
                    width: 60,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _formatTime(widget.appointment.scheduledTime),
                          style: AppTextStyles.titleSmall.copyWith(
                            color: AppColors.textPrimary,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        if (widget.showDate)
                          Text(
                            _formatJapaneseDate(widget.appointment.scheduledTime),
                            style: AppTextStyles.bodySmall.copyWith(
                              color: AppColors.textSecondary,
                            ),
                          ),
                      ],
                    ),
                  ),

                  const SizedBox(width: AppSpacing.medium),

                  // Appointment details
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Client name
                        Text(
                          '${widget.appointment.clientName} 様',
                          style: AppTextStyles.bodyMedium.copyWith(
                            color: AppColors.textPrimary,
                            fontWeight: FontWeight.w600,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),

                        const SizedBox(height: 2),

                        // Service and staff
                        Text(
                          '${widget.appointment.serviceName} • ${widget.appointment.staffName}',
                          style: AppTextStyles.bodySmall.copyWith(
                            color: AppColors.textSecondary,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),

                        // Duration and price (if available)
                        if (widget.appointment.duration != null || widget.appointment.price != null) ...[
                          const SizedBox(height: 2),
                          Row(
                            children: [
                              if (widget.appointment.duration != null) ...[
                                Icon(
                                  Icons.schedule,
                                  size: 12,
                                  color: AppColors.textSecondary,
                                ),
                                const SizedBox(width: 2),
                                Text(
                                  '${widget.appointment.duration!.inMinutes}分',
                                  style: AppTextStyles.bodySmall.copyWith(
                                    color: AppColors.textSecondary,
                                    fontSize: 11,
                                  ),
                                ),
                              ],
                              if (widget.appointment.duration != null && widget.appointment.price != null)
                                Text(
                                  ' • ',
                                  style: AppTextStyles.bodySmall.copyWith(
                                    color: AppColors.textSecondary,
                                    fontSize: 11,
                                  ),
                                ),
                              if (widget.appointment.price != null) ...[
                                Icon(
                                  Icons.yen,
                                  size: 12,
                                  color: AppColors.textSecondary,
                                ),
                                const SizedBox(width: 2),
                                Text(
                                  widget.appointment.price!.toStringAsFixed(0),
                                  style: AppTextStyles.bodySmall.copyWith(
                                    color: AppColors.textSecondary,
                                    fontSize: 11,
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ],
                      ],
                    ),
                  ),

                  const SizedBox(width: AppSpacing.medium),

                  // Status badge
                  _JapaneseStatusBadge(
                    status: widget.appointment.status,
                    statusInfo: statusInfo,
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  String _formatTime(DateTime dateTime) {
    return '${dateTime.hour.toString().padLeft(2, '0')}:'
           '${dateTime.minute.toString().padLeft(2, '0')}';
  }

  String _formatJapaneseDate(DateTime dateTime) {
    return '${dateTime.month}/${dateTime.day}';
  }

  _StatusInfo _getJapaneseStatusInfo(String status) {
    switch (status.toLowerCase()) {
      case 'scheduled':
      case 'pending':
        return _StatusInfo(AppColors.warning, '予約済み', Icons.schedule);
      case 'confirmed':
        return _StatusInfo(AppColors.primary, '確認済み', Icons.check_circle_outline);
      case 'in_progress':
      case 'active':
        return _StatusInfo(AppColors.info, '施術中', Icons.play_circle_outline);
      case 'completed':
      case 'finished':
        return _StatusInfo(AppColors.success, '完了', Icons.check_circle);
      case 'cancelled':
        return _StatusInfo(AppColors.error, 'キャンセル', Icons.cancel_outlined);
      case 'no_show':
        return _StatusInfo(AppColors.error, '未来店', Icons.person_off);
      case 'waiting':
        return _StatusInfo(AppColors.info, '保留中', Icons.hourglass_empty);
      case 'new':
        return _StatusInfo(AppColors.info, '新規', Icons.fiber_new);
      default:
        return _StatusInfo(AppColors.textSecondary, status, Icons.help_outline);
    }
  }
}

class _JapaneseStatusBadge extends StatelessWidget {
  final String status;
  final _StatusInfo statusInfo;

  const _JapaneseStatusBadge({
    required this.status,
    required this.statusInfo,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: statusInfo.color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: statusInfo.color.withOpacity(0.3)),
      ),
      child: Text(
        statusInfo.text,
        style: AppTextStyles.bodySmall.copyWith(
          color: statusInfo.color,
          fontWeight: FontWeight.w600,
          fontSize: 10,
        ),
      ),
    );
  }
}

class _StatusInfo {
  final Color color;
  final String text;
  final IconData icon;

  const _StatusInfo(this.color, this.text, this.icon);
}

/// Compact appointment item for dense lists
class CompactAppointmentItem extends StatelessWidget {
  final AppointmentInfo appointment;
  final VoidCallback? onTap;

  const CompactAppointmentItem({
    Key? key,
    required this.appointment,
    this.onTap,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.medium,
          vertical: AppSpacing.small,
        ),
        child: Row(
          children: [
            // Time
            SizedBox(
              width: 50,
              child: Text(
                _formatTime(appointment.scheduledTime),
                style: AppTextStyles.bodySmall.copyWith(
                  color: AppColors.textPrimary,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),

            const SizedBox(width: AppSpacing.small),

            // Client and service
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${appointment.clientName} 様',
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.textPrimary,
                      fontWeight: FontWeight.w500,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                  Text(
                    appointment.serviceName,
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.textSecondary,
                      fontSize: 11,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),

            // Status dot
            Container(
              width: 8,
              height: 8,
              decoration: BoxDecoration(
                color: _getStatusColor(appointment.status),
                shape: BoxShape.circle,
              ),
            ),
          ],
        ),
      ),
    );
  }

  String _formatTime(DateTime dateTime) {
    return '${dateTime.hour.toString().padLeft(2, '0')}:'
           '${dateTime.minute.toString().padLeft(2, '0')}';
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'scheduled':
      case 'pending':
        return AppColors.warning;
      case 'confirmed':
        return AppColors.primary;
      case 'in_progress':
      case 'active':
        return AppColors.info;
      case 'completed':
      case 'finished':
        return AppColors.success;
      case 'cancelled':
      case 'no_show':
        return AppColors.error;
      case 'new':
        return AppColors.info;
      default:
        return AppColors.textSecondary;
    }
  }
}

/// Appointment item skeleton for loading states
class AppointmentItemSkeleton extends StatefulWidget {
  final EdgeInsets? padding;

  const AppointmentItemSkeleton({
    Key? key,
    this.padding,
  }) : super(key: key);

  @override
  State<AppointmentItemSkeleton> createState() => _AppointmentItemSkeletonState();
}

class _AppointmentItemSkeletonState extends State<AppointmentItemSkeleton>
    with SingleTickerProviderStateMixin {
  late AnimationController _shimmerController;
  late Animation<double> _shimmerAnimation;

  @override
  void initState() {
    super.initState();
    _shimmerController = AnimationController(
      duration: const Duration(milliseconds: 1500),
      vsync: this,
    )..repeat();

    _shimmerAnimation = Tween<double>(
      begin: -1.0,
      end: 2.0,
    ).animate(CurvedAnimation(
      parent: _shimmerController,
      curve: Curves.easeInOut,
    ));
  }

  @override
  void dispose() {
    _shimmerController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: widget.padding ?? const EdgeInsets.all(AppSpacing.large),
      child: AnimatedBuilder(
        animation: _shimmerAnimation,
        builder: (context, child) {
          return ShaderMask(
            shaderCallback: (bounds) {
              return LinearGradient(
                begin: Alignment.centerLeft,
                end: Alignment.centerRight,
                colors: [
                  Colors.grey[300]!,
                  Colors.grey[100]!,
                  Colors.grey[300]!,
                ],
                stops: [
                  (_shimmerAnimation.value - 0.3).clamp(0.0, 1.0),
                  _shimmerAnimation.value.clamp(0.0, 1.0),
                  (_shimmerAnimation.value + 0.3).clamp(0.0, 1.0),
                ],
              ).createShader(bounds);
            },
            child: Row(
              children: [
                // Time placeholder
                Container(
                  width: 60,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 50,
                        height: 16,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(width: AppSpacing.medium),

                // Content placeholder
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: double.infinity,
                        height: 16,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Container(
                        width: 150,
                        height: 12,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(width: AppSpacing.medium),

                // Status placeholder
                Container(
                  width: 60,
                  height: 20,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}