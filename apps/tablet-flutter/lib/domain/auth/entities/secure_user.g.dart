// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'secure_user.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$SecureUserImpl _$$SecureUserImplFromJson(Map<String, dynamic> json) =>
    _$SecureUserImpl(
      id: json['id'] as String,
      email: json['email'] as String,
      salonId: json['salonId'] as String,
      salonName: json['salonName'] as String,
      role: $enumDecode(_$UserRoleEnumMap, json['role']),
      staffId: json['staffId'] as String,
      staffName: json['staffName'] as String,
      profileImageUrl: json['profileImageUrl'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      lastLoginAt: DateTime.parse(json['lastLoginAt'] as String),
      metadata: json['metadata'] as Map<String, dynamic>,
      sessionInfo:
          SessionInfo.fromJson(json['sessionInfo'] as Map<String, dynamic>),
    );

Map<String, dynamic> _$$SecureUserImplToJson(_$SecureUserImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'email': instance.email,
      'salonId': instance.salonId,
      'salonName': instance.salonName,
      'role': _$UserRoleEnumMap[instance.role]!,
      'staffId': instance.staffId,
      'staffName': instance.staffName,
      'profileImageUrl': instance.profileImageUrl,
      'createdAt': instance.createdAt.toIso8601String(),
      'lastLoginAt': instance.lastLoginAt.toIso8601String(),
      'metadata': instance.metadata,
      'sessionInfo': instance.sessionInfo,
    };

const _$UserRoleEnumMap = {
  UserRole.owner: 'owner',
  UserRole.manager: 'manager',
  UserRole.staff: 'staff',
  UserRole.trainee: 'trainee',
};

_$SessionInfoImpl _$$SessionInfoImplFromJson(Map<String, dynamic> json) =>
    _$SessionInfoImpl(
      accessToken: json['accessToken'] as String,
      refreshToken: json['refreshToken'] as String,
      expiresAt: DateTime.parse(json['expiresAt'] as String),
      issuedAt: DateTime.parse(json['issuedAt'] as String),
      deviceId: json['deviceId'] as String,
      isOfflineMode: json['isOfflineMode'] as bool,
      lastActivityAt: json['lastActivityAt'] == null
          ? null
          : DateTime.parse(json['lastActivityAt'] as String),
    );

Map<String, dynamic> _$$SessionInfoImplToJson(_$SessionInfoImpl instance) =>
    <String, dynamic>{
      'accessToken': instance.accessToken,
      'refreshToken': instance.refreshToken,
      'expiresAt': instance.expiresAt.toIso8601String(),
      'issuedAt': instance.issuedAt.toIso8601String(),
      'deviceId': instance.deviceId,
      'isOfflineMode': instance.isOfflineMode,
      'lastActivityAt': instance.lastActivityAt?.toIso8601String(),
    };
