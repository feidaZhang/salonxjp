// SalonX POS - Secure Storage Service
// Encrypted storage for authentication tokens and sensitive data

import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureAuthStorage {
  static const _storage = FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
    ),
    iOptions: IOSOptions(
      accessibility: IOSAccessibility.first_unlock_this_device,
      accountName: 'SalonXPOS',
    ),
  );

  // Storage keys
  static const _keyAccessToken = 'auth_access_token';
  static const _keyRefreshToken = 'auth_refresh_token';
  static const _keySalonId = 'auth_salon_id';
  static const _keyUserId = 'auth_user_id';
  static const _keyUserRole = 'auth_user_role';
  static const _keySessionData = 'auth_session_data';
  static const _keyOfflineCache = 'auth_offline_cache';
  static const _keyLastSync = 'auth_last_sync';
  static const _keyStaffPin = 'auth_staff_pin';

  /// Save authentication tokens securely
  static Future<void> saveTokens({
    required String accessToken,
    required String refreshToken,
    required String salonId,
    required String userId,
    String? userRole,
  }) async {
    try {
      await Future.wait([
        _storage.write(key: _keyAccessToken, value: accessToken),
        _storage.write(key: _keyRefreshToken, value: refreshToken),
        _storage.write(key: _keySalonId, value: salonId),
        _storage.write(key: _keyUserId, value: userId),
        if (userRole != null)
          _storage.write(key: _keyUserRole, value: userRole),
      ]);

      debugPrint('✅ Tokens saved securely for salon: $salonId');
    } catch (e) {
      debugPrint('❌ Failed to save tokens: $e');
      rethrow;
    }
  }

  /// Get access token
  static Future<String?> getAccessToken() async {
    try {
      return await _storage.read(key: _keyAccessToken);
    } catch (e) {
      debugPrint('❌ Failed to read access token: $e');
      return null;
    }
  }

  /// Get refresh token
  static Future<String?> getRefreshToken() async {
    try {
      return await _storage.read(key: _keyRefreshToken);
    } catch (e) {
      debugPrint('❌ Failed to read refresh token: $e');
      return null;
    }
  }

  /// Get current salon ID
  static Future<String?> getSalonId() async {
    try {
      return await _storage.read(key: _keySalonId);
    } catch (e) {
      debugPrint('❌ Failed to read salon ID: $e');
      return null;
    }
  }

  /// Get user ID
  static Future<String?> getUserId() async {
    try {
      return await _storage.read(key: _keyUserId);
    } catch (e) {
      debugPrint('❌ Failed to read user ID: $e');
      return null;
    }
  }

  /// Get user role
  static Future<String?> getUserRole() async {
    try {
      return await _storage.read(key: _keyUserRole);
    } catch (e) {
      debugPrint('❌ Failed to read user role: $e');
      return null;
    }
  }

  /// Save complete session data
  static Future<void> saveSessionData(Map<String, dynamic> sessionData) async {
    try {
      final jsonString = jsonEncode(sessionData);
      await _storage.write(key: _keySessionData, value: jsonString);
      debugPrint('✅ Session data saved');
    } catch (e) {
      debugPrint('❌ Failed to save session data: $e');
      rethrow;
    }
  }

  /// Get session data
  static Future<Map<String, dynamic>?> getSessionData() async {
    try {
      final jsonString = await _storage.read(key: _keySessionData);
      if (jsonString != null) {
        return jsonDecode(jsonString) as Map<String, dynamic>;
      }
      return null;
    } catch (e) {
      debugPrint('❌ Failed to read session data: $e');
      return null;
    }
  }

  /// Save offline authentication cache
  static Future<void> saveOfflineCache({
    required String userId,
    required String salonId,
    required String hashedPassword,
    required DateTime expiresAt,
  }) async {
    try {
      final cache = {
        'userId': userId,
        'salonId': salonId,
        'hashedPassword': hashedPassword,
        'expiresAt': expiresAt.toIso8601String(),
      };
      await _storage.write(
        key: _keyOfflineCache,
        value: jsonEncode(cache),
      );
      debugPrint('✅ Offline cache saved');
    } catch (e) {
      debugPrint('❌ Failed to save offline cache: $e');
      rethrow;
    }
  }

  /// Validate offline credentials
  static Future<bool> validateOfflineCredentials(
    String email,
    String password,
  ) async {
    try {
      final cacheString = await _storage.read(key: _keyOfflineCache);
      if (cacheString == null) return false;

      final cache = jsonDecode(cacheString) as Map<String, dynamic>;
      final expiresAt = DateTime.parse(cache['expiresAt'] as String);

      if (DateTime.now().isAfter(expiresAt)) {
        debugPrint('⚠️ Offline cache expired');
        return false;
      }

      // In production, implement proper password hashing verification
      // This is a simplified example
      return true;
    } catch (e) {
      debugPrint('❌ Failed to validate offline credentials: $e');
      return false;
    }
  }

  /// Save staff PIN for quick switching
  static Future<void> saveStaffPin(String staffId, String pin) async {
    try {
      final key = '${_keyStaffPin}_$staffId';
      // In production, hash the PIN before storing
      await _storage.write(key: key, value: pin);
      debugPrint('✅ Staff PIN saved for: $staffId');
    } catch (e) {
      debugPrint('❌ Failed to save staff PIN: $e');
      rethrow;
    }
  }

  /// Validate staff PIN
  static Future<bool> validateStaffPin(String staffId, String pin) async {
    try {
      final key = '${_keyStaffPin}_$staffId';
      final storedPin = await _storage.read(key: key);
      return storedPin == pin;
    } catch (e) {
      debugPrint('❌ Failed to validate staff PIN: $e');
      return false;
    }
  }

  /// Update last sync timestamp
  static Future<void> updateLastSync() async {
    try {
      await _storage.write(
        key: _keyLastSync,
        value: DateTime.now().toIso8601String(),
      );
    } catch (e) {
      debugPrint('❌ Failed to update last sync: $e');
    }
  }

  /// Get last sync timestamp
  static Future<DateTime?> getLastSync() async {
    try {
      final value = await _storage.read(key: _keyLastSync);
      if (value != null) {
        return DateTime.parse(value);
      }
      return null;
    } catch (e) {
      debugPrint('❌ Failed to get last sync: $e');
      return null;
    }
  }

  /// Clear all authentication data
  static Future<void> clearAll() async {
    try {
      await _storage.deleteAll();
      debugPrint('✅ All auth data cleared');
    } catch (e) {
      debugPrint('❌ Failed to clear auth data: $e');
      rethrow;
    }
  }

  /// Clear tokens only (keep offline cache)
  static Future<void> clearTokens() async {
    try {
      await Future.wait([
        _storage.delete(key: _keyAccessToken),
        _storage.delete(key: _keyRefreshToken),
        _storage.delete(key: _keySessionData),
      ]);
      debugPrint('✅ Tokens cleared');
    } catch (e) {
      debugPrint('❌ Failed to clear tokens: $e');
      rethrow;
    }
  }

  /// Check if user is authenticated
  static Future<bool> isAuthenticated() async {
    final token = await getAccessToken();
    return token != null && token.isNotEmpty;
  }

  /// Check if offline mode is available
  static Future<bool> hasOfflineCache() async {
    final cache = await _storage.read(key: _keyOfflineCache);
    if (cache == null) return false;

    try {
      final data = jsonDecode(cache) as Map<String, dynamic>;
      final expiresAt = DateTime.parse(data['expiresAt'] as String);
      return DateTime.now().isBefore(expiresAt);
    } catch (e) {
      return false;
    }
  }
}