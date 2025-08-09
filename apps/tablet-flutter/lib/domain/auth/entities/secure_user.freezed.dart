// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'secure_user.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

SecureUser _$SecureUserFromJson(Map<String, dynamic> json) {
  return _SecureUser.fromJson(json);
}

/// @nodoc
mixin _$SecureUser {
  String get id => throw _privateConstructorUsedError;
  String get email => throw _privateConstructorUsedError;
  String get salonId => throw _privateConstructorUsedError;
  String get salonName => throw _privateConstructorUsedError;
  UserRole get role => throw _privateConstructorUsedError;
  String get staffId => throw _privateConstructorUsedError;
  String get staffName => throw _privateConstructorUsedError;
  String? get profileImageUrl => throw _privateConstructorUsedError;
  DateTime get createdAt => throw _privateConstructorUsedError;
  DateTime get lastLoginAt => throw _privateConstructorUsedError;
  Map<String, dynamic> get metadata => throw _privateConstructorUsedError;
  SessionInfo get sessionInfo => throw _privateConstructorUsedError;

  /// Serializes this SecureUser to a JSON map.
  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;

  /// Create a copy of SecureUser
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  $SecureUserCopyWith<SecureUser> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $SecureUserCopyWith<$Res> {
  factory $SecureUserCopyWith(
          SecureUser value, $Res Function(SecureUser) then) =
      _$SecureUserCopyWithImpl<$Res, SecureUser>;
  @useResult
  $Res call(
      {String id,
      String email,
      String salonId,
      String salonName,
      UserRole role,
      String staffId,
      String staffName,
      String? profileImageUrl,
      DateTime createdAt,
      DateTime lastLoginAt,
      Map<String, dynamic> metadata,
      SessionInfo sessionInfo});

  $SessionInfoCopyWith<$Res> get sessionInfo;
}

/// @nodoc
class _$SecureUserCopyWithImpl<$Res, $Val extends SecureUser>
    implements $SecureUserCopyWith<$Res> {
  _$SecureUserCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  /// Create a copy of SecureUser
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? email = null,
    Object? salonId = null,
    Object? salonName = null,
    Object? role = null,
    Object? staffId = null,
    Object? staffName = null,
    Object? profileImageUrl = freezed,
    Object? createdAt = null,
    Object? lastLoginAt = null,
    Object? metadata = null,
    Object? sessionInfo = null,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      email: null == email
          ? _value.email
          : email // ignore: cast_nullable_to_non_nullable
              as String,
      salonId: null == salonId
          ? _value.salonId
          : salonId // ignore: cast_nullable_to_non_nullable
              as String,
      salonName: null == salonName
          ? _value.salonName
          : salonName // ignore: cast_nullable_to_non_nullable
              as String,
      role: null == role
          ? _value.role
          : role // ignore: cast_nullable_to_non_nullable
              as UserRole,
      staffId: null == staffId
          ? _value.staffId
          : staffId // ignore: cast_nullable_to_non_nullable
              as String,
      staffName: null == staffName
          ? _value.staffName
          : staffName // ignore: cast_nullable_to_non_nullable
              as String,
      profileImageUrl: freezed == profileImageUrl
          ? _value.profileImageUrl
          : profileImageUrl // ignore: cast_nullable_to_non_nullable
              as String?,
      createdAt: null == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      lastLoginAt: null == lastLoginAt
          ? _value.lastLoginAt
          : lastLoginAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      metadata: null == metadata
          ? _value.metadata
          : metadata // ignore: cast_nullable_to_non_nullable
              as Map<String, dynamic>,
      sessionInfo: null == sessionInfo
          ? _value.sessionInfo
          : sessionInfo // ignore: cast_nullable_to_non_nullable
              as SessionInfo,
    ) as $Val);
  }

  /// Create a copy of SecureUser
  /// with the given fields replaced by the non-null parameter values.
  @override
  @pragma('vm:prefer-inline')
  $SessionInfoCopyWith<$Res> get sessionInfo {
    return $SessionInfoCopyWith<$Res>(_value.sessionInfo, (value) {
      return _then(_value.copyWith(sessionInfo: value) as $Val);
    });
  }
}

/// @nodoc
abstract class _$$SecureUserImplCopyWith<$Res>
    implements $SecureUserCopyWith<$Res> {
  factory _$$SecureUserImplCopyWith(
          _$SecureUserImpl value, $Res Function(_$SecureUserImpl) then) =
      __$$SecureUserImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String email,
      String salonId,
      String salonName,
      UserRole role,
      String staffId,
      String staffName,
      String? profileImageUrl,
      DateTime createdAt,
      DateTime lastLoginAt,
      Map<String, dynamic> metadata,
      SessionInfo sessionInfo});

  @override
  $SessionInfoCopyWith<$Res> get sessionInfo;
}

/// @nodoc
class __$$SecureUserImplCopyWithImpl<$Res>
    extends _$SecureUserCopyWithImpl<$Res, _$SecureUserImpl>
    implements _$$SecureUserImplCopyWith<$Res> {
  __$$SecureUserImplCopyWithImpl(
      _$SecureUserImpl _value, $Res Function(_$SecureUserImpl) _then)
      : super(_value, _then);

  /// Create a copy of SecureUser
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? email = null,
    Object? salonId = null,
    Object? salonName = null,
    Object? role = null,
    Object? staffId = null,
    Object? staffName = null,
    Object? profileImageUrl = freezed,
    Object? createdAt = null,
    Object? lastLoginAt = null,
    Object? metadata = null,
    Object? sessionInfo = null,
  }) {
    return _then(_$SecureUserImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      email: null == email
          ? _value.email
          : email // ignore: cast_nullable_to_non_nullable
              as String,
      salonId: null == salonId
          ? _value.salonId
          : salonId // ignore: cast_nullable_to_non_nullable
              as String,
      salonName: null == salonName
          ? _value.salonName
          : salonName // ignore: cast_nullable_to_non_nullable
              as String,
      role: null == role
          ? _value.role
          : role // ignore: cast_nullable_to_non_nullable
              as UserRole,
      staffId: null == staffId
          ? _value.staffId
          : staffId // ignore: cast_nullable_to_non_nullable
              as String,
      staffName: null == staffName
          ? _value.staffName
          : staffName // ignore: cast_nullable_to_non_nullable
              as String,
      profileImageUrl: freezed == profileImageUrl
          ? _value.profileImageUrl
          : profileImageUrl // ignore: cast_nullable_to_non_nullable
              as String?,
      createdAt: null == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      lastLoginAt: null == lastLoginAt
          ? _value.lastLoginAt
          : lastLoginAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      metadata: null == metadata
          ? _value._metadata
          : metadata // ignore: cast_nullable_to_non_nullable
              as Map<String, dynamic>,
      sessionInfo: null == sessionInfo
          ? _value.sessionInfo
          : sessionInfo // ignore: cast_nullable_to_non_nullable
              as SessionInfo,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$SecureUserImpl implements _SecureUser {
  const _$SecureUserImpl(
      {required this.id,
      required this.email,
      required this.salonId,
      required this.salonName,
      required this.role,
      required this.staffId,
      required this.staffName,
      this.profileImageUrl,
      required this.createdAt,
      required this.lastLoginAt,
      required final Map<String, dynamic> metadata,
      required this.sessionInfo})
      : _metadata = metadata;

  factory _$SecureUserImpl.fromJson(Map<String, dynamic> json) =>
      _$$SecureUserImplFromJson(json);

  @override
  final String id;
  @override
  final String email;
  @override
  final String salonId;
  @override
  final String salonName;
  @override
  final UserRole role;
  @override
  final String staffId;
  @override
  final String staffName;
  @override
  final String? profileImageUrl;
  @override
  final DateTime createdAt;
  @override
  final DateTime lastLoginAt;
  final Map<String, dynamic> _metadata;
  @override
  Map<String, dynamic> get metadata {
    if (_metadata is EqualUnmodifiableMapView) return _metadata;
    // ignore: implicit_dynamic_type
    return EqualUnmodifiableMapView(_metadata);
  }

  @override
  final SessionInfo sessionInfo;

  @override
  String toString() {
    return 'SecureUser(id: $id, email: $email, salonId: $salonId, salonName: $salonName, role: $role, staffId: $staffId, staffName: $staffName, profileImageUrl: $profileImageUrl, createdAt: $createdAt, lastLoginAt: $lastLoginAt, metadata: $metadata, sessionInfo: $sessionInfo)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$SecureUserImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.email, email) || other.email == email) &&
            (identical(other.salonId, salonId) || other.salonId == salonId) &&
            (identical(other.salonName, salonName) ||
                other.salonName == salonName) &&
            (identical(other.role, role) || other.role == role) &&
            (identical(other.staffId, staffId) || other.staffId == staffId) &&
            (identical(other.staffName, staffName) ||
                other.staffName == staffName) &&
            (identical(other.profileImageUrl, profileImageUrl) ||
                other.profileImageUrl == profileImageUrl) &&
            (identical(other.createdAt, createdAt) ||
                other.createdAt == createdAt) &&
            (identical(other.lastLoginAt, lastLoginAt) ||
                other.lastLoginAt == lastLoginAt) &&
            const DeepCollectionEquality().equals(other._metadata, _metadata) &&
            (identical(other.sessionInfo, sessionInfo) ||
                other.sessionInfo == sessionInfo));
  }

  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  int get hashCode => Object.hash(
      runtimeType,
      id,
      email,
      salonId,
      salonName,
      role,
      staffId,
      staffName,
      profileImageUrl,
      createdAt,
      lastLoginAt,
      const DeepCollectionEquality().hash(_metadata),
      sessionInfo);

  /// Create a copy of SecureUser
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  @pragma('vm:prefer-inline')
  _$$SecureUserImplCopyWith<_$SecureUserImpl> get copyWith =>
      __$$SecureUserImplCopyWithImpl<_$SecureUserImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$SecureUserImplToJson(
      this,
    );
  }
}

abstract class _SecureUser implements SecureUser {
  const factory _SecureUser(
      {required final String id,
      required final String email,
      required final String salonId,
      required final String salonName,
      required final UserRole role,
      required final String staffId,
      required final String staffName,
      final String? profileImageUrl,
      required final DateTime createdAt,
      required final DateTime lastLoginAt,
      required final Map<String, dynamic> metadata,
      required final SessionInfo sessionInfo}) = _$SecureUserImpl;

  factory _SecureUser.fromJson(Map<String, dynamic> json) =
      _$SecureUserImpl.fromJson;

  @override
  String get id;
  @override
  String get email;
  @override
  String get salonId;
  @override
  String get salonName;
  @override
  UserRole get role;
  @override
  String get staffId;
  @override
  String get staffName;
  @override
  String? get profileImageUrl;
  @override
  DateTime get createdAt;
  @override
  DateTime get lastLoginAt;
  @override
  Map<String, dynamic> get metadata;
  @override
  SessionInfo get sessionInfo;

  /// Create a copy of SecureUser
  /// with the given fields replaced by the non-null parameter values.
  @override
  @JsonKey(includeFromJson: false, includeToJson: false)
  _$$SecureUserImplCopyWith<_$SecureUserImpl> get copyWith =>
      throw _privateConstructorUsedError;
}

SessionInfo _$SessionInfoFromJson(Map<String, dynamic> json) {
  return _SessionInfo.fromJson(json);
}

/// @nodoc
mixin _$SessionInfo {
  String get accessToken => throw _privateConstructorUsedError;
  String get refreshToken => throw _privateConstructorUsedError;
  DateTime get expiresAt => throw _privateConstructorUsedError;
  DateTime get issuedAt => throw _privateConstructorUsedError;
  String get deviceId => throw _privateConstructorUsedError;
  bool get isOfflineMode => throw _privateConstructorUsedError;
  DateTime? get lastActivityAt => throw _privateConstructorUsedError;

  /// Serializes this SessionInfo to a JSON map.
  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;

  /// Create a copy of SessionInfo
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  $SessionInfoCopyWith<SessionInfo> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $SessionInfoCopyWith<$Res> {
  factory $SessionInfoCopyWith(
          SessionInfo value, $Res Function(SessionInfo) then) =
      _$SessionInfoCopyWithImpl<$Res, SessionInfo>;
  @useResult
  $Res call(
      {String accessToken,
      String refreshToken,
      DateTime expiresAt,
      DateTime issuedAt,
      String deviceId,
      bool isOfflineMode,
      DateTime? lastActivityAt});
}

/// @nodoc
class _$SessionInfoCopyWithImpl<$Res, $Val extends SessionInfo>
    implements $SessionInfoCopyWith<$Res> {
  _$SessionInfoCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  /// Create a copy of SessionInfo
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? accessToken = null,
    Object? refreshToken = null,
    Object? expiresAt = null,
    Object? issuedAt = null,
    Object? deviceId = null,
    Object? isOfflineMode = null,
    Object? lastActivityAt = freezed,
  }) {
    return _then(_value.copyWith(
      accessToken: null == accessToken
          ? _value.accessToken
          : accessToken // ignore: cast_nullable_to_non_nullable
              as String,
      refreshToken: null == refreshToken
          ? _value.refreshToken
          : refreshToken // ignore: cast_nullable_to_non_nullable
              as String,
      expiresAt: null == expiresAt
          ? _value.expiresAt
          : expiresAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      issuedAt: null == issuedAt
          ? _value.issuedAt
          : issuedAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      deviceId: null == deviceId
          ? _value.deviceId
          : deviceId // ignore: cast_nullable_to_non_nullable
              as String,
      isOfflineMode: null == isOfflineMode
          ? _value.isOfflineMode
          : isOfflineMode // ignore: cast_nullable_to_non_nullable
              as bool,
      lastActivityAt: freezed == lastActivityAt
          ? _value.lastActivityAt
          : lastActivityAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$SessionInfoImplCopyWith<$Res>
    implements $SessionInfoCopyWith<$Res> {
  factory _$$SessionInfoImplCopyWith(
          _$SessionInfoImpl value, $Res Function(_$SessionInfoImpl) then) =
      __$$SessionInfoImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String accessToken,
      String refreshToken,
      DateTime expiresAt,
      DateTime issuedAt,
      String deviceId,
      bool isOfflineMode,
      DateTime? lastActivityAt});
}

/// @nodoc
class __$$SessionInfoImplCopyWithImpl<$Res>
    extends _$SessionInfoCopyWithImpl<$Res, _$SessionInfoImpl>
    implements _$$SessionInfoImplCopyWith<$Res> {
  __$$SessionInfoImplCopyWithImpl(
      _$SessionInfoImpl _value, $Res Function(_$SessionInfoImpl) _then)
      : super(_value, _then);

  /// Create a copy of SessionInfo
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? accessToken = null,
    Object? refreshToken = null,
    Object? expiresAt = null,
    Object? issuedAt = null,
    Object? deviceId = null,
    Object? isOfflineMode = null,
    Object? lastActivityAt = freezed,
  }) {
    return _then(_$SessionInfoImpl(
      accessToken: null == accessToken
          ? _value.accessToken
          : accessToken // ignore: cast_nullable_to_non_nullable
              as String,
      refreshToken: null == refreshToken
          ? _value.refreshToken
          : refreshToken // ignore: cast_nullable_to_non_nullable
              as String,
      expiresAt: null == expiresAt
          ? _value.expiresAt
          : expiresAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      issuedAt: null == issuedAt
          ? _value.issuedAt
          : issuedAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      deviceId: null == deviceId
          ? _value.deviceId
          : deviceId // ignore: cast_nullable_to_non_nullable
              as String,
      isOfflineMode: null == isOfflineMode
          ? _value.isOfflineMode
          : isOfflineMode // ignore: cast_nullable_to_non_nullable
              as bool,
      lastActivityAt: freezed == lastActivityAt
          ? _value.lastActivityAt
          : lastActivityAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$SessionInfoImpl implements _SessionInfo {
  const _$SessionInfoImpl(
      {required this.accessToken,
      required this.refreshToken,
      required this.expiresAt,
      required this.issuedAt,
      required this.deviceId,
      required this.isOfflineMode,
      this.lastActivityAt});

  factory _$SessionInfoImpl.fromJson(Map<String, dynamic> json) =>
      _$$SessionInfoImplFromJson(json);

  @override
  final String accessToken;
  @override
  final String refreshToken;
  @override
  final DateTime expiresAt;
  @override
  final DateTime issuedAt;
  @override
  final String deviceId;
  @override
  final bool isOfflineMode;
  @override
  final DateTime? lastActivityAt;

  @override
  String toString() {
    return 'SessionInfo(accessToken: $accessToken, refreshToken: $refreshToken, expiresAt: $expiresAt, issuedAt: $issuedAt, deviceId: $deviceId, isOfflineMode: $isOfflineMode, lastActivityAt: $lastActivityAt)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$SessionInfoImpl &&
            (identical(other.accessToken, accessToken) ||
                other.accessToken == accessToken) &&
            (identical(other.refreshToken, refreshToken) ||
                other.refreshToken == refreshToken) &&
            (identical(other.expiresAt, expiresAt) ||
                other.expiresAt == expiresAt) &&
            (identical(other.issuedAt, issuedAt) ||
                other.issuedAt == issuedAt) &&
            (identical(other.deviceId, deviceId) ||
                other.deviceId == deviceId) &&
            (identical(other.isOfflineMode, isOfflineMode) ||
                other.isOfflineMode == isOfflineMode) &&
            (identical(other.lastActivityAt, lastActivityAt) ||
                other.lastActivityAt == lastActivityAt));
  }

  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  int get hashCode => Object.hash(runtimeType, accessToken, refreshToken,
      expiresAt, issuedAt, deviceId, isOfflineMode, lastActivityAt);

  /// Create a copy of SessionInfo
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  @pragma('vm:prefer-inline')
  _$$SessionInfoImplCopyWith<_$SessionInfoImpl> get copyWith =>
      __$$SessionInfoImplCopyWithImpl<_$SessionInfoImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$SessionInfoImplToJson(
      this,
    );
  }
}

abstract class _SessionInfo implements SessionInfo {
  const factory _SessionInfo(
      {required final String accessToken,
      required final String refreshToken,
      required final DateTime expiresAt,
      required final DateTime issuedAt,
      required final String deviceId,
      required final bool isOfflineMode,
      final DateTime? lastActivityAt}) = _$SessionInfoImpl;

  factory _SessionInfo.fromJson(Map<String, dynamic> json) =
      _$SessionInfoImpl.fromJson;

  @override
  String get accessToken;
  @override
  String get refreshToken;
  @override
  DateTime get expiresAt;
  @override
  DateTime get issuedAt;
  @override
  String get deviceId;
  @override
  bool get isOfflineMode;
  @override
  DateTime? get lastActivityAt;

  /// Create a copy of SessionInfo
  /// with the given fields replaced by the non-null parameter values.
  @override
  @JsonKey(includeFromJson: false, includeToJson: false)
  _$$SessionInfoImplCopyWith<_$SessionInfoImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
