// SalonX POS - Main Entry Point
// Flutter 3.16.0 | Clean Architecture with Riverpod
// Japanese Salon Management System

import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:sentry_flutter/sentry_flutter.dart';
import 'package:firebase_analytics/firebase_analytics.dart';

import 'app.dart';
import 'core/constants/app_constants.dart';
import 'infrastructure/database/drift_database.dart';
import 'infrastructure/supabase/client.dart';
import 'core/utils/performance_monitor.dart';

void main() async {
  // Ensure Flutter is initialized
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Sentry for error reporting
  await SentryFlutter.init(
    (options) {
      options.dsn = AppConstants.sentryDsn;
      options.environment = kDebugMode ? 'development' : 'production';
      options.tracesSampleRate = 1.0;
      options.debug = kDebugMode;
      
      // Performance monitoring
      options.profilesSampleRate = 1.0;
      options.enableAutoPerformanceTracing = true;
    },
  );

  // Initialize Firebase Analytics
  if (!kDebugMode) {
    await FirebaseAnalytics.instance.setAnalyticsCollectionEnabled(true);
  }

  // Initialize database
  final database = await _initializeDatabase();
  
  // Initialize Supabase
  await SupabaseClient.initialize();

  // Set preferred orientations for tablet
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.landscapeLeft,
    DeviceOrientation.landscapeRight,
  ]);

  // Set system UI overlay style
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
      systemNavigationBarColor: Colors.white,
      systemNavigationBarIconBrightness: Brightness.dark,
    ),
  );

  // Performance monitoring setup
  await PerformanceMonitor.initialize();

  // Log app startup
  if (!kDebugMode) {
    FirebaseAnalytics.instance.logAppOpen();
  }

  // Run app with error handling
  runApp(
    ProviderScope(
      overrides: [
        // Provide database instance
        databaseProvider.overrideWithValue(database),
      ],
      child: const SalonXPOSApp(),
    ),
  );
}

/// Initialize local database with error handling
Future<AppDatabase> _initializeDatabase() async {
  try {
    final database = AppDatabase();
    
    // Perform database migration if needed
    await database.customStatement('PRAGMA foreign_keys = ON');
    
    // Log database initialization
    debugPrint('✅ Database initialized successfully');
    
    return database;
  } catch (error, stackTrace) {
    // Report database initialization error
    await Sentry.captureException(
      error,
      stackTrace: stackTrace,
      hint: Hint.withMap({'component': 'database_initialization'}),
    );
    
    // Rethrow to prevent app from starting with broken database
    throw DatabaseInitializationException(
      'Failed to initialize database: $error',
    );
  }
}

/// Custom exception for database initialization failures
class DatabaseInitializationException implements Exception {
  const DatabaseInitializationException(this.message);
  final String message;
  
  @override
  String toString() => 'DatabaseInitializationException: $message';
}

/// Provider for database instance
final databaseProvider = Provider<AppDatabase>((ref) {
  throw UnimplementedError('Database provider must be overridden');
});