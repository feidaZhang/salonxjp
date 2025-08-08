// SalonX POS Fluent UI Theme Configuration
// Orange/White theme adapted for Fluent Design System with Japanese aesthetics

import 'package:fluent_ui/fluent_ui.dart' as fluent;
import 'package:flutter/material.dart' show Color;
import '../constants/app_colors.dart';
import '../constants/app_typography.dart';

class FluentAppTheme {
  FluentAppTheme._();

  /// Create Fluent UI theme data with SalonX brand colors
  static fluent.FluentThemeData lightTheme() {
    return fluent.FluentThemeData(
      brightness: fluent.Brightness.light,
      
      // Brand colors adapted for Fluent UI (SalonX Orange #FA8C16)
      accentColor: fluent.AccentColor('salonxOrange', {
        'darkest': AppColors.primaryDark,
        'darker': AppColors.primaryDark,
        'dark': AppColors.primary,
        'normal': AppColors.primary,
        'light': AppColors.primaryLight,
        'lighter': AppColors.primaryLight,
        'lightest': AppColors.primaryLight.withOpacity(0.5),
      }),

      // Background colors following Fluent design principles
      scaffoldBackgroundColor: AppColors.background,
      acrylicBackgroundColor: AppColors.surface,
      micaBackgroundColor: AppColors.surfaceVariant,
      
      // Navigation colors optimized for tablet
      navigationPaneTheme: fluent.NavigationPaneThemeData(
        backgroundColor: AppColors.white,
        highlightColor: AppColors.primary.withOpacity(0.1),
        selectedIconColor: fluent.ButtonState.all(AppColors.primary),
        selectedTextStyle: fluent.ButtonState.all(
          AppTypography.bodyMedium.copyWith(
            color: AppColors.primary,
            fontWeight: FontWeight.w600,
          ),
        ),
        unselectedIconColor: fluent.ButtonState.all(AppColors.textSecondary),
        unselectedTextStyle: fluent.ButtonState.all(
          AppTypography.bodyMedium.copyWith(
            color: AppColors.textPrimary,
          ),
        ),
      ),

      // Typography using Noto Sans JP for Japanese text
      typography: fluent.Typography.fromBrightness(
        brightness: fluent.Brightness.light,
        color: AppColors.textPrimary,
        fontFamily: 'NotoSansJP',
      ),

      // Card theme for consistent elevation and styling
      cardTheme: fluent.CardThemeData(
        backgroundColor: AppColors.white,
        borderColor: AppColors.outline.withOpacity(0.1),
        shadowColor: AppColors.shadow,
      ),

      // Button themes with Japanese aesthetics
      buttonTheme: fluent.ButtonThemeData(
        defaultButtonStyle: fluent.ButtonStyle(
          backgroundColor: fluent.ButtonState.resolveWith((states) {
            if (states.isPressed) return AppColors.pressed;
            if (states.isHovered) return AppColors.hover;
            return AppColors.white;
          }),
          foregroundColor: fluent.ButtonState.all(AppColors.textPrimary),
          elevation: fluent.ButtonState.all(2.0),
          shape: fluent.ButtonState.all(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
        ),
        filledButtonStyle: fluent.ButtonStyle(
          backgroundColor: fluent.ButtonState.resolveWith((states) {
            if (states.isPressed) return AppColors.primaryDark;
            if (states.isHovered) return AppColors.primary.withOpacity(0.9);
            if (states.isDisabled) return AppColors.disabled;
            return AppColors.primary;
          }),
          foregroundColor: fluent.ButtonState.all(AppColors.textOnPrimary),
          elevation: fluent.ButtonState.all(4.0),
        ),
      ),

      // Menu theme for context menus and dropdowns
      menuTheme: fluent.MenuThemeData(
        color: AppColors.white,
        shadowColor: AppColors.shadow,
      ),

      // Tooltip theme
      tooltipTheme: fluent.TooltipThemeData(
        decoration: BoxDecoration(
          color: AppColors.textPrimary.withOpacity(0.9),
          borderRadius: BorderRadius.circular(6),
        ),
        textStyle: AppTypography.bodySmall.copyWith(
          color: AppColors.textOnPrimary,
        ),
      ),

      // Divider theme
      dividerTheme: fluent.DividerThemeData(
        decoration: BoxDecoration(color: AppColors.divider),
      ),

      // Focus theme for accessibility
      focusTheme: fluent.FocusThemeData(
        glowColor: AppColors.primary.withOpacity(0.3),
        primaryBorder: BorderSide(color: AppColors.primary, width: 2),
      ),

      // Scrollbar theme
      scrollbarTheme: fluent.ScrollbarThemeData(
        backgroundColor: AppColors.lightGray.withOpacity(0.3),
        hoveringColor: AppColors.primary.withOpacity(0.5),
        draggingColor: AppColors.primary,
      ),
    );
  }

  /// Dark theme variant (for future use)
  static fluent.FluentThemeData darkTheme() {
    // Placeholder for dark theme implementation
    return lightTheme(); // Using light theme as base for now
  }

  /// Get Fluent UI color scheme mapped from our Material colors
  static fluent.AccentColor get primaryAccentColor {
    return fluent.AccentColor('salonxOrange', {
      'darkest': AppColors.primaryDark,
      'darker': AppColors.primaryDark,
      'dark': AppColors.primary,
      'normal': AppColors.primary,
      'light': AppColors.primaryLight,
      'lighter': AppColors.primaryLight,
      'lightest': AppColors.primaryLight.withOpacity(0.5),
    });
  }

  /// Status colors mapped for Fluent UI components
  static Map<String, Color> get statusColors => {
    'success': AppColors.success,
    'warning': AppColors.warning,
    'danger': AppColors.error,
    'info': AppColors.info,
  };

  /// POS-specific colors for Fluent UI
  static Map<String, Color> get posColors => {
    'cash': AppColors.cash,
    'card': AppColors.card,
    'discount': AppColors.discount,
    'tax': AppColors.tax,
    'total': AppColors.total,
  };
}