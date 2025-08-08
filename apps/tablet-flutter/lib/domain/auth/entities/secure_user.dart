// SalonX POS - Secure User Entity
// Domain model for authenticated users with multi-tenant support

import 'package:freezed_annotation/freezed_annotation.dart';

part 'secure_user.freezed.dart';
part 'secure_user.g.dart';

@freezed
class SecureUser with _$SecureUser {
  const factory SecureUser({
    required String id,
    required String email,
    required String salonId,
    required String salonName,
    required UserRole role,
    required String staffId,
    required String staffName,
    String? profileImageUrl,
    required DateTime createdAt,
    required DateTime lastLoginAt,
    required Map<String, dynamic> metadata,
    required SessionInfo sessionInfo,
  }) = _SecureUser;

  factory SecureUser.fromJson(Map<String, dynamic> json) =>
      _$SecureUserFromJson(json);
}

@freezed
class SessionInfo with _$SessionInfo {
  const factory SessionInfo({
    required String accessToken,
    required String refreshToken,
    required DateTime expiresAt,
    required DateTime issuedAt,
    required String deviceId,
    required bool isOfflineMode,
    DateTime? lastActivityAt,
  }) = _SessionInfo;

  factory SessionInfo.fromJson(Map<String, dynamic> json) =>
      _$SessionInfoFromJson(json);
}

enum UserRole {
  owner('owner', 'オーナー'),
  manager('manager', 'マネージャー'),
  staff('staff', 'スタッフ'),
  trainee('trainee', '研修生');

  const UserRole(this.value, this.displayNameJa);
  final String value;
  final String displayNameJa;

  static UserRole fromString(String value) {
    return UserRole.values.firstWhere(
      (role) => role.value == value,
      orElse: () => UserRole.staff,
    );
  }
}

// Permission matrix for role-based access
class RolePermissions {
  static const Map<UserRole, Set<String>> permissions = {
    UserRole.owner: {
      'manage_salon',
      'manage_staff',
      'manage_inventory',
      'manage_finances',
      'view_reports',
      'manage_clients',
      'manage_appointments',
      'process_payments',
      'access_pos',
    },
    UserRole.manager: {
      'manage_staff',
      'manage_inventory',
      'view_reports',
      'manage_clients',
      'manage_appointments',
      'process_payments',
      'access_pos',
    },
    UserRole.staff: {
      'manage_clients',
      'manage_appointments',
      'process_payments',
      'access_pos',
      'view_own_reports',
    },
    UserRole.trainee: {
      'view_appointments',
      'view_clients',
      'access_pos_limited',
    },
  };

  static bool hasPermission(UserRole role, String permission) {
    return permissions[role]?.contains(permission) ?? false;
  }

  static bool canAccessFeature(UserRole role, String feature) {
    switch (feature) {
      case 'dashboard':
        return true; // All roles can access dashboard
      case 'appointments':
        return hasPermission(role, 'manage_appointments') ||
            hasPermission(role, 'view_appointments');
      case 'clients':
        return hasPermission(role, 'manage_clients') ||
            hasPermission(role, 'view_clients');
      case 'inventory':
        return hasPermission(role, 'manage_inventory');
      case 'pos':
        return hasPermission(role, 'access_pos') ||
            hasPermission(role, 'access_pos_limited');
      case 'reports':
        return hasPermission(role, 'view_reports') ||
            hasPermission(role, 'view_own_reports');
      case 'settings':
        return role == UserRole.owner || role == UserRole.manager;
      default:
        return false;
    }
  }
}