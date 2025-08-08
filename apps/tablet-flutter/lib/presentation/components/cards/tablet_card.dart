// SalonX POS Tablet Card Component
// Tablet-optimized card with Japanese typography and cultural compliance

import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

/// Tablet-optimized card component with Japanese cultural elements
class TabletCard extends StatefulWidget {
  final Widget child;
  final String? title;
  final String? subtitle;
  final IconData? leadingIcon;
  final Widget? trailing;
  final VoidCallback? onTap;
  final EdgeInsets? padding;
  final EdgeInsets? margin;
  final double? elevation;
  final Color? backgroundColor;
  final Border? border;
  final BorderRadius? borderRadius;
  final bool isSelected;
  final bool isEnabled;
  final TabletCardStyle style;

  const TabletCard({
    Key? key,
    required this.child,
    this.title,
    this.subtitle,
    this.leadingIcon,
    this.trailing,
    this.onTap,
    this.padding,
    this.margin,
    this.elevation,
    this.backgroundColor,
    this.border,
    this.borderRadius,
    this.isSelected = false,
    this.isEnabled = true,
    this.style = TabletCardStyle.elevated,
  }) : super(key: key);

  @override
  State<TabletCard> createState() => _TabletCardState();
}

class _TabletCardState extends State<TabletCard>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;
  late Animation<double> _elevationAnimation;
  bool _isPressed = false;
  bool _isHovered = false;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 200),
      vsync: this,
    );
    
    _scaleAnimation = Tween<double>(
      begin: 1.0,
      end: 0.98,
    ).animate(CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    ));

    _elevationAnimation = Tween<double>(
      begin: _getBaseElevation(),
      end: _getBaseElevation() + 4,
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

  double _getBaseElevation() {
    return widget.elevation ?? 
           (widget.style == TabletCardStyle.flat ? 0 : 
            widget.style == TabletCardStyle.outlined ? 1 : 4);
  }

  void _handleTapDown(TapDownDetails details) {
    if (!widget.isEnabled || widget.onTap == null) return;
    
    setState(() => _isPressed = true);
    _animationController.forward();
  }

  void _handleTapUp(TapUpDetails details) {
    if (!widget.isEnabled || widget.onTap == null) return;
    
    setState(() => _isPressed = false);
    _animationController.reverse();
  }

  void _handleTapCancel() {
    setState(() => _isPressed = false);
    _animationController.reverse();
  }

  void _handleTap() async {
    if (!widget.isEnabled || widget.onTap == null) return;

    // Performance monitoring for card interactions
    final timer = PerformanceMonitor().startTimer(
      'ui_card_tap',
      category: 'ui',
      metadata: {
        'card_title': widget.title ?? 'untitled',
        'card_style': widget.style.name,
      },
    );

    try {
      widget.onTap!();
    } finally {
      timer.stop();
    }
  }

  void _handleHover(bool hovering) {
    if (!widget.isEnabled) return;
    
    setState(() => _isHovered = hovering);
    if (hovering) {
      _animationController.forward();
    } else {
      _animationController.reverse();
    }
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _animationController,
      builder: (context, child) {
        return Transform.scale(
          scale: _scaleAnimation.value,
          child: Container(
            margin: widget.margin ?? const EdgeInsets.all(8),
            child: MouseRegion(
              onEnter: (_) => _handleHover(true),
              onExit: (_) => _handleHover(false),
              child: GestureDetector(
                onTapDown: _handleTapDown,
                onTapUp: _handleTapUp,
                onTapCancel: _handleTapCancel,
                onTap: _handleTap,
                child: Material(
                  elevation: widget.onTap != null ? _elevationAnimation.value : _getBaseElevation(),
                  borderRadius: widget.borderRadius ?? BorderRadius.circular(16),
                  color: _getBackgroundColor(),
                  shadowColor: AppColors.black.withOpacity(0.1),
                  child: Container(
                    decoration: BoxDecoration(
                      border: _getBorder(),
                      borderRadius: widget.borderRadius ?? BorderRadius.circular(16),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        if (widget.title != null || widget.leadingIcon != null || widget.trailing != null)
                          _buildHeader(),
                        _buildContent(),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildHeader() {
    return Container(
      padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
      child: Row(
        children: [
          if (widget.leadingIcon != null) ...[
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: AppColors.primary.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Icon(
                widget.leadingIcon,
                color: AppColors.primary,
                size: 24,
              ),
            ),
            const SizedBox(width: 12),
          ],
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (widget.title != null)
                  Text(
                    widget.title!,
                    style: AppTextStyles.headlineSmall.copyWith(
                      color: AppColors.textPrimary,
                      fontWeight: FontWeight.w600,
                    ),
                    overflow: TextOverflow.ellipsis,
                    maxLines: 1,
                  ),
                if (widget.subtitle != null) ...[
                  const SizedBox(height: 4),
                  Text(
                    widget.subtitle!,
                    style: AppTextStyles.bodyMedium.copyWith(
                      color: AppColors.textSecondary,
                    ),
                    overflow: TextOverflow.ellipsis,
                    maxLines: 2,
                  ),
                ],
              ],
            ),
          ),
          if (widget.trailing != null) ...[
            const SizedBox(width: 12),
            widget.trailing!,
          ],
        ],
      ),
    );
  }

  Widget _buildContent() {
    return Container(
      padding: widget.padding ?? const EdgeInsets.fromLTRB(20, 8, 20, 20),
      child: widget.child,
    );
  }

  Color _getBackgroundColor() {
    if (!widget.isEnabled) {
      return AppColors.disabled.withOpacity(0.5);
    }

    if (widget.isSelected) {
      return AppColors.primary.withOpacity(0.05);
    }

    if (widget.backgroundColor != null) {
      return widget.backgroundColor!;
    }

    switch (widget.style) {
      case TabletCardStyle.elevated:
        return AppColors.white;
      case TabletCardStyle.outlined:
        return AppColors.white;
      case TabletCardStyle.flat:
        return Colors.transparent;
      case TabletCardStyle.filled:
        return AppColors.surfaceVariant;
    }
  }

  Border? _getBorder() {
    if (widget.border != null) return widget.border;

    if (widget.isSelected) {
      return Border.all(color: AppColors.primary, width: 2);
    }

    switch (widget.style) {
      case TabletCardStyle.outlined:
        return Border.all(color: AppColors.outline, width: 1);
      case TabletCardStyle.elevated:
      case TabletCardStyle.flat:
      case TabletCardStyle.filled:
        return null;
    }
  }
}

/// Card style variations
enum TabletCardStyle {
  elevated,   // Material elevation with shadow
  outlined,   // Border with minimal elevation
  flat,       // No elevation or border
  filled,     // Filled background color
}

/// Specialized card for client information
class ClientCard extends StatelessWidget {
  final String clientName;
  final String? phoneNumber;
  final String? email;
  final int totalVisits;
  final double totalSpent;
  final DateTime? lastVisit;
  final VoidCallback? onTap;
  final bool isSelected;

  const ClientCard({
    Key? key,
    required this.clientName,
    this.phoneNumber,
    this.email,
    required this.totalVisits,
    required this.totalSpent,
    this.lastVisit,
    this.onTap,
    this.isSelected = false,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return TabletCard(
      leadingIcon: Icons.person,
      title: clientName,
      subtitle: phoneNumber ?? email,
      onTap: onTap,
      isSelected: isSelected,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              _buildStatItem('来店回数', '$totalVisits回'),
              _buildStatItem('累計金額', '¥${_formatCurrency(totalSpent)}'),
            ],
          ),
          if (lastVisit != null) ...[
            const SizedBox(height: 8),
            Text(
              '前回来店: ${_formatDate(lastVisit!)}',
              style: AppTextStyles.bodySmall.copyWith(
                color: AppColors.textSecondary,
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildStatItem(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: AppTextStyles.bodySmall.copyWith(
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: AppTextStyles.bodyMedium.copyWith(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }

  String _formatCurrency(double amount) {
    return amount.toStringAsFixed(0).replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }

  String _formatDate(DateTime date) {
    return '${date.year}年${date.month}月${date.day}日';
  }
}

/// Specialized card for appointment information
class AppointmentCard extends StatelessWidget {
  final String clientName;
  final String staffName;
  final DateTime scheduledAt;
  final String serviceName;
  final Duration duration;
  final double? price;
  final String status;
  final VoidCallback? onTap;
  final bool isSelected;

  const AppointmentCard({
    Key? key,
    required this.clientName,
    required this.staffName,
    required this.scheduledAt,
    required this.serviceName,
    required this.duration,
    this.price,
    required this.status,
    this.onTap,
    this.isSelected = false,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return TabletCard(
      leadingIcon: _getStatusIcon(),
      title: clientName,
      subtitle: serviceName,
      onTap: onTap,
      isSelected: isSelected,
      trailing: _buildStatusBadge(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              _buildInfoItem('スタッフ', staffName),
              _buildInfoItem('時間', _formatTime()),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              _buildInfoItem('所要時間', '${duration.inMinutes}分'),
              if (price != null)
                _buildInfoItem('料金', '¥${price!.toStringAsFixed(0)}'),
            ],
          ),
        ],
      ),
    );
  }

  IconData _getStatusIcon() {
    switch (status) {
      case 'scheduled':
        return Icons.schedule;
      case 'confirmed':
        return Icons.check_circle_outline;
      case 'in_progress':
        return Icons.play_circle_outline;
      case 'completed':
        return Icons.check_circle;
      case 'cancelled':
        return Icons.cancel_outlined;
      default:
        return Icons.event;
    }
  }

  Widget _buildStatusBadge() {
    Color color;
    String text;

    switch (status) {
      case 'scheduled':
        color = AppColors.warning;
        text = '予約済み';
        break;
      case 'confirmed':
        color = AppColors.primary;
        text = '確認済み';
        break;
      case 'in_progress':
        color = AppColors.info;
        text = '施術中';
        break;
      case 'completed':
        color = AppColors.success;
        text = '完了';
        break;
      case 'cancelled':
        color = AppColors.error;
        text = 'キャンセル';
        break;
      default:
        color = AppColors.textSecondary;
        text = status;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Text(
        text,
        style: AppTextStyles.bodySmall.copyWith(
          color: color,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  Widget _buildInfoItem(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: AppTextStyles.bodySmall.copyWith(
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: AppTextStyles.bodyMedium.copyWith(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }

  String _formatTime() {
    return '${scheduledAt.hour.toString().padLeft(2, '0')}:'
           '${scheduledAt.minute.toString().padLeft(2, '0')}';
  }
}