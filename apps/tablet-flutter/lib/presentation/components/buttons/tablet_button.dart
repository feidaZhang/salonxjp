// SalonX POS Tablet Button Component
// Tablet-optimized button with Japanese cultural compliance

import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

/// Tablet-optimized button component with cultural compliance
class TabletButton extends StatefulWidget {
  final String text;
  final VoidCallback? onPressed;
  final TabletButtonType type;
  final TabletButtonSize size;
  final IconData? icon;
  final bool isLoading;
  final bool isEnabled;
  final EdgeInsets? padding;
  final double? width;
  final double? height;
  final String? tooltip;

  const TabletButton({
    Key? key,
    required this.text,
    this.onPressed,
    this.type = TabletButtonType.primary,
    this.size = TabletButtonSize.medium,
    this.icon,
    this.isLoading = false,
    this.isEnabled = true,
    this.padding,
    this.width,
    this.height,
    this.tooltip,
  }) : super(key: key);

  @override
  State<TabletButton> createState() => _TabletButtonState();
}

class _TabletButtonState extends State<TabletButton>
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
      end: 0.95,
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
    if (!widget.isEnabled || widget.isLoading) return;
    
    setState(() => _isPressed = true);
    _animationController.forward();
  }

  void _handleTapUp(TapUpDetails details) {
    if (!widget.isEnabled || widget.isLoading) return;
    
    setState(() => _isPressed = false);
    _animationController.reverse();
  }

  void _handleTapCancel() {
    setState(() => _isPressed = false);
    _animationController.reverse();
  }

  void _handleTap() async {
    if (!widget.isEnabled || widget.isLoading) return;

    // Performance monitoring for button interactions
    final timer = PerformanceMonitor().startTimer(
      'ui_button_tap',
      category: 'ui',
      metadata: {
        'button_type': widget.type.name,
        'button_text': widget.text,
      },
    );

    try {
      widget.onPressed?.call();
    } finally {
      timer.stop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final buttonTheme = _getButtonTheme();
    final size = _getButtonSize();

    Widget button = AnimatedBuilder(
      animation: _scaleAnimation,
      builder: (context, child) {
        return Transform.scale(
          scale: _scaleAnimation.value,
          child: Container(
            width: widget.width ?? size.width,
            height: widget.height ?? size.height,
            padding: widget.padding ?? size.padding,
            decoration: BoxDecoration(
              color: _getBackgroundColor(buttonTheme),
              borderRadius: BorderRadius.circular(size.borderRadius),
              border: buttonTheme.borderColor != null
                  ? Border.all(color: buttonTheme.borderColor!, width: 2)
                  : null,
              boxShadow: _isPressed ? null : _getShadow(buttonTheme),
            ),
            child: widget.isLoading
                ? _buildLoadingContent(buttonTheme)
                : _buildContent(buttonTheme),
          ),
        );
      },
    );

    button = GestureDetector(
      onTapDown: _handleTapDown,
      onTapUp: _handleTapUp,
      onTapCancel: _handleTapCancel,
      onTap: _handleTap,
      child: button,
    );

    if (widget.tooltip != null) {
      button = Tooltip(
        message: widget.tooltip!,
        child: button,
      );
    }

    return button;
  }

  Widget _buildContent(TabletButtonTheme theme) {
    final children = <Widget>[];

    if (widget.icon != null) {
      children.add(Icon(
        widget.icon,
        color: theme.textColor,
        size: _getButtonSize().iconSize,
      ));
      
      if (widget.text.isNotEmpty) {
        children.add(SizedBox(width: _getButtonSize().iconSpacing));
      }
    }

    if (widget.text.isNotEmpty) {
      children.add(Text(
        widget.text,
        style: theme.textStyle,
        textAlign: TextAlign.center,
        overflow: TextOverflow.ellipsis,
        maxLines: 1,
      ));
    }

    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      mainAxisSize: MainAxisSize.min,
      children: children,
    );
  }

  Widget _buildLoadingContent(TabletButtonTheme theme) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: _getButtonSize().iconSize,
          height: _getButtonSize().iconSize,
          child: CircularProgressIndicator(
            strokeWidth: 2,
            valueColor: AlwaysStoppedAnimation<Color>(theme.textColor),
          ),
        ),
        if (widget.text.isNotEmpty) ...[
          SizedBox(width: _getButtonSize().iconSpacing),
          Text(
            '読み込み中...', // Japanese loading text
            style: theme.textStyle,
            textAlign: TextAlign.center,
          ),
        ],
      ],
    );
  }

  Color _getBackgroundColor(TabletButtonTheme theme) {
    if (!widget.isEnabled || widget.isLoading) {
      return theme.disabledColor;
    }
    return _isPressed ? theme.pressedColor : theme.backgroundColor;
  }

  List<BoxShadow> _getShadow(TabletButtonTheme theme) {
    if (!widget.isEnabled || widget.isLoading) return [];
    
    return [
      BoxShadow(
        color: theme.shadowColor,
        offset: const Offset(0, 4),
        blurRadius: 8,
        spreadRadius: 0,
      ),
    ];
  }

  TabletButtonTheme _getButtonTheme() {
    switch (widget.type) {
      case TabletButtonType.primary:
        return TabletButtonTheme(
          backgroundColor: AppColors.primary,
          pressedColor: AppColors.primaryDark,
          textColor: AppColors.white,
          disabledColor: AppColors.disabled,
          shadowColor: AppColors.primary.withOpacity(0.3),
          textStyle: _getButtonSize().textStyle.copyWith(
            color: AppColors.white,
            fontWeight: FontWeight.w600,
          ),
        );

      case TabletButtonType.secondary:
        return TabletButtonTheme(
          backgroundColor: AppColors.white,
          pressedColor: AppColors.surfaceVariant,
          textColor: AppColors.primary,
          disabledColor: AppColors.disabled,
          borderColor: AppColors.primary,
          shadowColor: AppColors.black.withOpacity(0.1),
          textStyle: _getButtonSize().textStyle.copyWith(
            color: AppColors.primary,
            fontWeight: FontWeight.w600,
          ),
        );

      case TabletButtonType.danger:
        return TabletButtonTheme(
          backgroundColor: AppColors.error,
          pressedColor: AppColors.errorDark,
          textColor: AppColors.white,
          disabledColor: AppColors.disabled,
          shadowColor: AppColors.error.withOpacity(0.3),
          textStyle: _getButtonSize().textStyle.copyWith(
            color: AppColors.white,
            fontWeight: FontWeight.w600,
          ),
        );

      case TabletButtonType.success:
        return TabletButtonTheme(
          backgroundColor: AppColors.success,
          pressedColor: AppColors.successDark,
          textColor: AppColors.white,
          disabledColor: AppColors.disabled,
          shadowColor: AppColors.success.withOpacity(0.3),
          textStyle: _getButtonSize().textStyle.copyWith(
            color: AppColors.white,
            fontWeight: FontWeight.w600,
          ),
        );

      case TabletButtonType.ghost:
        return TabletButtonTheme(
          backgroundColor: Colors.transparent,
          pressedColor: AppColors.surfaceVariant.withOpacity(0.5),
          textColor: AppColors.textPrimary,
          disabledColor: AppColors.disabled.withOpacity(0.3),
          shadowColor: Colors.transparent,
          textStyle: _getButtonSize().textStyle.copyWith(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.w500,
          ),
        );
    }
  }

  TabletButtonSize _getButtonSizeConfig() {
    switch (widget.size) {
      case TabletButtonSize.small:
        return TabletButtonSize.small;
      case TabletButtonSize.medium:
        return TabletButtonSize.medium;
      case TabletButtonSize.large:
        return TabletButtonSize.large;
      case TabletButtonSize.extraLarge:
        return TabletButtonSize.extraLarge;
    }
  }

  _ButtonSizeConfig _getButtonSize() {
    switch (widget.size) {
      case TabletButtonSize.small:
        return _ButtonSizeConfig(
          width: 120,
          height: 44,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          borderRadius: 8,
          textStyle: AppTextStyles.bodySmall.copyWith(fontWeight: FontWeight.w600),
          iconSize: 16,
          iconSpacing: 6,
        );

      case TabletButtonSize.medium:
        return _ButtonSizeConfig(
          width: 160,
          height: 56,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
          borderRadius: 12,
          textStyle: AppTextStyles.bodyMedium.copyWith(fontWeight: FontWeight.w600),
          iconSize: 20,
          iconSpacing: 8,
        );

      case TabletButtonSize.large:
        return _ButtonSizeConfig(
          width: 200,
          height: 64,
          padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
          borderRadius: 16,
          textStyle: AppTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.w600),
          iconSize: 24,
          iconSpacing: 10,
        );

      case TabletButtonSize.extraLarge:
        return _ButtonSizeConfig(
          width: 280,
          height: 72,
          padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 20),
          borderRadius: 20,
          textStyle: AppTextStyles.headlineSmall.copyWith(fontWeight: FontWeight.w600),
          iconSize: 28,
          iconSpacing: 12,
        );
    }
  }
}

/// Button type variations
enum TabletButtonType {
  primary,
  secondary,
  danger,
  success,
  ghost,
}

/// Button size variations optimized for tablet use
enum TabletButtonSize {
  small,
  medium,
  large,
  extraLarge,
}

/// Internal button theme configuration
class TabletButtonTheme {
  final Color backgroundColor;
  final Color pressedColor;
  final Color textColor;
  final Color disabledColor;
  final Color shadowColor;
  final Color? borderColor;
  final TextStyle textStyle;

  const TabletButtonTheme({
    required this.backgroundColor,
    required this.pressedColor,
    required this.textColor,
    required this.disabledColor,
    required this.shadowColor,
    this.borderColor,
    required this.textStyle,
  });
}

/// Internal size configuration
class _ButtonSizeConfig {
  final double width;
  final double height;
  final EdgeInsets padding;
  final double borderRadius;
  final TextStyle textStyle;
  final double iconSize;
  final double iconSpacing;

  const _ButtonSizeConfig({
    required this.width,
    required this.height,
    required this.padding,
    required this.borderRadius,
    required this.textStyle,
    required this.iconSize,
    required this.iconSpacing,
  });
}