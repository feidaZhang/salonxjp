// SalonX POS - Metric Card Widget
// Displays key salon metrics with Japanese cultural compliance

import 'package:flutter/material.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';

class MetricCard extends StatefulWidget {
  final String title;
  final String value;
  final String? change;
  final Color? changeColor;
  final IconData icon;
  final Color iconColor;
  final VoidCallback? onTap;

  const MetricCard({
    Key? key,
    required this.title,
    required this.value,
    this.change,
    this.changeColor,
    required this.icon,
    required this.iconColor,
    this.onTap,
  }) : super(key: key);

  @override
  State<MetricCard> createState() => _MetricCardState();
}

class _MetricCardState extends State<MetricCard>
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
                color: AppColors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.shadow.withOpacity(0.1),
                    offset: const Offset(0, 2),
                    blurRadius: 8,
                  ),
                ],
                border: widget.onTap != null && _isPressed
                    ? Border.all(color: AppColors.primary.withOpacity(0.3))
                    : null,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Header with title and icon
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          widget.title,
                          style: AppTextStyles.bodyMedium.copyWith(
                            color: AppColors.textSecondary,
                            fontWeight: FontWeight.w500,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: widget.iconColor.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Icon(
                          widget.icon,
                          color: widget.iconColor,
                          size: 20,
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: AppSpacing.medium),

                  // Value
                  Text(
                    widget.value,
                    style: AppTextStyles.h2.copyWith(
                      color: AppColors.textPrimary,
                      fontWeight: FontWeight.w700,
                    ),
                  ),

                  // Change indicator
                  if (widget.change != null) ...[
                    const SizedBox(height: AppSpacing.small),
                    Row(
                      children: [
                        Icon(
                          widget.change!.startsWith('+')
                              ? Icons.trending_up
                              : Icons.trending_down,
                          size: 16,
                          color: widget.changeColor ?? AppColors.textSecondary,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          widget.change!,
                          style: AppTextStyles.bodySmall.copyWith(
                            color: widget.changeColor ?? AppColors.textSecondary,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Specialized metric cards for Japanese salon context

class JapaneseSalesCard extends MetricCard {
  const JapaneseSalesCard({
    Key? key,
    required double amount,
    required String change,
    Color? changeColor,
    VoidCallback? onTap,
  }) : super(
    key: key,
    title: '今日の売上',
    value: '¥${_formatJapaneseCurrency(amount)}',
    change: change,
    changeColor: changeColor,
    icon: Icons.yen,
    iconColor: AppColors.success,
    onTap: onTap,
  );

  static String _formatJapaneseCurrency(double amount) {
    return amount.toStringAsFixed(0).replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }
}

class JapaneseBookingsCard extends MetricCard {
  const JapaneseBookingsCard({
    Key? key,
    required int count,
    required String change,
    Color? changeColor,
    VoidCallback? onTap,
  }) : super(
    key: key,
    title: '今日の予約',
    value: '${count}件',
    change: change,
    changeColor: changeColor,
    icon: Icons.calendar_today,
    iconColor: AppColors.info,
    onTap: onTap,
  );
}

class JapaneseClientsCard extends MetricCard {
  const JapaneseClientsCard({
    Key? key,
    required int count,
    required String change,
    Color? changeColor,
    VoidCallback? onTap,
  }) : super(
    key: key,
    title: '新規お客様',
    value: '${count}名',
    change: change,
    changeColor: changeColor,
    icon: Icons.person_add,
    iconColor: AppColors.warning,
    onTap: onTap,
  );
}

class JapaneseAverageSpendCard extends MetricCard {
  const JapaneseAverageSpendCard({
    Key? key,
    required double amount,
    required String change,
    Color? changeColor,
    VoidCallback? onTap,
  }) : super(
    key: key,
    title: '平均客単価',
    value: '¥${_formatJapaneseCurrency(amount)}',
    change: change,
    changeColor: changeColor,
    icon: Icons.trending_up,
    iconColor: AppColors.primary,
    onTap: onTap,
  );

  static String _formatJapaneseCurrency(double amount) {
    return amount.toStringAsFixed(0).replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }
}

/// Metric card with loading shimmer effect
class MetricCardShimmer extends StatefulWidget {
  const MetricCardShimmer({Key? key}) : super(key: key);

  @override
  State<MetricCardShimmer> createState() => _MetricCardShimmerState();
}

class _MetricCardShimmerState extends State<MetricCardShimmer>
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
      padding: const EdgeInsets.all(AppSpacing.large),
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
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Container(
                      width: 100,
                      height: 16,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                    Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(8),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: AppSpacing.medium),
                Container(
                  width: 120,
                  height: 32,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
                const SizedBox(height: AppSpacing.small),
                Container(
                  width: 80,
                  height: 16,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(4),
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