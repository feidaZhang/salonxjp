// SalonX POS - Quick Action Button Widget
// Interactive buttons for common salon operations

import 'package:flutter/material.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

class QuickActionButton extends StatefulWidget {
  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final Color? iconColor;
  final Color? backgroundColor;
  final bool isEnabled;
  final String? badge;
  final EdgeInsets? padding;
  final double? width;
  final double? height;

  const QuickActionButton({
    Key? key,
    required this.icon,
    required this.label,
    this.onTap,
    this.iconColor,
    this.backgroundColor,
    this.isEnabled = true,
    this.badge,
    this.padding,
    this.width,
    this.height,
  }) : super(key: key);

  @override
  State<QuickActionButton> createState() => _QuickActionButtonState();
}

class _QuickActionButtonState extends State<QuickActionButton>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;
  late Animation<double> _elevationAnimation;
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
      end: 0.95,
    ).animate(CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    ));

    _elevationAnimation = Tween<double>(
      begin: 2.0,
      end: 8.0,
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

  void _handleTap() {
    if (!widget.isEnabled || widget.onTap == null) return;

    final timer = PerformanceMonitor().startTimer(
      'ui_quick_action_tap',
      category: 'dashboard',
      metadata: {
        'action_label': widget.label,
        'action_icon': widget.icon.toString(),
      },
    );

    try {
      widget.onTap!();
    } finally {
      timer.stop();
    }
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _animationController,
      builder: (context, child) {
        return Transform.scale(
          scale: _scaleAnimation.value,
          child: GestureDetector(
            onTapDown: _handleTapDown,
            onTapUp: _handleTapUp,
            onTapCancel: _handleTapCancel,
            onTap: _handleTap,
            child: Container(
              width: widget.width,
              height: widget.height ?? 80,
              padding: widget.padding ?? const EdgeInsets.all(AppSpacing.medium),
              decoration: BoxDecoration(
                color: widget.isEnabled
                    ? (widget.backgroundColor ?? AppColors.white)
                    : AppColors.disabled.withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: widget.isEnabled
                      ? AppColors.outline.withOpacity(0.2)
                      : AppColors.disabled,
                  width: 1,
                ),
                boxShadow: widget.isEnabled
                    ? [
                        BoxShadow(
                          color: AppColors.shadow.withOpacity(0.1),
                          offset: const Offset(0, _isPressed ? 1 : 2),
                          blurRadius: _elevationAnimation.value,
                        ),
                      ]
                    : null,
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  // Icon with badge
                  Stack(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: widget.isEnabled
                              ? (widget.iconColor ?? AppColors.primary).withOpacity(0.1)
                              : AppColors.disabled.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Icon(
                          widget.icon,
                          size: 24,
                          color: widget.isEnabled
                              ? (widget.iconColor ?? AppColors.primary)
                              : AppColors.disabled,
                        ),
                      ),

                      // Badge
                      if (widget.badge != null && widget.isEnabled)
                        Positioned(
                          right: -2,
                          top: -2,
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 2,
                            ),
                            constraints: const BoxConstraints(
                              minWidth: 16,
                              minHeight: 16,
                            ),
                            decoration: BoxDecoration(
                              color: AppColors.error,
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(
                                color: AppColors.white,
                                width: 1,
                              ),
                            ),
                            child: Text(
                              widget.badge!,
                              style: AppTextStyles.bodySmall.copyWith(
                                color: AppColors.white,
                                fontSize: 10,
                                fontWeight: FontWeight.w600,
                              ),
                              textAlign: TextAlign.center,
                            ),
                          ),
                        ),
                    ],
                  ),

                  const SizedBox(height: AppSpacing.small),

                  // Label
                  Text(
                    widget.label,
                    style: AppTextStyles.bodySmall.copyWith(
                      color: widget.isEnabled
                          ? AppColors.textPrimary
                          : AppColors.disabled,
                      fontWeight: FontWeight.w500,
                    ),
                    textAlign: TextAlign.center,
                    overflow: TextOverflow.ellipsis,
                    maxLines: 2,
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Extended quick action button with subtitle
class ExtendedQuickActionButton extends StatefulWidget {
  final IconData icon;
  final String label;
  final String? subtitle;
  final VoidCallback? onTap;
  final Color? iconColor;
  final Color? backgroundColor;
  final bool isEnabled;
  final String? badge;

  const ExtendedQuickActionButton({
    Key? key,
    required this.icon,
    required this.label,
    this.subtitle,
    this.onTap,
    this.iconColor,
    this.backgroundColor,
    this.isEnabled = true,
    this.badge,
  }) : super(key: key);

  @override
  State<ExtendedQuickActionButton> createState() => _ExtendedQuickActionButtonState();
}

class _ExtendedQuickActionButtonState extends State<ExtendedQuickActionButton>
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
      end: 0.98,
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

  @override
  Widget build(BuildContext context) {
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
              padding: const EdgeInsets.all(AppSpacing.large),
              decoration: BoxDecoration(
                color: widget.isEnabled
                    ? (widget.backgroundColor ?? AppColors.white)
                    : AppColors.disabled.withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: widget.isEnabled
                      ? AppColors.outline.withOpacity(0.2)
                      : AppColors.disabled,
                  width: 1,
                ),
                boxShadow: widget.isEnabled
                    ? [
                        BoxShadow(
                          color: AppColors.shadow.withOpacity(0.1),
                          offset: const Offset(0, 2),
                          blurRadius: 8,
                        ),
                      ]
                    : null,
              ),
              child: Row(
                children: [
                  // Icon with badge
                  Stack(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: widget.isEnabled
                              ? (widget.iconColor ?? AppColors.primary).withOpacity(0.1)
                              : AppColors.disabled.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Icon(
                          widget.icon,
                          size: 28,
                          color: widget.isEnabled
                              ? (widget.iconColor ?? AppColors.primary)
                              : AppColors.disabled,
                        ),
                      ),

                      // Badge
                      if (widget.badge != null && widget.isEnabled)
                        Positioned(
                          right: -2,
                          top: -2,
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 2,
                            ),
                            constraints: const BoxConstraints(
                              minWidth: 18,
                              minHeight: 18,
                            ),
                            decoration: BoxDecoration(
                              color: AppColors.error,
                              borderRadius: BorderRadius.circular(9),
                              border: Border.all(
                                color: AppColors.white,
                                width: 2,
                              ),
                            ),
                            child: Text(
                              widget.badge!,
                              style: AppTextStyles.bodySmall.copyWith(
                                color: AppColors.white,
                                fontSize: 10,
                                fontWeight: FontWeight.w600,
                              ),
                              textAlign: TextAlign.center,
                            ),
                          ),
                        ),
                    ],
                  ),

                  const SizedBox(width: AppSpacing.medium),

                  // Text content
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          widget.label,
                          style: AppTextStyles.bodyMedium.copyWith(
                            color: widget.isEnabled
                                ? AppColors.textPrimary
                                : AppColors.disabled,
                            fontWeight: FontWeight.w600,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),

                        if (widget.subtitle != null) ...[
                          const SizedBox(height: 2),
                          Text(
                            widget.subtitle!,
                            style: AppTextStyles.bodySmall.copyWith(
                              color: widget.isEnabled
                                  ? AppColors.textSecondary
                                  : AppColors.disabled,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ],
                    ),
                  ),

                  // Arrow indicator
                  if (widget.onTap != null)
                    Icon(
                      Icons.arrow_forward_ios,
                      size: 16,
                      color: widget.isEnabled
                          ? AppColors.textSecondary
                          : AppColors.disabled,
                    ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Pre-defined quick action buttons for common salon operations

class NewAppointmentQuickAction extends QuickActionButton {
  const NewAppointmentQuickAction({
    Key? key,
    VoidCallback? onTap,
    String? badge,
  }) : super(
    key: key,
    icon: Icons.event_note,
    label: '新規予約',
    onTap: onTap,
    iconColor: AppColors.primary,
    badge: badge,
  );
}

class NewCustomerQuickAction extends QuickActionButton {
  const NewCustomerQuickAction({
    Key? key,
    VoidCallback? onTap,
    String? badge,
  }) : super(
    key: key,
    icon: Icons.person_add,
    label: '新規お客様',
    onTap: onTap,
    iconColor: AppColors.info,
    badge: badge,
  );
}

class POSQuickAction extends QuickActionButton {
  const POSQuickAction({
    Key? key,
    VoidCallback? onTap,
    String? badge,
  }) : super(
    key: key,
    icon: Icons.point_of_sale,
    label: 'レジ',
    onTap: onTap,
    iconColor: AppColors.success,
    badge: badge,
  );
}

class StaffManagementQuickAction extends QuickActionButton {
  const StaffManagementQuickAction({
    Key? key,
    VoidCallback? onTap,
    String? badge,
  }) : super(
    key: key,
    icon: Icons.people,
    label: 'スタッフ管理',
    onTap: onTap,
    iconColor: AppColors.warning,
    badge: badge,
  );
}

class InventoryQuickAction extends QuickActionButton {
  const InventoryQuickAction({
    Key? key,
    VoidCallback? onTap,
    String? badge,
  }) : super(
    key: key,
    icon: Icons.inventory,
    label: '在庫管理',
    onTap: onTap,
    iconColor: AppColors.secondary,
    badge: badge,
  );
}

class ReportsQuickAction extends QuickActionButton {
  const ReportsQuickAction({
    Key? key,
    VoidCallback? onTap,
    String? badge,
  }) : super(
    key: key,
    icon: Icons.analytics,
    label: 'レポート',
    onTap: onTap,
    iconColor: AppColors.tax,
    badge: badge,
  );
}

/// Grid layout for organizing multiple quick actions
class QuickActionGrid extends StatelessWidget {
  final List<QuickActionButton> actions;
  final int crossAxisCount;
  final double childAspectRatio;
  final double crossAxisSpacing;
  final double mainAxisSpacing;

  const QuickActionGrid({
    Key? key,
    required this.actions,
    this.crossAxisCount = 4,
    this.childAspectRatio = 1.2,
    this.crossAxisSpacing = AppSpacing.medium,
    this.mainAxisSpacing = AppSpacing.medium,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: crossAxisCount,
        childAspectRatio: childAspectRatio,
        crossAxisSpacing: crossAxisSpacing,
        mainAxisSpacing: mainAxisSpacing,
      ),
      itemCount: actions.length,
      itemBuilder: (context, index) => actions[index],
    );
  }
}

/// Horizontal scrollable list of quick actions
class QuickActionsList extends StatelessWidget {
  final List<QuickActionButton> actions;
  final double height;
  final EdgeInsets padding;

  const QuickActionsList({
    Key? key,
    required this.actions,
    this.height = 100,
    this.padding = const EdgeInsets.symmetric(horizontal: AppSpacing.large),
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: height,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: padding,
        itemCount: actions.length,
        separatorBuilder: (context, index) => const SizedBox(width: AppSpacing.medium),
        itemBuilder: (context, index) => SizedBox(
          width: 120,
          child: actions[index],
        ),
      ),
    );
  }
}