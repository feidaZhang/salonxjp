// SalonX POS Hybrid Card Component
// Combines Fluent UI card styling with Material behavior and Japanese cultural compliance

import 'package:flutter/material.dart';
import 'package:fluent_ui/fluent_ui.dart' as fluent;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/theme/hybrid_theme_manager.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

/// Hybrid card that adapts to current design system
class HybridCard extends ConsumerStatefulWidget {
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
  final HybridCardStyle style;

  const HybridCard({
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
    this.style = HybridCardStyle.fluent,
  }) : super(key: key);

  @override
  ConsumerState<HybridCard> createState() => _HybridCardState();
}

class _HybridCardState extends ConsumerState<HybridCard>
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
    return widget.elevation ?? (widget.style == HybridCardStyle.flat ? 0 : 4);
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
      'ui_hybrid_card_tap',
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
    if (hovering && widget.onTap != null) {
      _animationController.forward();
    } else {
      _animationController.reverse();
    }
  }

  @override
  Widget build(BuildContext context) {
    final designSystem = ref.watch(currentDesignSystemProvider);
    final materialTheme = ref.watch(materialThemeProvider);
    final fluentTheme = ref.watch(fluentThemeProvider);

    switch (designSystem) {
      case DesignSystem.fluent:
        return _buildFluentCard(fluentTheme);
      case DesignSystem.material:
        return _buildMaterialCard(materialTheme);
      case DesignSystem.hybrid:
        return _buildHybridCard(materialTheme, fluentTheme);
    }
  }

  Widget _buildFluentCard(fluent.FluentThemeData theme) {
    return fluent.Card(
      backgroundColor: _getBackgroundColor(),
      borderColor: _getBorderColor(),
      padding: widget.padding ?? const EdgeInsets.all(16),
      margin: widget.margin ?? const EdgeInsets.all(8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          if (widget.title != null || widget.leadingIcon != null || widget.trailing != null)
            _buildHeader(),
          widget.child,
        ],
      ),
    );
  }

  Widget _buildMaterialCard(ThemeData theme) {
    return Card(
      elevation: _getBaseElevation(),
      color: _getBackgroundColor(),
      margin: widget.margin ?? const EdgeInsets.all(8),
      shape: RoundedRectangleBorder(
        borderRadius: widget.borderRadius ?? BorderRadius.circular(12),
        side: _getBorderSide() ?? BorderSide.none,
      ),
      child: InkWell(
        onTap: widget.onTap,
        borderRadius: widget.borderRadius ?? BorderRadius.circular(12),
        child: Container(
          padding: widget.padding ?? const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              if (widget.title != null || widget.leadingIcon != null || widget.trailing != null)
                _buildHeader(),
              widget.child,
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHybridCard(ThemeData materialTheme, fluent.FluentThemeData fluentTheme) {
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
                  borderRadius: widget.borderRadius ?? BorderRadius.circular(12),
                  color: _getBackgroundColor(),
                  shadowColor: AppColors.shadow,
                  child: Container(
                    decoration: BoxDecoration(
                      border: _getBorder(),
                      borderRadius: widget.borderRadius ?? BorderRadius.circular(12),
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
                size: 20,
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
                    style: AppTextStyles.titleMedium.copyWith(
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
      padding: widget.padding ?? const EdgeInsets.fromLTRB(20, 8, 20, 16),
      child: widget.child,
    );
  }

  Color _getBackgroundColor() {
    if (!widget.isEnabled) {
      return AppColors.disabled.withOpacity(0.3);
    }

    if (widget.isSelected) {
      return AppColors.primary.withOpacity(0.05);
    }

    return widget.backgroundColor ?? AppColors.white;
  }

  Color _getBorderColor() {
    if (widget.isSelected) {
      return AppColors.primary;
    }

    switch (widget.style) {
      case HybridCardStyle.outlined:
        return AppColors.outline;
      default:
        return Colors.transparent;
    }
  }

  Border? _getBorder() {
    if (widget.border != null) return widget.border;

    if (widget.isSelected) {
      return Border.all(color: AppColors.primary, width: 2);
    }

    switch (widget.style) {
      case HybridCardStyle.outlined:
        return Border.all(color: AppColors.outline, width: 1);
      default:
        return null;
    }
  }

  BorderSide? _getBorderSide() {
    if (widget.isSelected) {
      return BorderSide(color: AppColors.primary, width: 2);
    }

    switch (widget.style) {
      case HybridCardStyle.outlined:
        return BorderSide(color: AppColors.outline, width: 1);
      default:
        return null;
    }
  }
}

/// Card style variations optimized for tablet interfaces
enum HybridCardStyle {
  fluent,     // Fluent design with subtle elevation
  material,   // Material design elevation
  outlined,   // Border with minimal elevation
  flat,       // No elevation or border
}

/// Specialized hybrid cards for POS operations

/// Client information card with Japanese formatting
class JapaneseClientCard extends HybridCard {
  const JapaneseClientCard({
    Key? key,
    required String clientName,
    String? phoneNumber,
    String? email,
    required int totalVisits,
    required double totalSpent,
    DateTime? lastVisit,
    VoidCallback? onTap,
    bool isSelected = false,
  }) : super(
    key: key,
    leadingIcon: Icons.person,
    title: clientName,
    subtitle: phoneNumber ?? email,
    onTap: onTap,
    isSelected: isSelected,
    style: HybridCardStyle.fluent,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _ClientStatItem('来店回数', '${totalVisits}回'), // Visit count in Japanese
            _ClientStatItem('累計金額', '¥${_formatCurrency(totalSpent)}'), // Total spent in Japanese
          ],
        ),
        if (lastVisit != null) ...[
          const SizedBox(height: 8),
          Text(
            '前回来店: ${_formatJapaneseDate(lastVisit)}', // Last visit in Japanese
            style: AppTextStyles.bodySmall.copyWith(
              color: AppColors.textSecondary,
            ),
          ),
        ],
      ],
    ),
  );

  static String _formatCurrency(double amount) {
    return amount.toStringAsFixed(0).replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }

  static String _formatJapaneseDate(DateTime date) {
    return '${date.year}年${date.month}月${date.day}日'; // Japanese date format
  }
}

/// Appointment card with Japanese status labels
class JapaneseAppointmentCard extends HybridCard {
  const JapaneseAppointmentCard({
    Key? key,
    required String clientName,
    required String staffName,
    required DateTime scheduledAt,
    required String serviceName,
    required Duration duration,
    double? price,
    required String status,
    VoidCallback? onTap,
    bool isSelected = false,
  }) : super(
    key: key,
    leadingIcon: _getStatusIcon(status),
    title: clientName,
    subtitle: serviceName,
    onTap: onTap,
    isSelected: isSelected,
    style: HybridCardStyle.fluent,
    trailing: _JapaneseStatusBadge(status: status),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _AppointmentInfoItem('スタッフ', staffName), // Staff in Japanese
            _AppointmentInfoItem('時間', _formatTime(scheduledAt)), // Time in Japanese
          ],
        ),
        const SizedBox(height: 8),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _AppointmentInfoItem('所要時間', '${duration.inMinutes}分'), // Duration in Japanese
            if (price != null)
              _AppointmentInfoItem('料金', '¥${price.toStringAsFixed(0)}'), // Price in Japanese
          ],
        ),
      ],
    ),
  );

  static IconData _getStatusIcon(String status) {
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

  static String _formatTime(DateTime dateTime) {
    return '${dateTime.hour.toString().padLeft(2, '0')}:'
           '${dateTime.minute.toString().padLeft(2, '0')}';
  }
}

/// Helper widgets for card content

class _ClientStatItem extends StatelessWidget {
  final String label;
  final String value;

  const _ClientStatItem(this.label, this.value);

  @override
  Widget build(BuildContext context) {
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
}

class _AppointmentInfoItem extends StatelessWidget {
  final String label;
  final String value;

  const _AppointmentInfoItem(this.label, this.value);

  @override
  Widget build(BuildContext context) {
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
}

class _JapaneseStatusBadge extends StatelessWidget {
  final String status;

  const _JapaneseStatusBadge({required this.status});

  @override
  Widget build(BuildContext context) {
    final statusInfo = _getJapaneseStatusInfo(status);

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: statusInfo.color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: statusInfo.color.withOpacity(0.3)),
      ),
      child: Text(
        statusInfo.text,
        style: AppTextStyles.bodySmall.copyWith(
          color: statusInfo.color,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  _StatusInfo _getJapaneseStatusInfo(String status) {
    switch (status) {
      case 'scheduled':
        return _StatusInfo(AppColors.warning, '予約済み'); // Scheduled
      case 'confirmed':
        return _StatusInfo(AppColors.primary, '確認済み'); // Confirmed
      case 'in_progress':
        return _StatusInfo(AppColors.info, '施術中'); // In progress
      case 'completed':
        return _StatusInfo(AppColors.success, '完了'); // Completed
      case 'cancelled':
        return _StatusInfo(AppColors.error, 'キャンセル'); // Cancelled
      default:
        return _StatusInfo(AppColors.textSecondary, status);
    }
  }
}

class _StatusInfo {
  final Color color;
  final String text;

  const _StatusInfo(this.color, this.text);
}