// Environment Configuration for SalonX POS
// Handles development, staging, and production environments

import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'environment.freezed.dart';
part 'environment.g.dart';

/// Environment configuration for different deployment stages
@freezed
class Environment with _$Environment {
  /// Development environment (local Supabase)
  const factory Environment.development({
    required String supabaseUrl,
    required String supabaseAnonKey,
    @Default(true) bool debugMode,
    @Default('development') String stage,
  }) = _Development;
  
  /// Staging environment (testing)
  const factory Environment.staging({
    required String supabaseUrl,
    required String supabaseAnonKey,
    @Default(false) bool debugMode,
    @Default('staging') String stage,
  }) = _Staging;
  
  /// Production environment (live salon deployment)
  const factory Environment.production({
    required String supabaseUrl,
    required String supabaseAnonKey,
    @Default(false) bool debugMode,
    @Default('production') String stage,
  }) = _Production;
}

/// Provider for current environment configuration
@riverpod
Environment environment(EnvironmentRef ref) {
  const env = String.fromEnvironment('ENV', defaultValue: 'development');
  
  return switch (env) {
    'production' => const Environment.production(
      supabaseUrl: String.fromEnvironment('SUPABASE_URL'),
      supabaseAnonKey: String.fromEnvironment('SUPABASE_ANON_KEY'),
    ),
    'staging' => const Environment.staging(
      supabaseUrl: String.fromEnvironment('SUPABASE_URL_STAGING'),
      supabaseAnonKey: String.fromEnvironment('SUPABASE_ANON_KEY_STAGING'),
    ),
    _ => const Environment.development(
      // Local Supabase for development
      supabaseUrl: 'http://localhost:54321',
      supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0',
    ),
  };
}

/// Environment-specific feature flags
@riverpod 
class FeatureFlags extends _$FeatureFlags {
  @override
  Map<String, bool> build() {
    final env = ref.watch(environmentProvider);
    
    return switch (env) {
      Environment.development() => {
        'enable_debug_menu': true,
        'mock_hardware': true,
        'skip_auth': false, // Even in dev, test auth flow
        'detailed_logging': true,
        'performance_overlay': true,
      },
      Environment.staging() => {
        'enable_debug_menu': true,
        'mock_hardware': false,
        'skip_auth': false,
        'detailed_logging': true,
        'performance_overlay': false,
      },
      Environment.production() => {
        'enable_debug_menu': false,
        'mock_hardware': false,
        'skip_auth': false,
        'detailed_logging': false,
        'performance_overlay': false,
      },
    };
  }
  
  /// Check if a specific feature is enabled
  bool isEnabled(String feature) {
    return state[feature] ?? false;
  }
}

/// Japanese business environment constants
class JapaneseConfig {
  static const String timeZone = 'Asia/Tokyo';
  static const String locale = 'ja_JP';
  static const String currency = 'JPY';
  static const String currencySymbol = '¥';
  
  // Japanese business hours (common for salons)
  static const int businessStartHour = 9;
  static const int businessEndHour = 19;
  
  // Taxation
  static const double consumptionTaxRate = 0.10; // 10%
  
  // Cultural formatting
  static const String customerHonorific = '様'; // -sama
  static const String errorMessage = '申し訳ございません、エラーが発生しました';
  static const String loadingMessage = '読み込み中...';
  
  // Date formats
  static const String japaneseShortDate = 'M月d日';
  static const String japaneseLongDate = 'yyyy年M月d日';
  static const String japaneseDateTime = 'yyyy年M月d日 HH:mm';
}