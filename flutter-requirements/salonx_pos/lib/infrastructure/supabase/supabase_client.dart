// SalonX POS Supabase Client
// Backend-as-a-Service configuration with RLS policies

import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../core/constants/app_constants.dart';

class SupabaseClient {
  static late Supabase _instance;
  static bool _isInitialized = false;

  /// Initialize Supabase client
  static Future<void> initialize() async {
    if (_isInitialized) return;

    try {
      await Supabase.initialize(
        url: AppConstants.supabaseUrl,
        anonKey: AppConstants.supabaseAnonKey,
        debug: kDebugMode,
        authOptions: const FlutterAuthClientOptions(
          authFlowType: AuthFlowType.pkce,
        ),
        realtimeClientOptions: const RealtimeClientOptions(
          logLevel: RealtimeLogLevel.info,
          timeout: Duration(seconds: 60),
        ),
      );
      
      _instance = Supabase.instance;
      _isInitialized = true;
      
      debugPrint('✅ Supabase initialized successfully');
      
      // Set up auth state listener
      _setupAuthStateListener();
      
    } catch (error) {
      debugPrint('❌ Supabase initialization failed: $error');
      rethrow;
    }
  }

  /// Get Supabase client instance
  static SupabaseClient get client {
    if (!_isInitialized) {
      throw StateError('Supabase client not initialized. Call initialize() first.');
    }
    return _instance.client;
  }

  /// Get current authenticated user
  static User? get currentUser => client.auth.currentUser;

  /// Get user's salon ID from JWT
  static String? get currentSalonId {
    final user = currentUser;
    if (user != null) {
      return user.userMetadata?['salon_id'] as String?;
    }
    return null;
  }

  /// Check if user is authenticated
  static bool get isAuthenticated => currentUser != null;

  /// Set up authentication state listener
  static void _setupAuthStateListener() {
    client.auth.onAuthStateChange.listen((data) {
      final event = data.event;
      final user = data.session?.user;
      
      debugPrint('🔐 Auth state changed: $event');
      
      switch (event) {
        case AuthChangeEvent.signedIn:
          debugPrint('✅ User signed in: ${user?.id}');
          break;
        case AuthChangeEvent.signedOut:
          debugPrint('👋 User signed out');
          break;
        case AuthChangeEvent.tokenRefreshed:
          debugPrint('🔄 Token refreshed for user: ${user?.id}');
          break;
        case AuthChangeEvent.userUpdated:
          debugPrint('👤 User updated: ${user?.id}');
          break;
        case AuthChangeEvent.passwordRecovery:
          debugPrint('🔑 Password recovery initiated');
          break;
        case AuthChangeEvent.userDeleted:
          debugPrint('🗑️ User deleted');
          break;
        case AuthChangeEvent.mfaChallengeVerified:
          debugPrint('🛡️ MFA challenge verified');
          break;
      }
    });
  }

  /// Sign in with email and password
  static Future<AuthResponse> signInWithPassword({
    required String email,
    required String password,
  }) async {
    try {
      final response = await client.auth.signInWithPassword(
        email: email,
        password: password,
      );
      
      if (response.user != null) {
        debugPrint('✅ Sign in successful: ${response.user!.id}');
      }
      
      return response;
    } catch (error) {
      debugPrint('❌ Sign in failed: $error');
      rethrow;
    }
  }

  /// Sign up new user
  static Future<AuthResponse> signUp({
    required String email,
    required String password,
    Map<String, dynamic>? data,
  }) async {
    try {
      final response = await client.auth.signUp(
        email: email,
        password: password,
        data: data,
      );
      
      debugPrint('📝 Sign up initiated for: $email');
      return response;
    } catch (error) {
      debugPrint('❌ Sign up failed: $error');
      rethrow;
    }
  }

  /// Sign out current user
  static Future<void> signOut() async {
    try {
      await client.auth.signOut();
      debugPrint('👋 User signed out successfully');
    } catch (error) {
      debugPrint('❌ Sign out failed: $error');
      rethrow;
    }
  }

  /// Reset password
  static Future<void> resetPassword(String email) async {
    try {
      await client.auth.resetPasswordForEmail(email);
      debugPrint('📧 Password reset email sent to: $email');
    } catch (error) {
      debugPrint('❌ Password reset failed: $error');
      rethrow;
    }
  }

  /// Update user profile
  static Future<UserResponse> updateProfile({
    Map<String, dynamic>? data,
    String? email,
    String? password,
  }) async {
    try {
      final response = await client.auth.updateUser(
        UserAttributes(
          email: email,
          password: password,
          data: data,
        ),
      );
      
      debugPrint('👤 Profile updated successfully');
      return response;
    } catch (error) {
      debugPrint('❌ Profile update failed: $error');
      rethrow;
    }
  }

  /// Execute RPC (Remote Procedure Call) function
  static Future<T> rpc<T>(
    String functionName, {
    Map<String, dynamic>? params,
  }) async {
    try {
      final response = await client.rpc<T>(functionName, params: params);
      debugPrint('⚡ RPC function executed: $functionName');
      return response;
    } catch (error) {
      debugPrint('❌ RPC function failed: $functionName - $error');
      rethrow;
    }
  }

  /// Create real-time subscription
  static RealtimeChannel createRealtimeChannel(String channelName) {
    final channel = client.channel(channelName);
    debugPrint('📡 Real-time channel created: $channelName');
    return channel;
  }

  /// Subscribe to table changes with RLS
  static RealtimeChannel subscribeToTable({
    required String table,
    String? filter,
    required void Function(PostgresChangePayload) callback,
  }) {
    final channel = client
        .channel('public:$table')
        .onPostgresChanges(
          event: PostgresChangeEvent.all,
          schema: 'public',
          table: table,
          filter: filter,
          callback: callback,
        )
        .subscribe();

    debugPrint('📊 Subscribed to table changes: $table');
    return channel;
  }

  /// Execute database query with automatic RLS
  static PostgrestFilterBuilder from(String table) {
    return client.from(table);
  }

  /// Upload file to storage
  static Future<String> uploadFile({
    required String bucket,
    required String path,
    required List<int> file,
    Map<String, String>? metadata,
  }) async {
    try {
      await client.storage.from(bucket).uploadBinary(
            path,
            file,
            fileOptions: FileOptions(
              metadata: metadata,
            ),
          );

      final url = client.storage.from(bucket).getPublicUrl(path);
      debugPrint('📁 File uploaded successfully: $path');
      return url;
    } catch (error) {
      debugPrint('❌ File upload failed: $error');
      rethrow;
    }
  }

  /// Delete file from storage
  static Future<void> deleteFile({
    required String bucket,
    required String path,
  }) async {
    try {
      await client.storage.from(bucket).remove([path]);
      debugPrint('🗑️ File deleted: $path');
    } catch (error) {
      debugPrint('❌ File deletion failed: $error');
      rethrow;
    }
  }

  /// Get file public URL
  static String getFileUrl(String bucket, String path) {
    return client.storage.from(bucket).getPublicUrl(path);
  }

  /// Test database connection
  static Future<bool> testConnection() async {
    try {
      await client.from('salon_profiles').select('count').limit(1);
      debugPrint('✅ Database connection test successful');
      return true;
    } catch (error) {
      debugPrint('❌ Database connection test failed: $error');
      return false;
    }
  }

  /// Check user permissions for table
  static Future<bool> hasPermission(String table, String operation) async {
    try {
      // Test permission by attempting a limited operation
      switch (operation.toLowerCase()) {
        case 'select':
          await client.from(table).select('count').limit(0);
          break;
        case 'insert':
          // This would fail at RLS level if not permitted
          await client.from(table).insert({}).select().limit(0);
          break;
        case 'update':
          await client.from(table).update({}).eq('id', 'test').limit(0);
          break;
        case 'delete':
          await client.from(table).delete().eq('id', 'test').limit(0);
          break;
      }
      return true;
    } catch (error) {
      debugPrint('⚠️ Permission check failed for $table.$operation: $error');
      return false;
    }
  }

  /// Get connection health status
  static Future<HealthStatus> getHealthStatus() async {
    final stopwatch = Stopwatch()..start();
    
    try {
      final isConnected = await testConnection();
      stopwatch.stop();
      
      return HealthStatus(
        isHealthy: isConnected,
        latencyMs: stopwatch.elapsedMilliseconds,
        timestamp: DateTime.now(),
      );
    } catch (error) {
      stopwatch.stop();
      return HealthStatus(
        isHealthy: false,
        latencyMs: stopwatch.elapsedMilliseconds,
        timestamp: DateTime.now(),
        error: error.toString(),
      );
    }
  }

  /// Dispose of resources
  static Future<void> dispose() async {
    if (_isInitialized) {
      await client.dispose();
      _isInitialized = false;
      debugPrint('🔌 Supabase client disposed');
    }
  }
}

/// Health status data class
class HealthStatus {
  const HealthStatus({
    required this.isHealthy,
    required this.latencyMs,
    required this.timestamp,
    this.error,
  });

  final bool isHealthy;
  final int latencyMs;
  final DateTime timestamp;
  final String? error;

  @override
  String toString() {
    return 'HealthStatus(healthy: $isHealthy, latency: ${latencyMs}ms, error: $error)';
  }
}

/// Supabase exceptions
class SupabaseException implements Exception {
  const SupabaseException(this.message, {this.statusCode});

  final String message;
  final int? statusCode;

  @override
  String toString() {
    return 'SupabaseException: $message (${statusCode ?? 'unknown'})';
  }
}

/// Extension for PostgrestBuilder with Japanese compliance
extension JapaneseCompliantPostgrest on PostgrestBuilder {
  /// Execute query with cultural compliance validation
  Future<T> executeWithCompliance<T>() async {
    try {
      final result = await execute() as T;
      
      // Validate cultural compliance in results if applicable
      if (result is List) {
        for (final item in result) {
          if (item is Map<String, dynamic>) {
            _validateCulturalCompliance(item);
          }
        }
      }
      
      return result;
    } catch (error) {
      debugPrint('❌ Query execution failed: $error');
      rethrow;
    }
  }

  /// Validate cultural compliance in data
  void _validateCulturalCompliance(Map<String, dynamic> data) {
    // Check for forbidden customer terms
    final forbiddenTerms = ['顧客', 'customer', 'user', 'client'];
    
    for (final value in data.values) {
      if (value is String) {
        for (final term in forbiddenTerms) {
          if (value.toLowerCase().contains(term.toLowerCase())) {
            debugPrint('⚠️ Cultural compliance violation detected: $term in $value');
          }
        }
      }
    }
  }
}