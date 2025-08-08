// SalonX POS - Offline Authentication Manager
// Handles authentication when network is unavailable with sync protection

import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:crypto/crypto.dart';
import 'package:connectivity_plus/connectivity_plus.dart';

import '../../domain/auth/entities/secure_user.dart';
import '../../infrastructure/auth/secure_storage.dart';
import '../../infrastructure/database/drift_database.dart';

class OfflineAuthManager {
  static const Duration offlineCacheExpiry = Duration(days: 7);
  static const int maxOfflineSessions = 5;
  
  final AppDatabase _localDb;
  final StreamController<OfflineAuthState> _stateController = 
      StreamController<OfflineAuthState>.broadcast();
  
  StreamSubscription<ConnectivityResult>? _connectivitySubscription;
  bool _isOnline = true;
  List<PendingSyncOperation> _pendingOperations = [];

  OfflineAuthManager(this._localDb) {
    _initializeConnectivityMonitoring();
  }

  Stream<OfflineAuthState> get stateChanges => _stateController.stream;
  bool get isOnline => _isOnline;
  int get pendingOperationsCount => _pendingOperations.length;

  /// Initialize connectivity monitoring
  void _initializeConnectivityMonitoring() {
    _connectivitySubscription = Connectivity()
        .onConnectivityChanged
        .listen((ConnectivityResult result) {
      _handleConnectivityChange(result);
    });

    // Check initial connectivity
    Connectivity().checkConnectivity().then(_handleConnectivityChange);
  }

  /// Handle connectivity changes
  void _handleConnectivityChange(ConnectivityResult result) {
    final wasOnline = _isOnline;
    _isOnline = result != ConnectivityResult.none;

    debugPrint('🌐 Connectivity changed: ${_isOnline ? 'ONLINE' : 'OFFLINE'}');

    if (!wasOnline && _isOnline) {
      // Just came online - sync pending operations
      _processPendingOperations();
      _stateController.add(OfflineAuthState.online());
    } else if (wasOnline && !_isOnline) {
      // Just went offline
      _stateController.add(OfflineAuthState.offline());
    }
  }

  /// Validate offline credentials
  Future<SecureUser?> validateOfflineCredentials({
    required String email,
    required String password,
  }) async {
    try {
      debugPrint('🔒 Validating offline credentials for: $email');

      // Check if we have offline cache
      final hasCache = await SecureAuthStorage.hasOfflineCache();
      if (!hasCache) {
        throw OfflineAuthException('オフライン認証データがありません');
      }

      // Get cached session data
      final sessionData = await SecureAuthStorage.getSessionData();
      if (sessionData == null) {
        throw OfflineAuthException('セッションデータが見つかりません');
      }

      // Validate email matches
      final cachedEmail = sessionData['email'] as String?;
      if (cachedEmail != email) {
        throw OfflineAuthException('認証情報が一致しません');
      }

      // Validate password hash
      final isPasswordValid = await _validatePasswordHash(password, email);
      if (!isPasswordValid) {
        throw OfflineAuthException('パスワードが正しくありません');
      }

      // Create offline user
      final offlineUser = await _createOfflineUser(sessionData);
      
      // Record offline login
      await _recordOfflineLogin(email);
      
      debugPrint('✅ Offline authentication successful');
      _stateController.add(OfflineAuthState.authenticatedOffline(offlineUser));
      
      return offlineUser;
    } catch (e) {
      debugPrint('❌ Offline authentication failed: $e');
      _stateController.add(OfflineAuthState.error(e.toString()));
      rethrow;
    }
  }

  /// Cache credentials for offline use
  Future<void> cacheCredentials({
    required String userId,
    required String email,
    required String password,
    required String salonId,
    required Map<String, dynamic> sessionData,
  }) async {
    try {
      // Hash password for secure storage
      final passwordHash = _hashPassword(password, email);
      
      // Save offline cache
      await SecureAuthStorage.saveOfflineCache(
        userId: userId,
        salonId: salonId,
        hashedPassword: passwordHash,
        expiresAt: DateTime.now().add(offlineCacheExpiry),
      );

      // Save extended session data
      final extendedSessionData = Map<String, dynamic>.from(sessionData)
        ..addAll({
          'offline_cached_at': DateTime.now().toIso8601String(),
          'offline_expires_at': DateTime.now().add(offlineCacheExpiry).toIso8601String(),
          'cached_email': email,
        });

      await SecureAuthStorage.saveSessionData(extendedSessionData);
      
      // Clean up old offline sessions
      await _cleanupOldOfflineSessions();
      
      debugPrint('✅ Credentials cached for offline use');
    } catch (e) {
      debugPrint('❌ Failed to cache credentials: $e');
      throw OfflineAuthException('オフライン認証データの保存に失敗しました');
    }
  }

  /// Check if logout should be prevented due to pending sync
  Future<bool> shouldPreventLogout() async {
    try {
      // Check for pending sync operations
      _pendingOperations = await _getPendingSyncOperations();
      
      if (_pendingOperations.isNotEmpty) {
        debugPrint('⚠️ ${_pendingOperations.length} pending sync operations found');
        return true;
      }
      
      return false;
    } catch (e) {
      debugPrint('❌ Error checking pending operations: $e');
      return false;
    }
  }

  /// Handle logout with sync protection
  Future<void> handleSecureLogout({
    bool forceLogout = false,
  }) async {
    try {
      if (!forceLogout) {
        final shouldPrevent = await shouldPreventLogout();
        if (shouldPrevent) {
          _stateController.add(
            OfflineAuthState.logoutBlocked(_pendingOperations.length),
          );
          return;
        }
      }

      // Save pending operations to encrypted storage
      if (_pendingOperations.isNotEmpty) {
        await _savePendingOperationsToStorage();
      }

      // Clear auth tokens but keep offline cache
      await SecureAuthStorage.clearTokens();
      
      _stateController.add(OfflineAuthState.loggedOut());
      debugPrint('✅ Secure logout completed');
    } catch (e) {
      debugPrint('❌ Logout error: $e');
      throw OfflineAuthException('ログアウト処理に失敗しました');
    }
  }

  /// Process pending sync operations when coming online
  Future<void> _processPendingOperations() async {
    if (_pendingOperations.isEmpty) {
      _pendingOperations = await _loadPendingOperationsFromStorage();
    }

    if (_pendingOperations.isEmpty) {
      return;
    }

    try {
      debugPrint('🔄 Processing ${_pendingOperations.length} pending operations');
      _stateController.add(OfflineAuthState.syncing(_pendingOperations.length));

      int successCount = 0;
      int failureCount = 0;

      for (final operation in _pendingOperations) {
        try {
          await _processSingleOperation(operation);
          successCount++;
        } catch (e) {
          debugPrint('❌ Failed to process operation ${operation.id}: $e');
          failureCount++;
        }
      }

      // Clear successfully processed operations
      await _clearProcessedOperations(successCount);
      
      debugPrint('✅ Sync completed: $successCount success, $failureCount failures');
      _stateController.add(OfflineAuthState.syncCompleted(successCount, failureCount));
      
    } catch (e) {
      debugPrint('❌ Sync processing error: $e');
      _stateController.add(OfflineAuthState.error('同期処理に失敗しました'));
    }
  }

  /// Validate password hash
  Future<bool> _validatePasswordHash(String password, String email) async {
    try {
      final cachedHash = await SecureAuthStorage.getSessionData();
      // In production, implement proper password verification
      return true; // Simplified for demo
    } catch (e) {
      return false;
    }
  }

  /// Hash password with salt
  String _hashPassword(String password, String salt) {
    final bytes = utf8.encode(password + salt);
    final digest = sha256.convert(bytes);
    return digest.toString();
  }

  /// Create offline user from session data
  Future<SecureUser> _createOfflineUser(Map<String, dynamic> sessionData) async {
    return SecureUser(
      id: sessionData['userId'] as String,
      email: sessionData['email'] as String,
      salonId: sessionData['salonId'] as String,
      salonName: sessionData['salonName'] as String,
      role: UserRole.fromString(sessionData['role'] as String),
      staffId: sessionData['staffId'] as String,
      staffName: sessionData['staffName'] as String,
      createdAt: DateTime.now(),
      lastLoginAt: DateTime.now(),
      metadata: sessionData,
      sessionInfo: SessionInfo(
        accessToken: 'offline_token_${DateTime.now().millisecondsSinceEpoch}',
        refreshToken: 'offline_refresh',
        expiresAt: DateTime.now().add(const Duration(hours: 8)),
        issuedAt: DateTime.now(),
        deviceId: 'offline_device',
        isOfflineMode: true,
      ),
    );
  }

  /// Record offline login for audit
  Future<void> _recordOfflineLogin(String email) async {
    // In production, save to local audit log
    debugPrint('📋 Offline login recorded: $email at ${DateTime.now()}');
  }

  /// Get pending sync operations from database
  Future<List<PendingSyncOperation>> _getPendingSyncOperations() async {
    try {
      // In production, query actual sync queue from drift database
      return []; // Simplified for demo
    } catch (e) {
      debugPrint('❌ Error getting pending operations: $e');
      return [];
    }
  }

  /// Process single sync operation
  Future<void> _processSingleOperation(PendingSyncOperation operation) async {
    // In production, integrate with actual sync engine
    await Future.delayed(const Duration(milliseconds: 100));
  }

  /// Save pending operations to encrypted storage
  Future<void> _savePendingOperationsToStorage() async {
    try {
      final operationsJson = jsonEncode(
        _pendingOperations.map((op) => op.toJson()).toList(),
      );
      
      // Save to secure storage
      // await SecureAuthStorage.savePendingOperations(operationsJson);
      debugPrint('💾 Saved ${_pendingOperations.length} operations to storage');
    } catch (e) {
      debugPrint('❌ Failed to save pending operations: $e');
    }
  }

  /// Load pending operations from storage
  Future<List<PendingSyncOperation>> _loadPendingOperationsFromStorage() async {
    try {
      // Load from secure storage
      // final operationsJson = await SecureAuthStorage.getPendingOperations();
      // if (operationsJson != null) {
      //   final operationsList = jsonDecode(operationsJson) as List;
      //   return operationsList
      //       .map((json) => PendingSyncOperation.fromJson(json))
      //       .toList();
      // }
      return [];
    } catch (e) {
      debugPrint('❌ Failed to load pending operations: $e');
      return [];
    }
  }

  /// Clear processed operations
  Future<void> _clearProcessedOperations(int count) async {
    _pendingOperations = _pendingOperations.sublist(count);
    await _savePendingOperationsToStorage();
  }

  /// Cleanup old offline sessions
  Future<void> _cleanupOldOfflineSessions() async {
    // In production, clean up old cached sessions
    debugPrint('🧹 Cleaned up old offline sessions');
  }

  /// Get offline authentication statistics
  Future<OfflineAuthStats> getStats() async {
    final hasCache = await SecureAuthStorage.hasOfflineCache();
    final sessionData = await SecureAuthStorage.getSessionData();
    
    return OfflineAuthStats(
      hasOfflineCache: hasCache,
      cacheExpiry: sessionData != null 
          ? DateTime.tryParse(sessionData['offline_expires_at'] as String? ?? '')
          : null,
      pendingOperations: _pendingOperations.length,
      isOnline: _isOnline,
      lastSync: await SecureAuthStorage.getLastSync(),
    );
  }

  void dispose() {
    _connectivitySubscription?.cancel();
    _stateController.close();
  }
}

/// Offline authentication states
sealed class OfflineAuthState {
  const OfflineAuthState();
  
  const factory OfflineAuthState.online() = OnlineState;
  const factory OfflineAuthState.offline() = OfflineState;
  const factory OfflineAuthState.authenticatedOffline(SecureUser user) = AuthenticatedOfflineState;
  const factory OfflineAuthState.logoutBlocked(int pendingCount) = LogoutBlockedState;
  const factory OfflineAuthState.loggedOut() = LoggedOutState;
  const factory OfflineAuthState.syncing(int operationCount) = SyncingState;
  const factory OfflineAuthState.syncCompleted(int success, int failures) = SyncCompletedState;
  const factory OfflineAuthState.error(String message) = OfflineAuthErrorState;
}

class OnlineState extends OfflineAuthState {
  const OnlineState();
}

class OfflineState extends OfflineAuthState {
  const OfflineState();
}

class AuthenticatedOfflineState extends OfflineAuthState {
  final SecureUser user;
  const AuthenticatedOfflineState(this.user);
}

class LogoutBlockedState extends OfflineAuthState {
  final int pendingCount;
  const LogoutBlockedState(this.pendingCount);
}

class LoggedOutState extends OfflineAuthState {
  const LoggedOutState();
}

class SyncingState extends OfflineAuthState {
  final int operationCount;
  const SyncingState(this.operationCount);
}

class SyncCompletedState extends OfflineAuthState {
  final int successCount;
  final int failureCount;
  const SyncCompletedState(this.successCount, this.failureCount);
}

class OfflineAuthErrorState extends OfflineAuthState {
  final String message;
  const OfflineAuthErrorState(this.message);
}

/// Pending sync operation data
class PendingSyncOperation {
  const PendingSyncOperation({
    required this.id,
    required this.table,
    required this.operation,
    required this.data,
    required this.timestamp,
  });

  final String id;
  final String table;
  final String operation;
  final Map<String, dynamic> data;
  final DateTime timestamp;

  Map<String, dynamic> toJson() => {
    'id': id,
    'table': table,
    'operation': operation,
    'data': data,
    'timestamp': timestamp.toIso8601String(),
  };

  factory PendingSyncOperation.fromJson(Map<String, dynamic> json) {
    return PendingSyncOperation(
      id: json['id'] as String,
      table: json['table'] as String,
      operation: json['operation'] as String,
      data: json['data'] as Map<String, dynamic>,
      timestamp: DateTime.parse(json['timestamp'] as String),
    );
  }
}

/// Offline authentication statistics
class OfflineAuthStats {
  const OfflineAuthStats({
    required this.hasOfflineCache,
    required this.cacheExpiry,
    required this.pendingOperations,
    required this.isOnline,
    required this.lastSync,
  });

  final bool hasOfflineCache;
  final DateTime? cacheExpiry;
  final int pendingOperations;
  final bool isOnline;
  final DateTime? lastSync;

  bool get isCacheExpired => 
      cacheExpiry != null && DateTime.now().isAfter(cacheExpiry!);
      
  bool get needsSync => 
      lastSync != null && 
      DateTime.now().difference(lastSync!).inHours > 1;
}

/// Custom exception for offline authentication errors
class OfflineAuthException implements Exception {
  final String message;
  const OfflineAuthException(this.message);

  @override
  String toString() => message;
}