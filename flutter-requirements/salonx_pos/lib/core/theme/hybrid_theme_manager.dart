// SalonX POS Hybrid Theme Manager
// Manages both Material Design and Fluent UI themes with seamless switching

import 'package:flutter/material.dart';
import 'package:fluent_ui/fluent_ui.dart' as fluent;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../constants/app_colors.dart';
import '../constants/app_typography.dart';
import 'fluent_theme.dart';

enum DesignSystem { material, fluent, hybrid }

/// Theme manager state
class ThemeManagerState {
  final DesignSystem currentSystem;
  final bool isDarkMode;
  final ThemeData materialTheme;
  final fluent.FluentThemeData fluentTheme;

  const ThemeManagerState({
    required this.currentSystem,
    required this.isDarkMode,
    required this.materialTheme,
    required this.fluentTheme,
  });

  ThemeManagerState copyWith({
    DesignSystem? currentSystem,
    bool? isDarkMode,
    ThemeData? materialTheme,
    fluent.FluentThemeData? fluentTheme,
  }) {
    return ThemeManagerState(
      currentSystem: currentSystem ?? this.currentSystem,
      isDarkMode: isDarkMode ?? this.isDarkMode,
      materialTheme: materialTheme ?? this.materialTheme,
      fluentTheme: fluentTheme ?? this.fluentTheme,
    );
  }
}

/// Theme manager provider
class ThemeManager extends StateNotifier<ThemeManagerState> {
  ThemeManager() : super(ThemeManagerState(
    currentSystem: DesignSystem.hybrid,
    isDarkMode: false,
    materialTheme: _createMaterialTheme(false),
    fluentTheme: FluentAppTheme.lightTheme(),
  ));

  /// Switch between design systems
  void setDesignSystem(DesignSystem system) {
    state = state.copyWith(currentSystem: system);
  }

  /// Toggle dark mode
  void toggleDarkMode() {
    final newDarkMode = !state.isDarkMode;
    state = state.copyWith(
      isDarkMode: newDarkMode,
      materialTheme: _createMaterialTheme(newDarkMode),
      fluentTheme: newDarkMode 
          ? FluentAppTheme.darkTheme() 
          : FluentAppTheme.lightTheme(),
    );
  }

  /// Create Material theme with SalonX branding
  static ThemeData _createMaterialTheme(bool isDark) {
    final colorScheme = isDark 
        ? ColorScheme.fromSeed(
            seedColor: AppColors.primary,
            brightness: Brightness.dark,
          )
        : ColorScheme.fromSeed(
            seedColor: AppColors.primary,
            brightness: Brightness.light,
            background: AppColors.background,
            surface: AppColors.surface,
            primary: AppColors.primary,
            secondary: AppColors.secondary,
            onPrimary: AppColors.textOnPrimary,
            onSurface: AppColors.textOnSurface,
            outline: AppColors.outline,
          );

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      fontFamily: 'NotoSansJP',
      
      // Typography theme
      textTheme: TextTheme(
        displayLarge: AppTypography.displayLarge,
        displayMedium: AppTypography.displayMedium,
        displaySmall: AppTypography.displaySmall,
        headlineLarge: AppTypography.headlineLarge,
        headlineMedium: AppTypography.headlineMedium,
        headlineSmall: AppTypography.headlineSmall,
        titleLarge: AppTypography.titleLarge,
        titleMedium: AppTypography.titleMedium,
        titleSmall: AppTypography.titleSmall,
        bodyLarge: AppTypography.bodyLarge,
        bodyMedium: AppTypography.bodyMedium,
        bodySmall: AppTypography.bodySmall,
        labelLarge: AppTypography.labelLarge,
        labelMedium: AppTypography.labelMedium,
        labelSmall: AppTypography.labelSmall,
      ),

      // App bar theme
      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.white,
        foregroundColor: AppColors.textPrimary,
        elevation: 2,
        shadowColor: AppColors.shadow,
        titleTextStyle: AppTypography.headlineSmall,
        toolbarTextStyle: AppTypography.bodyMedium,
      ),

      // Card theme
      cardTheme: CardTheme(
        color: AppColors.white,
        shadowColor: AppColors.shadow,
        elevation: 4,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
        ),
        margin: const EdgeInsets.all(8),
      ),

      // Elevated button theme
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primary,
          foregroundColor: AppColors.textOnPrimary,
          elevation: 4,
          shadowColor: AppColors.shadow,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
          textStyle: AppTypography.labelLarge.copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
      ),

      // Outlined button theme
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.primary,
          side: BorderSide(color: AppColors.primary),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
          textStyle: AppTypography.labelLarge.copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
      ),

      // Text button theme
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: AppColors.primary,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          textStyle: AppTypography.labelLarge.copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
      ),

      // Input decoration theme
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: AppColors.outline),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: AppColors.outline),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: AppColors.primary, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: AppColors.error),
        ),
        labelStyle: AppTypography.bodyMedium.copyWith(
          color: AppColors.textSecondary,
        ),
        hintStyle: AppTypography.bodyMedium.copyWith(
          color: AppColors.textSecondary,
        ),
        helperStyle: AppTypography.bodySmall.copyWith(
          color: AppColors.textSecondary,
        ),
        errorStyle: AppTypography.bodySmall.copyWith(
          color: AppColors.error,
        ),
      ),

      // Chip theme
      chipTheme: ChipThemeData(
        backgroundColor: AppColors.lightGray,
        selectedColor: AppColors.primary.withOpacity(0.2),
        disabledColor: AppColors.disabled.withOpacity(0.5),
        labelStyle: AppTypography.bodySmall,
        side: BorderSide(color: AppColors.outline),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
        ),
      ),

      // Dialog theme
      dialogTheme: DialogTheme(
        backgroundColor: AppColors.white,
        elevation: 16,
        shadowColor: AppColors.shadow,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
        ),
        titleTextStyle: AppTypography.headlineSmall,
        contentTextStyle: AppTypography.bodyMedium,
      ),

      // Bottom sheet theme
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: AppColors.white,
        elevation: 16,
        shadowColor: AppColors.shadow,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
        ),
      ),

      // Tab bar theme
      tabBarTheme: TabBarTheme(
        labelColor: AppColors.primary,
        unselectedLabelColor: AppColors.textSecondary,
        labelStyle: AppTypography.labelLarge.copyWith(
          fontWeight: FontWeight.w600,
        ),
        unselectedLabelStyle: AppTypography.labelLarge,
        indicator: UnderlineTabIndicator(
          borderSide: BorderSide(color: AppColors.primary, width: 3),
        ),
      ),

      // Switch theme
      switchTheme: SwitchThemeData(
        thumbColor: MaterialStateProperty.resolveWith((states) {
          if (states.contains(MaterialState.selected)) {
            return AppColors.primary;
          }
          return AppColors.textSecondary;
        }),
        trackColor: MaterialStateProperty.resolveWith((states) {
          if (states.contains(MaterialState.selected)) {
            return AppColors.primary.withOpacity(0.3);
          }
          return AppColors.lightGray;
        }),
      ),

      // Divider theme
      dividerTheme: DividerThemeData(
        color: AppColors.divider,
        thickness: 1,
        space: 1,
      ),

      // List tile theme
      listTileTheme: ListTileThemeData(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        tileColor: AppColors.white,
        selectedTileColor: AppColors.primary.withOpacity(0.1),
        titleTextStyle: AppTypography.bodyLarge,
        subtitleTextStyle: AppTypography.bodyMedium.copyWith(
          color: AppColors.textSecondary,
        ),
      ),
    );
  }
}

/// Theme manager provider
final themeManagerProvider = StateNotifierProvider<ThemeManager, ThemeManagerState>(
  (ref) => ThemeManager(),
);

/// Convenience providers for easy access
final currentDesignSystemProvider = Provider<DesignSystem>((ref) {
  return ref.watch(themeManagerProvider).currentSystem;
});

final materialThemeProvider = Provider<ThemeData>((ref) {
  return ref.watch(themeManagerProvider).materialTheme;
});

final fluentThemeProvider = Provider<fluent.FluentThemeData>((ref) {
  return ref.watch(themeManagerProvider).fluentTheme;
});

final isDarkModeProvider = Provider<bool>((ref) {
  return ref.watch(themeManagerProvider).isDarkMode;
});