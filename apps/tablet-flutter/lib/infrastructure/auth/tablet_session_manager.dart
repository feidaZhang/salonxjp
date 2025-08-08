// SalonX POS - Tablet Session Manager
// Manages long-running tablet sessions with auto-refresh and activity monitoring

import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import '../../domain/auth/entities/secure_user.dart';
import '../../domain/auth/repositories/auth_repository.dart';
import 'secure_storage.dart';

class TabletSessionManager {
  static const Duration sessionDuration = Duration(hours: 12); // Salon operating hours
  static const Duration refreshInterval = Duration(minutes: 55); // Refresh 5 min before expiry
  static const Duration idleTimeout = Duration(minutes: 30); // Auto-lock after 30 min idle
  static const Duration warningThreshold = Duration(minutes: 5); // Warning before auto-lock

  final AuthRepository _authRepository;
  
  Timer? _refreshTimer;
  Timer? _idleTimer;
  Timer? _warningTimer;
  DateTime _lastActivity = DateTime.now();
  bool _isLocked = false;
  
  final _sessionStateController = StreamController<SessionState>.broadcast();
  Stream<SessionState> get sessionState => _sessionStateController.stream;

  TabletSessionManager(this._authRepository);

  /// Initialize session management
  Future<void> initializeSession(SecureUser user) async {
    debugPrint('📱 Initializing tablet session for: ${user.email}');
    
    // Reset state
    _isLocked = false;
    _lastActivity = DateTime.now();
    
    // Start token refresh timer
    _startTokenRefresh();
    
    // Start activity monitoring
    _startActivityMonitoring();
    
    // Set up platform channel for hardware events
    _setupHardwareEventListeners();
    
    // Update session state
    _sessionStateController.add(SessionState.active(user));
    
    debugPrint('✅ Session initialized with ${sessionDuration.inHours} hour duration');
  }

  /// Start automatic token refresh
  void _startTokenRefresh() {
    _refreshTimer?.cancel();
    
    _refreshTimer = Timer.periodic(refreshInterval, (_) async {
      try {
        debugPrint('🔄 Auto-refreshing authentication token...');
        await _authRepository.refreshToken();
        await SecureAuthStorage.updateLastSync();
        
        _sessionStateController.add(SessionState.refreshed());
        debugPrint('✅ Token refreshed successfully');
      } catch (e) {
        debugPrint('❌ Token refresh failed: $e');
        _sessionStateController.add(SessionState.error('トークンの更新に失敗しました'));
        
        // Retry after shorter interval
        Future.delayed(const Duration(minutes: 1), () {
          _startTokenRefresh();
        });
      }
    });
  }

  /// Monitor user activity for idle timeout
  void _startActivityMonitoring() {
    _resetIdleTimer();
    
    // Listen to user interactions
    // In a real app, this would hook into gesture detectors
    debugPrint('👁️ Activity monitoring started');
  }

  /// Reset idle timer on user activity
  void recordActivity() {
    _lastActivity = DateTime.now();
    
    if (_isLocked) {
      // Don't reset timer if locked
      return;
    }
    
    _resetIdleTimer();
    _cancelWarning();
  }

  /// Reset the idle timer
  void _resetIdleTimer() {
    _idleTimer?.cancel();
    
    _idleTimer = Timer(idleTimeout - warningThreshold, () {
      _showIdleWarning();
    });
  }

  /// Show warning before auto-lock
  void _showIdleWarning() {
    debugPrint('⚠️ Session will lock in ${warningThreshold.inMinutes} minutes due to inactivity');
    
    _sessionStateController.add(
      SessionState.idleWarning(warningThreshold.inSeconds),
    );
    
    _warningTimer = Timer(warningThreshold, () {
      _lockSession();
    });
  }

  /// Cancel idle warning
  void _cancelWarning() {
    _warningTimer?.cancel();
    _warningTimer = null;
    
    if (_sessionStateController.hasListener) {
      _sessionStateController.add(SessionState.active(null));
    }
  }

  /// Lock the session due to inactivity
  void _lockSession() {
    _isLocked = true;
    _cancelWarning();
    
    debugPrint('🔒 Session locked due to inactivity');
    _sessionStateController.add(SessionState.locked());
  }

  /// Quick staff switch without full logout
  Future<bool> quickStaffSwitch({
    required String staffId,
    required String pin,
  }) async {
    try {
      debugPrint('👤 Attempting quick staff switch to: $staffId');
      
      // Validate PIN
      final isValid = await _authRepository.validateStaffPin(staffId, pin);
      
      if (!isValid) {
        _sessionStateController.add(
          SessionState.error('PINが正しくありません'),
        );
        return false;
      }
      
      // Perform quick switch
      await _authRepository.quickStaffSwitch(staffId, pin);
      
      // Reset activity monitoring
      recordActivity();
      
      debugPrint('✅ Staff switched successfully');
      _sessionStateController.add(SessionState.staffSwitched(staffId));
      
      return true;
    } catch (e) {
      debugPrint('❌ Staff switch failed: $e');
      _sessionStateController.add(
        SessionState.error('スタッフの切り替えに失敗しました'),
      );
      return false;
    }
  }

  /// Unlock session with PIN or password
  Future<bool> unlockSession({
    String? pin,
    String? password,
  }) async {
    try {
      if (_isLocked == false) {
        return true; // Already unlocked
      }
      
      // Validate credentials
      bool isValid = false;
      
      if (pin != null) {
        final userId = await SecureAuthStorage.getUserId();
        if (userId != null) {
          isValid = await SecureAuthStorage.validateStaffPin(userId, pin);
        }
      } else if (password != null) {
        // Validate password against cached credentials
        // In production, implement proper validation
        isValid = true;
      }
      
      if (isValid) {
        _isLocked = false;
        recordActivity();
        _sessionStateController.add(SessionState.unlocked());
        debugPrint('🔓 Session unlocked successfully');
        return true;
      }
      
      _sessionStateController.add(
        SessionState.error('認証に失敗しました'),
      );
      return false;
    } catch (e) {
      debugPrint('❌ Unlock failed: $e');
      return false;
    }
  }

  /// Extend session manually
  Future<void> extendSession() async {
    recordActivity();
    _startTokenRefresh();
    
    debugPrint('⏰ Session extended for another ${sessionDuration.inHours} hours');
    _sessionStateController.add(SessionState.extended());
  }

  /// Get session statistics
  SessionStats getSessionStats() {
    final now = DateTime.now();
    final idleDuration = now.difference(_lastActivity);
    final timeUntilLock = _isLocked
        ? Duration.zero
        : idleTimeout - idleDuration;
    
    return SessionStats(
      lastActivity: _lastActivity,
      idleDuration: idleDuration,
      timeUntilLock: timeUntilLock,
      isLocked: _isLocked,
      sessionStarted: now.subtract(idleDuration),
    );
  }

  /// Set up hardware event listeners (keyboard, mouse, touch)
  void _setupHardwareEventListeners() {
    // Listen to keyboard events
    HardwareKeyboard.instance.addHandler(_handleHardwareKeyEvent);
    
    // In production, also listen to:
    // - Touch events
    // - Mouse events
    // - Focus changes
  }

  /// Handle hardware keyboard events
  bool _handleHardwareKeyEvent(KeyEvent event) {
    if (event is KeyDownEvent || event is KeyRepeatEvent) {
      recordActivity();
    }
    return false; // Don't consume the event
  }

  /// Clean up and dispose resources
  Future<void> endSession() async {
    debugPrint('🛑 Ending tablet session');
    
    _refreshTimer?.cancel();
    _idleTimer?.cancel();
    _warningTimer?.cancel();
    
    HardwareKeyboard.instance.removeHandler(_handleHardwareKeyEvent);
    
    _sessionStateController.add(SessionState.ended());
    await _sessionStateController.close();
  }

  void dispose() {
    _refreshTimer?.cancel();
    _idleTimer?.cancel();
    _warningTimer?.cancel();
    _sessionStateController.close();
  }
}

/// Session state events
sealed class SessionState {
  const SessionState();
  
  const factory SessionState.active(SecureUser? user) = SessionActive;
  const factory SessionState.refreshed() = SessionRefreshed;
  const factory SessionState.locked() = SessionLocked;
  const factory SessionState.unlocked() = SessionUnlocked;
  const factory SessionState.idleWarning(int secondsRemaining) = SessionIdleWarning;
  const factory SessionState.staffSwitched(String staffId) = SessionStaffSwitched;
  const factory SessionState.extended() = SessionExtended;
  const factory SessionState.error(String message) = SessionError;
  const factory SessionState.ended() = SessionEnded;
}

class SessionActive extends SessionState {
  final SecureUser? user;
  const SessionActive(this.user);
}

class SessionRefreshed extends SessionState {
  const SessionRefreshed();
}

class SessionLocked extends SessionState {
  const SessionLocked();
}

class SessionUnlocked extends SessionState {
  const SessionUnlocked();
}

class SessionIdleWarning extends SessionState {
  final int secondsRemaining;
  const SessionIdleWarning(this.secondsRemaining);
}

class SessionStaffSwitched extends SessionState {
  final String staffId;
  const SessionStaffSwitched(this.staffId);
}

class SessionExtended extends SessionState {
  const SessionExtended();
}

class SessionError extends SessionState {
  final String message;
  const SessionError(this.message);
}

class SessionEnded extends SessionState {
  const SessionEnded();
}

/// Session statistics
class SessionStats {
  const SessionStats({
    required this.lastActivity,
    required this.idleDuration,
    required this.timeUntilLock,
    required this.isLocked,
    required this.sessionStarted,
  });

  final DateTime lastActivity;
  final Duration idleDuration;
  final Duration timeUntilLock;
  final bool isLocked;
  final DateTime sessionStarted;

  Duration get sessionDuration => DateTime.now().difference(sessionStarted);
  bool get isIdle => idleDuration.inMinutes > 5;
  bool get needsRefresh => sessionDuration.inHours > 11;
}