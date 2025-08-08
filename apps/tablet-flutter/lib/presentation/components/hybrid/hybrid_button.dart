// SalonX POS Hybrid Button Component
// Combines Fluent UI styling with Material behavior and Japanese cultural compliance

import 'package:flutter/material.dart';
import 'package:fluent_ui/fluent_ui.dart' as fluent;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/theme/hybrid_theme_manager.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

/// Hybrid button that adapts to current design system
class HybridButton extends ConsumerWidget {
  final String text;
  final VoidCallback? onPressed;
  final HybridButtonType type;
  final HybridButtonSize size;
  final IconData? icon;
  final bool isLoading;
  final bool isEnabled;
  final String? loadingText;
  final EdgeInsets? padding;
  final double? width;
  final double? height;

  const HybridButton({
    Key? key,
    required this.text,
    this.onPressed,
    this.type = HybridButtonType.primary,
    this.size = HybridButtonSize.medium,
    this.icon,
    this.isLoading = false,
    this.isEnabled = true,
    this.loadingText,
    this.padding,
    this.width,
    this.height,
  }) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final designSystem = ref.watch(currentDesignSystemProvider);
    final materialTheme = ref.watch(materialThemeProvider);
    final fluentTheme = ref.watch(fluentThemeProvider);

    switch (designSystem) {
      case DesignSystem.fluent:
        return _buildFluentButton(fluentTheme);
      case DesignSystem.material:
        return _buildMaterialButton(materialTheme);
      case DesignSystem.hybrid:
        return _buildHybridButton(materialTheme, fluentTheme);
    }
  }

  Widget _buildFluentButton(fluent.FluentThemeData theme) {
    return fluent.Button(
      onPressed: _isButtonEnabled ? _handlePress : null,
      style: _getFluentButtonStyle(theme),
      child: _buildButtonContent(),
    );
  }

  Widget _buildMaterialButton(ThemeData theme) {
    switch (type) {
      case HybridButtonType.primary:
        return ElevatedButton(
          onPressed: _isButtonEnabled ? _handlePress : null,
          style: _getMaterialButtonStyle(theme),
          child: _buildButtonContent(),
        );
      case HybridButtonType.secondary:
        return OutlinedButton(
          onPressed: _isButtonEnabled ? _handlePress : null,
          style: _getMaterialButtonStyle(theme),
          child: _buildButtonContent(),
        );
      case HybridButtonType.ghost:
        return TextButton(
          onPressed: _isButtonEnabled ? _handlePress : null,
          style: _getMaterialButtonStyle(theme),
          child: _buildButtonContent(),
        );
      case HybridButtonType.danger:
        return ElevatedButton(
          onPressed: _isButtonEnabled ? _handlePress : null,
          style: _getMaterialButtonStyle(theme),
          child: _buildButtonContent(),
        );
      case HybridButtonType.success:
        return ElevatedButton(
          onPressed: _isButtonEnabled ? _handlePress : null,
          style: _getMaterialButtonStyle(theme),
          child: _buildButtonContent(),
        );
    }
  }

  Widget _buildHybridButton(ThemeData materialTheme, fluent.FluentThemeData fluentTheme) {
    // Use Fluent styling with Material behavior for best tablet experience
    return Container(
      width: width,
      height: height ?? _getButtonHeight(),
      child: Material(
        elevation: _getElevation(),
        borderRadius: BorderRadius.circular(8),
        color: _getBackgroundColor(),
        shadowColor: AppColors.shadow,
        child: InkWell(
          onTap: _isButtonEnabled ? _handlePress : null,
          borderRadius: BorderRadius.circular(8),
          child: Container(
            padding: padding ?? _getDefaultPadding(),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(8),
              border: _getBorder(),
            ),
            child: _buildButtonContent(),
          ),
        ),
      ),
    );
  }

  Widget _buildButtonContent() {
    if (isLoading) {
      return Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          SizedBox(
            width: 16,
            height: 16,
            child: CircularProgressIndicator(
              strokeWidth: 2,
              valueColor: AlwaysStoppedAnimation<Color>(_getTextColor()),
            ),
          ),
          if (loadingText != null) ...[
            const SizedBox(width: 8),
            Text(
              loadingText ?? '読み込み中...', // Japanese loading text
              style: _getTextStyle(),
            ),
          ],
        ],
      );
    }

    if (icon != null) {
      return Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            icon,
            size: _getIconSize(),
            color: _getTextColor(),
          ),
          const SizedBox(width: 8),
          Text(
            text,
            style: _getTextStyle(),
          ),
        ],
      );
    }

    return Text(
      text,
      style: _getTextStyle(),
      textAlign: TextAlign.center,
    );
  }

  void _handlePress() async {
    if (!_isButtonEnabled || onPressed == null) return;

    // Performance monitoring
    final timer = PerformanceMonitor().startTimer(
      'ui_hybrid_button_tap',
      category: 'ui',
      metadata: {
        'button_text': text,
        'button_type': type.name,
        'button_size': size.name,
      },
    );

    try {
      onPressed!();
    } finally {
      timer.stop();
    }
  }

  // Fluent UI button style
  fluent.ButtonStyle _getFluentButtonStyle(fluent.FluentThemeData theme) {
    return fluent.ButtonStyle(
      backgroundColor: fluent.ButtonState.resolveWith((states) {
        if (states.isPressed) return _getBackgroundColor().withOpacity(0.8);
        if (states.isHovered) return _getBackgroundColor().withOpacity(0.9);
        if (states.isDisabled) return AppColors.disabled;
        return _getBackgroundColor();
      }),
      foregroundColor: fluent.ButtonState.all(_getTextColor()),
      elevation: fluent.ButtonState.all(_getElevation()),
      shape: fluent.ButtonState.all(
        RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
      padding: fluent.ButtonState.all(padding ?? _getDefaultPadding()),
    );
  }

  // Material button style
  ButtonStyle _getMaterialButtonStyle(ThemeData theme) {
    return ButtonStyle(
      backgroundColor: MaterialStateProperty.resolveWith((states) {
        if (states.contains(MaterialState.pressed)) {
          return _getBackgroundColor().withOpacity(0.8);
        }
        if (states.contains(MaterialState.hovered)) {
          return _getBackgroundColor().withOpacity(0.9);
        }
        if (states.contains(MaterialState.disabled)) {
          return AppColors.disabled;
        }
        return _getBackgroundColor();
      }),
      foregroundColor: MaterialStateProperty.all(_getTextColor()),
      elevation: MaterialStateProperty.all(_getElevation()),
      shape: MaterialStateProperty.all(
        RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
      padding: MaterialStateProperty.all(padding ?? _getDefaultPadding()),
      minimumSize: MaterialStateProperty.all(
        Size(width ?? 0, height ?? _getButtonHeight()),
      ),
    );
  }

  bool get _isButtonEnabled => isEnabled && !isLoading;

  Color _getBackgroundColor() {
    if (!_isButtonEnabled) return AppColors.disabled;

    switch (type) {
      case HybridButtonType.primary:
        return AppColors.primary;
      case HybridButtonType.secondary:
        return AppColors.white;
      case HybridButtonType.ghost:
        return Colors.transparent;
      case HybridButtonType.danger:
        return AppColors.error;
      case HybridButtonType.success:
        return AppColors.success;
    }
  }

  Color _getTextColor() {
    if (!_isButtonEnabled) return AppColors.textSecondary;

    switch (type) {
      case HybridButtonType.primary:
        return AppColors.textOnPrimary;
      case HybridButtonType.secondary:
        return AppColors.primary;
      case HybridButtonType.ghost:
        return AppColors.primary;
      case HybridButtonType.danger:
        return AppColors.textOnPrimary;
      case HybridButtonType.success:
        return AppColors.textOnPrimary;
    }
  }

  double _getElevation() {
    if (!_isButtonEnabled) return 0;

    switch (type) {
      case HybridButtonType.primary:
        return 4;
      case HybridButtonType.secondary:
        return 2;
      case HybridButtonType.ghost:
        return 0;
      case HybridButtonType.danger:
        return 4;
      case HybridButtonType.success:
        return 4;
    }
  }

  Border? _getBorder() {
    switch (type) {
      case HybridButtonType.secondary:
        return Border.all(color: AppColors.primary, width: 1);
      case HybridButtonType.ghost:
        return null;
      default:
        return null;
    }
  }

  EdgeInsets _getDefaultPadding() {
    switch (size) {
      case HybridButtonSize.small:
        return const EdgeInsets.symmetric(horizontal: 16, vertical: 8);
      case HybridButtonSize.medium:
        return const EdgeInsets.symmetric(horizontal: 24, vertical: 12);
      case HybridButtonSize.large:
        return const EdgeInsets.symmetric(horizontal: 32, vertical: 16);
      case HybridButtonSize.extraLarge:
        return const EdgeInsets.symmetric(horizontal: 40, vertical: 20);
    }
  }

  double _getButtonHeight() {
    switch (size) {
      case HybridButtonSize.small:
        return 36;
      case HybridButtonSize.medium:
        return 44;
      case HybridButtonSize.large:
        return 52;
      case HybridButtonSize.extraLarge:
        return 60;
    }
  }

  double _getIconSize() {
    switch (size) {
      case HybridButtonSize.small:
        return 16;
      case HybridButtonSize.medium:
        return 20;
      case HybridButtonSize.large:
        return 24;
      case HybridButtonSize.extraLarge:
        return 28;
    }
  }

  TextStyle _getTextStyle() {
    final baseStyle = switch (size) {
      HybridButtonSize.small => AppTextStyles.bodySmall,
      HybridButtonSize.medium => AppTextStyles.bodyMedium,
      HybridButtonSize.large => AppTextStyles.bodyLarge,
      HybridButtonSize.extraLarge => AppTextStyles.titleMedium,
    };

    return baseStyle.copyWith(
      color: _getTextColor(),
      fontWeight: FontWeight.w600,
    );
  }
}

/// Button type variants
enum HybridButtonType {
  primary,   // Filled with primary color
  secondary, // Outlined with primary color
  ghost,     // Text only
  danger,    // Filled with danger color
  success,   // Filled with success color
}

/// Button size variants
enum HybridButtonSize {
  small,      // Compact size for tight spaces
  medium,     // Standard size
  large,      // Prominent actions
  extraLarge, // Hero actions
}

/// Specialized buttons for common POS actions

class PrimaryActionButton extends HybridButton {
  const PrimaryActionButton({
    Key? key,
    required String text,
    VoidCallback? onPressed,
    IconData? icon,
    bool isLoading = false,
    bool isEnabled = true,
    String? loadingText,
  }) : super(
    key: key,
    text: text,
    onPressed: onPressed,
    type: HybridButtonType.primary,
    size: HybridButtonSize.large,
    icon: icon,
    isLoading: isLoading,
    isEnabled: isEnabled,
    loadingText: loadingText,
  );
}

class CashPaymentButton extends HybridButton {
  const CashPaymentButton({
    Key? key,
    VoidCallback? onPressed,
    bool isLoading = false,
    bool isEnabled = true,
  }) : super(
    key: key,
    text: '現金支払い', // Cash payment in Japanese
    onPressed: onPressed,
    type: HybridButtonType.success,
    size: HybridButtonSize.large,
    icon: Icons.payments,
    isLoading: isLoading,
    isEnabled: isEnabled,
    loadingText: '処理中...', // Processing in Japanese
  );
}

class CardPaymentButton extends HybridButton {
  const CardPaymentButton({
    Key? key,
    VoidCallback? onPressed,
    bool isLoading = false,
    bool isEnabled = true,
  }) : super(
    key: key,
    text: 'カード支払い', // Card payment in Japanese
    onPressed: onPressed,
    type: HybridButtonType.primary,
    size: HybridButtonSize.large,
    icon: Icons.credit_card,
    isLoading: isLoading,
    isEnabled: isEnabled,
    loadingText: '処理中...', // Processing in Japanese
  );
}

class DangerActionButton extends HybridButton {
  const DangerActionButton({
    Key? key,
    required String text,
    VoidCallback? onPressed,
    IconData? icon,
    bool isLoading = false,
    bool isEnabled = true,
  }) : super(
    key: key,
    text: text,
    onPressed: onPressed,
    type: HybridButtonType.danger,
    size: HybridButtonSize.medium,
    icon: icon,
    isLoading: isLoading,
    isEnabled: isEnabled,
    loadingText: '処理中...', // Processing in Japanese
  );
}