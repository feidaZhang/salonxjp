// SalonX POS - Authentication Repository Implementation
// Handles all authentication operations with Supabase

import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../domain/auth/entities/secure_user.dart';
import '../../../domain/auth/repositories/auth_repository.dart';
import '../../../infrastructure/auth/secure_storage.dart';
import '../../../infrastructure/supabase/supabase_client.dart' as app_supabase;

class AuthRepositoryImpl implements AuthRepository {
  Timer? _refreshTimer;
  StreamController<SecureUser?>? _authStateController;

  @override
  Stream<SecureUser?> get authStateChanges {
    _authStateController ??= StreamController<SecureUser?>.broadcast();
    
    // Listen to Supabase auth state changes
    app_supabase.SupabaseClient.client.auth.onAuthStateChange.listen((data) {
      _handleAuthStateChange(data);
    });

    return _authStateController!.stream;
  }

  void _handleAuthStateChange(AuthState data) async {
    final event = data.event;
    final session = data.session;

    if (session != null) {
      final user = await _mapSessionToSecureUser(session);
      _authStateController?.add(user);
      
      // Set up token refresh timer
      _setupTokenRefresh(session);
    } else {
      _authStateController?.add(null);
      _cancelTokenRefresh();
    }
  }

  @override
  Future<SecureUser> signInWithPassword({
    required String email,
    required String password,
  }) async {
    try {
      final response = await app_supabase.SupabaseClient.signInWithPassword(
        email: email,
        password: password,
      );

      if (response.session == null) {
        throw AuthException('ログインに失敗しました');
      }

      final session = response.session!;
      final user = await _mapSessionToSecureUser(session);

      // Save tokens securely
      await SecureAuthStorage.saveTokens(
        accessToken: session.accessToken,
        refreshToken: session.refreshToken ?? '',
        salonId: user.salonId,
        userId: user.id,
        userRole: user.role.value,
      );

      // Save session data
      await SecureAuthStorage.saveSessionData({
        'userId': user.id,
        'email': user.email,
        'salonId': user.salonId,
        'salonName': user.salonName,
        'staffId': user.staffId,
        'staffName': user.staffName,
        'role': user.role.value,
        'lastLoginAt': DateTime.now().toIso8601String(),
      });

      // Setup offline cache for next time
      await SecureAuthStorage.saveOfflineCache(
        userId: user.id,
        salonId: user.salonId,
        hashedPassword: _hashPassword(password), // Implement proper hashing
        expiresAt: DateTime.now().add(const Duration(days: 7)),
      );

      _setupTokenRefresh(session);

      debugPrint('✅ Login successful for: ${user.email}');
      return user;
    } on AuthException catch (e) {
      debugPrint('❌ Auth error: ${e.message}');
      throw AuthException(_mapAuthError(e.message));
    } catch (e) {
      debugPrint('❌ Login failed: $e');
      throw AuthException('申し訳ございません、ログインに失敗しました');
    }
  }

  @override
  Future<SecureUser> signInOffline({
    required String email,
    required String password,
  }) async {
    try {
      // Validate offline credentials
      final isValid = await SecureAuthStorage.validateOfflineCredentials(
        email,
        password,
      );

      if (!isValid) {
        throw AuthException('オフライン認証に失敗しました');
      }

      // Load cached session data
      final sessionData = await SecureAuthStorage.getSessionData();
      if (sessionData == null) {
        throw AuthException('セッションデータが見つかりません');
      }

      // Create offline user from cached data
      final user = SecureUser(
        id: sessionData['userId'] as String,
        email: sessionData['email'] as String,
        salonId: sessionData['salonId'] as String,
        salonName: sessionData['salonName'] as String,
        role: UserRole.fromString(sessionData['role'] as String),
        staffId: sessionData['staffId'] as String,
        staffName: sessionData['staffName'] as String,
        createdAt: DateTime.now(),
        lastLoginAt: DateTime.now(),
        metadata: {},
        sessionInfo: SessionInfo(
          accessToken: 'offline_token',
          refreshToken: 'offline_refresh',
          expiresAt: DateTime.now().add(const Duration(hours: 12)),
          issuedAt: DateTime.now(),
          deviceId: await _getDeviceId(),
          isOfflineMode: true,
        ),
      );

      debugPrint('✅ Offline login successful for: ${user.email}');
      return user;
    } catch (e) {
      debugPrint('❌ Offline login failed: $e');
      throw AuthException('オフライン認証に失敗しました');
    }
  }

  @override
  Future<void> signOut() async {
    try {
      _cancelTokenRefresh();
      
      // Check for pending sync operations
      final pendingCount = await _checkPendingSyncOperations();
      if (pendingCount > 0) {
        debugPrint('⚠️ Warning: $pendingCount pending sync operations');
        // In production, show warning dialog
      }

      await app_supabase.SupabaseClient.signOut();
      await SecureAuthStorage.clearTokens();
      
      _authStateController?.add(null);
      debugPrint('✅ User signed out successfully');
    } catch (e) {
      debugPrint('❌ Sign out failed: $e');
      throw AuthException('ログアウトに失敗しました');
    }
  }

  @override
  Future<void> resetPassword(String email) async {
    try {
      await app_supabase.SupabaseClient.resetPassword(email);
      debugPrint('✅ Password reset email sent to: $email');
    } catch (e) {
      debugPrint('❌ Password reset failed: $e');
      throw AuthException('パスワードリセットに失敗しました');
    }
  }

  @override
  Future<SecureUser?> getCurrentUser() async {
    try {
      final session = app_supabase.SupabaseClient.client.auth.currentSession;
      if (session == null) {
        // Try to restore from secure storage
        final accessToken = await SecureAuthStorage.getAccessToken();
        if (accessToken != null) {
          // Attempt to restore session
          return await _restoreSession();
        }
        return null;
      }

      return await _mapSessionToSecureUser(session);
    } catch (e) {
      debugPrint('❌ Failed to get current user: $e');
      return null;
    }
  }

  @override
  Future<void> refreshToken() async {
    try {
      final session = app_supabase.SupabaseClient.client.auth.currentSession;
      if (session == null) return;

      final response = await app_supabase.SupabaseClient.client.auth
          .refreshSession();

      if (response.session != null) {
        await SecureAuthStorage.saveTokens(
          accessToken: response.session!.accessToken,
          refreshToken: response.session!.refreshToken ?? '',
          salonId: await SecureAuthStorage.getSalonId() ?? '',
          userId: response.session!.user.id,
        );

        debugPrint('✅ Token refreshed successfully');
      }
    } catch (e) {
      debugPrint('❌ Token refresh failed: $e');
      throw AuthException('トークンの更新に失敗しました');
    }
  }

  @override
  Future<void> switchSalon(String salonId) async {
    try {
      // Validate user has access to this salon
      final hasAccess = await _validateSalonAccess(salonId);
      if (!hasAccess) {
        throw AuthException('このサロンへのアクセス権限がありません');
      }

      // Clear current salon data
      await _clearSalonData();

      // Update salon context
      await SecureAuthStorage.saveTokens(
        accessToken: await SecureAuthStorage.getAccessToken() ?? '',
        refreshToken: await SecureAuthStorage.getRefreshToken() ?? '',
        salonId: salonId,
        userId: await SecureAuthStorage.getUserId() ?? '',
      );

      // Reload user with new salon context
      final user = await getCurrentUser();
      _authStateController?.add(user);

      debugPrint('✅ Switched to salon: $salonId');
    } catch (e) {
      debugPrint('❌ Salon switch failed: $e');
      throw AuthException('サロンの切り替えに失敗しました');
    }
  }

  @override
  Future<bool> validateStaffPin(String staffId, String pin) async {
    return await SecureAuthStorage.validateStaffPin(staffId, pin);
  }

  @override
  Future<void> quickStaffSwitch(String staffId, String pin) async {
    try {
      final isValid = await validateStaffPin(staffId, pin);
      if (!isValid) {
        throw AuthException('PINが正しくありません');
      }

      // Load staff context
      // In production, fetch staff details from database
      debugPrint('✅ Quick switch to staff: $staffId');
    } catch (e) {
      debugPrint('❌ Staff switch failed: $e');
      throw AuthException('スタッフの切り替えに失敗しました');
    }
  }

  // Private helper methods

  Future<SecureUser> _mapSessionToSecureUser(Session session) async {
    final user = session.user;
    final metadata = user.userMetadata ?? {};
    
    // Get salon and staff information from metadata or fetch from database
    final salonId = metadata['salon_id'] as String? ?? '';
    final salonName = metadata['salon_name'] as String? ?? '';
    final staffId = metadata['staff_id'] as String? ?? user.id;
    final staffName = metadata['staff_name'] as String? ?? '';
    final role = UserRole.fromString(
      metadata['role'] as String? ?? 'staff',
    );

    return SecureUser(
      id: user.id,
      email: user.email ?? '',
      salonId: salonId,
      salonName: salonName,
      role: role,
      staffId: staffId,
      staffName: staffName,
      profileImageUrl: metadata['profile_image_url'] as String?,
      createdAt: DateTime.parse(user.createdAt),
      lastLoginAt: DateTime.now(),
      metadata: metadata,
      sessionInfo: SessionInfo(
        accessToken: session.accessToken,
        refreshToken: session.refreshToken ?? '',
        expiresAt: DateTime.fromMillisecondsSinceEpoch(
          session.expiresAt! * 1000,
        ),
        issuedAt: DateTime.now(),
        deviceId: await _getDeviceId(),
        isOfflineMode: false,
      ),
    );
  }

  void _setupTokenRefresh(Session session) {
    _cancelTokenRefresh();

    // Calculate refresh time (5 minutes before expiry)
    final expiresAt = DateTime.fromMillisecondsSinceEpoch(
      session.expiresAt! * 1000,
    );
    final refreshAt = expiresAt.subtract(const Duration(minutes: 5));
    final duration = refreshAt.difference(DateTime.now());

    if (duration.isNegative) {
      // Token already needs refresh
      refreshToken();
    } else {
      // Schedule refresh
      _refreshTimer = Timer(duration, () {
        refreshToken();
      });
      debugPrint('⏰ Token refresh scheduled for: $refreshAt');
    }
  }

  void _cancelTokenRefresh() {
    _refreshTimer?.cancel();
    _refreshTimer = null;
  }

  Future<SecureUser?> _restoreSession() async {
    try {
      final sessionData = await SecureAuthStorage.getSessionData();
      if (sessionData == null) return null;

      // Create user from stored session
      return SecureUser(
        id: sessionData['userId'] as String,
        email: sessionData['email'] as String,
        salonId: sessionData['salonId'] as String,
        salonName: sessionData['salonName'] as String,
        role: UserRole.fromString(sessionData['role'] as String),
        staffId: sessionData['staffId'] as String,
        staffName: sessionData['staffName'] as String,
        createdAt: DateTime.now(),
        lastLoginAt: DateTime.parse(
          sessionData['lastLoginAt'] as String? ?? DateTime.now().toIso8601String(),
        ),
        metadata: {},
        sessionInfo: SessionInfo(
          accessToken: await SecureAuthStorage.getAccessToken() ?? '',
          refreshToken: await SecureAuthStorage.getRefreshToken() ?? '',
          expiresAt: DateTime.now().add(const Duration(hours: 1)),
          issuedAt: DateTime.now(),
          deviceId: await _getDeviceId(),
          isOfflineMode: false,
        ),
      );
    } catch (e) {
      debugPrint('❌ Session restore failed: $e');
      return null;
    }
  }

  Future<bool> _validateSalonAccess(String salonId) async {
    // In production, validate against database
    return true;
  }

  Future<void> _clearSalonData() async {
    // Clear salon-specific cached data
    // In production, clear local database cache for salon
  }

  Future<int> _checkPendingSyncOperations() async {
    // In production, check sync queue for pending operations
    return 0;
  }

  Future<String> _getDeviceId() async {
    // In production, get unique device identifier
    return 'ipad_${DateTime.now().millisecondsSinceEpoch}';
  }

  String _hashPassword(String password) {
    // In production, use proper password hashing (bcrypt, scrypt, etc.)
    return password; // WARNING: This is not secure, implement proper hashing
  }

  String _mapAuthError(String message) {
    // Map Supabase error messages to Japanese
    if (message.contains('Invalid login credentials')) {
      return 'メールアドレスまたはパスワードが正しくありません';
    }
    if (message.contains('Email not confirmed')) {
      return 'メールアドレスの確認が必要です';
    }
    if (message.contains('Network')) {
      return 'ネットワーク接続を確認してください';
    }
    return '申し訳ございません、ログインに失敗しました';
  }

  void dispose() {
    _cancelTokenRefresh();
    _authStateController?.close();
  }
}

class AuthException implements Exception {
  final String message;
  AuthException(this.message);

  @override
  String toString() => message;
}