// SalonX POS - Authentication Repository Interface
// Abstract interface for authentication operations

import '../entities/secure_user.dart';

abstract class AuthRepository {
  /// Stream of authentication state changes
  Stream<SecureUser?> get authStateChanges;

  /// Sign in with email and password
  Future<SecureUser> signInWithPassword({
    required String email,
    required String password,
  });

  /// Sign in offline with cached credentials
  Future<SecureUser> signInOffline({
    required String email,
    required String password,
  });

  /// Sign out current user
  Future<void> signOut();

  /// Request password reset
  Future<void> resetPassword(String email);

  /// Get current authenticated user
  Future<SecureUser?> getCurrentUser();

  /// Refresh authentication token
  Future<void> refreshToken();

  /// Switch to different salon (for multi-location users)
  Future<void> switchSalon(String salonId);

  /// Validate staff PIN for quick switching
  Future<bool> validateStaffPin(String staffId, String pin);

  /// Quick switch between staff members on same device
  Future<void> quickStaffSwitch(String staffId, String pin);
}