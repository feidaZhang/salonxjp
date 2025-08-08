// SalonX POS - Main Entry Point (Updated with Sentry Integration)
// Flutter 3.16.0 | Clean Architecture with Riverpod
// Japanese Salon Management System with Comprehensive Error Reporting

import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_analytics/firebase_analytics.dart';

import 'app.dart';
import 'core/constants/app_constants.dart';
import 'infrastructure/database/drift_database.dart';
import 'infrastructure/supabase/supabase_client.dart';
import 'infrastructure/error_reporting/sentry_service.dart';
import 'infrastructure/error_reporting/error_handler.dart';
import 'core/utils/performance_monitor.dart';

void main() async {
  // Ensure Flutter is initialized
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize error handling system first
  ErrorHandler.initialize();

  // Initialize Sentry error reporting with comprehensive configuration
  await SentryService.initialize();

  // Initialize Firebase Analytics
  if (!kDebugMode) {
    await FirebaseAnalytics.instance.setAnalyticsCollectionEnabled(true);
  }

  // Initialize database with error handling
  final database = await _initializeDatabase();
  
  // Initialize Supabase with error handling
  await _initializeSupabase();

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
  await SentryService.addBreadcrumb(
    message: 'App startup completed',
    category: 'navigation',
    data: {
      'app_version': AppConstants.appVersion,
      'environment': AppConstants.environment,
      'platform': Platform.operatingSystem,
    },
  );

  if (!kDebugMode) {
    FirebaseAnalytics.instance.logAppOpen();
  }

  // Run app with error boundary and comprehensive error handling
  runApp(
    ErrorHandler.createErrorBoundary(
      child: ProviderScope(
        overrides: [
          // Provide database instance
          databaseProvider.overrideWithValue(database),
        ],
        child: const SalonXPOSApp(),
      ),
      onError: (error, stackTrace) {
        ErrorHandler.handleError(
          error: error,
          stackTrace: stackTrace,
          context: ErrorContext.system,
          metadata: {'location': 'app_root'},
        );
      },
    ),
  );
}

/// Initialize local database with comprehensive error handling
Future<AppDatabase> _initializeDatabase() async {
  try {
    return await SentryService.trackDatabaseOperation(
      'initialize_database',
      () async {
        final database = AppDatabase();
        
        // Perform database migration if needed
        await database.customStatement('PRAGMA foreign_keys = ON');
        
        // Verify database integrity
        final isHealthy = await database.checkIntegrity();
        if (!isHealthy) {
          throw DatabaseIntegrityException('Database integrity check failed');
        }
        
        // Log successful initialization
        await SentryService.addBreadcrumb(
          message: 'Database initialized successfully',
          category: 'database',
          data: {'database_name': AppConstants.databaseName},
        );
        
        debugPrint('✅ Database initialized successfully');
        return database;
      },
      metadata: {
        'database_name': AppConstants.databaseName,
        'database_version': AppConstants.databaseVersion,
      },
    );
  } catch (error, stackTrace) {
    // Report database initialization error with full context
    await ErrorHandler.handleDatabaseError(
      error: error,
      stackTrace: stackTrace,
      operation: 'database_initialization',
      metadata: {
        'database_name': AppConstants.databaseName,
        'database_version': AppConstants.databaseVersion,
        'platform': Platform.operatingSystem,
      },
    );
    
    // Rethrow to prevent app from starting with broken database
    throw DatabaseInitializationException(
      'Failed to initialize database: $error',
    );
  }
}

/// Initialize Supabase with comprehensive error handling
Future<void> _initializeSupabase() async {
  try {
    await SentryService.trackNetworkOperation(
      'initialize_supabase',
      () async {
        await SupabaseClient.initialize();
        
        // Test connection
        final isHealthy = await SupabaseClient.testConnection();
        if (!isHealthy) {
          throw SupabaseConnectionException('Supabase connection test failed');
        }
        
        // Log successful initialization
        await SentryService.addBreadcrumb(
          message: 'Supabase initialized successfully',
          category: 'network',
          data: {'supabase_url': AppConstants.supabaseUrl},
        );
        
        debugPrint('✅ Supabase initialized successfully');
      },
      metadata: {
        'supabase_url': AppConstants.supabaseUrl,
        'environment': AppConstants.environment,
      },
    );
  } catch (error, stackTrace) {
    // Report Supabase initialization error
    await ErrorHandler.handleNetworkError(
      error: error,
      stackTrace: stackTrace,
      endpoint: AppConstants.supabaseUrl,
      metadata: {
        'operation': 'supabase_initialization',
        'environment': AppConstants.environment,
      },
    );
    
    // Continue app startup even if Supabase fails (offline-first)
    debugPrint('⚠️ Supabase initialization failed, continuing in offline mode');
    
    await SentryService.captureMessage(
      'App started in offline mode due to Supabase initialization failure',
      level: SentryLevel.warning,
      context: 'initialization',
      extra: {'error': error.toString()},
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

/// Custom exception for database integrity failures
class DatabaseIntegrityException implements Exception {
  const DatabaseIntegrityException(this.message);
  final String message;
  
  @override
  String toString() => 'DatabaseIntegrityException: $message';
}

/// Custom exception for Supabase connection failures
class SupabaseConnectionException implements Exception {
  const SupabaseConnectionException(this.message);
  final String message;
  
  @override
  String toString() => 'SupabaseConnectionException: $message';
}

/// Provider for database instance
final databaseProvider = Provider<AppDatabase>((ref) {
  throw UnimplementedError('Database provider must be overridden');
});

/// Global app lifecycle handler
class AppLifecycleHandler extends WidgetsBindingObserver {
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    super.didChangeAppLifecycleState(state);
    
    switch (state) {
      case AppLifecycleState.resumed:
        SentryService.addBreadcrumb(
          message: 'App resumed',
          category: 'navigation',
        );
        break;
      case AppLifecycleState.paused:
        SentryService.addBreadcrumb(
          message: 'App paused',
          category: 'navigation',
        );
        break;
      case AppLifecycleState.inactive:
        SentryService.addBreadcrumb(
          message: 'App inactive',
          category: 'navigation',
        );
        break;
      case AppLifecycleState.detached:
        SentryService.addBreadcrumb(
          message: 'App detached',
          category: 'navigation',
        );
        // Flush any pending error reports
        SentryService.flush();
        break;
      case AppLifecycleState.hidden:
        SentryService.addBreadcrumb(
          message: 'App hidden',
          category: 'navigation',
        );
        break;
    }
  }
}