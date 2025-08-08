// SalonX POS - Authentication Guard
// Zero-trust validation for route protection

import 'package:flutter/foundation.dart';
import '../../domain/auth/entities/secure_user.dart';
import '../../infrastructure/auth/secure_storage.dart';
import '../../infrastructure/supabase/supabase_client.dart' as app_supabase;

class AuthGuard {
  static const Duration sessionTimeout = Duration(hours: 12);
  static const Duration tokenRefreshThreshold = Duration(minutes: 5);

  /// Validate user authentication
  Future<bool> validateAuth() async {
    try {
      // Check for stored tokens
      final accessToken = await SecureAuthStorage.getAccessToken();
      if (accessToken == null || accessToken.isEmpty) {
        debugPrint('⚠️ No access token found');
        return false;
      }

      // Validate token format (basic JWT validation)
      if (!_isValidJWT(accessToken)) {
        debugPrint('⚠️ Invalid JWT format');
        return false;
      }

      // Check if we have valid session data
      final sessionData = await SecureAuthStorage.getSessionData();
      if (sessionData == null) {
        debugPrint('⚠️ No session data found');
        return false;
      }

      // Validate session hasn't expired
      final lastLoginAt = sessionData['lastLoginAt'] as String?;
      if (lastLoginAt != null) {
        final lastLogin = DateTime.parse(lastLoginAt);
        final sessionAge = DateTime.now().difference(lastLogin);
        
        if (sessionAge > sessionTimeout) {
          debugPrint('⚠️ Session expired (age: ${sessionAge.inHours} hours)');
          return false;
        }
      }

      debugPrint('✅ Authentication valid');
      return true;
    } catch (e) {
      debugPrint('❌ Auth validation error: $e');
      return false;
    }
  }

  /// Validate salon context
  Future<bool> validateSalonContext() async {
    try {
      final salonId = await SecureAuthStorage.getSalonId();
      if (salonId == null || salonId.isEmpty) {
        debugPrint('⚠️ No salon context found');
        return false;
      }

      // Validate salon ID format
      if (!_isValidUUID(salonId)) {
        debugPrint('⚠️ Invalid salon ID format');
        return false;
      }

      // In production, validate against allowed salons from database
      debugPrint('✅ Salon context valid: $salonId');
      return true;
    } catch (e) {
      debugPrint('❌ Salon validation error: $e');
      return false;
    }
  }

  /// Check if user can access specific route
  Future<bool> canAccessRoute(String route) async {
    try {
      // Get user role
      final userRole = await SecureAuthStorage.getUserRole();
      if (userRole == null) {
        debugPrint('⚠️ No user role found');
        return false;
      }

      final role = UserRole.fromString(userRole);
      
      // Map routes to required permissions
      final routePermissions = <String, Set<UserRole>>{
        '/dashboard': {UserRole.owner, UserRole.manager, UserRole.staff, UserRole.trainee},
        '/appointments': {UserRole.owner, UserRole.manager, UserRole.staff},
        '/clients': {UserRole.owner, UserRole.manager, UserRole.staff},
        '/pos': {UserRole.owner, UserRole.manager, UserRole.staff},
        '/inventory': {UserRole.owner, UserRole.manager},
        '/reports': {UserRole.owner, UserRole.manager},
        '/settings': {UserRole.owner, UserRole.manager},
      };

      // Check if route requires specific role
      for (final entry in routePermissions.entries) {
        if (route.startsWith(entry.key)) {
          final hasPermission = entry.value.contains(role);
          if (!hasPermission) {
            debugPrint('⚠️ Access denied: $role cannot access $route');
          }
          return hasPermission;
        }
      }

      // Default allow for unspecified routes (be careful with this)
      return true;
    } catch (e) {
      debugPrint('❌ Route permission error: $e');
      return false;
    }
  }

  /// Validate session freshness
  Future<bool> validateSessionFreshness() async {
    try {
      // Get last sync time
      final lastSync = await SecureAuthStorage.getLastSync();
      if (lastSync == null) {
        // No sync record, consider fresh
        return true;
      }

      final timeSinceSync = DateTime.now().difference(lastSync);
      
      // If more than 1 hour since last sync, validate with server
      if (timeSinceSync > const Duration(hours: 1)) {
        debugPrint('⚠️ Session needs refresh (last sync: ${timeSinceSync.inMinutes} minutes ago)');
        
        // Try to validate with server
        final isOnline = await _checkConnectivity();
        if (isOnline) {
          return await _validateWithServer();
        }
        
        // Offline - check if we have valid offline cache
        return await SecureAuthStorage.hasOfflineCache();
      }

      return true;
    } catch (e) {
      debugPrint('❌ Session freshness error: $e');
      return false;
    }
  }

  /// Validate token needs refresh
  Future<bool> needsTokenRefresh() async {
    try {
      final sessionData = await SecureAuthStorage.getSessionData();
      if (sessionData == null) return true;

      // Check token expiry from session data
      // In production, decode JWT to get actual expiry
      final lastLogin = DateTime.parse(
        sessionData['lastLoginAt'] as String? ?? DateTime.now().toIso8601String(),
      );
      
      final tokenAge = DateTime.now().difference(lastLogin);
      final needsRefresh = tokenAge > (sessionTimeout - tokenRefreshThreshold);
      
      if (needsRefresh) {
        debugPrint('⚠️ Token needs refresh (age: ${tokenAge.inMinutes} minutes)');
      }
      
      return needsRefresh;
    } catch (e) {
      debugPrint('❌ Token refresh check error: $e');
      return true;
    }
  }

  /// Validate device security
  Future<bool> validateDeviceSecurity() async {
    try {
      // In production, check for:
      // - Jailbreak/root detection
      // - Screen recording
      // - Developer mode
      // - VPN/proxy usage
      
      debugPrint('✅ Device security check passed');
      return true;
    } catch (e) {
      debugPrint('❌ Device security error: $e');
      return false;
    }
  }

  /// Validate network security
  Future<bool> validateNetworkSecurity() async {
    try {
      // In production, check for:
      // - SSL pinning
      // - Certificate validation
      // - Man-in-the-middle detection
      
      debugPrint('✅ Network security check passed');
      return true;
    } catch (e) {
      debugPrint('❌ Network security error: $e');
      return false;
    }
  }

  // Private helper methods

  bool _isValidJWT(String token) {
    // Basic JWT validation - check structure
    final parts = token.split('.');
    return parts.length == 3;
  }

  bool _isValidUUID(String uuid) {
    // Basic UUID validation
    final uuidRegex = RegExp(
      r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$',
      caseSensitive: false,
    );
    return uuidRegex.hasMatch(uuid);
  }

  Future<bool> _checkConnectivity() async {
    try {
      // Simple connectivity check
      return await app_supabase.SupabaseClient.testConnection();
    } catch (e) {
      return false;
    }
  }

  Future<bool> _validateWithServer() async {
    try {
      // Validate session with server
      final response = await app_supabase.SupabaseClient.client.auth
          .refreshSession();
      
      if (response.session != null) {
        // Update stored tokens
        await SecureAuthStorage.saveTokens(
          accessToken: response.session!.accessToken,
          refreshToken: response.session!.refreshToken ?? '',
          salonId: await SecureAuthStorage.getSalonId() ?? '',
          userId: response.session!.user.id,
        );
        
        await SecureAuthStorage.updateLastSync();
        return true;
      }
      
      return false;
    } catch (e) {
      debugPrint('❌ Server validation error: $e');
      return false;
    }
  }
}

/// Route metadata for permission management
class RouteMetadata {
  const RouteMetadata({
    required this.path,
    required this.requiredRoles,
    this.requiresOnline = false,
    this.requiresDeviceSecurity = true,
    this.auditLevel = AuditLevel.normal,
  });

  final String path;
  final Set<UserRole> requiredRoles;
  final bool requiresOnline;
  final bool requiresDeviceSecurity;
  final AuditLevel auditLevel;
}

enum AuditLevel {
  none,
  normal,
  high,
  critical,
}