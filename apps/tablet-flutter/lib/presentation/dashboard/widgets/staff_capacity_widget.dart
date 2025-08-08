// SalonX POS - Staff Capacity Widget
// Displays staff utilization with circular progress indicators

import 'package:flutter/material.dart';
import 'dart:math' as math;

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';

// Staff capacity data model
class StaffCapacityInfo {
  final String id;
  final String name;
  final int usedSlots;
  final int totalSlots;
  final List<String> currentServices;
  final bool isAvailable;
  final DateTime? nextAvailable;

  const StaffCapacityInfo({
    required this.id,
    required this.name,
    required this.usedSlots,
    required this.totalSlots,
    this.currentServices = const [],
    this.isAvailable = true,
    this.nextAvailable,
  });

  double get utilizationPercentage => totalSlots > 0 ? (usedSlots / totalSlots) : 0.0;
  
  Color get utilizationColor {
    final percentage = utilizationPercentage;
    if (percentage >= 0.9) return AppColors.error;
    if (percentage >= 0.75) return AppColors.warning;
    if (percentage >= 0.5) return AppColors.primary;
    return AppColors.success;
  }

  String get utilizationText {
    return '${(utilizationPercentage * 100).round()}%';
  }

  String get slotsText {
    return '$usedSlots/$totalSlots slots';
  }
}

class StaffCapacityWidget extends StatefulWidget {
  final StaffCapacityInfo staff;
  final VoidCallback? onTap;
  final bool showDetails;
  final EdgeInsets? padding;

  const StaffCapacityWidget({
    Key? key,
    required this.staff,
    this.onTap,
    this.showDetails = true,
    this.padding,
  }) : super(key: key);

  @override
  State<StaffCapacityWidget> createState() => _StaffCapacityWidgetState();
}

class _StaffCapacityWidgetState extends State<StaffCapacityWidget>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _progressAnimation;
  late Animation<double> _scaleAnimation;
  bool _isPressed = false;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 800),
      vsync: this,
    );

    _progressAnimation = Tween<double>(
      begin: 0.0,
      end: widget.staff.utilizationPercentage,
    ).animate(CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeOutCubic,
    ));

    _scaleAnimation = Tween<double>(
      begin: 1.0,
      end: 0.98,
    ).animate(CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    ));

    // Start the progress animation
    _animationController.forward();
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  void _handleTapDown(TapDownDetails details) {
    if (widget.onTap == null) return;
    setState(() => _isPressed = true);
  }

  void _handleTapUp(TapUpDetails details) {
    if (widget.onTap == null) return;
    setState(() => _isPressed = false);
  }

  void _handleTapCancel() {
    setState(() => _isPressed = false);
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTapDown: _handleTapDown,
      onTapUp: _handleTapUp,
      onTapCancel: _handleTapCancel,
      onTap: widget.onTap,
      child: Transform.scale(
        scale: _isPressed ? 0.98 : 1.0,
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
              // Staff info
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Name
                    Text(
                      widget.staff.name,
                      style: AppTextStyles.bodyMedium.copyWith(
                        color: AppColors.textPrimary,
                        fontWeight: FontWeight.w600,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),

                    const SizedBox(height: 4),

                    // Slots info
                    Text(
                      widget.staff.slotsText,
                      style: AppTextStyles.bodySmall.copyWith(
                        color: AppColors.textSecondary,
                      ),
                    ),

                    // Current services (if showing details)
                    if (widget.showDetails && widget.staff.currentServices.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Text(
                        '現在: ${widget.staff.currentServices.join(', ')}',
                        style: AppTextStyles.bodySmall.copyWith(
                          color: AppColors.textSecondary,
                          fontSize: 11,
                        ),
                        overflow: TextOverflow.ellipsis,
                        maxLines: 1,
                      ),
                    ],

                    // Next available (if not available and showing details)
                    if (widget.showDetails && 
                        !widget.staff.isAvailable && 
                        widget.staff.nextAvailable != null) ...[
                      const SizedBox(height: 4),
                      Text(
                        '次空き: ${_formatTime(widget.staff.nextAvailable!)}',
                        style: AppTextStyles.bodySmall.copyWith(
                          color: AppColors.warning,
                          fontSize: 11,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ],
                ),
              ),

              const SizedBox(width: AppSpacing.medium),

              // Circular progress indicator
              _buildCircularProgress(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildCircularProgress() {
    return AnimatedBuilder(
      animation: _progressAnimation,
      builder: (context, child) {
        return SizedBox(
          width: 50,
          height: 50,
          child: Stack(
            children: [
              // Background circle
              CustomPaint(
                size: const Size(50, 50),
                painter: _CircularProgressPainter(
                  progress: 1.0,
                  color: AppColors.surfaceVariant,
                  strokeWidth: 4,
                ),
              ),

              // Progress circle
              CustomPaint(
                size: const Size(50, 50),
                painter: _CircularProgressPainter(
                  progress: _progressAnimation.value,
                  color: widget.staff.utilizationColor,
                  strokeWidth: 4,
                ),
              ),

              // Percentage text
              Center(
                child: Text(
                  widget.staff.utilizationText,
                  style: AppTextStyles.bodySmall.copyWith(
                    color: widget.staff.utilizationColor,
                    fontWeight: FontWeight.w700,
                    fontSize: 12,
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  String _formatTime(DateTime dateTime) {
    return '${dateTime.hour.toString().padLeft(2, '0')}:'
           '${dateTime.minute.toString().padLeft(2, '0')}';
  }
}

class _CircularProgressPainter extends CustomPainter {
  final double progress;
  final Color color;
  final double strokeWidth;

  _CircularProgressPainter({
    required this.progress,
    required this.color,
    required this.strokeWidth,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (size.width - strokeWidth) / 2;

    final paint = Paint()
      ..color = color
      ..strokeWidth = strokeWidth
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;

    // Draw progress arc
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2, // Start from top
      2 * math.pi * progress, // Progress amount
      false,
      paint,
    );
  }

  @override
  bool shouldRepaint(_CircularProgressPainter oldDelegate) {
    return oldDelegate.progress != progress ||
           oldDelegate.color != color ||
           oldDelegate.strokeWidth != strokeWidth;
  }
}

/// Compact staff capacity item for dense displays
class CompactStaffCapacity extends StatelessWidget {
  final StaffCapacityInfo staff;
  final VoidCallback? onTap;

  const CompactStaffCapacity({
    Key? key,
    required this.staff,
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
            // Name and utilization
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    staff.name,
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.textPrimary,
                      fontWeight: FontWeight.w500,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                  Text(
                    staff.slotsText,
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.textSecondary,
                      fontSize: 11,
                    ),
                  ),
                ],
              ),
            ),

            // Mini progress indicator
            SizedBox(
              width: 30,
              height: 30,
              child: Stack(
                children: [
                  CustomPaint(
                    size: const Size(30, 30),
                    painter: _CircularProgressPainter(
                      progress: 1.0,
                      color: AppColors.surfaceVariant,
                      strokeWidth: 3,
                    ),
                  ),
                  CustomPaint(
                    size: const Size(30, 30),
                    painter: _CircularProgressPainter(
                      progress: staff.utilizationPercentage,
                      color: staff.utilizationColor,
                      strokeWidth: 3,
                    ),
                  ),
                  Center(
                    child: Text(
                      staff.utilizationText,
                      style: AppTextStyles.bodySmall.copyWith(
                        color: staff.utilizationColor,
                        fontWeight: FontWeight.w700,
                        fontSize: 8,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Staff capacity skeleton for loading states
class StaffCapacityWidgetSkeleton extends StatefulWidget {
  final EdgeInsets? padding;

  const StaffCapacityWidgetSkeleton({
    Key? key,
    this.padding,
  }) : super(key: key);

  @override
  State<StaffCapacityWidgetSkeleton> createState() => _StaffCapacityWidgetSkeletonState();
}

class _StaffCapacityWidgetSkeletonState extends State<StaffCapacityWidgetSkeleton>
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
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 120,
                        height: 16,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Container(
                        width: 80,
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
                Container(
                  width: 50,
                  height: 50,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    shape: BoxShape.circle,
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

/// Staff capacity summary widget for overview displays
class StaffCapacitySummary extends StatelessWidget {
  final List<StaffCapacityInfo> staffList;
  final String title;

  const StaffCapacitySummary({
    Key? key,
    required this.staffList,
    this.title = 'スタッフ稼働状況',
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final totalStaff = staffList.length;
    final availableStaff = staffList.where((s) => s.isAvailable).length;
    final averageUtilization = staffList.isEmpty 
        ? 0.0 
        : staffList.map((s) => s.utilizationPercentage).reduce((a, b) => a + b) / totalStaff;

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
          Text(
            title,
            style: AppTextStyles.titleMedium.copyWith(
              fontWeight: FontWeight.w600,
            ),
          ),

          const SizedBox(height: AppSpacing.medium),

          Row(
            children: [
              // Available staff
              Expanded(
                child: _SummaryItem(
                  label: '稼働可能',
                  value: '$availableStaff/$totalStaff',
                  color: AppColors.success,
                ),
              ),

              // Average utilization
              Expanded(
                child: _SummaryItem(
                  label: '平均稼働率',
                  value: '${(averageUtilization * 100).round()}%',
                  color: _getUtilizationColor(averageUtilization),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Color _getUtilizationColor(double utilization) {
    if (utilization >= 0.9) return AppColors.error;
    if (utilization >= 0.75) return AppColors.warning;
    if (utilization >= 0.5) return AppColors.primary;
    return AppColors.success;
  }
}

class _SummaryItem extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _SummaryItem({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        Text(
          value,
          style: AppTextStyles.h3.copyWith(
            color: color,
            fontWeight: FontWeight.w700,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: AppTextStyles.bodySmall.copyWith(
            color: AppColors.textSecondary,
          ),
        ),
      ],
    );
  }
}