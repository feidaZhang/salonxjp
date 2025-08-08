// SalonX POS App Constants
// Core application configuration and constants

class AppConstants {
  AppConstants._();

  // App Information
  static const String appName = 'SalonX POS';
  static const String appVersion = '1.0.0';
  static const String appBuild = '1';

  // Environment Configuration
  static const String environment = String.fromEnvironment(
    'ENVIRONMENT',
    defaultValue: 'development',
  );

  // Supabase Configuration
  static const String supabaseUrl = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: 'https://your-project.supabase.co',
  );
  
  static const String supabaseAnonKey = String.fromEnvironment(
    'SUPABASE_ANON_KEY',
    defaultValue: 'your-anon-key',
  );

  // Sentry Configuration
  static const String sentryDsn = String.fromEnvironment(
    'SENTRY_DSN',
    defaultValue: 'https://your-sentry-dsn@sentry.io/project',
  );
  
  static const bool enableSentryInDebug = bool.fromEnvironment(
    'ENABLE_SENTRY_IN_DEBUG',
    defaultValue: false,
  );

  // Performance Targets (from Phase 0 benchmarks)
  static const Duration coldStartTarget = Duration(seconds: 2);
  static const Duration syncLatencyTarget = Duration(milliseconds: 500);
  static const Duration searchResponseTarget = Duration(milliseconds: 200);
  static const Duration uiTransitionTarget = Duration(milliseconds: 300);

  // Database Configuration
  static const String databaseName = 'salonx_pos.db';
  static const int databaseVersion = 1;
  
  // Sync Configuration
  static const Duration syncInterval = Duration(minutes: 5);
  static const int maxRetryAttempts = 5;
  static const Duration retryBackoffBase = Duration(seconds: 2);
  
  // UI Configuration
  static const double tabletMinWidth = 768.0;
  static const double mobileBreakpoint = 600.0;
  
  // Animation Durations
  static const Duration animationShort = Duration(milliseconds: 200);
  static const Duration animationMedium = Duration(milliseconds: 300);
  static const Duration animationLong = Duration(milliseconds: 500);

  // Japanese Cultural Constants
  static const String customerTerm = 'お客様';
  static const String honorificSuffix = '様';
  static const String currencySymbol = '¥';
  static const String loadingMessage = '読み込み中...';
  static const String errorMessage = '申し訳ございません、エラーが発生しました';
  
  // Date Formats
  static const String japaneseDateFormat = 'yyyy年MM月dd日';
  static const String japaneseTimeFormat = 'HH:mm';
  static const String japaneseDateTimeFormat = 'yyyy年MM月dd日 HH:mm';
  
  // Business Constants
  static const double consumptionTaxRate = 0.10; // 10% Japanese consumption tax
  static const List<String> japaneseJanPrefixes = [
    '450', '451', '452', '453', '454', 
    '455', '456', '457', '458', '459'
  ];

  // Hardware Configuration
  static const Duration scanTimeout = Duration(seconds: 10);
  static const Duration printerTimeout = Duration(seconds: 15);
  static const Duration cashDrawerTimeout = Duration(seconds: 5);

  // Cache Configuration
  static const Duration cacheExpiration = Duration(hours: 24);
  static const int maxCacheSize = 50; // MB
  
  // File Limits
  static const int maxPhotoSize = 5 * 1024 * 1024; // 5MB
  static const List<String> allowedImageTypes = ['jpg', 'jpeg', 'png', 'webp'];
  
  // Network Configuration
  static const Duration connectionTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 60);
  
  // Security
  static const Duration sessionTimeout = Duration(hours: 8);
  static const int maxLoginAttempts = 5;
  static const Duration lockoutDuration = Duration(minutes: 30);

  // Development flags
  static bool get isDebug => environment == 'development';
  static bool get isProduction => environment == 'production';
  static bool get isStaging => environment == 'staging';

  // Feature flags
  static const bool enableBiometricAuth = true;
  static const bool enableOfflineMode = true;
  static const bool enablePerformanceLogging = true;
  static const bool enableCrashReporting = true;
  
  // Error handling
  static const errorColor = Color(0xFFE53E3E);
  static const warningColor = Color(0xFFF56500);
  static const successColor = Color(0xFF38A169);
}