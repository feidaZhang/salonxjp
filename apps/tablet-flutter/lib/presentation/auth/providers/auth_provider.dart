// SalonX POS - Authentication Provider
// Riverpod providers for authentication state management

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../domain/auth/entities/secure_user.dart';
import '../../../domain/auth/repositories/auth_repository.dart';
import '../../../data/auth/repositories/auth_repository_impl.dart';
import '../../../infrastructure/auth/tablet_session_manager.dart';
import '../../../core/router/auth_guard.dart';

// Repository provider
final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepositoryImpl();
});

// Auth guard provider
final authGuardProvider = Provider<AuthGuard>((ref) {
  return AuthGuard();
});

// Session manager provider
final sessionManagerProvider = Provider<TabletSessionManager>((ref) {
  final authRepository = ref.watch(authRepositoryProvider);
  return TabletSessionManager(authRepository);
});

// Auth state provider
final authStateProvider = StreamProvider<SecureUser?>((ref) {
  final authRepository = ref.watch(authRepositoryProvider);
  return authRepository.authStateChanges;
});

// Current user provider
final currentUserProvider = FutureProvider<SecureUser?>((ref) async {
  final authRepository = ref.watch(authRepositoryProvider);
  return await authRepository.getCurrentUser();
});

// Authentication controller
final authControllerProvider = StateNotifierProvider<AuthController, AuthState>((ref) {
  final authRepository = ref.watch(authRepositoryProvider);
  final sessionManager = ref.watch(sessionManagerProvider);
  return AuthController(authRepository, sessionManager, ref);
});

// Authentication controller implementation
class AuthController extends StateNotifier<AuthState> {
  final AuthRepository _authRepository;
  final TabletSessionManager _sessionManager;
  final Ref _ref;

  AuthController(this._authRepository, this._sessionManager, this._ref)
      : super(const AuthState.initial());

  /// Sign in with email and password
  Future<void> signIn({
    required String email,
    required String password,
  }) async {
    state = const AuthState.loading();
    
    try {
      final user = await _authRepository.signInWithPassword(
        email: email,
        password: password,
      );
      
      // Initialize session management
      await _sessionManager.initializeSession(user);
      
      state = AuthState.authenticated(user);
    } catch (e) {
      state = AuthState.error(e.toString());
    }
  }

  /// Sign in offline
  Future<void> signInOffline({
    required String email,
    required String password,
  }) async {
    state = const AuthState.loading();
    
    try {
      final user = await _authRepository.signInOffline(
        email: email,
        password: password,
      );
      
      state = AuthState.authenticated(user);
    } catch (e) {
      state = AuthState.error(e.toString());
    }
  }

  /// Sign out
  Future<void> signOut() async {
    state = const AuthState.loading();
    
    try {
      await _sessionManager.endSession();
      await _authRepository.signOut();
      state = const AuthState.unauthenticated();
    } catch (e) {
      state = AuthState.error(e.toString());
    }
  }

  /// Reset password
  Future<void> resetPassword(String email) async {
    try {
      await _authRepository.resetPassword(email);
      // State remains unchanged - show success message in UI
    } catch (e) {
      state = AuthState.error(e.toString());
    }
  }

  /// Quick staff switch
  Future<bool> quickStaffSwitch({
    required String staffId,
    required String pin,
  }) async {
    try {
      return await _sessionManager.quickStaffSwitch(
        staffId: staffId,
        pin: pin,
      );
    } catch (e) {
      state = AuthState.error(e.toString());
      return false;
    }
  }

  /// Switch salon
  Future<void> switchSalon(String salonId) async {
    state = const AuthState.loading();
    
    try {
      await _authRepository.switchSalon(salonId);
      final user = await _authRepository.getCurrentUser();
      if (user != null) {
        state = AuthState.authenticated(user);
      } else {
        state = const AuthState.unauthenticated();
      }
    } catch (e) {
      state = AuthState.error(e.toString());
    }
  }

  /// Clear error state
  void clearError() {
    if (state is AuthError) {
      state = const AuthState.initial();
    }
  }

  /// Initialize app authentication
  Future<void> initialize() async {
    state = const AuthState.loading();
    
    try {
      final user = await _authRepository.getCurrentUser();
      if (user != null) {
        await _sessionManager.initializeSession(user);
        state = AuthState.authenticated(user);
      } else {
        state = const AuthState.unauthenticated();
      }
    } catch (e) {
      state = const AuthState.unauthenticated();
    }
  }
}

// Auth state sealed class
sealed class AuthState {
  const AuthState();
  
  const factory AuthState.initial() = AuthInitial;
  const factory AuthState.loading() = AuthLoading;
  const factory AuthState.authenticated(SecureUser user) = AuthAuthenticated;
  const factory AuthState.unauthenticated() = AuthUnauthenticated;
  const factory AuthState.error(String message) = AuthError;
}

class AuthInitial extends AuthState {
  const AuthInitial();
}

class AuthLoading extends AuthState {
  const AuthLoading();
}

class AuthAuthenticated extends AuthState {
  final SecureUser user;
  const AuthAuthenticated(this.user);
}

class AuthUnauthenticated extends AuthState {
  const AuthUnauthenticated();
}

class AuthError extends AuthState {
  final String message;
  const AuthError(this.message);
}

// Session state provider
final sessionStateProvider = StreamProvider<SessionState>((ref) {
  final sessionManager = ref.watch(sessionManagerProvider);
  return sessionManager.sessionState;
});

// Computed providers for UI
final isAuthenticatedProvider = Provider<bool>((ref) {
  final authState = ref.watch(authStateProvider);
  return authState.when(
    data: (user) => user != null,
    loading: () => false,
    error: (_, __) => false,
  );
});

final currentSalonProvider = Provider<String?>((ref) {
  final authState = ref.watch(authStateProvider);
  return authState.when(
    data: (user) => user?.salonId,
    loading: () => null,
    error: (_, __) => null,
  );
});

final userRoleProvider = Provider<UserRole?>((ref) {
  final authState = ref.watch(authStateProvider);
  return authState.when(
    data: (user) => user?.role,
    loading: () => null,
    error: (_, __) => null,
  );
});