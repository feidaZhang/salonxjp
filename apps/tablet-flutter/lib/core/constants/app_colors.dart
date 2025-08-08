// SalonX POS Color Palette
// Orange/White theme optimized for Japanese beauty salon aesthetics
// Updated to match unified SalonX Design System

import 'package:flutter/material.dart';

class AppColors {
  AppColors._();

  // Primary Brand Colors (SalonX Orange from Design System)
  static const Color primary = Color(0xFFFA8C16); // SalonX brand orange
  static const Color primaryLight = Color(0xFFFFA940);
  static const Color primaryDark = Color(0xFFD46B08);
  
  // Secondary Colors (Warm Neutrals)
  static const Color secondary = Color(0xFFF5F5F5); // Warm white
  static const Color secondaryLight = Color(0xFFFFFFFF);
  static const Color secondaryDark = Color(0xFFE0E0E0);

  // Surface Colors
  static const Color surface = Color(0xFFFFFBFF); // Off-white with warm tint
  static const Color surfaceVariant = Color(0xFFF7F2F0);
  static const Color surfaceContainer = Color(0xFFFAF7F5);
  static const Color surfaceContainerHighest = Color(0xFFEDE6E2);

  // Background Colors
  static const Color background = Color(0xFFFFFBFF);
  static const Color backgroundSecondary = Color(0xFFF9F7F6);

  // Text Colors
  static const Color textPrimary = Color(0xFF1D1B20);
  static const Color textSecondary = Color(0xFF49454F);
  static const Color textTertiary = Color(0xFF79747E);
  static const Color textOnPrimary = Color(0xFFFFFFFF);
  static const Color textOnSurface = Color(0xFF1D1B20);

  // Action Colors
  static const Color success = Color(0xFF4CAF50);
  static const Color successLight = Color(0xFFC8E6C9);
  static const Color warning = Color(0xFFFFA726);
  static const Color warningLight = Color(0xFFFFE0B2);
  static const Color error = Color(0xFFBA1A1A);
  static const Color errorLight = Color(0xFFFFDAD6);
  static const Color info = Color(0xFF2196F3);
  static const Color infoLight = Color(0xFFBBDEFB);

  // Interactive States
  static const Color hover = Color(0x1FFF7F50); // 12% primary
  static const Color pressed = Color(0x29FF7F50); // 16% primary
  static const Color focused = Color(0x1FFF7F50); // 12% primary
  static const Color selected = Color(0x14FF7F50); // 8% primary
  static const Color disabled = Color(0x38000000); // 22% black
  static const Color disabledContainer = Color(0x1F000000); // 12% black

  // Border and Outline Colors
  static const Color outline = Color(0xFF79747E);
  static const Color outlineVariant = Color(0xFFCAC4D0);
  static const Color divider = Color(0xFFE7E0EC);

  // POS-Specific Colors
  static const Color cash = Color(0xFF4CAF50); // Green for cash payments
  static const Color card = Color(0xFF2196F3); // Blue for card payments
  static const Color discount = Color(0xFFFFA726); // Orange for discounts
  static const Color tax = Color(0xFF9C27B0); // Purple for tax
  static const Color total = Color(0xFF1D1B20); // Dark for totals

  // Status Colors
  static const Color available = Color(0xFF4CAF50);
  static const Color busy = Color(0xFFFFA726);
  static const Color offline = Color(0xFF757575);
  static const Color syncing = Color(0xFF2196F3);

  // Appointment Status Colors
  static const Color scheduled = Color(0xFF2196F3);
  static const Color confirmed = Color(0xFF4CAF50);
  static const Color inProgress = Color(0xFFFF7F50);
  static const Color completed = Color(0xFF9E9E9E);
  static const Color cancelled = Color(0xFFBA1A1A);
  static const Color noShow = Color(0xFFFF5722);

  // Inventory Colors
  static const Color inStock = Color(0xFF4CAF50);
  static const Color lowStock = Color(0xFFFFA726);
  static const Color outOfStock = Color(0xFFBA1A1A);
  static const Color reserved = Color(0xFF2196F3);

  // Cultural Enhancement Colors
  static const Color sakura = Color(0xFFFFB7C5); // Cherry blossom pink
  static const Color matcha = Color(0xFF87A96B); // Matcha green
  static const Color bamboo = Color(0xFF8FBC8F); // Bamboo green
  static const Color gold = Color(0xFFFFD700); // Japanese gold

  // Gradients
  static const Gradient primaryGradient = LinearGradient(
    colors: [primary, primaryDark],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const Gradient surfaceGradient = LinearGradient(
    colors: [surface, surfaceVariant],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );

  static const Gradient warmGradient = LinearGradient(
    colors: [Color(0xFFFFF8F5), Color(0xFFFFF0E8)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  // Shadow Colors
  static const Color shadow = Color(0x1A000000); // 10% black
  static const Color shadowStrong = Color(0x33000000); // 20% black

  // Utility Methods
  
  /// Get status color based on appointment status
  static Color getAppointmentStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'scheduled':
        return scheduled;
      case 'confirmed':
        return confirmed;
      case 'in_progress':
      case 'in-progress':
        return inProgress;
      case 'completed':
        return completed;
      case 'cancelled':
        return cancelled;
      case 'no_show':
      case 'no-show':
        return noShow;
      default:
        return textSecondary;
    }
  }

  /// Get inventory status color based on stock level
  static Color getInventoryStatusColor(int currentStock, int? lowStockThreshold) {
    if (currentStock <= 0) {
      return outOfStock;
    } else if (lowStockThreshold != null && currentStock <= lowStockThreshold) {
      return lowStock;
    } else {
      return inStock;
    }
  }

  /// Get payment method color
  static Color getPaymentMethodColor(String method) {
    switch (method.toLowerCase()) {
      case 'cash':
        return cash;
      case 'card':
      case 'credit':
      case 'debit':
        return card;
      default:
        return textSecondary;
    }
  }

  /// Generate color with opacity
  static Color withOpacity(Color color, double opacity) {
    return color.withOpacity(opacity);
  }

  /// Get contrasting text color for background
  static Color getContrastingTextColor(Color backgroundColor) {
    final brightness = ThemeData.estimateBrightnessForColor(backgroundColor);
    return brightness == Brightness.light ? textPrimary : textOnPrimary;
  }
}