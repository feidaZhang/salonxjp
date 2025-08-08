// SalonX POS Text Styles
// Typography optimized for Japanese text and tablet interfaces

import 'package:flutter/material.dart';
import 'app_colors.dart';

class AppTextStyles {
  AppTextStyles._();

  // Base font family
  static const String fontFamily = 'NotoSansJP';

  // Display Styles (Large headlines)
  static const TextStyle displayLarge = TextStyle(
    fontFamily: fontFamily,
    fontSize: 57.0,
    fontWeight: FontWeight.w400,
    letterSpacing: -0.25,
    height: 1.12,
    color: AppColors.textOnSurface,
  );

  static const TextStyle displayMedium = TextStyle(
    fontFamily: fontFamily,
    fontSize: 45.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0,
    height: 1.16,
    color: AppColors.textOnSurface,
  );

  static const TextStyle displaySmall = TextStyle(
    fontFamily: fontFamily,
    fontSize: 36.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0,
    height: 1.22,
    color: AppColors.textOnSurface,
  );

  // Headline Styles
  static const TextStyle headlineLarge = TextStyle(
    fontFamily: fontFamily,
    fontSize: 32.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0,
    height: 1.25,
    color: AppColors.textOnSurface,
  );

  static const TextStyle headlineMedium = TextStyle(
    fontFamily: fontFamily,
    fontSize: 28.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0,
    height: 1.29,
    color: AppColors.textOnSurface,
  );

  static const TextStyle headlineSmall = TextStyle(
    fontFamily: fontFamily,
    fontSize: 24.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0,
    height: 1.33,
    color: AppColors.textOnSurface,
  );

  // Title Styles
  static const TextStyle titleLarge = TextStyle(
    fontFamily: fontFamily,
    fontSize: 22.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0,
    height: 1.27,
    color: AppColors.textOnSurface,
  );

  static const TextStyle titleMedium = TextStyle(
    fontFamily: fontFamily,
    fontSize: 18.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.15,
    height: 1.33,
    color: AppColors.textOnSurface,
  );

  static const TextStyle titleSmall = TextStyle(
    fontFamily: fontFamily,
    fontSize: 16.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.1,
    height: 1.38,
    color: AppColors.textOnSurface,
  );

  // Body Styles (Primary content)
  static const TextStyle bodyLarge = TextStyle(
    fontFamily: fontFamily,
    fontSize: 16.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.5,
    height: 1.5,
    color: AppColors.textOnSurface,
  );

  static const TextStyle bodyMedium = TextStyle(
    fontFamily: fontFamily,
    fontSize: 14.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.25,
    height: 1.43,
    color: AppColors.textOnSurface,
  );

  static const TextStyle bodySmall = TextStyle(
    fontFamily: fontFamily,
    fontSize: 12.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.4,
    height: 1.33,
    color: AppColors.textOnSurface,
  );

  // Label Styles (Buttons, tabs, etc.)
  static const TextStyle labelLarge = TextStyle(
    fontFamily: fontFamily,
    fontSize: 16.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.1,
    height: 1.25,
    color: AppColors.textOnSurface,
  );

  static const TextStyle labelMedium = TextStyle(
    fontFamily: fontFamily,
    fontSize: 14.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.5,
    height: 1.14,
    color: AppColors.textOnSurface,
  );

  static const TextStyle labelSmall = TextStyle(
    fontFamily: fontFamily,
    fontSize: 12.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.5,
    height: 1.17,
    color: AppColors.textOnSurface,
  );

  // POS-Specific Styles
  static const TextStyle priceDisplay = TextStyle(
    fontFamily: fontFamily,
    fontSize: 32.0,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
    height: 1.0,
    color: AppColors.textPrimary,
  );

  static const TextStyle currencySymbol = TextStyle(
    fontFamily: fontFamily,
    fontSize: 24.0,
    fontWeight: FontWeight.w600,
    letterSpacing: 0,
    height: 1.0,
    color: AppColors.textSecondary,
  );

  static const TextStyle taxAmount = TextStyle(
    fontFamily: fontFamily,
    fontSize: 14.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.25,
    height: 1.2,
    color: AppColors.tax,
  );

  static const TextStyle discountAmount = TextStyle(
    fontFamily: fontFamily,
    fontSize: 14.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.25,
    height: 1.2,
    color: AppColors.discount,
  );

  // Japanese-specific styles
  static const TextStyle customerName = TextStyle(
    fontFamily: fontFamily,
    fontSize: 18.0,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.15,
    height: 1.33,
    color: AppColors.textPrimary,
  );

  static const TextStyle honorific = TextStyle(
    fontFamily: fontFamily,
    fontSize: 16.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.1,
    height: 1.25,
    color: AppColors.textSecondary,
  );

  static const TextStyle keigoMessage = TextStyle(
    fontFamily: fontFamily,
    fontSize: 14.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.25,
    height: 1.43,
    color: AppColors.textSecondary,
  );

  static const TextStyle japaneseDate = TextStyle(
    fontFamily: fontFamily,
    fontSize: 14.0,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.25,
    height: 1.2,
    color: AppColors.textSecondary,
  );

  // UI Component Styles
  static const TextStyle button = labelLarge;
  static const TextStyle caption = bodySmall;
  static const TextStyle overline = labelSmall;

  // Aliases for common usage
  static const TextStyle h1 = headlineLarge;
  static const TextStyle h2 = headlineMedium;
  static const TextStyle h3 = headlineSmall;
  static const TextStyle h4 = titleLarge;
  static const TextStyle h5 = titleMedium;
  static const TextStyle h6 = titleSmall;

  // Complete TextTheme for Material app
  static const TextTheme textTheme = TextTheme(
    displayLarge: displayLarge,
    displayMedium: displayMedium,
    displaySmall: displaySmall,
    headlineLarge: headlineLarge,
    headlineMedium: headlineMedium,
    headlineSmall: headlineSmall,
    titleLarge: titleLarge,
    titleMedium: titleMedium,
    titleSmall: titleSmall,
    bodyLarge: bodyLarge,
    bodyMedium: bodyMedium,
    bodySmall: bodySmall,
    labelLarge: labelLarge,
    labelMedium: labelMedium,
    labelSmall: labelSmall,
  );

  // Utility methods
  
  /// Create text style with custom color
  static TextStyle withColor(TextStyle style, Color color) {
    return style.copyWith(color: color);
  }

  /// Create text style with custom weight
  static TextStyle withWeight(TextStyle style, FontWeight weight) {
    return style.copyWith(fontWeight: weight);
  }

  /// Create text style with custom size
  static TextStyle withSize(TextStyle style, double size) {
    return style.copyWith(fontSize: size);
  }

  /// Get responsive font size based on screen size
  static double getResponsiveFontSize(double baseSize, double screenWidth) {
    if (screenWidth < 768) {
      return baseSize * 0.9; // Slightly smaller for smaller tablets
    } else if (screenWidth > 1024) {
      return baseSize * 1.1; // Slightly larger for large tablets
    }
    return baseSize;
  }

  /// Get text style for status badge
  static TextStyle getStatusStyle(String status) {
    return labelMedium.copyWith(
      color: AppColors.getAppointmentStatusColor(status),
      fontWeight: FontWeight.w600,
    );
  }

  /// Get error text style
  static TextStyle get error => bodyMedium.copyWith(
    color: AppColors.error,
    fontWeight: FontWeight.w500,
  );

  /// Get success text style  
  static TextStyle get success => bodyMedium.copyWith(
    color: AppColors.success,
    fontWeight: FontWeight.w500,
  );

  /// Get warning text style
  static TextStyle get warning => bodyMedium.copyWith(
    color: AppColors.warning,
    fontWeight: FontWeight.w500,
  );
}