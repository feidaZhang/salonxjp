// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'drift_database.dart';

// ignore_for_file: type=lint
class $SyncOperationsTable extends SyncOperations
    with TableInfo<$SyncOperationsTable, SyncOperation> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $SyncOperationsTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _operationTypeMeta =
      const VerificationMeta('operationType');
  @override
  late final GeneratedColumn<String> operationType = GeneratedColumn<String>(
      'operation_type', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _tableNameMeta =
      const VerificationMeta('tableName');
  @override
  late final GeneratedColumn<String> tableName = GeneratedColumn<String>(
      'table_name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _recordIdMeta =
      const VerificationMeta('recordId');
  @override
  late final GeneratedColumn<String> recordId = GeneratedColumn<String>(
      'record_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _dataSnapshotMeta =
      const VerificationMeta('dataSnapshot');
  @override
  late final GeneratedColumn<String> dataSnapshot = GeneratedColumn<String>(
      'data_snapshot', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _lastAttemptAtMeta =
      const VerificationMeta('lastAttemptAt');
  @override
  late final GeneratedColumn<DateTime> lastAttemptAt =
      GeneratedColumn<DateTime>('last_attempt_at', aliasedName, true,
          type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _retryCountMeta =
      const VerificationMeta('retryCount');
  @override
  late final GeneratedColumn<int> retryCount = GeneratedColumn<int>(
      'retry_count', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _lastErrorMeta =
      const VerificationMeta('lastError');
  @override
  late final GeneratedColumn<String> lastError = GeneratedColumn<String>(
      'last_error', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('PENDING'));
  static const VerificationMeta _priorityMeta =
      const VerificationMeta('priority');
  @override
  late final GeneratedColumn<int> priority = GeneratedColumn<int>(
      'priority', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _needsReviewMeta =
      const VerificationMeta('needsReview');
  @override
  late final GeneratedColumn<bool> needsReview = GeneratedColumn<bool>(
      'needs_review', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'CHECK ("needs_review" IN (0, 1))'),
      defaultValue: const Constant(false));
  @override
  List<GeneratedColumn> get $columns => [
        id,
        salonId,
        operationType,
        tableName,
        recordId,
        dataSnapshot,
        createdAt,
        lastAttemptAt,
        retryCount,
        lastError,
        status,
        priority,
        needsReview
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'sync_operations';
  @override
  VerificationContext validateIntegrity(Insertable<SyncOperation> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('operation_type')) {
      context.handle(
          _operationTypeMeta,
          operationType.isAcceptableOrUnknown(
              data['operation_type']!, _operationTypeMeta));
    } else if (isInserting) {
      context.missing(_operationTypeMeta);
    }
    if (data.containsKey('table_name')) {
      context.handle(_tableNameMeta,
          tableName.isAcceptableOrUnknown(data['table_name']!, _tableNameMeta));
    } else if (isInserting) {
      context.missing(_tableNameMeta);
    }
    if (data.containsKey('record_id')) {
      context.handle(_recordIdMeta,
          recordId.isAcceptableOrUnknown(data['record_id']!, _recordIdMeta));
    } else if (isInserting) {
      context.missing(_recordIdMeta);
    }
    if (data.containsKey('data_snapshot')) {
      context.handle(
          _dataSnapshotMeta,
          dataSnapshot.isAcceptableOrUnknown(
              data['data_snapshot']!, _dataSnapshotMeta));
    } else if (isInserting) {
      context.missing(_dataSnapshotMeta);
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('last_attempt_at')) {
      context.handle(
          _lastAttemptAtMeta,
          lastAttemptAt.isAcceptableOrUnknown(
              data['last_attempt_at']!, _lastAttemptAtMeta));
    }
    if (data.containsKey('retry_count')) {
      context.handle(
          _retryCountMeta,
          retryCount.isAcceptableOrUnknown(
              data['retry_count']!, _retryCountMeta));
    }
    if (data.containsKey('last_error')) {
      context.handle(_lastErrorMeta,
          lastError.isAcceptableOrUnknown(data['last_error']!, _lastErrorMeta));
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('priority')) {
      context.handle(_priorityMeta,
          priority.isAcceptableOrUnknown(data['priority']!, _priorityMeta));
    }
    if (data.containsKey('needs_review')) {
      context.handle(
          _needsReviewMeta,
          needsReview.isAcceptableOrUnknown(
              data['needs_review']!, _needsReviewMeta));
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  SyncOperation map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return SyncOperation(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      operationType: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}operation_type'])!,
      tableName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}table_name'])!,
      recordId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}record_id'])!,
      dataSnapshot: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}data_snapshot'])!,
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      lastAttemptAt: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}last_attempt_at']),
      retryCount: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}retry_count'])!,
      lastError: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}last_error']),
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      priority: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}priority'])!,
      needsReview: attachedDatabase.typeMapping
          .read(DriftSqlType.bool, data['${effectivePrefix}needs_review'])!,
    );
  }

  @override
  $SyncOperationsTable createAlias(String alias) {
    return $SyncOperationsTable(attachedDatabase, alias);
  }
}

class SyncOperation extends DataClass implements Insertable<SyncOperation> {
  /// Unique identifier for sync operation
  final String id;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Type of operation (CREATE, UPDATE, DELETE)
  final String operationType;

  /// Target table name
  final String tableName;

  /// ID of the record being synced
  final String recordId;

  /// JSON snapshot of the data
  final String dataSnapshot;

  /// When this operation was created
  final DateTime createdAt;

  /// When this operation was last attempted
  final DateTime? lastAttemptAt;

  /// Number of retry attempts
  final int retryCount;

  /// Last error message if any
  final String? lastError;

  /// Status: PENDING, IN_PROGRESS, COMPLETED, FAILED
  final String status;

  /// Priority for processing order (higher = more priority)
  final int priority;

  /// Whether this operation needs manual review
  final bool needsReview;
  const SyncOperation(
      {required this.id,
      required this.salonId,
      required this.operationType,
      required this.tableName,
      required this.recordId,
      required this.dataSnapshot,
      required this.createdAt,
      this.lastAttemptAt,
      required this.retryCount,
      this.lastError,
      required this.status,
      required this.priority,
      required this.needsReview});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['salon_id'] = Variable<String>(salonId);
    map['operation_type'] = Variable<String>(operationType);
    map['table_name'] = Variable<String>(tableName);
    map['record_id'] = Variable<String>(recordId);
    map['data_snapshot'] = Variable<String>(dataSnapshot);
    map['created_at'] = Variable<DateTime>(createdAt);
    if (!nullToAbsent || lastAttemptAt != null) {
      map['last_attempt_at'] = Variable<DateTime>(lastAttemptAt);
    }
    map['retry_count'] = Variable<int>(retryCount);
    if (!nullToAbsent || lastError != null) {
      map['last_error'] = Variable<String>(lastError);
    }
    map['status'] = Variable<String>(status);
    map['priority'] = Variable<int>(priority);
    map['needs_review'] = Variable<bool>(needsReview);
    return map;
  }

  SyncOperationsCompanion toCompanion(bool nullToAbsent) {
    return SyncOperationsCompanion(
      id: Value(id),
      salonId: Value(salonId),
      operationType: Value(operationType),
      tableName: Value(tableName),
      recordId: Value(recordId),
      dataSnapshot: Value(dataSnapshot),
      createdAt: Value(createdAt),
      lastAttemptAt: lastAttemptAt == null && nullToAbsent
          ? const Value.absent()
          : Value(lastAttemptAt),
      retryCount: Value(retryCount),
      lastError: lastError == null && nullToAbsent
          ? const Value.absent()
          : Value(lastError),
      status: Value(status),
      priority: Value(priority),
      needsReview: Value(needsReview),
    );
  }

  factory SyncOperation.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return SyncOperation(
      id: serializer.fromJson<String>(json['id']),
      salonId: serializer.fromJson<String>(json['salonId']),
      operationType: serializer.fromJson<String>(json['operationType']),
      tableName: serializer.fromJson<String>(json['tableName']),
      recordId: serializer.fromJson<String>(json['recordId']),
      dataSnapshot: serializer.fromJson<String>(json['dataSnapshot']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      lastAttemptAt: serializer.fromJson<DateTime?>(json['lastAttemptAt']),
      retryCount: serializer.fromJson<int>(json['retryCount']),
      lastError: serializer.fromJson<String?>(json['lastError']),
      status: serializer.fromJson<String>(json['status']),
      priority: serializer.fromJson<int>(json['priority']),
      needsReview: serializer.fromJson<bool>(json['needsReview']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'salonId': serializer.toJson<String>(salonId),
      'operationType': serializer.toJson<String>(operationType),
      'tableName': serializer.toJson<String>(tableName),
      'recordId': serializer.toJson<String>(recordId),
      'dataSnapshot': serializer.toJson<String>(dataSnapshot),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'lastAttemptAt': serializer.toJson<DateTime?>(lastAttemptAt),
      'retryCount': serializer.toJson<int>(retryCount),
      'lastError': serializer.toJson<String?>(lastError),
      'status': serializer.toJson<String>(status),
      'priority': serializer.toJson<int>(priority),
      'needsReview': serializer.toJson<bool>(needsReview),
    };
  }

  SyncOperation copyWith(
          {String? id,
          String? salonId,
          String? operationType,
          String? tableName,
          String? recordId,
          String? dataSnapshot,
          DateTime? createdAt,
          Value<DateTime?> lastAttemptAt = const Value.absent(),
          int? retryCount,
          Value<String?> lastError = const Value.absent(),
          String? status,
          int? priority,
          bool? needsReview}) =>
      SyncOperation(
        id: id ?? this.id,
        salonId: salonId ?? this.salonId,
        operationType: operationType ?? this.operationType,
        tableName: tableName ?? this.tableName,
        recordId: recordId ?? this.recordId,
        dataSnapshot: dataSnapshot ?? this.dataSnapshot,
        createdAt: createdAt ?? this.createdAt,
        lastAttemptAt:
            lastAttemptAt.present ? lastAttemptAt.value : this.lastAttemptAt,
        retryCount: retryCount ?? this.retryCount,
        lastError: lastError.present ? lastError.value : this.lastError,
        status: status ?? this.status,
        priority: priority ?? this.priority,
        needsReview: needsReview ?? this.needsReview,
      );
  SyncOperation copyWithCompanion(SyncOperationsCompanion data) {
    return SyncOperation(
      id: data.id.present ? data.id.value : this.id,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      operationType: data.operationType.present
          ? data.operationType.value
          : this.operationType,
      tableName: data.tableName.present ? data.tableName.value : this.tableName,
      recordId: data.recordId.present ? data.recordId.value : this.recordId,
      dataSnapshot: data.dataSnapshot.present
          ? data.dataSnapshot.value
          : this.dataSnapshot,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      lastAttemptAt: data.lastAttemptAt.present
          ? data.lastAttemptAt.value
          : this.lastAttemptAt,
      retryCount:
          data.retryCount.present ? data.retryCount.value : this.retryCount,
      lastError: data.lastError.present ? data.lastError.value : this.lastError,
      status: data.status.present ? data.status.value : this.status,
      priority: data.priority.present ? data.priority.value : this.priority,
      needsReview:
          data.needsReview.present ? data.needsReview.value : this.needsReview,
    );
  }

  @override
  String toString() {
    return (StringBuffer('SyncOperation(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('operationType: $operationType, ')
          ..write('tableName: $tableName, ')
          ..write('recordId: $recordId, ')
          ..write('dataSnapshot: $dataSnapshot, ')
          ..write('createdAt: $createdAt, ')
          ..write('lastAttemptAt: $lastAttemptAt, ')
          ..write('retryCount: $retryCount, ')
          ..write('lastError: $lastError, ')
          ..write('status: $status, ')
          ..write('priority: $priority, ')
          ..write('needsReview: $needsReview')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(
      id,
      salonId,
      operationType,
      tableName,
      recordId,
      dataSnapshot,
      createdAt,
      lastAttemptAt,
      retryCount,
      lastError,
      status,
      priority,
      needsReview);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is SyncOperation &&
          other.id == this.id &&
          other.salonId == this.salonId &&
          other.operationType == this.operationType &&
          other.tableName == this.tableName &&
          other.recordId == this.recordId &&
          other.dataSnapshot == this.dataSnapshot &&
          other.createdAt == this.createdAt &&
          other.lastAttemptAt == this.lastAttemptAt &&
          other.retryCount == this.retryCount &&
          other.lastError == this.lastError &&
          other.status == this.status &&
          other.priority == this.priority &&
          other.needsReview == this.needsReview);
}

class SyncOperationsCompanion extends UpdateCompanion<SyncOperation> {
  final Value<String> id;
  final Value<String> salonId;
  final Value<String> operationType;
  final Value<String> tableName;
  final Value<String> recordId;
  final Value<String> dataSnapshot;
  final Value<DateTime> createdAt;
  final Value<DateTime?> lastAttemptAt;
  final Value<int> retryCount;
  final Value<String?> lastError;
  final Value<String> status;
  final Value<int> priority;
  final Value<bool> needsReview;
  final Value<int> rowid;
  const SyncOperationsCompanion({
    this.id = const Value.absent(),
    this.salonId = const Value.absent(),
    this.operationType = const Value.absent(),
    this.tableName = const Value.absent(),
    this.recordId = const Value.absent(),
    this.dataSnapshot = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.lastAttemptAt = const Value.absent(),
    this.retryCount = const Value.absent(),
    this.lastError = const Value.absent(),
    this.status = const Value.absent(),
    this.priority = const Value.absent(),
    this.needsReview = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  SyncOperationsCompanion.insert({
    required String id,
    required String salonId,
    required String operationType,
    required String tableName,
    required String recordId,
    required String dataSnapshot,
    required DateTime createdAt,
    this.lastAttemptAt = const Value.absent(),
    this.retryCount = const Value.absent(),
    this.lastError = const Value.absent(),
    this.status = const Value.absent(),
    this.priority = const Value.absent(),
    this.needsReview = const Value.absent(),
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        salonId = Value(salonId),
        operationType = Value(operationType),
        tableName = Value(tableName),
        recordId = Value(recordId),
        dataSnapshot = Value(dataSnapshot),
        createdAt = Value(createdAt);
  static Insertable<SyncOperation> custom({
    Expression<String>? id,
    Expression<String>? salonId,
    Expression<String>? operationType,
    Expression<String>? tableName,
    Expression<String>? recordId,
    Expression<String>? dataSnapshot,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? lastAttemptAt,
    Expression<int>? retryCount,
    Expression<String>? lastError,
    Expression<String>? status,
    Expression<int>? priority,
    Expression<bool>? needsReview,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (salonId != null) 'salon_id': salonId,
      if (operationType != null) 'operation_type': operationType,
      if (tableName != null) 'table_name': tableName,
      if (recordId != null) 'record_id': recordId,
      if (dataSnapshot != null) 'data_snapshot': dataSnapshot,
      if (createdAt != null) 'created_at': createdAt,
      if (lastAttemptAt != null) 'last_attempt_at': lastAttemptAt,
      if (retryCount != null) 'retry_count': retryCount,
      if (lastError != null) 'last_error': lastError,
      if (status != null) 'status': status,
      if (priority != null) 'priority': priority,
      if (needsReview != null) 'needs_review': needsReview,
      if (rowid != null) 'rowid': rowid,
    });
  }

  SyncOperationsCompanion copyWith(
      {Value<String>? id,
      Value<String>? salonId,
      Value<String>? operationType,
      Value<String>? tableName,
      Value<String>? recordId,
      Value<String>? dataSnapshot,
      Value<DateTime>? createdAt,
      Value<DateTime?>? lastAttemptAt,
      Value<int>? retryCount,
      Value<String?>? lastError,
      Value<String>? status,
      Value<int>? priority,
      Value<bool>? needsReview,
      Value<int>? rowid}) {
    return SyncOperationsCompanion(
      id: id ?? this.id,
      salonId: salonId ?? this.salonId,
      operationType: operationType ?? this.operationType,
      tableName: tableName ?? this.tableName,
      recordId: recordId ?? this.recordId,
      dataSnapshot: dataSnapshot ?? this.dataSnapshot,
      createdAt: createdAt ?? this.createdAt,
      lastAttemptAt: lastAttemptAt ?? this.lastAttemptAt,
      retryCount: retryCount ?? this.retryCount,
      lastError: lastError ?? this.lastError,
      status: status ?? this.status,
      priority: priority ?? this.priority,
      needsReview: needsReview ?? this.needsReview,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (operationType.present) {
      map['operation_type'] = Variable<String>(operationType.value);
    }
    if (tableName.present) {
      map['table_name'] = Variable<String>(tableName.value);
    }
    if (recordId.present) {
      map['record_id'] = Variable<String>(recordId.value);
    }
    if (dataSnapshot.present) {
      map['data_snapshot'] = Variable<String>(dataSnapshot.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (lastAttemptAt.present) {
      map['last_attempt_at'] = Variable<DateTime>(lastAttemptAt.value);
    }
    if (retryCount.present) {
      map['retry_count'] = Variable<int>(retryCount.value);
    }
    if (lastError.present) {
      map['last_error'] = Variable<String>(lastError.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (priority.present) {
      map['priority'] = Variable<int>(priority.value);
    }
    if (needsReview.present) {
      map['needs_review'] = Variable<bool>(needsReview.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('SyncOperationsCompanion(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('operationType: $operationType, ')
          ..write('tableName: $tableName, ')
          ..write('recordId: $recordId, ')
          ..write('dataSnapshot: $dataSnapshot, ')
          ..write('createdAt: $createdAt, ')
          ..write('lastAttemptAt: $lastAttemptAt, ')
          ..write('retryCount: $retryCount, ')
          ..write('lastError: $lastError, ')
          ..write('status: $status, ')
          ..write('priority: $priority, ')
          ..write('needsReview: $needsReview, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $SyncConflictsTable extends SyncConflicts
    with TableInfo<$SyncConflictsTable, SyncConflict> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $SyncConflictsTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _syncOperationIdMeta =
      const VerificationMeta('syncOperationId');
  @override
  late final GeneratedColumn<String> syncOperationId = GeneratedColumn<String>(
      'sync_operation_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'REFERENCES sync_operations (id)'));
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _tableNameMeta =
      const VerificationMeta('tableName');
  @override
  late final GeneratedColumn<String> tableName = GeneratedColumn<String>(
      'table_name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _recordIdMeta =
      const VerificationMeta('recordId');
  @override
  late final GeneratedColumn<String> recordId = GeneratedColumn<String>(
      'record_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _localDataMeta =
      const VerificationMeta('localData');
  @override
  late final GeneratedColumn<String> localData = GeneratedColumn<String>(
      'local_data', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _remoteDataMeta =
      const VerificationMeta('remoteData');
  @override
  late final GeneratedColumn<String> remoteData = GeneratedColumn<String>(
      'remote_data', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _conflictTypeMeta =
      const VerificationMeta('conflictType');
  @override
  late final GeneratedColumn<String> conflictType = GeneratedColumn<String>(
      'conflict_type', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _resolutionStrategyMeta =
      const VerificationMeta('resolutionStrategy');
  @override
  late final GeneratedColumn<String> resolutionStrategy =
      GeneratedColumn<String>('resolution_strategy', aliasedName, false,
          type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _resolvedDataMeta =
      const VerificationMeta('resolvedData');
  @override
  late final GeneratedColumn<String> resolvedData = GeneratedColumn<String>(
      'resolved_data', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _detectedAtMeta =
      const VerificationMeta('detectedAt');
  @override
  late final GeneratedColumn<DateTime> detectedAt = GeneratedColumn<DateTime>(
      'detected_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _resolvedAtMeta =
      const VerificationMeta('resolvedAt');
  @override
  late final GeneratedColumn<DateTime> resolvedAt = GeneratedColumn<DateTime>(
      'resolved_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _autoResolvedMeta =
      const VerificationMeta('autoResolved');
  @override
  late final GeneratedColumn<bool> autoResolved = GeneratedColumn<bool>(
      'auto_resolved', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'CHECK ("auto_resolved" IN (0, 1))'),
      defaultValue: const Constant(false));
  static const VerificationMeta _resolvedByMeta =
      const VerificationMeta('resolvedBy');
  @override
  late final GeneratedColumn<String> resolvedBy = GeneratedColumn<String>(
      'resolved_by', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _resolutionNotesMeta =
      const VerificationMeta('resolutionNotes');
  @override
  late final GeneratedColumn<String> resolutionNotes = GeneratedColumn<String>(
      'resolution_notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        syncOperationId,
        salonId,
        tableName,
        recordId,
        localData,
        remoteData,
        conflictType,
        resolutionStrategy,
        resolvedData,
        detectedAt,
        resolvedAt,
        autoResolved,
        resolvedBy,
        resolutionNotes
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'sync_conflicts';
  @override
  VerificationContext validateIntegrity(Insertable<SyncConflict> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('sync_operation_id')) {
      context.handle(
          _syncOperationIdMeta,
          syncOperationId.isAcceptableOrUnknown(
              data['sync_operation_id']!, _syncOperationIdMeta));
    } else if (isInserting) {
      context.missing(_syncOperationIdMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('table_name')) {
      context.handle(_tableNameMeta,
          tableName.isAcceptableOrUnknown(data['table_name']!, _tableNameMeta));
    } else if (isInserting) {
      context.missing(_tableNameMeta);
    }
    if (data.containsKey('record_id')) {
      context.handle(_recordIdMeta,
          recordId.isAcceptableOrUnknown(data['record_id']!, _recordIdMeta));
    } else if (isInserting) {
      context.missing(_recordIdMeta);
    }
    if (data.containsKey('local_data')) {
      context.handle(_localDataMeta,
          localData.isAcceptableOrUnknown(data['local_data']!, _localDataMeta));
    } else if (isInserting) {
      context.missing(_localDataMeta);
    }
    if (data.containsKey('remote_data')) {
      context.handle(
          _remoteDataMeta,
          remoteData.isAcceptableOrUnknown(
              data['remote_data']!, _remoteDataMeta));
    } else if (isInserting) {
      context.missing(_remoteDataMeta);
    }
    if (data.containsKey('conflict_type')) {
      context.handle(
          _conflictTypeMeta,
          conflictType.isAcceptableOrUnknown(
              data['conflict_type']!, _conflictTypeMeta));
    } else if (isInserting) {
      context.missing(_conflictTypeMeta);
    }
    if (data.containsKey('resolution_strategy')) {
      context.handle(
          _resolutionStrategyMeta,
          resolutionStrategy.isAcceptableOrUnknown(
              data['resolution_strategy']!, _resolutionStrategyMeta));
    } else if (isInserting) {
      context.missing(_resolutionStrategyMeta);
    }
    if (data.containsKey('resolved_data')) {
      context.handle(
          _resolvedDataMeta,
          resolvedData.isAcceptableOrUnknown(
              data['resolved_data']!, _resolvedDataMeta));
    }
    if (data.containsKey('detected_at')) {
      context.handle(
          _detectedAtMeta,
          detectedAt.isAcceptableOrUnknown(
              data['detected_at']!, _detectedAtMeta));
    } else if (isInserting) {
      context.missing(_detectedAtMeta);
    }
    if (data.containsKey('resolved_at')) {
      context.handle(
          _resolvedAtMeta,
          resolvedAt.isAcceptableOrUnknown(
              data['resolved_at']!, _resolvedAtMeta));
    }
    if (data.containsKey('auto_resolved')) {
      context.handle(
          _autoResolvedMeta,
          autoResolved.isAcceptableOrUnknown(
              data['auto_resolved']!, _autoResolvedMeta));
    }
    if (data.containsKey('resolved_by')) {
      context.handle(
          _resolvedByMeta,
          resolvedBy.isAcceptableOrUnknown(
              data['resolved_by']!, _resolvedByMeta));
    }
    if (data.containsKey('resolution_notes')) {
      context.handle(
          _resolutionNotesMeta,
          resolutionNotes.isAcceptableOrUnknown(
              data['resolution_notes']!, _resolutionNotesMeta));
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  SyncConflict map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return SyncConflict(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      syncOperationId: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}sync_operation_id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      tableName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}table_name'])!,
      recordId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}record_id'])!,
      localData: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}local_data'])!,
      remoteData: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}remote_data'])!,
      conflictType: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}conflict_type'])!,
      resolutionStrategy: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}resolution_strategy'])!,
      resolvedData: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}resolved_data']),
      detectedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}detected_at'])!,
      resolvedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}resolved_at']),
      autoResolved: attachedDatabase.typeMapping
          .read(DriftSqlType.bool, data['${effectivePrefix}auto_resolved'])!,
      resolvedBy: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}resolved_by']),
      resolutionNotes: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}resolution_notes']),
    );
  }

  @override
  $SyncConflictsTable createAlias(String alias) {
    return $SyncConflictsTable(attachedDatabase, alias);
  }
}

class SyncConflict extends DataClass implements Insertable<SyncConflict> {
  /// Unique identifier for conflict
  final String id;

  /// Reference to sync operation
  final String syncOperationId;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Table name where conflict occurred
  final String tableName;

  /// Record ID with conflict
  final String recordId;

  /// Local data snapshot (JSON)
  final String localData;

  /// Remote data snapshot (JSON)
  final String remoteData;

  /// Conflict type: UPDATE_UPDATE, UPDATE_DELETE, DELETE_UPDATE
  final String conflictType;

  /// Resolution strategy: LAST_WRITE_WINS, MANUAL_REVIEW, FIELD_LEVEL_MERGE
  final String resolutionStrategy;

  /// Resolved data snapshot (JSON)
  final String? resolvedData;

  /// When conflict was detected
  final DateTime detectedAt;

  /// When conflict was resolved
  final DateTime? resolvedAt;

  /// Whether conflict was auto-resolved
  final bool autoResolved;

  /// User who resolved conflict manually
  final String? resolvedBy;

  /// Resolution notes
  final String? resolutionNotes;
  const SyncConflict(
      {required this.id,
      required this.syncOperationId,
      required this.salonId,
      required this.tableName,
      required this.recordId,
      required this.localData,
      required this.remoteData,
      required this.conflictType,
      required this.resolutionStrategy,
      this.resolvedData,
      required this.detectedAt,
      this.resolvedAt,
      required this.autoResolved,
      this.resolvedBy,
      this.resolutionNotes});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['sync_operation_id'] = Variable<String>(syncOperationId);
    map['salon_id'] = Variable<String>(salonId);
    map['table_name'] = Variable<String>(tableName);
    map['record_id'] = Variable<String>(recordId);
    map['local_data'] = Variable<String>(localData);
    map['remote_data'] = Variable<String>(remoteData);
    map['conflict_type'] = Variable<String>(conflictType);
    map['resolution_strategy'] = Variable<String>(resolutionStrategy);
    if (!nullToAbsent || resolvedData != null) {
      map['resolved_data'] = Variable<String>(resolvedData);
    }
    map['detected_at'] = Variable<DateTime>(detectedAt);
    if (!nullToAbsent || resolvedAt != null) {
      map['resolved_at'] = Variable<DateTime>(resolvedAt);
    }
    map['auto_resolved'] = Variable<bool>(autoResolved);
    if (!nullToAbsent || resolvedBy != null) {
      map['resolved_by'] = Variable<String>(resolvedBy);
    }
    if (!nullToAbsent || resolutionNotes != null) {
      map['resolution_notes'] = Variable<String>(resolutionNotes);
    }
    return map;
  }

  SyncConflictsCompanion toCompanion(bool nullToAbsent) {
    return SyncConflictsCompanion(
      id: Value(id),
      syncOperationId: Value(syncOperationId),
      salonId: Value(salonId),
      tableName: Value(tableName),
      recordId: Value(recordId),
      localData: Value(localData),
      remoteData: Value(remoteData),
      conflictType: Value(conflictType),
      resolutionStrategy: Value(resolutionStrategy),
      resolvedData: resolvedData == null && nullToAbsent
          ? const Value.absent()
          : Value(resolvedData),
      detectedAt: Value(detectedAt),
      resolvedAt: resolvedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(resolvedAt),
      autoResolved: Value(autoResolved),
      resolvedBy: resolvedBy == null && nullToAbsent
          ? const Value.absent()
          : Value(resolvedBy),
      resolutionNotes: resolutionNotes == null && nullToAbsent
          ? const Value.absent()
          : Value(resolutionNotes),
    );
  }

  factory SyncConflict.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return SyncConflict(
      id: serializer.fromJson<String>(json['id']),
      syncOperationId: serializer.fromJson<String>(json['syncOperationId']),
      salonId: serializer.fromJson<String>(json['salonId']),
      tableName: serializer.fromJson<String>(json['tableName']),
      recordId: serializer.fromJson<String>(json['recordId']),
      localData: serializer.fromJson<String>(json['localData']),
      remoteData: serializer.fromJson<String>(json['remoteData']),
      conflictType: serializer.fromJson<String>(json['conflictType']),
      resolutionStrategy:
          serializer.fromJson<String>(json['resolutionStrategy']),
      resolvedData: serializer.fromJson<String?>(json['resolvedData']),
      detectedAt: serializer.fromJson<DateTime>(json['detectedAt']),
      resolvedAt: serializer.fromJson<DateTime?>(json['resolvedAt']),
      autoResolved: serializer.fromJson<bool>(json['autoResolved']),
      resolvedBy: serializer.fromJson<String?>(json['resolvedBy']),
      resolutionNotes: serializer.fromJson<String?>(json['resolutionNotes']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'syncOperationId': serializer.toJson<String>(syncOperationId),
      'salonId': serializer.toJson<String>(salonId),
      'tableName': serializer.toJson<String>(tableName),
      'recordId': serializer.toJson<String>(recordId),
      'localData': serializer.toJson<String>(localData),
      'remoteData': serializer.toJson<String>(remoteData),
      'conflictType': serializer.toJson<String>(conflictType),
      'resolutionStrategy': serializer.toJson<String>(resolutionStrategy),
      'resolvedData': serializer.toJson<String?>(resolvedData),
      'detectedAt': serializer.toJson<DateTime>(detectedAt),
      'resolvedAt': serializer.toJson<DateTime?>(resolvedAt),
      'autoResolved': serializer.toJson<bool>(autoResolved),
      'resolvedBy': serializer.toJson<String?>(resolvedBy),
      'resolutionNotes': serializer.toJson<String?>(resolutionNotes),
    };
  }

  SyncConflict copyWith(
          {String? id,
          String? syncOperationId,
          String? salonId,
          String? tableName,
          String? recordId,
          String? localData,
          String? remoteData,
          String? conflictType,
          String? resolutionStrategy,
          Value<String?> resolvedData = const Value.absent(),
          DateTime? detectedAt,
          Value<DateTime?> resolvedAt = const Value.absent(),
          bool? autoResolved,
          Value<String?> resolvedBy = const Value.absent(),
          Value<String?> resolutionNotes = const Value.absent()}) =>
      SyncConflict(
        id: id ?? this.id,
        syncOperationId: syncOperationId ?? this.syncOperationId,
        salonId: salonId ?? this.salonId,
        tableName: tableName ?? this.tableName,
        recordId: recordId ?? this.recordId,
        localData: localData ?? this.localData,
        remoteData: remoteData ?? this.remoteData,
        conflictType: conflictType ?? this.conflictType,
        resolutionStrategy: resolutionStrategy ?? this.resolutionStrategy,
        resolvedData:
            resolvedData.present ? resolvedData.value : this.resolvedData,
        detectedAt: detectedAt ?? this.detectedAt,
        resolvedAt: resolvedAt.present ? resolvedAt.value : this.resolvedAt,
        autoResolved: autoResolved ?? this.autoResolved,
        resolvedBy: resolvedBy.present ? resolvedBy.value : this.resolvedBy,
        resolutionNotes: resolutionNotes.present
            ? resolutionNotes.value
            : this.resolutionNotes,
      );
  SyncConflict copyWithCompanion(SyncConflictsCompanion data) {
    return SyncConflict(
      id: data.id.present ? data.id.value : this.id,
      syncOperationId: data.syncOperationId.present
          ? data.syncOperationId.value
          : this.syncOperationId,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      tableName: data.tableName.present ? data.tableName.value : this.tableName,
      recordId: data.recordId.present ? data.recordId.value : this.recordId,
      localData: data.localData.present ? data.localData.value : this.localData,
      remoteData:
          data.remoteData.present ? data.remoteData.value : this.remoteData,
      conflictType: data.conflictType.present
          ? data.conflictType.value
          : this.conflictType,
      resolutionStrategy: data.resolutionStrategy.present
          ? data.resolutionStrategy.value
          : this.resolutionStrategy,
      resolvedData: data.resolvedData.present
          ? data.resolvedData.value
          : this.resolvedData,
      detectedAt:
          data.detectedAt.present ? data.detectedAt.value : this.detectedAt,
      resolvedAt:
          data.resolvedAt.present ? data.resolvedAt.value : this.resolvedAt,
      autoResolved: data.autoResolved.present
          ? data.autoResolved.value
          : this.autoResolved,
      resolvedBy:
          data.resolvedBy.present ? data.resolvedBy.value : this.resolvedBy,
      resolutionNotes: data.resolutionNotes.present
          ? data.resolutionNotes.value
          : this.resolutionNotes,
    );
  }

  @override
  String toString() {
    return (StringBuffer('SyncConflict(')
          ..write('id: $id, ')
          ..write('syncOperationId: $syncOperationId, ')
          ..write('salonId: $salonId, ')
          ..write('tableName: $tableName, ')
          ..write('recordId: $recordId, ')
          ..write('localData: $localData, ')
          ..write('remoteData: $remoteData, ')
          ..write('conflictType: $conflictType, ')
          ..write('resolutionStrategy: $resolutionStrategy, ')
          ..write('resolvedData: $resolvedData, ')
          ..write('detectedAt: $detectedAt, ')
          ..write('resolvedAt: $resolvedAt, ')
          ..write('autoResolved: $autoResolved, ')
          ..write('resolvedBy: $resolvedBy, ')
          ..write('resolutionNotes: $resolutionNotes')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(
      id,
      syncOperationId,
      salonId,
      tableName,
      recordId,
      localData,
      remoteData,
      conflictType,
      resolutionStrategy,
      resolvedData,
      detectedAt,
      resolvedAt,
      autoResolved,
      resolvedBy,
      resolutionNotes);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is SyncConflict &&
          other.id == this.id &&
          other.syncOperationId == this.syncOperationId &&
          other.salonId == this.salonId &&
          other.tableName == this.tableName &&
          other.recordId == this.recordId &&
          other.localData == this.localData &&
          other.remoteData == this.remoteData &&
          other.conflictType == this.conflictType &&
          other.resolutionStrategy == this.resolutionStrategy &&
          other.resolvedData == this.resolvedData &&
          other.detectedAt == this.detectedAt &&
          other.resolvedAt == this.resolvedAt &&
          other.autoResolved == this.autoResolved &&
          other.resolvedBy == this.resolvedBy &&
          other.resolutionNotes == this.resolutionNotes);
}

class SyncConflictsCompanion extends UpdateCompanion<SyncConflict> {
  final Value<String> id;
  final Value<String> syncOperationId;
  final Value<String> salonId;
  final Value<String> tableName;
  final Value<String> recordId;
  final Value<String> localData;
  final Value<String> remoteData;
  final Value<String> conflictType;
  final Value<String> resolutionStrategy;
  final Value<String?> resolvedData;
  final Value<DateTime> detectedAt;
  final Value<DateTime?> resolvedAt;
  final Value<bool> autoResolved;
  final Value<String?> resolvedBy;
  final Value<String?> resolutionNotes;
  final Value<int> rowid;
  const SyncConflictsCompanion({
    this.id = const Value.absent(),
    this.syncOperationId = const Value.absent(),
    this.salonId = const Value.absent(),
    this.tableName = const Value.absent(),
    this.recordId = const Value.absent(),
    this.localData = const Value.absent(),
    this.remoteData = const Value.absent(),
    this.conflictType = const Value.absent(),
    this.resolutionStrategy = const Value.absent(),
    this.resolvedData = const Value.absent(),
    this.detectedAt = const Value.absent(),
    this.resolvedAt = const Value.absent(),
    this.autoResolved = const Value.absent(),
    this.resolvedBy = const Value.absent(),
    this.resolutionNotes = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  SyncConflictsCompanion.insert({
    required String id,
    required String syncOperationId,
    required String salonId,
    required String tableName,
    required String recordId,
    required String localData,
    required String remoteData,
    required String conflictType,
    required String resolutionStrategy,
    this.resolvedData = const Value.absent(),
    required DateTime detectedAt,
    this.resolvedAt = const Value.absent(),
    this.autoResolved = const Value.absent(),
    this.resolvedBy = const Value.absent(),
    this.resolutionNotes = const Value.absent(),
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        syncOperationId = Value(syncOperationId),
        salonId = Value(salonId),
        tableName = Value(tableName),
        recordId = Value(recordId),
        localData = Value(localData),
        remoteData = Value(remoteData),
        conflictType = Value(conflictType),
        resolutionStrategy = Value(resolutionStrategy),
        detectedAt = Value(detectedAt);
  static Insertable<SyncConflict> custom({
    Expression<String>? id,
    Expression<String>? syncOperationId,
    Expression<String>? salonId,
    Expression<String>? tableName,
    Expression<String>? recordId,
    Expression<String>? localData,
    Expression<String>? remoteData,
    Expression<String>? conflictType,
    Expression<String>? resolutionStrategy,
    Expression<String>? resolvedData,
    Expression<DateTime>? detectedAt,
    Expression<DateTime>? resolvedAt,
    Expression<bool>? autoResolved,
    Expression<String>? resolvedBy,
    Expression<String>? resolutionNotes,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (syncOperationId != null) 'sync_operation_id': syncOperationId,
      if (salonId != null) 'salon_id': salonId,
      if (tableName != null) 'table_name': tableName,
      if (recordId != null) 'record_id': recordId,
      if (localData != null) 'local_data': localData,
      if (remoteData != null) 'remote_data': remoteData,
      if (conflictType != null) 'conflict_type': conflictType,
      if (resolutionStrategy != null) 'resolution_strategy': resolutionStrategy,
      if (resolvedData != null) 'resolved_data': resolvedData,
      if (detectedAt != null) 'detected_at': detectedAt,
      if (resolvedAt != null) 'resolved_at': resolvedAt,
      if (autoResolved != null) 'auto_resolved': autoResolved,
      if (resolvedBy != null) 'resolved_by': resolvedBy,
      if (resolutionNotes != null) 'resolution_notes': resolutionNotes,
      if (rowid != null) 'rowid': rowid,
    });
  }

  SyncConflictsCompanion copyWith(
      {Value<String>? id,
      Value<String>? syncOperationId,
      Value<String>? salonId,
      Value<String>? tableName,
      Value<String>? recordId,
      Value<String>? localData,
      Value<String>? remoteData,
      Value<String>? conflictType,
      Value<String>? resolutionStrategy,
      Value<String?>? resolvedData,
      Value<DateTime>? detectedAt,
      Value<DateTime?>? resolvedAt,
      Value<bool>? autoResolved,
      Value<String?>? resolvedBy,
      Value<String?>? resolutionNotes,
      Value<int>? rowid}) {
    return SyncConflictsCompanion(
      id: id ?? this.id,
      syncOperationId: syncOperationId ?? this.syncOperationId,
      salonId: salonId ?? this.salonId,
      tableName: tableName ?? this.tableName,
      recordId: recordId ?? this.recordId,
      localData: localData ?? this.localData,
      remoteData: remoteData ?? this.remoteData,
      conflictType: conflictType ?? this.conflictType,
      resolutionStrategy: resolutionStrategy ?? this.resolutionStrategy,
      resolvedData: resolvedData ?? this.resolvedData,
      detectedAt: detectedAt ?? this.detectedAt,
      resolvedAt: resolvedAt ?? this.resolvedAt,
      autoResolved: autoResolved ?? this.autoResolved,
      resolvedBy: resolvedBy ?? this.resolvedBy,
      resolutionNotes: resolutionNotes ?? this.resolutionNotes,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (syncOperationId.present) {
      map['sync_operation_id'] = Variable<String>(syncOperationId.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (tableName.present) {
      map['table_name'] = Variable<String>(tableName.value);
    }
    if (recordId.present) {
      map['record_id'] = Variable<String>(recordId.value);
    }
    if (localData.present) {
      map['local_data'] = Variable<String>(localData.value);
    }
    if (remoteData.present) {
      map['remote_data'] = Variable<String>(remoteData.value);
    }
    if (conflictType.present) {
      map['conflict_type'] = Variable<String>(conflictType.value);
    }
    if (resolutionStrategy.present) {
      map['resolution_strategy'] = Variable<String>(resolutionStrategy.value);
    }
    if (resolvedData.present) {
      map['resolved_data'] = Variable<String>(resolvedData.value);
    }
    if (detectedAt.present) {
      map['detected_at'] = Variable<DateTime>(detectedAt.value);
    }
    if (resolvedAt.present) {
      map['resolved_at'] = Variable<DateTime>(resolvedAt.value);
    }
    if (autoResolved.present) {
      map['auto_resolved'] = Variable<bool>(autoResolved.value);
    }
    if (resolvedBy.present) {
      map['resolved_by'] = Variable<String>(resolvedBy.value);
    }
    if (resolutionNotes.present) {
      map['resolution_notes'] = Variable<String>(resolutionNotes.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('SyncConflictsCompanion(')
          ..write('id: $id, ')
          ..write('syncOperationId: $syncOperationId, ')
          ..write('salonId: $salonId, ')
          ..write('tableName: $tableName, ')
          ..write('recordId: $recordId, ')
          ..write('localData: $localData, ')
          ..write('remoteData: $remoteData, ')
          ..write('conflictType: $conflictType, ')
          ..write('resolutionStrategy: $resolutionStrategy, ')
          ..write('resolvedData: $resolvedData, ')
          ..write('detectedAt: $detectedAt, ')
          ..write('resolvedAt: $resolvedAt, ')
          ..write('autoResolved: $autoResolved, ')
          ..write('resolvedBy: $resolvedBy, ')
          ..write('resolutionNotes: $resolutionNotes, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $SyncMetadataTable extends SyncMetadata
    with TableInfo<$SyncMetadataTable, SyncMetadata> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $SyncMetadataTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _keyMeta = const VerificationMeta('key');
  @override
  late final GeneratedColumn<String> key = GeneratedColumn<String>(
      'key', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _tableNameMeta =
      const VerificationMeta('tableName');
  @override
  late final GeneratedColumn<String> tableName = GeneratedColumn<String>(
      'table_name', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _valueMeta = const VerificationMeta('value');
  @override
  late final GeneratedColumn<String> value = GeneratedColumn<String>(
      'value', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _lastSyncAtMeta =
      const VerificationMeta('lastSyncAt');
  @override
  late final GeneratedColumn<DateTime> lastSyncAt = GeneratedColumn<DateTime>(
      'last_sync_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns =>
      [key, salonId, tableName, value, lastSyncAt, createdAt, updatedAt];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'sync_metadata';
  @override
  VerificationContext validateIntegrity(Insertable<SyncMetadata> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('key')) {
      context.handle(
          _keyMeta, key.isAcceptableOrUnknown(data['key']!, _keyMeta));
    } else if (isInserting) {
      context.missing(_keyMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('table_name')) {
      context.handle(_tableNameMeta,
          tableName.isAcceptableOrUnknown(data['table_name']!, _tableNameMeta));
    }
    if (data.containsKey('value')) {
      context.handle(
          _valueMeta, value.isAcceptableOrUnknown(data['value']!, _valueMeta));
    } else if (isInserting) {
      context.missing(_valueMeta);
    }
    if (data.containsKey('last_sync_at')) {
      context.handle(
          _lastSyncAtMeta,
          lastSyncAt.isAcceptableOrUnknown(
              data['last_sync_at']!, _lastSyncAtMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {key, salonId};
  @override
  SyncMetadata map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return SyncMetadata(
      key: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}key'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      tableName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}table_name']),
      value: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}value'])!,
      lastSyncAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}last_sync_at']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
    );
  }

  @override
  $SyncMetadataTable createAlias(String alias) {
    return $SyncMetadataTable(attachedDatabase, alias);
  }
}

class SyncMetadata extends DataClass implements Insertable<SyncMetadata> {
  /// Metadata key
  final String key;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Table name this metadata applies to
  final String? tableName;

  /// Metadata value (JSON or string)
  final String value;

  /// Last sync timestamp for this key
  final DateTime? lastSyncAt;

  /// When this metadata was created
  final DateTime createdAt;

  /// When this metadata was last updated
  final DateTime updatedAt;
  const SyncMetadata(
      {required this.key,
      required this.salonId,
      this.tableName,
      required this.value,
      this.lastSyncAt,
      required this.createdAt,
      required this.updatedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['key'] = Variable<String>(key);
    map['salon_id'] = Variable<String>(salonId);
    if (!nullToAbsent || tableName != null) {
      map['table_name'] = Variable<String>(tableName);
    }
    map['value'] = Variable<String>(value);
    if (!nullToAbsent || lastSyncAt != null) {
      map['last_sync_at'] = Variable<DateTime>(lastSyncAt);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    return map;
  }

  SyncMetadataCompanion toCompanion(bool nullToAbsent) {
    return SyncMetadataCompanion(
      key: Value(key),
      salonId: Value(salonId),
      tableName: tableName == null && nullToAbsent
          ? const Value.absent()
          : Value(tableName),
      value: Value(value),
      lastSyncAt: lastSyncAt == null && nullToAbsent
          ? const Value.absent()
          : Value(lastSyncAt),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
    );
  }

  factory SyncMetadata.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return SyncMetadata(
      key: serializer.fromJson<String>(json['key']),
      salonId: serializer.fromJson<String>(json['salonId']),
      tableName: serializer.fromJson<String?>(json['tableName']),
      value: serializer.fromJson<String>(json['value']),
      lastSyncAt: serializer.fromJson<DateTime?>(json['lastSyncAt']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'key': serializer.toJson<String>(key),
      'salonId': serializer.toJson<String>(salonId),
      'tableName': serializer.toJson<String?>(tableName),
      'value': serializer.toJson<String>(value),
      'lastSyncAt': serializer.toJson<DateTime?>(lastSyncAt),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
    };
  }

  SyncMetadata copyWith(
          {String? key,
          String? salonId,
          Value<String?> tableName = const Value.absent(),
          String? value,
          Value<DateTime?> lastSyncAt = const Value.absent(),
          DateTime? createdAt,
          DateTime? updatedAt}) =>
      SyncMetadata(
        key: key ?? this.key,
        salonId: salonId ?? this.salonId,
        tableName: tableName.present ? tableName.value : this.tableName,
        value: value ?? this.value,
        lastSyncAt: lastSyncAt.present ? lastSyncAt.value : this.lastSyncAt,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
      );
  SyncMetadata copyWithCompanion(SyncMetadataCompanion data) {
    return SyncMetadata(
      key: data.key.present ? data.key.value : this.key,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      tableName: data.tableName.present ? data.tableName.value : this.tableName,
      value: data.value.present ? data.value.value : this.value,
      lastSyncAt:
          data.lastSyncAt.present ? data.lastSyncAt.value : this.lastSyncAt,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('SyncMetadata(')
          ..write('key: $key, ')
          ..write('salonId: $salonId, ')
          ..write('tableName: $tableName, ')
          ..write('value: $value, ')
          ..write('lastSyncAt: $lastSyncAt, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(
      key, salonId, tableName, value, lastSyncAt, createdAt, updatedAt);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is SyncMetadata &&
          other.key == this.key &&
          other.salonId == this.salonId &&
          other.tableName == this.tableName &&
          other.value == this.value &&
          other.lastSyncAt == this.lastSyncAt &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt);
}

class SyncMetadataCompanion extends UpdateCompanion<SyncMetadata> {
  final Value<String> key;
  final Value<String> salonId;
  final Value<String?> tableName;
  final Value<String> value;
  final Value<DateTime?> lastSyncAt;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<int> rowid;
  const SyncMetadataCompanion({
    this.key = const Value.absent(),
    this.salonId = const Value.absent(),
    this.tableName = const Value.absent(),
    this.value = const Value.absent(),
    this.lastSyncAt = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  SyncMetadataCompanion.insert({
    required String key,
    required String salonId,
    this.tableName = const Value.absent(),
    required String value,
    this.lastSyncAt = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.rowid = const Value.absent(),
  })  : key = Value(key),
        salonId = Value(salonId),
        value = Value(value),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<SyncMetadata> custom({
    Expression<String>? key,
    Expression<String>? salonId,
    Expression<String>? tableName,
    Expression<String>? value,
    Expression<DateTime>? lastSyncAt,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (key != null) 'key': key,
      if (salonId != null) 'salon_id': salonId,
      if (tableName != null) 'table_name': tableName,
      if (value != null) 'value': value,
      if (lastSyncAt != null) 'last_sync_at': lastSyncAt,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  SyncMetadataCompanion copyWith(
      {Value<String>? key,
      Value<String>? salonId,
      Value<String?>? tableName,
      Value<String>? value,
      Value<DateTime?>? lastSyncAt,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<int>? rowid}) {
    return SyncMetadataCompanion(
      key: key ?? this.key,
      salonId: salonId ?? this.salonId,
      tableName: tableName ?? this.tableName,
      value: value ?? this.value,
      lastSyncAt: lastSyncAt ?? this.lastSyncAt,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (key.present) {
      map['key'] = Variable<String>(key.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (tableName.present) {
      map['table_name'] = Variable<String>(tableName.value);
    }
    if (value.present) {
      map['value'] = Variable<String>(value.value);
    }
    if (lastSyncAt.present) {
      map['last_sync_at'] = Variable<DateTime>(lastSyncAt.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('SyncMetadataCompanion(')
          ..write('key: $key, ')
          ..write('salonId: $salonId, ')
          ..write('tableName: $tableName, ')
          ..write('value: $value, ')
          ..write('lastSyncAt: $lastSyncAt, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $ClientsTable extends Clients with TableInfo<$ClientsTable, Client> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $ClientsTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _familyNameMeta =
      const VerificationMeta('familyName');
  @override
  late final GeneratedColumn<String> familyName = GeneratedColumn<String>(
      'family_name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _givenNameMeta =
      const VerificationMeta('givenName');
  @override
  late final GeneratedColumn<String> givenName = GeneratedColumn<String>(
      'given_name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _familyNameFuriganaMeta =
      const VerificationMeta('familyNameFurigana');
  @override
  late final GeneratedColumn<String> familyNameFurigana =
      GeneratedColumn<String>('family_name_furigana', aliasedName, false,
          type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _givenNameFuriganaMeta =
      const VerificationMeta('givenNameFurigana');
  @override
  late final GeneratedColumn<String> givenNameFurigana =
      GeneratedColumn<String>('given_name_furigana', aliasedName, false,
          type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _phoneNumberMeta =
      const VerificationMeta('phoneNumber');
  @override
  late final GeneratedColumn<String> phoneNumber = GeneratedColumn<String>(
      'phone_number', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _emailMeta = const VerificationMeta('email');
  @override
  late final GeneratedColumn<String> email = GeneratedColumn<String>(
      'email', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _birthDateMeta =
      const VerificationMeta('birthDate');
  @override
  late final GeneratedColumn<DateTime> birthDate = GeneratedColumn<DateTime>(
      'birth_date', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _genderMeta = const VerificationMeta('gender');
  @override
  late final GeneratedColumn<String> gender = GeneratedColumn<String>(
      'gender', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _addressMeta =
      const VerificationMeta('address');
  @override
  late final GeneratedColumn<String> address = GeneratedColumn<String>(
      'address', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _postalCodeMeta =
      const VerificationMeta('postalCode');
  @override
  late final GeneratedColumn<String> postalCode = GeneratedColumn<String>(
      'postal_code', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _emergencyContactNameMeta =
      const VerificationMeta('emergencyContactName');
  @override
  late final GeneratedColumn<String> emergencyContactName =
      GeneratedColumn<String>('emergency_contact_name', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _emergencyContactPhoneMeta =
      const VerificationMeta('emergencyContactPhone');
  @override
  late final GeneratedColumn<String> emergencyContactPhone =
      GeneratedColumn<String>('emergency_contact_phone', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _notesMeta = const VerificationMeta('notes');
  @override
  late final GeneratedColumn<String> notes = GeneratedColumn<String>(
      'notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _allergiesMeta =
      const VerificationMeta('allergies');
  @override
  late final GeneratedColumn<String> allergies = GeneratedColumn<String>(
      'allergies', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _preferredContactMeta =
      const VerificationMeta('preferredContact');
  @override
  late final GeneratedColumn<String> preferredContact = GeneratedColumn<String>(
      'preferred_contact', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _lineIdMeta = const VerificationMeta('lineId');
  @override
  late final GeneratedColumn<String> lineId = GeneratedColumn<String>(
      'line_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _tagsMeta = const VerificationMeta('tags');
  @override
  late final GeneratedColumn<String> tags = GeneratedColumn<String>(
      'tags', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _totalVisitsMeta =
      const VerificationMeta('totalVisits');
  @override
  late final GeneratedColumn<int> totalVisits = GeneratedColumn<int>(
      'total_visits', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _totalSpentMeta =
      const VerificationMeta('totalSpent');
  @override
  late final GeneratedColumn<double> totalSpent = GeneratedColumn<double>(
      'total_spent', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _lastVisitAtMeta =
      const VerificationMeta('lastVisitAt');
  @override
  late final GeneratedColumn<DateTime> lastVisitAt = GeneratedColumn<DateTime>(
      'last_visit_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('active'));
  static const VerificationMeta _marketingOptInMeta =
      const VerificationMeta('marketingOptIn');
  @override
  late final GeneratedColumn<bool> marketingOptIn = GeneratedColumn<bool>(
      'marketing_opt_in', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'CHECK ("marketing_opt_in" IN (0, 1))'),
      defaultValue: const Constant(true));
  static const VerificationMeta _dataProcessingConsentMeta =
      const VerificationMeta('dataProcessingConsent');
  @override
  late final GeneratedColumn<bool> dataProcessingConsent =
      GeneratedColumn<bool>('data_processing_consent', aliasedName, false,
          type: DriftSqlType.bool,
          requiredDuringInsert: false,
          defaultConstraints: GeneratedColumn.constraintIsAlways(
              'CHECK ("data_processing_consent" IN (0, 1))'),
          defaultValue: const Constant(true));
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _deletedAtMeta =
      const VerificationMeta('deletedAt');
  @override
  late final GeneratedColumn<DateTime> deletedAt = GeneratedColumn<DateTime>(
      'deleted_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        salonId,
        familyName,
        givenName,
        familyNameFurigana,
        givenNameFurigana,
        phoneNumber,
        email,
        birthDate,
        gender,
        address,
        postalCode,
        emergencyContactName,
        emergencyContactPhone,
        notes,
        allergies,
        preferredContact,
        lineId,
        tags,
        totalVisits,
        totalSpent,
        lastVisitAt,
        status,
        marketingOptIn,
        dataProcessingConsent,
        createdAt,
        updatedAt,
        deletedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'clients';
  @override
  VerificationContext validateIntegrity(Insertable<Client> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('family_name')) {
      context.handle(
          _familyNameMeta,
          familyName.isAcceptableOrUnknown(
              data['family_name']!, _familyNameMeta));
    } else if (isInserting) {
      context.missing(_familyNameMeta);
    }
    if (data.containsKey('given_name')) {
      context.handle(_givenNameMeta,
          givenName.isAcceptableOrUnknown(data['given_name']!, _givenNameMeta));
    } else if (isInserting) {
      context.missing(_givenNameMeta);
    }
    if (data.containsKey('family_name_furigana')) {
      context.handle(
          _familyNameFuriganaMeta,
          familyNameFurigana.isAcceptableOrUnknown(
              data['family_name_furigana']!, _familyNameFuriganaMeta));
    } else if (isInserting) {
      context.missing(_familyNameFuriganaMeta);
    }
    if (data.containsKey('given_name_furigana')) {
      context.handle(
          _givenNameFuriganaMeta,
          givenNameFurigana.isAcceptableOrUnknown(
              data['given_name_furigana']!, _givenNameFuriganaMeta));
    } else if (isInserting) {
      context.missing(_givenNameFuriganaMeta);
    }
    if (data.containsKey('phone_number')) {
      context.handle(
          _phoneNumberMeta,
          phoneNumber.isAcceptableOrUnknown(
              data['phone_number']!, _phoneNumberMeta));
    }
    if (data.containsKey('email')) {
      context.handle(
          _emailMeta, email.isAcceptableOrUnknown(data['email']!, _emailMeta));
    }
    if (data.containsKey('birth_date')) {
      context.handle(_birthDateMeta,
          birthDate.isAcceptableOrUnknown(data['birth_date']!, _birthDateMeta));
    }
    if (data.containsKey('gender')) {
      context.handle(_genderMeta,
          gender.isAcceptableOrUnknown(data['gender']!, _genderMeta));
    }
    if (data.containsKey('address')) {
      context.handle(_addressMeta,
          address.isAcceptableOrUnknown(data['address']!, _addressMeta));
    }
    if (data.containsKey('postal_code')) {
      context.handle(
          _postalCodeMeta,
          postalCode.isAcceptableOrUnknown(
              data['postal_code']!, _postalCodeMeta));
    }
    if (data.containsKey('emergency_contact_name')) {
      context.handle(
          _emergencyContactNameMeta,
          emergencyContactName.isAcceptableOrUnknown(
              data['emergency_contact_name']!, _emergencyContactNameMeta));
    }
    if (data.containsKey('emergency_contact_phone')) {
      context.handle(
          _emergencyContactPhoneMeta,
          emergencyContactPhone.isAcceptableOrUnknown(
              data['emergency_contact_phone']!, _emergencyContactPhoneMeta));
    }
    if (data.containsKey('notes')) {
      context.handle(
          _notesMeta, notes.isAcceptableOrUnknown(data['notes']!, _notesMeta));
    }
    if (data.containsKey('allergies')) {
      context.handle(_allergiesMeta,
          allergies.isAcceptableOrUnknown(data['allergies']!, _allergiesMeta));
    }
    if (data.containsKey('preferred_contact')) {
      context.handle(
          _preferredContactMeta,
          preferredContact.isAcceptableOrUnknown(
              data['preferred_contact']!, _preferredContactMeta));
    }
    if (data.containsKey('line_id')) {
      context.handle(_lineIdMeta,
          lineId.isAcceptableOrUnknown(data['line_id']!, _lineIdMeta));
    }
    if (data.containsKey('tags')) {
      context.handle(
          _tagsMeta, tags.isAcceptableOrUnknown(data['tags']!, _tagsMeta));
    }
    if (data.containsKey('total_visits')) {
      context.handle(
          _totalVisitsMeta,
          totalVisits.isAcceptableOrUnknown(
              data['total_visits']!, _totalVisitsMeta));
    }
    if (data.containsKey('total_spent')) {
      context.handle(
          _totalSpentMeta,
          totalSpent.isAcceptableOrUnknown(
              data['total_spent']!, _totalSpentMeta));
    }
    if (data.containsKey('last_visit_at')) {
      context.handle(
          _lastVisitAtMeta,
          lastVisitAt.isAcceptableOrUnknown(
              data['last_visit_at']!, _lastVisitAtMeta));
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('marketing_opt_in')) {
      context.handle(
          _marketingOptInMeta,
          marketingOptIn.isAcceptableOrUnknown(
              data['marketing_opt_in']!, _marketingOptInMeta));
    }
    if (data.containsKey('data_processing_consent')) {
      context.handle(
          _dataProcessingConsentMeta,
          dataProcessingConsent.isAcceptableOrUnknown(
              data['data_processing_consent']!, _dataProcessingConsentMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    if (data.containsKey('deleted_at')) {
      context.handle(_deletedAtMeta,
          deletedAt.isAcceptableOrUnknown(data['deleted_at']!, _deletedAtMeta));
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  Client map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return Client(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      familyName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}family_name'])!,
      givenName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}given_name'])!,
      familyNameFurigana: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}family_name_furigana'])!,
      givenNameFurigana: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}given_name_furigana'])!,
      phoneNumber: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}phone_number']),
      email: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}email']),
      birthDate: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}birth_date']),
      gender: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}gender']),
      address: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}address']),
      postalCode: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}postal_code']),
      emergencyContactName: attachedDatabase.typeMapping.read(
          DriftSqlType.string,
          data['${effectivePrefix}emergency_contact_name']),
      emergencyContactPhone: attachedDatabase.typeMapping.read(
          DriftSqlType.string,
          data['${effectivePrefix}emergency_contact_phone']),
      notes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}notes']),
      allergies: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}allergies']),
      preferredContact: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}preferred_contact']),
      lineId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}line_id']),
      tags: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}tags']),
      totalVisits: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}total_visits'])!,
      totalSpent: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}total_spent'])!,
      lastVisitAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}last_visit_at']),
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      marketingOptIn: attachedDatabase.typeMapping
          .read(DriftSqlType.bool, data['${effectivePrefix}marketing_opt_in'])!,
      dataProcessingConsent: attachedDatabase.typeMapping.read(
          DriftSqlType.bool,
          data['${effectivePrefix}data_processing_consent'])!,
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
      deletedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}deleted_at']),
    );
  }

  @override
  $ClientsTable createAlias(String alias) {
    return $ClientsTable(attachedDatabase, alias);
  }
}

class Client extends DataClass implements Insertable<Client> {
  /// Unique client identifier
  final String id;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Family name (姓) - Japanese naming convention
  final String familyName;

  /// Given name (名) - Japanese naming convention
  final String givenName;

  /// Furigana for family name (reading)
  final String familyNameFurigana;

  /// Furigana for given name (reading)
  final String givenNameFurigana;

  /// Phone number in Japanese format
  final String? phoneNumber;

  /// Email address
  final String? email;

  /// Birth date for age calculation and birthday promotions
  final DateTime? birthDate;

  /// Gender: male, female, other, prefer_not_to_say
  final String? gender;

  /// Address for delivery or emergency contact
  final String? address;

  /// Postal code in Japanese format (XXX-XXXX)
  final String? postalCode;

  /// Emergency contact name
  final String? emergencyContactName;

  /// Emergency contact phone
  final String? emergencyContactPhone;

  /// Client notes (private staff notes)
  final String? notes;

  /// Allergies or special requirements
  final String? allergies;

  /// Preferred communication method: phone, email, line
  final String? preferredContact;

  /// LINE ID for Japanese communication
  final String? lineId;

  /// Client tags for categorization
  final String? tags;

  /// Total visits count
  final int totalVisits;

  /// Total spent amount
  final double totalSpent;

  /// Last visit date
  final DateTime? lastVisitAt;

  /// Client status: active, inactive, blocked
  final String status;

  /// Marketing opt-in consent
  final bool marketingOptIn;

  /// Data processing consent (GDPR-like)
  final bool dataProcessingConsent;

  /// When client record was created
  final DateTime createdAt;

  /// When client record was last updated
  final DateTime updatedAt;

  /// Soft delete timestamp
  final DateTime? deletedAt;
  const Client(
      {required this.id,
      required this.salonId,
      required this.familyName,
      required this.givenName,
      required this.familyNameFurigana,
      required this.givenNameFurigana,
      this.phoneNumber,
      this.email,
      this.birthDate,
      this.gender,
      this.address,
      this.postalCode,
      this.emergencyContactName,
      this.emergencyContactPhone,
      this.notes,
      this.allergies,
      this.preferredContact,
      this.lineId,
      this.tags,
      required this.totalVisits,
      required this.totalSpent,
      this.lastVisitAt,
      required this.status,
      required this.marketingOptIn,
      required this.dataProcessingConsent,
      required this.createdAt,
      required this.updatedAt,
      this.deletedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['salon_id'] = Variable<String>(salonId);
    map['family_name'] = Variable<String>(familyName);
    map['given_name'] = Variable<String>(givenName);
    map['family_name_furigana'] = Variable<String>(familyNameFurigana);
    map['given_name_furigana'] = Variable<String>(givenNameFurigana);
    if (!nullToAbsent || phoneNumber != null) {
      map['phone_number'] = Variable<String>(phoneNumber);
    }
    if (!nullToAbsent || email != null) {
      map['email'] = Variable<String>(email);
    }
    if (!nullToAbsent || birthDate != null) {
      map['birth_date'] = Variable<DateTime>(birthDate);
    }
    if (!nullToAbsent || gender != null) {
      map['gender'] = Variable<String>(gender);
    }
    if (!nullToAbsent || address != null) {
      map['address'] = Variable<String>(address);
    }
    if (!nullToAbsent || postalCode != null) {
      map['postal_code'] = Variable<String>(postalCode);
    }
    if (!nullToAbsent || emergencyContactName != null) {
      map['emergency_contact_name'] = Variable<String>(emergencyContactName);
    }
    if (!nullToAbsent || emergencyContactPhone != null) {
      map['emergency_contact_phone'] = Variable<String>(emergencyContactPhone);
    }
    if (!nullToAbsent || notes != null) {
      map['notes'] = Variable<String>(notes);
    }
    if (!nullToAbsent || allergies != null) {
      map['allergies'] = Variable<String>(allergies);
    }
    if (!nullToAbsent || preferredContact != null) {
      map['preferred_contact'] = Variable<String>(preferredContact);
    }
    if (!nullToAbsent || lineId != null) {
      map['line_id'] = Variable<String>(lineId);
    }
    if (!nullToAbsent || tags != null) {
      map['tags'] = Variable<String>(tags);
    }
    map['total_visits'] = Variable<int>(totalVisits);
    map['total_spent'] = Variable<double>(totalSpent);
    if (!nullToAbsent || lastVisitAt != null) {
      map['last_visit_at'] = Variable<DateTime>(lastVisitAt);
    }
    map['status'] = Variable<String>(status);
    map['marketing_opt_in'] = Variable<bool>(marketingOptIn);
    map['data_processing_consent'] = Variable<bool>(dataProcessingConsent);
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    if (!nullToAbsent || deletedAt != null) {
      map['deleted_at'] = Variable<DateTime>(deletedAt);
    }
    return map;
  }

  ClientsCompanion toCompanion(bool nullToAbsent) {
    return ClientsCompanion(
      id: Value(id),
      salonId: Value(salonId),
      familyName: Value(familyName),
      givenName: Value(givenName),
      familyNameFurigana: Value(familyNameFurigana),
      givenNameFurigana: Value(givenNameFurigana),
      phoneNumber: phoneNumber == null && nullToAbsent
          ? const Value.absent()
          : Value(phoneNumber),
      email:
          email == null && nullToAbsent ? const Value.absent() : Value(email),
      birthDate: birthDate == null && nullToAbsent
          ? const Value.absent()
          : Value(birthDate),
      gender:
          gender == null && nullToAbsent ? const Value.absent() : Value(gender),
      address: address == null && nullToAbsent
          ? const Value.absent()
          : Value(address),
      postalCode: postalCode == null && nullToAbsent
          ? const Value.absent()
          : Value(postalCode),
      emergencyContactName: emergencyContactName == null && nullToAbsent
          ? const Value.absent()
          : Value(emergencyContactName),
      emergencyContactPhone: emergencyContactPhone == null && nullToAbsent
          ? const Value.absent()
          : Value(emergencyContactPhone),
      notes:
          notes == null && nullToAbsent ? const Value.absent() : Value(notes),
      allergies: allergies == null && nullToAbsent
          ? const Value.absent()
          : Value(allergies),
      preferredContact: preferredContact == null && nullToAbsent
          ? const Value.absent()
          : Value(preferredContact),
      lineId:
          lineId == null && nullToAbsent ? const Value.absent() : Value(lineId),
      tags: tags == null && nullToAbsent ? const Value.absent() : Value(tags),
      totalVisits: Value(totalVisits),
      totalSpent: Value(totalSpent),
      lastVisitAt: lastVisitAt == null && nullToAbsent
          ? const Value.absent()
          : Value(lastVisitAt),
      status: Value(status),
      marketingOptIn: Value(marketingOptIn),
      dataProcessingConsent: Value(dataProcessingConsent),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
      deletedAt: deletedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(deletedAt),
    );
  }

  factory Client.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return Client(
      id: serializer.fromJson<String>(json['id']),
      salonId: serializer.fromJson<String>(json['salonId']),
      familyName: serializer.fromJson<String>(json['familyName']),
      givenName: serializer.fromJson<String>(json['givenName']),
      familyNameFurigana:
          serializer.fromJson<String>(json['familyNameFurigana']),
      givenNameFurigana: serializer.fromJson<String>(json['givenNameFurigana']),
      phoneNumber: serializer.fromJson<String?>(json['phoneNumber']),
      email: serializer.fromJson<String?>(json['email']),
      birthDate: serializer.fromJson<DateTime?>(json['birthDate']),
      gender: serializer.fromJson<String?>(json['gender']),
      address: serializer.fromJson<String?>(json['address']),
      postalCode: serializer.fromJson<String?>(json['postalCode']),
      emergencyContactName:
          serializer.fromJson<String?>(json['emergencyContactName']),
      emergencyContactPhone:
          serializer.fromJson<String?>(json['emergencyContactPhone']),
      notes: serializer.fromJson<String?>(json['notes']),
      allergies: serializer.fromJson<String?>(json['allergies']),
      preferredContact: serializer.fromJson<String?>(json['preferredContact']),
      lineId: serializer.fromJson<String?>(json['lineId']),
      tags: serializer.fromJson<String?>(json['tags']),
      totalVisits: serializer.fromJson<int>(json['totalVisits']),
      totalSpent: serializer.fromJson<double>(json['totalSpent']),
      lastVisitAt: serializer.fromJson<DateTime?>(json['lastVisitAt']),
      status: serializer.fromJson<String>(json['status']),
      marketingOptIn: serializer.fromJson<bool>(json['marketingOptIn']),
      dataProcessingConsent:
          serializer.fromJson<bool>(json['dataProcessingConsent']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
      deletedAt: serializer.fromJson<DateTime?>(json['deletedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'salonId': serializer.toJson<String>(salonId),
      'familyName': serializer.toJson<String>(familyName),
      'givenName': serializer.toJson<String>(givenName),
      'familyNameFurigana': serializer.toJson<String>(familyNameFurigana),
      'givenNameFurigana': serializer.toJson<String>(givenNameFurigana),
      'phoneNumber': serializer.toJson<String?>(phoneNumber),
      'email': serializer.toJson<String?>(email),
      'birthDate': serializer.toJson<DateTime?>(birthDate),
      'gender': serializer.toJson<String?>(gender),
      'address': serializer.toJson<String?>(address),
      'postalCode': serializer.toJson<String?>(postalCode),
      'emergencyContactName': serializer.toJson<String?>(emergencyContactName),
      'emergencyContactPhone':
          serializer.toJson<String?>(emergencyContactPhone),
      'notes': serializer.toJson<String?>(notes),
      'allergies': serializer.toJson<String?>(allergies),
      'preferredContact': serializer.toJson<String?>(preferredContact),
      'lineId': serializer.toJson<String?>(lineId),
      'tags': serializer.toJson<String?>(tags),
      'totalVisits': serializer.toJson<int>(totalVisits),
      'totalSpent': serializer.toJson<double>(totalSpent),
      'lastVisitAt': serializer.toJson<DateTime?>(lastVisitAt),
      'status': serializer.toJson<String>(status),
      'marketingOptIn': serializer.toJson<bool>(marketingOptIn),
      'dataProcessingConsent': serializer.toJson<bool>(dataProcessingConsent),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
      'deletedAt': serializer.toJson<DateTime?>(deletedAt),
    };
  }

  Client copyWith(
          {String? id,
          String? salonId,
          String? familyName,
          String? givenName,
          String? familyNameFurigana,
          String? givenNameFurigana,
          Value<String?> phoneNumber = const Value.absent(),
          Value<String?> email = const Value.absent(),
          Value<DateTime?> birthDate = const Value.absent(),
          Value<String?> gender = const Value.absent(),
          Value<String?> address = const Value.absent(),
          Value<String?> postalCode = const Value.absent(),
          Value<String?> emergencyContactName = const Value.absent(),
          Value<String?> emergencyContactPhone = const Value.absent(),
          Value<String?> notes = const Value.absent(),
          Value<String?> allergies = const Value.absent(),
          Value<String?> preferredContact = const Value.absent(),
          Value<String?> lineId = const Value.absent(),
          Value<String?> tags = const Value.absent(),
          int? totalVisits,
          double? totalSpent,
          Value<DateTime?> lastVisitAt = const Value.absent(),
          String? status,
          bool? marketingOptIn,
          bool? dataProcessingConsent,
          DateTime? createdAt,
          DateTime? updatedAt,
          Value<DateTime?> deletedAt = const Value.absent()}) =>
      Client(
        id: id ?? this.id,
        salonId: salonId ?? this.salonId,
        familyName: familyName ?? this.familyName,
        givenName: givenName ?? this.givenName,
        familyNameFurigana: familyNameFurigana ?? this.familyNameFurigana,
        givenNameFurigana: givenNameFurigana ?? this.givenNameFurigana,
        phoneNumber: phoneNumber.present ? phoneNumber.value : this.phoneNumber,
        email: email.present ? email.value : this.email,
        birthDate: birthDate.present ? birthDate.value : this.birthDate,
        gender: gender.present ? gender.value : this.gender,
        address: address.present ? address.value : this.address,
        postalCode: postalCode.present ? postalCode.value : this.postalCode,
        emergencyContactName: emergencyContactName.present
            ? emergencyContactName.value
            : this.emergencyContactName,
        emergencyContactPhone: emergencyContactPhone.present
            ? emergencyContactPhone.value
            : this.emergencyContactPhone,
        notes: notes.present ? notes.value : this.notes,
        allergies: allergies.present ? allergies.value : this.allergies,
        preferredContact: preferredContact.present
            ? preferredContact.value
            : this.preferredContact,
        lineId: lineId.present ? lineId.value : this.lineId,
        tags: tags.present ? tags.value : this.tags,
        totalVisits: totalVisits ?? this.totalVisits,
        totalSpent: totalSpent ?? this.totalSpent,
        lastVisitAt: lastVisitAt.present ? lastVisitAt.value : this.lastVisitAt,
        status: status ?? this.status,
        marketingOptIn: marketingOptIn ?? this.marketingOptIn,
        dataProcessingConsent:
            dataProcessingConsent ?? this.dataProcessingConsent,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
        deletedAt: deletedAt.present ? deletedAt.value : this.deletedAt,
      );
  Client copyWithCompanion(ClientsCompanion data) {
    return Client(
      id: data.id.present ? data.id.value : this.id,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      familyName:
          data.familyName.present ? data.familyName.value : this.familyName,
      givenName: data.givenName.present ? data.givenName.value : this.givenName,
      familyNameFurigana: data.familyNameFurigana.present
          ? data.familyNameFurigana.value
          : this.familyNameFurigana,
      givenNameFurigana: data.givenNameFurigana.present
          ? data.givenNameFurigana.value
          : this.givenNameFurigana,
      phoneNumber:
          data.phoneNumber.present ? data.phoneNumber.value : this.phoneNumber,
      email: data.email.present ? data.email.value : this.email,
      birthDate: data.birthDate.present ? data.birthDate.value : this.birthDate,
      gender: data.gender.present ? data.gender.value : this.gender,
      address: data.address.present ? data.address.value : this.address,
      postalCode:
          data.postalCode.present ? data.postalCode.value : this.postalCode,
      emergencyContactName: data.emergencyContactName.present
          ? data.emergencyContactName.value
          : this.emergencyContactName,
      emergencyContactPhone: data.emergencyContactPhone.present
          ? data.emergencyContactPhone.value
          : this.emergencyContactPhone,
      notes: data.notes.present ? data.notes.value : this.notes,
      allergies: data.allergies.present ? data.allergies.value : this.allergies,
      preferredContact: data.preferredContact.present
          ? data.preferredContact.value
          : this.preferredContact,
      lineId: data.lineId.present ? data.lineId.value : this.lineId,
      tags: data.tags.present ? data.tags.value : this.tags,
      totalVisits:
          data.totalVisits.present ? data.totalVisits.value : this.totalVisits,
      totalSpent:
          data.totalSpent.present ? data.totalSpent.value : this.totalSpent,
      lastVisitAt:
          data.lastVisitAt.present ? data.lastVisitAt.value : this.lastVisitAt,
      status: data.status.present ? data.status.value : this.status,
      marketingOptIn: data.marketingOptIn.present
          ? data.marketingOptIn.value
          : this.marketingOptIn,
      dataProcessingConsent: data.dataProcessingConsent.present
          ? data.dataProcessingConsent.value
          : this.dataProcessingConsent,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
      deletedAt: data.deletedAt.present ? data.deletedAt.value : this.deletedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('Client(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('familyName: $familyName, ')
          ..write('givenName: $givenName, ')
          ..write('familyNameFurigana: $familyNameFurigana, ')
          ..write('givenNameFurigana: $givenNameFurigana, ')
          ..write('phoneNumber: $phoneNumber, ')
          ..write('email: $email, ')
          ..write('birthDate: $birthDate, ')
          ..write('gender: $gender, ')
          ..write('address: $address, ')
          ..write('postalCode: $postalCode, ')
          ..write('emergencyContactName: $emergencyContactName, ')
          ..write('emergencyContactPhone: $emergencyContactPhone, ')
          ..write('notes: $notes, ')
          ..write('allergies: $allergies, ')
          ..write('preferredContact: $preferredContact, ')
          ..write('lineId: $lineId, ')
          ..write('tags: $tags, ')
          ..write('totalVisits: $totalVisits, ')
          ..write('totalSpent: $totalSpent, ')
          ..write('lastVisitAt: $lastVisitAt, ')
          ..write('status: $status, ')
          ..write('marketingOptIn: $marketingOptIn, ')
          ..write('dataProcessingConsent: $dataProcessingConsent, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hashAll([
        id,
        salonId,
        familyName,
        givenName,
        familyNameFurigana,
        givenNameFurigana,
        phoneNumber,
        email,
        birthDate,
        gender,
        address,
        postalCode,
        emergencyContactName,
        emergencyContactPhone,
        notes,
        allergies,
        preferredContact,
        lineId,
        tags,
        totalVisits,
        totalSpent,
        lastVisitAt,
        status,
        marketingOptIn,
        dataProcessingConsent,
        createdAt,
        updatedAt,
        deletedAt
      ]);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is Client &&
          other.id == this.id &&
          other.salonId == this.salonId &&
          other.familyName == this.familyName &&
          other.givenName == this.givenName &&
          other.familyNameFurigana == this.familyNameFurigana &&
          other.givenNameFurigana == this.givenNameFurigana &&
          other.phoneNumber == this.phoneNumber &&
          other.email == this.email &&
          other.birthDate == this.birthDate &&
          other.gender == this.gender &&
          other.address == this.address &&
          other.postalCode == this.postalCode &&
          other.emergencyContactName == this.emergencyContactName &&
          other.emergencyContactPhone == this.emergencyContactPhone &&
          other.notes == this.notes &&
          other.allergies == this.allergies &&
          other.preferredContact == this.preferredContact &&
          other.lineId == this.lineId &&
          other.tags == this.tags &&
          other.totalVisits == this.totalVisits &&
          other.totalSpent == this.totalSpent &&
          other.lastVisitAt == this.lastVisitAt &&
          other.status == this.status &&
          other.marketingOptIn == this.marketingOptIn &&
          other.dataProcessingConsent == this.dataProcessingConsent &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt &&
          other.deletedAt == this.deletedAt);
}

class ClientsCompanion extends UpdateCompanion<Client> {
  final Value<String> id;
  final Value<String> salonId;
  final Value<String> familyName;
  final Value<String> givenName;
  final Value<String> familyNameFurigana;
  final Value<String> givenNameFurigana;
  final Value<String?> phoneNumber;
  final Value<String?> email;
  final Value<DateTime?> birthDate;
  final Value<String?> gender;
  final Value<String?> address;
  final Value<String?> postalCode;
  final Value<String?> emergencyContactName;
  final Value<String?> emergencyContactPhone;
  final Value<String?> notes;
  final Value<String?> allergies;
  final Value<String?> preferredContact;
  final Value<String?> lineId;
  final Value<String?> tags;
  final Value<int> totalVisits;
  final Value<double> totalSpent;
  final Value<DateTime?> lastVisitAt;
  final Value<String> status;
  final Value<bool> marketingOptIn;
  final Value<bool> dataProcessingConsent;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<DateTime?> deletedAt;
  final Value<int> rowid;
  const ClientsCompanion({
    this.id = const Value.absent(),
    this.salonId = const Value.absent(),
    this.familyName = const Value.absent(),
    this.givenName = const Value.absent(),
    this.familyNameFurigana = const Value.absent(),
    this.givenNameFurigana = const Value.absent(),
    this.phoneNumber = const Value.absent(),
    this.email = const Value.absent(),
    this.birthDate = const Value.absent(),
    this.gender = const Value.absent(),
    this.address = const Value.absent(),
    this.postalCode = const Value.absent(),
    this.emergencyContactName = const Value.absent(),
    this.emergencyContactPhone = const Value.absent(),
    this.notes = const Value.absent(),
    this.allergies = const Value.absent(),
    this.preferredContact = const Value.absent(),
    this.lineId = const Value.absent(),
    this.tags = const Value.absent(),
    this.totalVisits = const Value.absent(),
    this.totalSpent = const Value.absent(),
    this.lastVisitAt = const Value.absent(),
    this.status = const Value.absent(),
    this.marketingOptIn = const Value.absent(),
    this.dataProcessingConsent = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  ClientsCompanion.insert({
    required String id,
    required String salonId,
    required String familyName,
    required String givenName,
    required String familyNameFurigana,
    required String givenNameFurigana,
    this.phoneNumber = const Value.absent(),
    this.email = const Value.absent(),
    this.birthDate = const Value.absent(),
    this.gender = const Value.absent(),
    this.address = const Value.absent(),
    this.postalCode = const Value.absent(),
    this.emergencyContactName = const Value.absent(),
    this.emergencyContactPhone = const Value.absent(),
    this.notes = const Value.absent(),
    this.allergies = const Value.absent(),
    this.preferredContact = const Value.absent(),
    this.lineId = const Value.absent(),
    this.tags = const Value.absent(),
    this.totalVisits = const Value.absent(),
    this.totalSpent = const Value.absent(),
    this.lastVisitAt = const Value.absent(),
    this.status = const Value.absent(),
    this.marketingOptIn = const Value.absent(),
    this.dataProcessingConsent = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        salonId = Value(salonId),
        familyName = Value(familyName),
        givenName = Value(givenName),
        familyNameFurigana = Value(familyNameFurigana),
        givenNameFurigana = Value(givenNameFurigana),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<Client> custom({
    Expression<String>? id,
    Expression<String>? salonId,
    Expression<String>? familyName,
    Expression<String>? givenName,
    Expression<String>? familyNameFurigana,
    Expression<String>? givenNameFurigana,
    Expression<String>? phoneNumber,
    Expression<String>? email,
    Expression<DateTime>? birthDate,
    Expression<String>? gender,
    Expression<String>? address,
    Expression<String>? postalCode,
    Expression<String>? emergencyContactName,
    Expression<String>? emergencyContactPhone,
    Expression<String>? notes,
    Expression<String>? allergies,
    Expression<String>? preferredContact,
    Expression<String>? lineId,
    Expression<String>? tags,
    Expression<int>? totalVisits,
    Expression<double>? totalSpent,
    Expression<DateTime>? lastVisitAt,
    Expression<String>? status,
    Expression<bool>? marketingOptIn,
    Expression<bool>? dataProcessingConsent,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<DateTime>? deletedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (salonId != null) 'salon_id': salonId,
      if (familyName != null) 'family_name': familyName,
      if (givenName != null) 'given_name': givenName,
      if (familyNameFurigana != null)
        'family_name_furigana': familyNameFurigana,
      if (givenNameFurigana != null) 'given_name_furigana': givenNameFurigana,
      if (phoneNumber != null) 'phone_number': phoneNumber,
      if (email != null) 'email': email,
      if (birthDate != null) 'birth_date': birthDate,
      if (gender != null) 'gender': gender,
      if (address != null) 'address': address,
      if (postalCode != null) 'postal_code': postalCode,
      if (emergencyContactName != null)
        'emergency_contact_name': emergencyContactName,
      if (emergencyContactPhone != null)
        'emergency_contact_phone': emergencyContactPhone,
      if (notes != null) 'notes': notes,
      if (allergies != null) 'allergies': allergies,
      if (preferredContact != null) 'preferred_contact': preferredContact,
      if (lineId != null) 'line_id': lineId,
      if (tags != null) 'tags': tags,
      if (totalVisits != null) 'total_visits': totalVisits,
      if (totalSpent != null) 'total_spent': totalSpent,
      if (lastVisitAt != null) 'last_visit_at': lastVisitAt,
      if (status != null) 'status': status,
      if (marketingOptIn != null) 'marketing_opt_in': marketingOptIn,
      if (dataProcessingConsent != null)
        'data_processing_consent': dataProcessingConsent,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (deletedAt != null) 'deleted_at': deletedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  ClientsCompanion copyWith(
      {Value<String>? id,
      Value<String>? salonId,
      Value<String>? familyName,
      Value<String>? givenName,
      Value<String>? familyNameFurigana,
      Value<String>? givenNameFurigana,
      Value<String?>? phoneNumber,
      Value<String?>? email,
      Value<DateTime?>? birthDate,
      Value<String?>? gender,
      Value<String?>? address,
      Value<String?>? postalCode,
      Value<String?>? emergencyContactName,
      Value<String?>? emergencyContactPhone,
      Value<String?>? notes,
      Value<String?>? allergies,
      Value<String?>? preferredContact,
      Value<String?>? lineId,
      Value<String?>? tags,
      Value<int>? totalVisits,
      Value<double>? totalSpent,
      Value<DateTime?>? lastVisitAt,
      Value<String>? status,
      Value<bool>? marketingOptIn,
      Value<bool>? dataProcessingConsent,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<DateTime?>? deletedAt,
      Value<int>? rowid}) {
    return ClientsCompanion(
      id: id ?? this.id,
      salonId: salonId ?? this.salonId,
      familyName: familyName ?? this.familyName,
      givenName: givenName ?? this.givenName,
      familyNameFurigana: familyNameFurigana ?? this.familyNameFurigana,
      givenNameFurigana: givenNameFurigana ?? this.givenNameFurigana,
      phoneNumber: phoneNumber ?? this.phoneNumber,
      email: email ?? this.email,
      birthDate: birthDate ?? this.birthDate,
      gender: gender ?? this.gender,
      address: address ?? this.address,
      postalCode: postalCode ?? this.postalCode,
      emergencyContactName: emergencyContactName ?? this.emergencyContactName,
      emergencyContactPhone:
          emergencyContactPhone ?? this.emergencyContactPhone,
      notes: notes ?? this.notes,
      allergies: allergies ?? this.allergies,
      preferredContact: preferredContact ?? this.preferredContact,
      lineId: lineId ?? this.lineId,
      tags: tags ?? this.tags,
      totalVisits: totalVisits ?? this.totalVisits,
      totalSpent: totalSpent ?? this.totalSpent,
      lastVisitAt: lastVisitAt ?? this.lastVisitAt,
      status: status ?? this.status,
      marketingOptIn: marketingOptIn ?? this.marketingOptIn,
      dataProcessingConsent:
          dataProcessingConsent ?? this.dataProcessingConsent,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      deletedAt: deletedAt ?? this.deletedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (familyName.present) {
      map['family_name'] = Variable<String>(familyName.value);
    }
    if (givenName.present) {
      map['given_name'] = Variable<String>(givenName.value);
    }
    if (familyNameFurigana.present) {
      map['family_name_furigana'] = Variable<String>(familyNameFurigana.value);
    }
    if (givenNameFurigana.present) {
      map['given_name_furigana'] = Variable<String>(givenNameFurigana.value);
    }
    if (phoneNumber.present) {
      map['phone_number'] = Variable<String>(phoneNumber.value);
    }
    if (email.present) {
      map['email'] = Variable<String>(email.value);
    }
    if (birthDate.present) {
      map['birth_date'] = Variable<DateTime>(birthDate.value);
    }
    if (gender.present) {
      map['gender'] = Variable<String>(gender.value);
    }
    if (address.present) {
      map['address'] = Variable<String>(address.value);
    }
    if (postalCode.present) {
      map['postal_code'] = Variable<String>(postalCode.value);
    }
    if (emergencyContactName.present) {
      map['emergency_contact_name'] =
          Variable<String>(emergencyContactName.value);
    }
    if (emergencyContactPhone.present) {
      map['emergency_contact_phone'] =
          Variable<String>(emergencyContactPhone.value);
    }
    if (notes.present) {
      map['notes'] = Variable<String>(notes.value);
    }
    if (allergies.present) {
      map['allergies'] = Variable<String>(allergies.value);
    }
    if (preferredContact.present) {
      map['preferred_contact'] = Variable<String>(preferredContact.value);
    }
    if (lineId.present) {
      map['line_id'] = Variable<String>(lineId.value);
    }
    if (tags.present) {
      map['tags'] = Variable<String>(tags.value);
    }
    if (totalVisits.present) {
      map['total_visits'] = Variable<int>(totalVisits.value);
    }
    if (totalSpent.present) {
      map['total_spent'] = Variable<double>(totalSpent.value);
    }
    if (lastVisitAt.present) {
      map['last_visit_at'] = Variable<DateTime>(lastVisitAt.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (marketingOptIn.present) {
      map['marketing_opt_in'] = Variable<bool>(marketingOptIn.value);
    }
    if (dataProcessingConsent.present) {
      map['data_processing_consent'] =
          Variable<bool>(dataProcessingConsent.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (deletedAt.present) {
      map['deleted_at'] = Variable<DateTime>(deletedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('ClientsCompanion(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('familyName: $familyName, ')
          ..write('givenName: $givenName, ')
          ..write('familyNameFurigana: $familyNameFurigana, ')
          ..write('givenNameFurigana: $givenNameFurigana, ')
          ..write('phoneNumber: $phoneNumber, ')
          ..write('email: $email, ')
          ..write('birthDate: $birthDate, ')
          ..write('gender: $gender, ')
          ..write('address: $address, ')
          ..write('postalCode: $postalCode, ')
          ..write('emergencyContactName: $emergencyContactName, ')
          ..write('emergencyContactPhone: $emergencyContactPhone, ')
          ..write('notes: $notes, ')
          ..write('allergies: $allergies, ')
          ..write('preferredContact: $preferredContact, ')
          ..write('lineId: $lineId, ')
          ..write('tags: $tags, ')
          ..write('totalVisits: $totalVisits, ')
          ..write('totalSpent: $totalSpent, ')
          ..write('lastVisitAt: $lastVisitAt, ')
          ..write('status: $status, ')
          ..write('marketingOptIn: $marketingOptIn, ')
          ..write('dataProcessingConsent: $dataProcessingConsent, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $ClientNotesTable extends ClientNotes
    with TableInfo<$ClientNotesTable, ClientNote> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $ClientNotesTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _clientIdMeta =
      const VerificationMeta('clientId');
  @override
  late final GeneratedColumn<String> clientId = GeneratedColumn<String>(
      'client_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints:
          GeneratedColumn.constraintIsAlways('REFERENCES clients (id)'));
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _staffIdMeta =
      const VerificationMeta('staffId');
  @override
  late final GeneratedColumn<String> staffId = GeneratedColumn<String>(
      'staff_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _contentMeta =
      const VerificationMeta('content');
  @override
  late final GeneratedColumn<String> content = GeneratedColumn<String>(
      'content', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _noteTypeMeta =
      const VerificationMeta('noteType');
  @override
  late final GeneratedColumn<String> noteType = GeneratedColumn<String>(
      'note_type', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('service'));
  static const VerificationMeta _privacyLevelMeta =
      const VerificationMeta('privacyLevel');
  @override
  late final GeneratedColumn<String> privacyLevel = GeneratedColumn<String>(
      'privacy_level', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('private'));
  static const VerificationMeta _appointmentIdMeta =
      const VerificationMeta('appointmentId');
  @override
  late final GeneratedColumn<String> appointmentId = GeneratedColumn<String>(
      'appointment_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _tagsMeta = const VerificationMeta('tags');
  @override
  late final GeneratedColumn<String> tags = GeneratedColumn<String>(
      'tags', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        clientId,
        salonId,
        staffId,
        content,
        noteType,
        privacyLevel,
        appointmentId,
        tags,
        createdAt,
        updatedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'client_notes';
  @override
  VerificationContext validateIntegrity(Insertable<ClientNote> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('client_id')) {
      context.handle(_clientIdMeta,
          clientId.isAcceptableOrUnknown(data['client_id']!, _clientIdMeta));
    } else if (isInserting) {
      context.missing(_clientIdMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('staff_id')) {
      context.handle(_staffIdMeta,
          staffId.isAcceptableOrUnknown(data['staff_id']!, _staffIdMeta));
    } else if (isInserting) {
      context.missing(_staffIdMeta);
    }
    if (data.containsKey('content')) {
      context.handle(_contentMeta,
          content.isAcceptableOrUnknown(data['content']!, _contentMeta));
    } else if (isInserting) {
      context.missing(_contentMeta);
    }
    if (data.containsKey('note_type')) {
      context.handle(_noteTypeMeta,
          noteType.isAcceptableOrUnknown(data['note_type']!, _noteTypeMeta));
    }
    if (data.containsKey('privacy_level')) {
      context.handle(
          _privacyLevelMeta,
          privacyLevel.isAcceptableOrUnknown(
              data['privacy_level']!, _privacyLevelMeta));
    }
    if (data.containsKey('appointment_id')) {
      context.handle(
          _appointmentIdMeta,
          appointmentId.isAcceptableOrUnknown(
              data['appointment_id']!, _appointmentIdMeta));
    }
    if (data.containsKey('tags')) {
      context.handle(
          _tagsMeta, tags.isAcceptableOrUnknown(data['tags']!, _tagsMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  ClientNote map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return ClientNote(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      clientId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}client_id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      staffId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_id'])!,
      content: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}content'])!,
      noteType: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}note_type'])!,
      privacyLevel: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}privacy_level'])!,
      appointmentId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}appointment_id']),
      tags: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}tags']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
    );
  }

  @override
  $ClientNotesTable createAlias(String alias) {
    return $ClientNotesTable(attachedDatabase, alias);
  }
}

class ClientNote extends DataClass implements Insertable<ClientNote> {
  /// Unique note identifier
  final String id;

  /// Client reference
  final String clientId;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Staff member who created the note
  final String staffId;

  /// Note content with Japanese text support
  final String content;

  /// Note type: service, consultation, complaint, compliment
  final String noteType;

  /// Privacy level: private (staff only), shared (visible to client)
  final String privacyLevel;

  /// Associated appointment ID if relevant
  final String? appointmentId;

  /// Tags for categorization
  final String? tags;

  /// When note was created
  final DateTime createdAt;

  /// When note was last updated
  final DateTime updatedAt;
  const ClientNote(
      {required this.id,
      required this.clientId,
      required this.salonId,
      required this.staffId,
      required this.content,
      required this.noteType,
      required this.privacyLevel,
      this.appointmentId,
      this.tags,
      required this.createdAt,
      required this.updatedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['client_id'] = Variable<String>(clientId);
    map['salon_id'] = Variable<String>(salonId);
    map['staff_id'] = Variable<String>(staffId);
    map['content'] = Variable<String>(content);
    map['note_type'] = Variable<String>(noteType);
    map['privacy_level'] = Variable<String>(privacyLevel);
    if (!nullToAbsent || appointmentId != null) {
      map['appointment_id'] = Variable<String>(appointmentId);
    }
    if (!nullToAbsent || tags != null) {
      map['tags'] = Variable<String>(tags);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    return map;
  }

  ClientNotesCompanion toCompanion(bool nullToAbsent) {
    return ClientNotesCompanion(
      id: Value(id),
      clientId: Value(clientId),
      salonId: Value(salonId),
      staffId: Value(staffId),
      content: Value(content),
      noteType: Value(noteType),
      privacyLevel: Value(privacyLevel),
      appointmentId: appointmentId == null && nullToAbsent
          ? const Value.absent()
          : Value(appointmentId),
      tags: tags == null && nullToAbsent ? const Value.absent() : Value(tags),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
    );
  }

  factory ClientNote.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return ClientNote(
      id: serializer.fromJson<String>(json['id']),
      clientId: serializer.fromJson<String>(json['clientId']),
      salonId: serializer.fromJson<String>(json['salonId']),
      staffId: serializer.fromJson<String>(json['staffId']),
      content: serializer.fromJson<String>(json['content']),
      noteType: serializer.fromJson<String>(json['noteType']),
      privacyLevel: serializer.fromJson<String>(json['privacyLevel']),
      appointmentId: serializer.fromJson<String?>(json['appointmentId']),
      tags: serializer.fromJson<String?>(json['tags']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'clientId': serializer.toJson<String>(clientId),
      'salonId': serializer.toJson<String>(salonId),
      'staffId': serializer.toJson<String>(staffId),
      'content': serializer.toJson<String>(content),
      'noteType': serializer.toJson<String>(noteType),
      'privacyLevel': serializer.toJson<String>(privacyLevel),
      'appointmentId': serializer.toJson<String?>(appointmentId),
      'tags': serializer.toJson<String?>(tags),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
    };
  }

  ClientNote copyWith(
          {String? id,
          String? clientId,
          String? salonId,
          String? staffId,
          String? content,
          String? noteType,
          String? privacyLevel,
          Value<String?> appointmentId = const Value.absent(),
          Value<String?> tags = const Value.absent(),
          DateTime? createdAt,
          DateTime? updatedAt}) =>
      ClientNote(
        id: id ?? this.id,
        clientId: clientId ?? this.clientId,
        salonId: salonId ?? this.salonId,
        staffId: staffId ?? this.staffId,
        content: content ?? this.content,
        noteType: noteType ?? this.noteType,
        privacyLevel: privacyLevel ?? this.privacyLevel,
        appointmentId:
            appointmentId.present ? appointmentId.value : this.appointmentId,
        tags: tags.present ? tags.value : this.tags,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
      );
  ClientNote copyWithCompanion(ClientNotesCompanion data) {
    return ClientNote(
      id: data.id.present ? data.id.value : this.id,
      clientId: data.clientId.present ? data.clientId.value : this.clientId,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      staffId: data.staffId.present ? data.staffId.value : this.staffId,
      content: data.content.present ? data.content.value : this.content,
      noteType: data.noteType.present ? data.noteType.value : this.noteType,
      privacyLevel: data.privacyLevel.present
          ? data.privacyLevel.value
          : this.privacyLevel,
      appointmentId: data.appointmentId.present
          ? data.appointmentId.value
          : this.appointmentId,
      tags: data.tags.present ? data.tags.value : this.tags,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('ClientNote(')
          ..write('id: $id, ')
          ..write('clientId: $clientId, ')
          ..write('salonId: $salonId, ')
          ..write('staffId: $staffId, ')
          ..write('content: $content, ')
          ..write('noteType: $noteType, ')
          ..write('privacyLevel: $privacyLevel, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('tags: $tags, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(id, clientId, salonId, staffId, content,
      noteType, privacyLevel, appointmentId, tags, createdAt, updatedAt);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is ClientNote &&
          other.id == this.id &&
          other.clientId == this.clientId &&
          other.salonId == this.salonId &&
          other.staffId == this.staffId &&
          other.content == this.content &&
          other.noteType == this.noteType &&
          other.privacyLevel == this.privacyLevel &&
          other.appointmentId == this.appointmentId &&
          other.tags == this.tags &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt);
}

class ClientNotesCompanion extends UpdateCompanion<ClientNote> {
  final Value<String> id;
  final Value<String> clientId;
  final Value<String> salonId;
  final Value<String> staffId;
  final Value<String> content;
  final Value<String> noteType;
  final Value<String> privacyLevel;
  final Value<String?> appointmentId;
  final Value<String?> tags;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<int> rowid;
  const ClientNotesCompanion({
    this.id = const Value.absent(),
    this.clientId = const Value.absent(),
    this.salonId = const Value.absent(),
    this.staffId = const Value.absent(),
    this.content = const Value.absent(),
    this.noteType = const Value.absent(),
    this.privacyLevel = const Value.absent(),
    this.appointmentId = const Value.absent(),
    this.tags = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  ClientNotesCompanion.insert({
    required String id,
    required String clientId,
    required String salonId,
    required String staffId,
    required String content,
    this.noteType = const Value.absent(),
    this.privacyLevel = const Value.absent(),
    this.appointmentId = const Value.absent(),
    this.tags = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        clientId = Value(clientId),
        salonId = Value(salonId),
        staffId = Value(staffId),
        content = Value(content),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<ClientNote> custom({
    Expression<String>? id,
    Expression<String>? clientId,
    Expression<String>? salonId,
    Expression<String>? staffId,
    Expression<String>? content,
    Expression<String>? noteType,
    Expression<String>? privacyLevel,
    Expression<String>? appointmentId,
    Expression<String>? tags,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (clientId != null) 'client_id': clientId,
      if (salonId != null) 'salon_id': salonId,
      if (staffId != null) 'staff_id': staffId,
      if (content != null) 'content': content,
      if (noteType != null) 'note_type': noteType,
      if (privacyLevel != null) 'privacy_level': privacyLevel,
      if (appointmentId != null) 'appointment_id': appointmentId,
      if (tags != null) 'tags': tags,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  ClientNotesCompanion copyWith(
      {Value<String>? id,
      Value<String>? clientId,
      Value<String>? salonId,
      Value<String>? staffId,
      Value<String>? content,
      Value<String>? noteType,
      Value<String>? privacyLevel,
      Value<String?>? appointmentId,
      Value<String?>? tags,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<int>? rowid}) {
    return ClientNotesCompanion(
      id: id ?? this.id,
      clientId: clientId ?? this.clientId,
      salonId: salonId ?? this.salonId,
      staffId: staffId ?? this.staffId,
      content: content ?? this.content,
      noteType: noteType ?? this.noteType,
      privacyLevel: privacyLevel ?? this.privacyLevel,
      appointmentId: appointmentId ?? this.appointmentId,
      tags: tags ?? this.tags,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (clientId.present) {
      map['client_id'] = Variable<String>(clientId.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (staffId.present) {
      map['staff_id'] = Variable<String>(staffId.value);
    }
    if (content.present) {
      map['content'] = Variable<String>(content.value);
    }
    if (noteType.present) {
      map['note_type'] = Variable<String>(noteType.value);
    }
    if (privacyLevel.present) {
      map['privacy_level'] = Variable<String>(privacyLevel.value);
    }
    if (appointmentId.present) {
      map['appointment_id'] = Variable<String>(appointmentId.value);
    }
    if (tags.present) {
      map['tags'] = Variable<String>(tags.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('ClientNotesCompanion(')
          ..write('id: $id, ')
          ..write('clientId: $clientId, ')
          ..write('salonId: $salonId, ')
          ..write('staffId: $staffId, ')
          ..write('content: $content, ')
          ..write('noteType: $noteType, ')
          ..write('privacyLevel: $privacyLevel, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('tags: $tags, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $ClientPhotosTable extends ClientPhotos
    with TableInfo<$ClientPhotosTable, ClientPhoto> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $ClientPhotosTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _clientIdMeta =
      const VerificationMeta('clientId');
  @override
  late final GeneratedColumn<String> clientId = GeneratedColumn<String>(
      'client_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints:
          GeneratedColumn.constraintIsAlways('REFERENCES clients (id)'));
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _staffIdMeta =
      const VerificationMeta('staffId');
  @override
  late final GeneratedColumn<String> staffId = GeneratedColumn<String>(
      'staff_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _photoUrlMeta =
      const VerificationMeta('photoUrl');
  @override
  late final GeneratedColumn<String> photoUrl = GeneratedColumn<String>(
      'photo_url', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _thumbnailUrlMeta =
      const VerificationMeta('thumbnailUrl');
  @override
  late final GeneratedColumn<String> thumbnailUrl = GeneratedColumn<String>(
      'thumbnail_url', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _photoTypeMeta =
      const VerificationMeta('photoType');
  @override
  late final GeneratedColumn<String> photoType = GeneratedColumn<String>(
      'photo_type', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _appointmentIdMeta =
      const VerificationMeta('appointmentId');
  @override
  late final GeneratedColumn<String> appointmentId = GeneratedColumn<String>(
      'appointment_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _descriptionMeta =
      const VerificationMeta('description');
  @override
  late final GeneratedColumn<String> description = GeneratedColumn<String>(
      'description', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _tagsMeta = const VerificationMeta('tags');
  @override
  late final GeneratedColumn<String> tags = GeneratedColumn<String>(
      'tags', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _clientConsentMeta =
      const VerificationMeta('clientConsent');
  @override
  late final GeneratedColumn<bool> clientConsent = GeneratedColumn<bool>(
      'client_consent', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'CHECK ("client_consent" IN (0, 1))'),
      defaultValue: const Constant(false));
  static const VerificationMeta _marketingConsentMeta =
      const VerificationMeta('marketingConsent');
  @override
  late final GeneratedColumn<bool> marketingConsent = GeneratedColumn<bool>(
      'marketing_consent', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'CHECK ("marketing_consent" IN (0, 1))'),
      defaultValue: const Constant(false));
  static const VerificationMeta _fileSizeBytesMeta =
      const VerificationMeta('fileSizeBytes');
  @override
  late final GeneratedColumn<int> fileSizeBytes = GeneratedColumn<int>(
      'file_size_bytes', aliasedName, true,
      type: DriftSqlType.int, requiredDuringInsert: false);
  static const VerificationMeta _dimensionsMeta =
      const VerificationMeta('dimensions');
  @override
  late final GeneratedColumn<String> dimensions = GeneratedColumn<String>(
      'dimensions', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _deletedAtMeta =
      const VerificationMeta('deletedAt');
  @override
  late final GeneratedColumn<DateTime> deletedAt = GeneratedColumn<DateTime>(
      'deleted_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        clientId,
        salonId,
        staffId,
        photoUrl,
        thumbnailUrl,
        photoType,
        appointmentId,
        description,
        tags,
        clientConsent,
        marketingConsent,
        fileSizeBytes,
        dimensions,
        createdAt,
        updatedAt,
        deletedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'client_photos';
  @override
  VerificationContext validateIntegrity(Insertable<ClientPhoto> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('client_id')) {
      context.handle(_clientIdMeta,
          clientId.isAcceptableOrUnknown(data['client_id']!, _clientIdMeta));
    } else if (isInserting) {
      context.missing(_clientIdMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('staff_id')) {
      context.handle(_staffIdMeta,
          staffId.isAcceptableOrUnknown(data['staff_id']!, _staffIdMeta));
    } else if (isInserting) {
      context.missing(_staffIdMeta);
    }
    if (data.containsKey('photo_url')) {
      context.handle(_photoUrlMeta,
          photoUrl.isAcceptableOrUnknown(data['photo_url']!, _photoUrlMeta));
    } else if (isInserting) {
      context.missing(_photoUrlMeta);
    }
    if (data.containsKey('thumbnail_url')) {
      context.handle(
          _thumbnailUrlMeta,
          thumbnailUrl.isAcceptableOrUnknown(
              data['thumbnail_url']!, _thumbnailUrlMeta));
    }
    if (data.containsKey('photo_type')) {
      context.handle(_photoTypeMeta,
          photoType.isAcceptableOrUnknown(data['photo_type']!, _photoTypeMeta));
    } else if (isInserting) {
      context.missing(_photoTypeMeta);
    }
    if (data.containsKey('appointment_id')) {
      context.handle(
          _appointmentIdMeta,
          appointmentId.isAcceptableOrUnknown(
              data['appointment_id']!, _appointmentIdMeta));
    }
    if (data.containsKey('description')) {
      context.handle(
          _descriptionMeta,
          description.isAcceptableOrUnknown(
              data['description']!, _descriptionMeta));
    }
    if (data.containsKey('tags')) {
      context.handle(
          _tagsMeta, tags.isAcceptableOrUnknown(data['tags']!, _tagsMeta));
    }
    if (data.containsKey('client_consent')) {
      context.handle(
          _clientConsentMeta,
          clientConsent.isAcceptableOrUnknown(
              data['client_consent']!, _clientConsentMeta));
    }
    if (data.containsKey('marketing_consent')) {
      context.handle(
          _marketingConsentMeta,
          marketingConsent.isAcceptableOrUnknown(
              data['marketing_consent']!, _marketingConsentMeta));
    }
    if (data.containsKey('file_size_bytes')) {
      context.handle(
          _fileSizeBytesMeta,
          fileSizeBytes.isAcceptableOrUnknown(
              data['file_size_bytes']!, _fileSizeBytesMeta));
    }
    if (data.containsKey('dimensions')) {
      context.handle(
          _dimensionsMeta,
          dimensions.isAcceptableOrUnknown(
              data['dimensions']!, _dimensionsMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    if (data.containsKey('deleted_at')) {
      context.handle(_deletedAtMeta,
          deletedAt.isAcceptableOrUnknown(data['deleted_at']!, _deletedAtMeta));
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  ClientPhoto map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return ClientPhoto(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      clientId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}client_id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      staffId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_id'])!,
      photoUrl: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}photo_url'])!,
      thumbnailUrl: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}thumbnail_url']),
      photoType: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}photo_type'])!,
      appointmentId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}appointment_id']),
      description: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}description']),
      tags: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}tags']),
      clientConsent: attachedDatabase.typeMapping
          .read(DriftSqlType.bool, data['${effectivePrefix}client_consent'])!,
      marketingConsent: attachedDatabase.typeMapping.read(
          DriftSqlType.bool, data['${effectivePrefix}marketing_consent'])!,
      fileSizeBytes: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}file_size_bytes']),
      dimensions: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}dimensions']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
      deletedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}deleted_at']),
    );
  }

  @override
  $ClientPhotosTable createAlias(String alias) {
    return $ClientPhotosTable(attachedDatabase, alias);
  }
}

class ClientPhoto extends DataClass implements Insertable<ClientPhoto> {
  /// Unique photo identifier
  final String id;

  /// Client reference
  final String clientId;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Staff member who took the photo
  final String staffId;

  /// Photo file path or URL
  final String photoUrl;

  /// Thumbnail URL for performance
  final String? thumbnailUrl;

  /// Photo type: before, after, during, consultation
  final String photoType;

  /// Associated service or appointment
  final String? appointmentId;

  /// Photo description
  final String? description;

  /// Photo tags for categorization
  final String? tags;

  /// Client consent for using photo
  final bool clientConsent;

  /// Marketing usage consent
  final bool marketingConsent;

  /// File size in bytes
  final int? fileSizeBytes;

  /// Image dimensions (JSON: {width, height})
  final String? dimensions;

  /// When photo was taken
  final DateTime createdAt;

  /// When photo metadata was updated
  final DateTime updatedAt;

  /// Soft delete for photo removal
  final DateTime? deletedAt;
  const ClientPhoto(
      {required this.id,
      required this.clientId,
      required this.salonId,
      required this.staffId,
      required this.photoUrl,
      this.thumbnailUrl,
      required this.photoType,
      this.appointmentId,
      this.description,
      this.tags,
      required this.clientConsent,
      required this.marketingConsent,
      this.fileSizeBytes,
      this.dimensions,
      required this.createdAt,
      required this.updatedAt,
      this.deletedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['client_id'] = Variable<String>(clientId);
    map['salon_id'] = Variable<String>(salonId);
    map['staff_id'] = Variable<String>(staffId);
    map['photo_url'] = Variable<String>(photoUrl);
    if (!nullToAbsent || thumbnailUrl != null) {
      map['thumbnail_url'] = Variable<String>(thumbnailUrl);
    }
    map['photo_type'] = Variable<String>(photoType);
    if (!nullToAbsent || appointmentId != null) {
      map['appointment_id'] = Variable<String>(appointmentId);
    }
    if (!nullToAbsent || description != null) {
      map['description'] = Variable<String>(description);
    }
    if (!nullToAbsent || tags != null) {
      map['tags'] = Variable<String>(tags);
    }
    map['client_consent'] = Variable<bool>(clientConsent);
    map['marketing_consent'] = Variable<bool>(marketingConsent);
    if (!nullToAbsent || fileSizeBytes != null) {
      map['file_size_bytes'] = Variable<int>(fileSizeBytes);
    }
    if (!nullToAbsent || dimensions != null) {
      map['dimensions'] = Variable<String>(dimensions);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    if (!nullToAbsent || deletedAt != null) {
      map['deleted_at'] = Variable<DateTime>(deletedAt);
    }
    return map;
  }

  ClientPhotosCompanion toCompanion(bool nullToAbsent) {
    return ClientPhotosCompanion(
      id: Value(id),
      clientId: Value(clientId),
      salonId: Value(salonId),
      staffId: Value(staffId),
      photoUrl: Value(photoUrl),
      thumbnailUrl: thumbnailUrl == null && nullToAbsent
          ? const Value.absent()
          : Value(thumbnailUrl),
      photoType: Value(photoType),
      appointmentId: appointmentId == null && nullToAbsent
          ? const Value.absent()
          : Value(appointmentId),
      description: description == null && nullToAbsent
          ? const Value.absent()
          : Value(description),
      tags: tags == null && nullToAbsent ? const Value.absent() : Value(tags),
      clientConsent: Value(clientConsent),
      marketingConsent: Value(marketingConsent),
      fileSizeBytes: fileSizeBytes == null && nullToAbsent
          ? const Value.absent()
          : Value(fileSizeBytes),
      dimensions: dimensions == null && nullToAbsent
          ? const Value.absent()
          : Value(dimensions),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
      deletedAt: deletedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(deletedAt),
    );
  }

  factory ClientPhoto.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return ClientPhoto(
      id: serializer.fromJson<String>(json['id']),
      clientId: serializer.fromJson<String>(json['clientId']),
      salonId: serializer.fromJson<String>(json['salonId']),
      staffId: serializer.fromJson<String>(json['staffId']),
      photoUrl: serializer.fromJson<String>(json['photoUrl']),
      thumbnailUrl: serializer.fromJson<String?>(json['thumbnailUrl']),
      photoType: serializer.fromJson<String>(json['photoType']),
      appointmentId: serializer.fromJson<String?>(json['appointmentId']),
      description: serializer.fromJson<String?>(json['description']),
      tags: serializer.fromJson<String?>(json['tags']),
      clientConsent: serializer.fromJson<bool>(json['clientConsent']),
      marketingConsent: serializer.fromJson<bool>(json['marketingConsent']),
      fileSizeBytes: serializer.fromJson<int?>(json['fileSizeBytes']),
      dimensions: serializer.fromJson<String?>(json['dimensions']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
      deletedAt: serializer.fromJson<DateTime?>(json['deletedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'clientId': serializer.toJson<String>(clientId),
      'salonId': serializer.toJson<String>(salonId),
      'staffId': serializer.toJson<String>(staffId),
      'photoUrl': serializer.toJson<String>(photoUrl),
      'thumbnailUrl': serializer.toJson<String?>(thumbnailUrl),
      'photoType': serializer.toJson<String>(photoType),
      'appointmentId': serializer.toJson<String?>(appointmentId),
      'description': serializer.toJson<String?>(description),
      'tags': serializer.toJson<String?>(tags),
      'clientConsent': serializer.toJson<bool>(clientConsent),
      'marketingConsent': serializer.toJson<bool>(marketingConsent),
      'fileSizeBytes': serializer.toJson<int?>(fileSizeBytes),
      'dimensions': serializer.toJson<String?>(dimensions),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
      'deletedAt': serializer.toJson<DateTime?>(deletedAt),
    };
  }

  ClientPhoto copyWith(
          {String? id,
          String? clientId,
          String? salonId,
          String? staffId,
          String? photoUrl,
          Value<String?> thumbnailUrl = const Value.absent(),
          String? photoType,
          Value<String?> appointmentId = const Value.absent(),
          Value<String?> description = const Value.absent(),
          Value<String?> tags = const Value.absent(),
          bool? clientConsent,
          bool? marketingConsent,
          Value<int?> fileSizeBytes = const Value.absent(),
          Value<String?> dimensions = const Value.absent(),
          DateTime? createdAt,
          DateTime? updatedAt,
          Value<DateTime?> deletedAt = const Value.absent()}) =>
      ClientPhoto(
        id: id ?? this.id,
        clientId: clientId ?? this.clientId,
        salonId: salonId ?? this.salonId,
        staffId: staffId ?? this.staffId,
        photoUrl: photoUrl ?? this.photoUrl,
        thumbnailUrl:
            thumbnailUrl.present ? thumbnailUrl.value : this.thumbnailUrl,
        photoType: photoType ?? this.photoType,
        appointmentId:
            appointmentId.present ? appointmentId.value : this.appointmentId,
        description: description.present ? description.value : this.description,
        tags: tags.present ? tags.value : this.tags,
        clientConsent: clientConsent ?? this.clientConsent,
        marketingConsent: marketingConsent ?? this.marketingConsent,
        fileSizeBytes:
            fileSizeBytes.present ? fileSizeBytes.value : this.fileSizeBytes,
        dimensions: dimensions.present ? dimensions.value : this.dimensions,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
        deletedAt: deletedAt.present ? deletedAt.value : this.deletedAt,
      );
  ClientPhoto copyWithCompanion(ClientPhotosCompanion data) {
    return ClientPhoto(
      id: data.id.present ? data.id.value : this.id,
      clientId: data.clientId.present ? data.clientId.value : this.clientId,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      staffId: data.staffId.present ? data.staffId.value : this.staffId,
      photoUrl: data.photoUrl.present ? data.photoUrl.value : this.photoUrl,
      thumbnailUrl: data.thumbnailUrl.present
          ? data.thumbnailUrl.value
          : this.thumbnailUrl,
      photoType: data.photoType.present ? data.photoType.value : this.photoType,
      appointmentId: data.appointmentId.present
          ? data.appointmentId.value
          : this.appointmentId,
      description:
          data.description.present ? data.description.value : this.description,
      tags: data.tags.present ? data.tags.value : this.tags,
      clientConsent: data.clientConsent.present
          ? data.clientConsent.value
          : this.clientConsent,
      marketingConsent: data.marketingConsent.present
          ? data.marketingConsent.value
          : this.marketingConsent,
      fileSizeBytes: data.fileSizeBytes.present
          ? data.fileSizeBytes.value
          : this.fileSizeBytes,
      dimensions:
          data.dimensions.present ? data.dimensions.value : this.dimensions,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
      deletedAt: data.deletedAt.present ? data.deletedAt.value : this.deletedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('ClientPhoto(')
          ..write('id: $id, ')
          ..write('clientId: $clientId, ')
          ..write('salonId: $salonId, ')
          ..write('staffId: $staffId, ')
          ..write('photoUrl: $photoUrl, ')
          ..write('thumbnailUrl: $thumbnailUrl, ')
          ..write('photoType: $photoType, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('description: $description, ')
          ..write('tags: $tags, ')
          ..write('clientConsent: $clientConsent, ')
          ..write('marketingConsent: $marketingConsent, ')
          ..write('fileSizeBytes: $fileSizeBytes, ')
          ..write('dimensions: $dimensions, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(
      id,
      clientId,
      salonId,
      staffId,
      photoUrl,
      thumbnailUrl,
      photoType,
      appointmentId,
      description,
      tags,
      clientConsent,
      marketingConsent,
      fileSizeBytes,
      dimensions,
      createdAt,
      updatedAt,
      deletedAt);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is ClientPhoto &&
          other.id == this.id &&
          other.clientId == this.clientId &&
          other.salonId == this.salonId &&
          other.staffId == this.staffId &&
          other.photoUrl == this.photoUrl &&
          other.thumbnailUrl == this.thumbnailUrl &&
          other.photoType == this.photoType &&
          other.appointmentId == this.appointmentId &&
          other.description == this.description &&
          other.tags == this.tags &&
          other.clientConsent == this.clientConsent &&
          other.marketingConsent == this.marketingConsent &&
          other.fileSizeBytes == this.fileSizeBytes &&
          other.dimensions == this.dimensions &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt &&
          other.deletedAt == this.deletedAt);
}

class ClientPhotosCompanion extends UpdateCompanion<ClientPhoto> {
  final Value<String> id;
  final Value<String> clientId;
  final Value<String> salonId;
  final Value<String> staffId;
  final Value<String> photoUrl;
  final Value<String?> thumbnailUrl;
  final Value<String> photoType;
  final Value<String?> appointmentId;
  final Value<String?> description;
  final Value<String?> tags;
  final Value<bool> clientConsent;
  final Value<bool> marketingConsent;
  final Value<int?> fileSizeBytes;
  final Value<String?> dimensions;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<DateTime?> deletedAt;
  final Value<int> rowid;
  const ClientPhotosCompanion({
    this.id = const Value.absent(),
    this.clientId = const Value.absent(),
    this.salonId = const Value.absent(),
    this.staffId = const Value.absent(),
    this.photoUrl = const Value.absent(),
    this.thumbnailUrl = const Value.absent(),
    this.photoType = const Value.absent(),
    this.appointmentId = const Value.absent(),
    this.description = const Value.absent(),
    this.tags = const Value.absent(),
    this.clientConsent = const Value.absent(),
    this.marketingConsent = const Value.absent(),
    this.fileSizeBytes = const Value.absent(),
    this.dimensions = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  ClientPhotosCompanion.insert({
    required String id,
    required String clientId,
    required String salonId,
    required String staffId,
    required String photoUrl,
    this.thumbnailUrl = const Value.absent(),
    required String photoType,
    this.appointmentId = const Value.absent(),
    this.description = const Value.absent(),
    this.tags = const Value.absent(),
    this.clientConsent = const Value.absent(),
    this.marketingConsent = const Value.absent(),
    this.fileSizeBytes = const Value.absent(),
    this.dimensions = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        clientId = Value(clientId),
        salonId = Value(salonId),
        staffId = Value(staffId),
        photoUrl = Value(photoUrl),
        photoType = Value(photoType),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<ClientPhoto> custom({
    Expression<String>? id,
    Expression<String>? clientId,
    Expression<String>? salonId,
    Expression<String>? staffId,
    Expression<String>? photoUrl,
    Expression<String>? thumbnailUrl,
    Expression<String>? photoType,
    Expression<String>? appointmentId,
    Expression<String>? description,
    Expression<String>? tags,
    Expression<bool>? clientConsent,
    Expression<bool>? marketingConsent,
    Expression<int>? fileSizeBytes,
    Expression<String>? dimensions,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<DateTime>? deletedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (clientId != null) 'client_id': clientId,
      if (salonId != null) 'salon_id': salonId,
      if (staffId != null) 'staff_id': staffId,
      if (photoUrl != null) 'photo_url': photoUrl,
      if (thumbnailUrl != null) 'thumbnail_url': thumbnailUrl,
      if (photoType != null) 'photo_type': photoType,
      if (appointmentId != null) 'appointment_id': appointmentId,
      if (description != null) 'description': description,
      if (tags != null) 'tags': tags,
      if (clientConsent != null) 'client_consent': clientConsent,
      if (marketingConsent != null) 'marketing_consent': marketingConsent,
      if (fileSizeBytes != null) 'file_size_bytes': fileSizeBytes,
      if (dimensions != null) 'dimensions': dimensions,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (deletedAt != null) 'deleted_at': deletedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  ClientPhotosCompanion copyWith(
      {Value<String>? id,
      Value<String>? clientId,
      Value<String>? salonId,
      Value<String>? staffId,
      Value<String>? photoUrl,
      Value<String?>? thumbnailUrl,
      Value<String>? photoType,
      Value<String?>? appointmentId,
      Value<String?>? description,
      Value<String?>? tags,
      Value<bool>? clientConsent,
      Value<bool>? marketingConsent,
      Value<int?>? fileSizeBytes,
      Value<String?>? dimensions,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<DateTime?>? deletedAt,
      Value<int>? rowid}) {
    return ClientPhotosCompanion(
      id: id ?? this.id,
      clientId: clientId ?? this.clientId,
      salonId: salonId ?? this.salonId,
      staffId: staffId ?? this.staffId,
      photoUrl: photoUrl ?? this.photoUrl,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      photoType: photoType ?? this.photoType,
      appointmentId: appointmentId ?? this.appointmentId,
      description: description ?? this.description,
      tags: tags ?? this.tags,
      clientConsent: clientConsent ?? this.clientConsent,
      marketingConsent: marketingConsent ?? this.marketingConsent,
      fileSizeBytes: fileSizeBytes ?? this.fileSizeBytes,
      dimensions: dimensions ?? this.dimensions,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      deletedAt: deletedAt ?? this.deletedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (clientId.present) {
      map['client_id'] = Variable<String>(clientId.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (staffId.present) {
      map['staff_id'] = Variable<String>(staffId.value);
    }
    if (photoUrl.present) {
      map['photo_url'] = Variable<String>(photoUrl.value);
    }
    if (thumbnailUrl.present) {
      map['thumbnail_url'] = Variable<String>(thumbnailUrl.value);
    }
    if (photoType.present) {
      map['photo_type'] = Variable<String>(photoType.value);
    }
    if (appointmentId.present) {
      map['appointment_id'] = Variable<String>(appointmentId.value);
    }
    if (description.present) {
      map['description'] = Variable<String>(description.value);
    }
    if (tags.present) {
      map['tags'] = Variable<String>(tags.value);
    }
    if (clientConsent.present) {
      map['client_consent'] = Variable<bool>(clientConsent.value);
    }
    if (marketingConsent.present) {
      map['marketing_consent'] = Variable<bool>(marketingConsent.value);
    }
    if (fileSizeBytes.present) {
      map['file_size_bytes'] = Variable<int>(fileSizeBytes.value);
    }
    if (dimensions.present) {
      map['dimensions'] = Variable<String>(dimensions.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (deletedAt.present) {
      map['deleted_at'] = Variable<DateTime>(deletedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('ClientPhotosCompanion(')
          ..write('id: $id, ')
          ..write('clientId: $clientId, ')
          ..write('salonId: $salonId, ')
          ..write('staffId: $staffId, ')
          ..write('photoUrl: $photoUrl, ')
          ..write('thumbnailUrl: $thumbnailUrl, ')
          ..write('photoType: $photoType, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('description: $description, ')
          ..write('tags: $tags, ')
          ..write('clientConsent: $clientConsent, ')
          ..write('marketingConsent: $marketingConsent, ')
          ..write('fileSizeBytes: $fileSizeBytes, ')
          ..write('dimensions: $dimensions, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $AppointmentsTable extends Appointments
    with TableInfo<$AppointmentsTable, Appointment> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $AppointmentsTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _clientIdMeta =
      const VerificationMeta('clientId');
  @override
  late final GeneratedColumn<String> clientId = GeneratedColumn<String>(
      'client_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _staffIdMeta =
      const VerificationMeta('staffId');
  @override
  late final GeneratedColumn<String> staffId = GeneratedColumn<String>(
      'staff_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _scheduledAtMeta =
      const VerificationMeta('scheduledAt');
  @override
  late final GeneratedColumn<DateTime> scheduledAt = GeneratedColumn<DateTime>(
      'scheduled_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _durationMinutesMeta =
      const VerificationMeta('durationMinutes');
  @override
  late final GeneratedColumn<int> durationMinutes = GeneratedColumn<int>(
      'duration_minutes', aliasedName, false,
      type: DriftSqlType.int, requiredDuringInsert: true);
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('scheduled'));
  static const VerificationMeta _appointmentTypeMeta =
      const VerificationMeta('appointmentType');
  @override
  late final GeneratedColumn<String> appointmentType = GeneratedColumn<String>(
      'appointment_type', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('regular'));
  static const VerificationMeta _clientNotesMeta =
      const VerificationMeta('clientNotes');
  @override
  late final GeneratedColumn<String> clientNotes = GeneratedColumn<String>(
      'client_notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _staffNotesMeta =
      const VerificationMeta('staffNotes');
  @override
  late final GeneratedColumn<String> staffNotes = GeneratedColumn<String>(
      'staff_notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _confirmationMethodMeta =
      const VerificationMeta('confirmationMethod');
  @override
  late final GeneratedColumn<String> confirmationMethod =
      GeneratedColumn<String>('confirmation_method', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _confirmedAtMeta =
      const VerificationMeta('confirmedAt');
  @override
  late final GeneratedColumn<DateTime> confirmedAt = GeneratedColumn<DateTime>(
      'confirmed_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _confirmedByMeta =
      const VerificationMeta('confirmedBy');
  @override
  late final GeneratedColumn<String> confirmedBy = GeneratedColumn<String>(
      'confirmed_by', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _reminderSentAtMeta =
      const VerificationMeta('reminderSentAt');
  @override
  late final GeneratedColumn<DateTime> reminderSentAt =
      GeneratedColumn<DateTime>('reminder_sent_at', aliasedName, true,
          type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _actualStartAtMeta =
      const VerificationMeta('actualStartAt');
  @override
  late final GeneratedColumn<DateTime> actualStartAt =
      GeneratedColumn<DateTime>('actual_start_at', aliasedName, true,
          type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _actualEndAtMeta =
      const VerificationMeta('actualEndAt');
  @override
  late final GeneratedColumn<DateTime> actualEndAt = GeneratedColumn<DateTime>(
      'actual_end_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _cancellationReasonMeta =
      const VerificationMeta('cancellationReason');
  @override
  late final GeneratedColumn<String> cancellationReason =
      GeneratedColumn<String>('cancellation_reason', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _cancelledAtMeta =
      const VerificationMeta('cancelledAt');
  @override
  late final GeneratedColumn<DateTime> cancelledAt = GeneratedColumn<DateTime>(
      'cancelled_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _cancelledByMeta =
      const VerificationMeta('cancelledBy');
  @override
  late final GeneratedColumn<String> cancelledBy = GeneratedColumn<String>(
      'cancelled_by', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _totalPriceMeta =
      const VerificationMeta('totalPrice');
  @override
  late final GeneratedColumn<double> totalPrice = GeneratedColumn<double>(
      'total_price', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _paymentStatusMeta =
      const VerificationMeta('paymentStatus');
  @override
  late final GeneratedColumn<String> paymentStatus = GeneratedColumn<String>(
      'payment_status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('pending'));
  static const VerificationMeta _recurringIdMeta =
      const VerificationMeta('recurringId');
  @override
  late final GeneratedColumn<String> recurringId = GeneratedColumn<String>(
      'recurring_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _specialRequirementsMeta =
      const VerificationMeta('specialRequirements');
  @override
  late final GeneratedColumn<String> specialRequirements =
      GeneratedColumn<String>('special_requirements', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _transportationMeta =
      const VerificationMeta('transportation');
  @override
  late final GeneratedColumn<String> transportation = GeneratedColumn<String>(
      'transportation', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _deletedAtMeta =
      const VerificationMeta('deletedAt');
  @override
  late final GeneratedColumn<DateTime> deletedAt = GeneratedColumn<DateTime>(
      'deleted_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        salonId,
        clientId,
        staffId,
        scheduledAt,
        durationMinutes,
        status,
        appointmentType,
        clientNotes,
        staffNotes,
        confirmationMethod,
        confirmedAt,
        confirmedBy,
        reminderSentAt,
        actualStartAt,
        actualEndAt,
        cancellationReason,
        cancelledAt,
        cancelledBy,
        totalPrice,
        paymentStatus,
        recurringId,
        specialRequirements,
        transportation,
        createdAt,
        updatedAt,
        deletedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'appointments';
  @override
  VerificationContext validateIntegrity(Insertable<Appointment> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('client_id')) {
      context.handle(_clientIdMeta,
          clientId.isAcceptableOrUnknown(data['client_id']!, _clientIdMeta));
    } else if (isInserting) {
      context.missing(_clientIdMeta);
    }
    if (data.containsKey('staff_id')) {
      context.handle(_staffIdMeta,
          staffId.isAcceptableOrUnknown(data['staff_id']!, _staffIdMeta));
    } else if (isInserting) {
      context.missing(_staffIdMeta);
    }
    if (data.containsKey('scheduled_at')) {
      context.handle(
          _scheduledAtMeta,
          scheduledAt.isAcceptableOrUnknown(
              data['scheduled_at']!, _scheduledAtMeta));
    } else if (isInserting) {
      context.missing(_scheduledAtMeta);
    }
    if (data.containsKey('duration_minutes')) {
      context.handle(
          _durationMinutesMeta,
          durationMinutes.isAcceptableOrUnknown(
              data['duration_minutes']!, _durationMinutesMeta));
    } else if (isInserting) {
      context.missing(_durationMinutesMeta);
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('appointment_type')) {
      context.handle(
          _appointmentTypeMeta,
          appointmentType.isAcceptableOrUnknown(
              data['appointment_type']!, _appointmentTypeMeta));
    }
    if (data.containsKey('client_notes')) {
      context.handle(
          _clientNotesMeta,
          clientNotes.isAcceptableOrUnknown(
              data['client_notes']!, _clientNotesMeta));
    }
    if (data.containsKey('staff_notes')) {
      context.handle(
          _staffNotesMeta,
          staffNotes.isAcceptableOrUnknown(
              data['staff_notes']!, _staffNotesMeta));
    }
    if (data.containsKey('confirmation_method')) {
      context.handle(
          _confirmationMethodMeta,
          confirmationMethod.isAcceptableOrUnknown(
              data['confirmation_method']!, _confirmationMethodMeta));
    }
    if (data.containsKey('confirmed_at')) {
      context.handle(
          _confirmedAtMeta,
          confirmedAt.isAcceptableOrUnknown(
              data['confirmed_at']!, _confirmedAtMeta));
    }
    if (data.containsKey('confirmed_by')) {
      context.handle(
          _confirmedByMeta,
          confirmedBy.isAcceptableOrUnknown(
              data['confirmed_by']!, _confirmedByMeta));
    }
    if (data.containsKey('reminder_sent_at')) {
      context.handle(
          _reminderSentAtMeta,
          reminderSentAt.isAcceptableOrUnknown(
              data['reminder_sent_at']!, _reminderSentAtMeta));
    }
    if (data.containsKey('actual_start_at')) {
      context.handle(
          _actualStartAtMeta,
          actualStartAt.isAcceptableOrUnknown(
              data['actual_start_at']!, _actualStartAtMeta));
    }
    if (data.containsKey('actual_end_at')) {
      context.handle(
          _actualEndAtMeta,
          actualEndAt.isAcceptableOrUnknown(
              data['actual_end_at']!, _actualEndAtMeta));
    }
    if (data.containsKey('cancellation_reason')) {
      context.handle(
          _cancellationReasonMeta,
          cancellationReason.isAcceptableOrUnknown(
              data['cancellation_reason']!, _cancellationReasonMeta));
    }
    if (data.containsKey('cancelled_at')) {
      context.handle(
          _cancelledAtMeta,
          cancelledAt.isAcceptableOrUnknown(
              data['cancelled_at']!, _cancelledAtMeta));
    }
    if (data.containsKey('cancelled_by')) {
      context.handle(
          _cancelledByMeta,
          cancelledBy.isAcceptableOrUnknown(
              data['cancelled_by']!, _cancelledByMeta));
    }
    if (data.containsKey('total_price')) {
      context.handle(
          _totalPriceMeta,
          totalPrice.isAcceptableOrUnknown(
              data['total_price']!, _totalPriceMeta));
    }
    if (data.containsKey('payment_status')) {
      context.handle(
          _paymentStatusMeta,
          paymentStatus.isAcceptableOrUnknown(
              data['payment_status']!, _paymentStatusMeta));
    }
    if (data.containsKey('recurring_id')) {
      context.handle(
          _recurringIdMeta,
          recurringId.isAcceptableOrUnknown(
              data['recurring_id']!, _recurringIdMeta));
    }
    if (data.containsKey('special_requirements')) {
      context.handle(
          _specialRequirementsMeta,
          specialRequirements.isAcceptableOrUnknown(
              data['special_requirements']!, _specialRequirementsMeta));
    }
    if (data.containsKey('transportation')) {
      context.handle(
          _transportationMeta,
          transportation.isAcceptableOrUnknown(
              data['transportation']!, _transportationMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    if (data.containsKey('deleted_at')) {
      context.handle(_deletedAtMeta,
          deletedAt.isAcceptableOrUnknown(data['deleted_at']!, _deletedAtMeta));
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  Appointment map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return Appointment(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      clientId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}client_id'])!,
      staffId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_id'])!,
      scheduledAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}scheduled_at'])!,
      durationMinutes: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}duration_minutes'])!,
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      appointmentType: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}appointment_type'])!,
      clientNotes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}client_notes']),
      staffNotes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_notes']),
      confirmationMethod: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}confirmation_method']),
      confirmedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}confirmed_at']),
      confirmedBy: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}confirmed_by']),
      reminderSentAt: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}reminder_sent_at']),
      actualStartAt: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}actual_start_at']),
      actualEndAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}actual_end_at']),
      cancellationReason: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}cancellation_reason']),
      cancelledAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}cancelled_at']),
      cancelledBy: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}cancelled_by']),
      totalPrice: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}total_price'])!,
      paymentStatus: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}payment_status'])!,
      recurringId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}recurring_id']),
      specialRequirements: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}special_requirements']),
      transportation: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}transportation']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
      deletedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}deleted_at']),
    );
  }

  @override
  $AppointmentsTable createAlias(String alias) {
    return $AppointmentsTable(attachedDatabase, alias);
  }
}

class Appointment extends DataClass implements Insertable<Appointment> {
  /// Unique appointment identifier
  final String id;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Client reference
  final String clientId;

  /// Staff member assigned to appointment
  final String staffId;

  /// Scheduled date and time
  final DateTime scheduledAt;

  /// Duration in minutes
  final int durationMinutes;

  /// Appointment status: scheduled, confirmed, in_progress, completed, cancelled, no_show
  final String status;

  /// Appointment type: regular, walk_in, consultation
  final String appointmentType;

  /// Special notes or requests from client
  final String? clientNotes;

  /// Internal staff notes
  final String? staffNotes;

  /// Confirmation method: phone, email, line, in_person
  final String? confirmationMethod;

  /// When appointment was confirmed
  final DateTime? confirmedAt;

  /// Who confirmed the appointment
  final String? confirmedBy;

  /// Reminder sent timestamp
  final DateTime? reminderSentAt;

  /// Actual start time (for tracking)
  final DateTime? actualStartAt;

  /// Actual end time (for tracking)
  final DateTime? actualEndAt;

  /// Cancellation reason
  final String? cancellationReason;

  /// When appointment was cancelled
  final DateTime? cancelledAt;

  /// Who cancelled the appointment
  final String? cancelledBy;

  /// Total price for services
  final double totalPrice;

  /// Payment status: pending, partial, completed
  final String paymentStatus;

  /// Recurring appointment ID if part of series
  final String? recurringId;

  /// Special requirements or allergies
  final String? specialRequirements;

  /// Transportation method (for scheduling buffer)
  final String? transportation;

  /// When appointment was created
  final DateTime createdAt;

  /// When appointment was last updated
  final DateTime updatedAt;

  /// Soft delete timestamp
  final DateTime? deletedAt;
  const Appointment(
      {required this.id,
      required this.salonId,
      required this.clientId,
      required this.staffId,
      required this.scheduledAt,
      required this.durationMinutes,
      required this.status,
      required this.appointmentType,
      this.clientNotes,
      this.staffNotes,
      this.confirmationMethod,
      this.confirmedAt,
      this.confirmedBy,
      this.reminderSentAt,
      this.actualStartAt,
      this.actualEndAt,
      this.cancellationReason,
      this.cancelledAt,
      this.cancelledBy,
      required this.totalPrice,
      required this.paymentStatus,
      this.recurringId,
      this.specialRequirements,
      this.transportation,
      required this.createdAt,
      required this.updatedAt,
      this.deletedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['salon_id'] = Variable<String>(salonId);
    map['client_id'] = Variable<String>(clientId);
    map['staff_id'] = Variable<String>(staffId);
    map['scheduled_at'] = Variable<DateTime>(scheduledAt);
    map['duration_minutes'] = Variable<int>(durationMinutes);
    map['status'] = Variable<String>(status);
    map['appointment_type'] = Variable<String>(appointmentType);
    if (!nullToAbsent || clientNotes != null) {
      map['client_notes'] = Variable<String>(clientNotes);
    }
    if (!nullToAbsent || staffNotes != null) {
      map['staff_notes'] = Variable<String>(staffNotes);
    }
    if (!nullToAbsent || confirmationMethod != null) {
      map['confirmation_method'] = Variable<String>(confirmationMethod);
    }
    if (!nullToAbsent || confirmedAt != null) {
      map['confirmed_at'] = Variable<DateTime>(confirmedAt);
    }
    if (!nullToAbsent || confirmedBy != null) {
      map['confirmed_by'] = Variable<String>(confirmedBy);
    }
    if (!nullToAbsent || reminderSentAt != null) {
      map['reminder_sent_at'] = Variable<DateTime>(reminderSentAt);
    }
    if (!nullToAbsent || actualStartAt != null) {
      map['actual_start_at'] = Variable<DateTime>(actualStartAt);
    }
    if (!nullToAbsent || actualEndAt != null) {
      map['actual_end_at'] = Variable<DateTime>(actualEndAt);
    }
    if (!nullToAbsent || cancellationReason != null) {
      map['cancellation_reason'] = Variable<String>(cancellationReason);
    }
    if (!nullToAbsent || cancelledAt != null) {
      map['cancelled_at'] = Variable<DateTime>(cancelledAt);
    }
    if (!nullToAbsent || cancelledBy != null) {
      map['cancelled_by'] = Variable<String>(cancelledBy);
    }
    map['total_price'] = Variable<double>(totalPrice);
    map['payment_status'] = Variable<String>(paymentStatus);
    if (!nullToAbsent || recurringId != null) {
      map['recurring_id'] = Variable<String>(recurringId);
    }
    if (!nullToAbsent || specialRequirements != null) {
      map['special_requirements'] = Variable<String>(specialRequirements);
    }
    if (!nullToAbsent || transportation != null) {
      map['transportation'] = Variable<String>(transportation);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    if (!nullToAbsent || deletedAt != null) {
      map['deleted_at'] = Variable<DateTime>(deletedAt);
    }
    return map;
  }

  AppointmentsCompanion toCompanion(bool nullToAbsent) {
    return AppointmentsCompanion(
      id: Value(id),
      salonId: Value(salonId),
      clientId: Value(clientId),
      staffId: Value(staffId),
      scheduledAt: Value(scheduledAt),
      durationMinutes: Value(durationMinutes),
      status: Value(status),
      appointmentType: Value(appointmentType),
      clientNotes: clientNotes == null && nullToAbsent
          ? const Value.absent()
          : Value(clientNotes),
      staffNotes: staffNotes == null && nullToAbsent
          ? const Value.absent()
          : Value(staffNotes),
      confirmationMethod: confirmationMethod == null && nullToAbsent
          ? const Value.absent()
          : Value(confirmationMethod),
      confirmedAt: confirmedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(confirmedAt),
      confirmedBy: confirmedBy == null && nullToAbsent
          ? const Value.absent()
          : Value(confirmedBy),
      reminderSentAt: reminderSentAt == null && nullToAbsent
          ? const Value.absent()
          : Value(reminderSentAt),
      actualStartAt: actualStartAt == null && nullToAbsent
          ? const Value.absent()
          : Value(actualStartAt),
      actualEndAt: actualEndAt == null && nullToAbsent
          ? const Value.absent()
          : Value(actualEndAt),
      cancellationReason: cancellationReason == null && nullToAbsent
          ? const Value.absent()
          : Value(cancellationReason),
      cancelledAt: cancelledAt == null && nullToAbsent
          ? const Value.absent()
          : Value(cancelledAt),
      cancelledBy: cancelledBy == null && nullToAbsent
          ? const Value.absent()
          : Value(cancelledBy),
      totalPrice: Value(totalPrice),
      paymentStatus: Value(paymentStatus),
      recurringId: recurringId == null && nullToAbsent
          ? const Value.absent()
          : Value(recurringId),
      specialRequirements: specialRequirements == null && nullToAbsent
          ? const Value.absent()
          : Value(specialRequirements),
      transportation: transportation == null && nullToAbsent
          ? const Value.absent()
          : Value(transportation),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
      deletedAt: deletedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(deletedAt),
    );
  }

  factory Appointment.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return Appointment(
      id: serializer.fromJson<String>(json['id']),
      salonId: serializer.fromJson<String>(json['salonId']),
      clientId: serializer.fromJson<String>(json['clientId']),
      staffId: serializer.fromJson<String>(json['staffId']),
      scheduledAt: serializer.fromJson<DateTime>(json['scheduledAt']),
      durationMinutes: serializer.fromJson<int>(json['durationMinutes']),
      status: serializer.fromJson<String>(json['status']),
      appointmentType: serializer.fromJson<String>(json['appointmentType']),
      clientNotes: serializer.fromJson<String?>(json['clientNotes']),
      staffNotes: serializer.fromJson<String?>(json['staffNotes']),
      confirmationMethod:
          serializer.fromJson<String?>(json['confirmationMethod']),
      confirmedAt: serializer.fromJson<DateTime?>(json['confirmedAt']),
      confirmedBy: serializer.fromJson<String?>(json['confirmedBy']),
      reminderSentAt: serializer.fromJson<DateTime?>(json['reminderSentAt']),
      actualStartAt: serializer.fromJson<DateTime?>(json['actualStartAt']),
      actualEndAt: serializer.fromJson<DateTime?>(json['actualEndAt']),
      cancellationReason:
          serializer.fromJson<String?>(json['cancellationReason']),
      cancelledAt: serializer.fromJson<DateTime?>(json['cancelledAt']),
      cancelledBy: serializer.fromJson<String?>(json['cancelledBy']),
      totalPrice: serializer.fromJson<double>(json['totalPrice']),
      paymentStatus: serializer.fromJson<String>(json['paymentStatus']),
      recurringId: serializer.fromJson<String?>(json['recurringId']),
      specialRequirements:
          serializer.fromJson<String?>(json['specialRequirements']),
      transportation: serializer.fromJson<String?>(json['transportation']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
      deletedAt: serializer.fromJson<DateTime?>(json['deletedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'salonId': serializer.toJson<String>(salonId),
      'clientId': serializer.toJson<String>(clientId),
      'staffId': serializer.toJson<String>(staffId),
      'scheduledAt': serializer.toJson<DateTime>(scheduledAt),
      'durationMinutes': serializer.toJson<int>(durationMinutes),
      'status': serializer.toJson<String>(status),
      'appointmentType': serializer.toJson<String>(appointmentType),
      'clientNotes': serializer.toJson<String?>(clientNotes),
      'staffNotes': serializer.toJson<String?>(staffNotes),
      'confirmationMethod': serializer.toJson<String?>(confirmationMethod),
      'confirmedAt': serializer.toJson<DateTime?>(confirmedAt),
      'confirmedBy': serializer.toJson<String?>(confirmedBy),
      'reminderSentAt': serializer.toJson<DateTime?>(reminderSentAt),
      'actualStartAt': serializer.toJson<DateTime?>(actualStartAt),
      'actualEndAt': serializer.toJson<DateTime?>(actualEndAt),
      'cancellationReason': serializer.toJson<String?>(cancellationReason),
      'cancelledAt': serializer.toJson<DateTime?>(cancelledAt),
      'cancelledBy': serializer.toJson<String?>(cancelledBy),
      'totalPrice': serializer.toJson<double>(totalPrice),
      'paymentStatus': serializer.toJson<String>(paymentStatus),
      'recurringId': serializer.toJson<String?>(recurringId),
      'specialRequirements': serializer.toJson<String?>(specialRequirements),
      'transportation': serializer.toJson<String?>(transportation),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
      'deletedAt': serializer.toJson<DateTime?>(deletedAt),
    };
  }

  Appointment copyWith(
          {String? id,
          String? salonId,
          String? clientId,
          String? staffId,
          DateTime? scheduledAt,
          int? durationMinutes,
          String? status,
          String? appointmentType,
          Value<String?> clientNotes = const Value.absent(),
          Value<String?> staffNotes = const Value.absent(),
          Value<String?> confirmationMethod = const Value.absent(),
          Value<DateTime?> confirmedAt = const Value.absent(),
          Value<String?> confirmedBy = const Value.absent(),
          Value<DateTime?> reminderSentAt = const Value.absent(),
          Value<DateTime?> actualStartAt = const Value.absent(),
          Value<DateTime?> actualEndAt = const Value.absent(),
          Value<String?> cancellationReason = const Value.absent(),
          Value<DateTime?> cancelledAt = const Value.absent(),
          Value<String?> cancelledBy = const Value.absent(),
          double? totalPrice,
          String? paymentStatus,
          Value<String?> recurringId = const Value.absent(),
          Value<String?> specialRequirements = const Value.absent(),
          Value<String?> transportation = const Value.absent(),
          DateTime? createdAt,
          DateTime? updatedAt,
          Value<DateTime?> deletedAt = const Value.absent()}) =>
      Appointment(
        id: id ?? this.id,
        salonId: salonId ?? this.salonId,
        clientId: clientId ?? this.clientId,
        staffId: staffId ?? this.staffId,
        scheduledAt: scheduledAt ?? this.scheduledAt,
        durationMinutes: durationMinutes ?? this.durationMinutes,
        status: status ?? this.status,
        appointmentType: appointmentType ?? this.appointmentType,
        clientNotes: clientNotes.present ? clientNotes.value : this.clientNotes,
        staffNotes: staffNotes.present ? staffNotes.value : this.staffNotes,
        confirmationMethod: confirmationMethod.present
            ? confirmationMethod.value
            : this.confirmationMethod,
        confirmedAt: confirmedAt.present ? confirmedAt.value : this.confirmedAt,
        confirmedBy: confirmedBy.present ? confirmedBy.value : this.confirmedBy,
        reminderSentAt:
            reminderSentAt.present ? reminderSentAt.value : this.reminderSentAt,
        actualStartAt:
            actualStartAt.present ? actualStartAt.value : this.actualStartAt,
        actualEndAt: actualEndAt.present ? actualEndAt.value : this.actualEndAt,
        cancellationReason: cancellationReason.present
            ? cancellationReason.value
            : this.cancellationReason,
        cancelledAt: cancelledAt.present ? cancelledAt.value : this.cancelledAt,
        cancelledBy: cancelledBy.present ? cancelledBy.value : this.cancelledBy,
        totalPrice: totalPrice ?? this.totalPrice,
        paymentStatus: paymentStatus ?? this.paymentStatus,
        recurringId: recurringId.present ? recurringId.value : this.recurringId,
        specialRequirements: specialRequirements.present
            ? specialRequirements.value
            : this.specialRequirements,
        transportation:
            transportation.present ? transportation.value : this.transportation,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
        deletedAt: deletedAt.present ? deletedAt.value : this.deletedAt,
      );
  Appointment copyWithCompanion(AppointmentsCompanion data) {
    return Appointment(
      id: data.id.present ? data.id.value : this.id,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      clientId: data.clientId.present ? data.clientId.value : this.clientId,
      staffId: data.staffId.present ? data.staffId.value : this.staffId,
      scheduledAt:
          data.scheduledAt.present ? data.scheduledAt.value : this.scheduledAt,
      durationMinutes: data.durationMinutes.present
          ? data.durationMinutes.value
          : this.durationMinutes,
      status: data.status.present ? data.status.value : this.status,
      appointmentType: data.appointmentType.present
          ? data.appointmentType.value
          : this.appointmentType,
      clientNotes:
          data.clientNotes.present ? data.clientNotes.value : this.clientNotes,
      staffNotes:
          data.staffNotes.present ? data.staffNotes.value : this.staffNotes,
      confirmationMethod: data.confirmationMethod.present
          ? data.confirmationMethod.value
          : this.confirmationMethod,
      confirmedAt:
          data.confirmedAt.present ? data.confirmedAt.value : this.confirmedAt,
      confirmedBy:
          data.confirmedBy.present ? data.confirmedBy.value : this.confirmedBy,
      reminderSentAt: data.reminderSentAt.present
          ? data.reminderSentAt.value
          : this.reminderSentAt,
      actualStartAt: data.actualStartAt.present
          ? data.actualStartAt.value
          : this.actualStartAt,
      actualEndAt:
          data.actualEndAt.present ? data.actualEndAt.value : this.actualEndAt,
      cancellationReason: data.cancellationReason.present
          ? data.cancellationReason.value
          : this.cancellationReason,
      cancelledAt:
          data.cancelledAt.present ? data.cancelledAt.value : this.cancelledAt,
      cancelledBy:
          data.cancelledBy.present ? data.cancelledBy.value : this.cancelledBy,
      totalPrice:
          data.totalPrice.present ? data.totalPrice.value : this.totalPrice,
      paymentStatus: data.paymentStatus.present
          ? data.paymentStatus.value
          : this.paymentStatus,
      recurringId:
          data.recurringId.present ? data.recurringId.value : this.recurringId,
      specialRequirements: data.specialRequirements.present
          ? data.specialRequirements.value
          : this.specialRequirements,
      transportation: data.transportation.present
          ? data.transportation.value
          : this.transportation,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
      deletedAt: data.deletedAt.present ? data.deletedAt.value : this.deletedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('Appointment(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('clientId: $clientId, ')
          ..write('staffId: $staffId, ')
          ..write('scheduledAt: $scheduledAt, ')
          ..write('durationMinutes: $durationMinutes, ')
          ..write('status: $status, ')
          ..write('appointmentType: $appointmentType, ')
          ..write('clientNotes: $clientNotes, ')
          ..write('staffNotes: $staffNotes, ')
          ..write('confirmationMethod: $confirmationMethod, ')
          ..write('confirmedAt: $confirmedAt, ')
          ..write('confirmedBy: $confirmedBy, ')
          ..write('reminderSentAt: $reminderSentAt, ')
          ..write('actualStartAt: $actualStartAt, ')
          ..write('actualEndAt: $actualEndAt, ')
          ..write('cancellationReason: $cancellationReason, ')
          ..write('cancelledAt: $cancelledAt, ')
          ..write('cancelledBy: $cancelledBy, ')
          ..write('totalPrice: $totalPrice, ')
          ..write('paymentStatus: $paymentStatus, ')
          ..write('recurringId: $recurringId, ')
          ..write('specialRequirements: $specialRequirements, ')
          ..write('transportation: $transportation, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hashAll([
        id,
        salonId,
        clientId,
        staffId,
        scheduledAt,
        durationMinutes,
        status,
        appointmentType,
        clientNotes,
        staffNotes,
        confirmationMethod,
        confirmedAt,
        confirmedBy,
        reminderSentAt,
        actualStartAt,
        actualEndAt,
        cancellationReason,
        cancelledAt,
        cancelledBy,
        totalPrice,
        paymentStatus,
        recurringId,
        specialRequirements,
        transportation,
        createdAt,
        updatedAt,
        deletedAt
      ]);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is Appointment &&
          other.id == this.id &&
          other.salonId == this.salonId &&
          other.clientId == this.clientId &&
          other.staffId == this.staffId &&
          other.scheduledAt == this.scheduledAt &&
          other.durationMinutes == this.durationMinutes &&
          other.status == this.status &&
          other.appointmentType == this.appointmentType &&
          other.clientNotes == this.clientNotes &&
          other.staffNotes == this.staffNotes &&
          other.confirmationMethod == this.confirmationMethod &&
          other.confirmedAt == this.confirmedAt &&
          other.confirmedBy == this.confirmedBy &&
          other.reminderSentAt == this.reminderSentAt &&
          other.actualStartAt == this.actualStartAt &&
          other.actualEndAt == this.actualEndAt &&
          other.cancellationReason == this.cancellationReason &&
          other.cancelledAt == this.cancelledAt &&
          other.cancelledBy == this.cancelledBy &&
          other.totalPrice == this.totalPrice &&
          other.paymentStatus == this.paymentStatus &&
          other.recurringId == this.recurringId &&
          other.specialRequirements == this.specialRequirements &&
          other.transportation == this.transportation &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt &&
          other.deletedAt == this.deletedAt);
}

class AppointmentsCompanion extends UpdateCompanion<Appointment> {
  final Value<String> id;
  final Value<String> salonId;
  final Value<String> clientId;
  final Value<String> staffId;
  final Value<DateTime> scheduledAt;
  final Value<int> durationMinutes;
  final Value<String> status;
  final Value<String> appointmentType;
  final Value<String?> clientNotes;
  final Value<String?> staffNotes;
  final Value<String?> confirmationMethod;
  final Value<DateTime?> confirmedAt;
  final Value<String?> confirmedBy;
  final Value<DateTime?> reminderSentAt;
  final Value<DateTime?> actualStartAt;
  final Value<DateTime?> actualEndAt;
  final Value<String?> cancellationReason;
  final Value<DateTime?> cancelledAt;
  final Value<String?> cancelledBy;
  final Value<double> totalPrice;
  final Value<String> paymentStatus;
  final Value<String?> recurringId;
  final Value<String?> specialRequirements;
  final Value<String?> transportation;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<DateTime?> deletedAt;
  final Value<int> rowid;
  const AppointmentsCompanion({
    this.id = const Value.absent(),
    this.salonId = const Value.absent(),
    this.clientId = const Value.absent(),
    this.staffId = const Value.absent(),
    this.scheduledAt = const Value.absent(),
    this.durationMinutes = const Value.absent(),
    this.status = const Value.absent(),
    this.appointmentType = const Value.absent(),
    this.clientNotes = const Value.absent(),
    this.staffNotes = const Value.absent(),
    this.confirmationMethod = const Value.absent(),
    this.confirmedAt = const Value.absent(),
    this.confirmedBy = const Value.absent(),
    this.reminderSentAt = const Value.absent(),
    this.actualStartAt = const Value.absent(),
    this.actualEndAt = const Value.absent(),
    this.cancellationReason = const Value.absent(),
    this.cancelledAt = const Value.absent(),
    this.cancelledBy = const Value.absent(),
    this.totalPrice = const Value.absent(),
    this.paymentStatus = const Value.absent(),
    this.recurringId = const Value.absent(),
    this.specialRequirements = const Value.absent(),
    this.transportation = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  AppointmentsCompanion.insert({
    required String id,
    required String salonId,
    required String clientId,
    required String staffId,
    required DateTime scheduledAt,
    required int durationMinutes,
    this.status = const Value.absent(),
    this.appointmentType = const Value.absent(),
    this.clientNotes = const Value.absent(),
    this.staffNotes = const Value.absent(),
    this.confirmationMethod = const Value.absent(),
    this.confirmedAt = const Value.absent(),
    this.confirmedBy = const Value.absent(),
    this.reminderSentAt = const Value.absent(),
    this.actualStartAt = const Value.absent(),
    this.actualEndAt = const Value.absent(),
    this.cancellationReason = const Value.absent(),
    this.cancelledAt = const Value.absent(),
    this.cancelledBy = const Value.absent(),
    this.totalPrice = const Value.absent(),
    this.paymentStatus = const Value.absent(),
    this.recurringId = const Value.absent(),
    this.specialRequirements = const Value.absent(),
    this.transportation = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        salonId = Value(salonId),
        clientId = Value(clientId),
        staffId = Value(staffId),
        scheduledAt = Value(scheduledAt),
        durationMinutes = Value(durationMinutes),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<Appointment> custom({
    Expression<String>? id,
    Expression<String>? salonId,
    Expression<String>? clientId,
    Expression<String>? staffId,
    Expression<DateTime>? scheduledAt,
    Expression<int>? durationMinutes,
    Expression<String>? status,
    Expression<String>? appointmentType,
    Expression<String>? clientNotes,
    Expression<String>? staffNotes,
    Expression<String>? confirmationMethod,
    Expression<DateTime>? confirmedAt,
    Expression<String>? confirmedBy,
    Expression<DateTime>? reminderSentAt,
    Expression<DateTime>? actualStartAt,
    Expression<DateTime>? actualEndAt,
    Expression<String>? cancellationReason,
    Expression<DateTime>? cancelledAt,
    Expression<String>? cancelledBy,
    Expression<double>? totalPrice,
    Expression<String>? paymentStatus,
    Expression<String>? recurringId,
    Expression<String>? specialRequirements,
    Expression<String>? transportation,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<DateTime>? deletedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (salonId != null) 'salon_id': salonId,
      if (clientId != null) 'client_id': clientId,
      if (staffId != null) 'staff_id': staffId,
      if (scheduledAt != null) 'scheduled_at': scheduledAt,
      if (durationMinutes != null) 'duration_minutes': durationMinutes,
      if (status != null) 'status': status,
      if (appointmentType != null) 'appointment_type': appointmentType,
      if (clientNotes != null) 'client_notes': clientNotes,
      if (staffNotes != null) 'staff_notes': staffNotes,
      if (confirmationMethod != null) 'confirmation_method': confirmationMethod,
      if (confirmedAt != null) 'confirmed_at': confirmedAt,
      if (confirmedBy != null) 'confirmed_by': confirmedBy,
      if (reminderSentAt != null) 'reminder_sent_at': reminderSentAt,
      if (actualStartAt != null) 'actual_start_at': actualStartAt,
      if (actualEndAt != null) 'actual_end_at': actualEndAt,
      if (cancellationReason != null) 'cancellation_reason': cancellationReason,
      if (cancelledAt != null) 'cancelled_at': cancelledAt,
      if (cancelledBy != null) 'cancelled_by': cancelledBy,
      if (totalPrice != null) 'total_price': totalPrice,
      if (paymentStatus != null) 'payment_status': paymentStatus,
      if (recurringId != null) 'recurring_id': recurringId,
      if (specialRequirements != null)
        'special_requirements': specialRequirements,
      if (transportation != null) 'transportation': transportation,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (deletedAt != null) 'deleted_at': deletedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  AppointmentsCompanion copyWith(
      {Value<String>? id,
      Value<String>? salonId,
      Value<String>? clientId,
      Value<String>? staffId,
      Value<DateTime>? scheduledAt,
      Value<int>? durationMinutes,
      Value<String>? status,
      Value<String>? appointmentType,
      Value<String?>? clientNotes,
      Value<String?>? staffNotes,
      Value<String?>? confirmationMethod,
      Value<DateTime?>? confirmedAt,
      Value<String?>? confirmedBy,
      Value<DateTime?>? reminderSentAt,
      Value<DateTime?>? actualStartAt,
      Value<DateTime?>? actualEndAt,
      Value<String?>? cancellationReason,
      Value<DateTime?>? cancelledAt,
      Value<String?>? cancelledBy,
      Value<double>? totalPrice,
      Value<String>? paymentStatus,
      Value<String?>? recurringId,
      Value<String?>? specialRequirements,
      Value<String?>? transportation,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<DateTime?>? deletedAt,
      Value<int>? rowid}) {
    return AppointmentsCompanion(
      id: id ?? this.id,
      salonId: salonId ?? this.salonId,
      clientId: clientId ?? this.clientId,
      staffId: staffId ?? this.staffId,
      scheduledAt: scheduledAt ?? this.scheduledAt,
      durationMinutes: durationMinutes ?? this.durationMinutes,
      status: status ?? this.status,
      appointmentType: appointmentType ?? this.appointmentType,
      clientNotes: clientNotes ?? this.clientNotes,
      staffNotes: staffNotes ?? this.staffNotes,
      confirmationMethod: confirmationMethod ?? this.confirmationMethod,
      confirmedAt: confirmedAt ?? this.confirmedAt,
      confirmedBy: confirmedBy ?? this.confirmedBy,
      reminderSentAt: reminderSentAt ?? this.reminderSentAt,
      actualStartAt: actualStartAt ?? this.actualStartAt,
      actualEndAt: actualEndAt ?? this.actualEndAt,
      cancellationReason: cancellationReason ?? this.cancellationReason,
      cancelledAt: cancelledAt ?? this.cancelledAt,
      cancelledBy: cancelledBy ?? this.cancelledBy,
      totalPrice: totalPrice ?? this.totalPrice,
      paymentStatus: paymentStatus ?? this.paymentStatus,
      recurringId: recurringId ?? this.recurringId,
      specialRequirements: specialRequirements ?? this.specialRequirements,
      transportation: transportation ?? this.transportation,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      deletedAt: deletedAt ?? this.deletedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (clientId.present) {
      map['client_id'] = Variable<String>(clientId.value);
    }
    if (staffId.present) {
      map['staff_id'] = Variable<String>(staffId.value);
    }
    if (scheduledAt.present) {
      map['scheduled_at'] = Variable<DateTime>(scheduledAt.value);
    }
    if (durationMinutes.present) {
      map['duration_minutes'] = Variable<int>(durationMinutes.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (appointmentType.present) {
      map['appointment_type'] = Variable<String>(appointmentType.value);
    }
    if (clientNotes.present) {
      map['client_notes'] = Variable<String>(clientNotes.value);
    }
    if (staffNotes.present) {
      map['staff_notes'] = Variable<String>(staffNotes.value);
    }
    if (confirmationMethod.present) {
      map['confirmation_method'] = Variable<String>(confirmationMethod.value);
    }
    if (confirmedAt.present) {
      map['confirmed_at'] = Variable<DateTime>(confirmedAt.value);
    }
    if (confirmedBy.present) {
      map['confirmed_by'] = Variable<String>(confirmedBy.value);
    }
    if (reminderSentAt.present) {
      map['reminder_sent_at'] = Variable<DateTime>(reminderSentAt.value);
    }
    if (actualStartAt.present) {
      map['actual_start_at'] = Variable<DateTime>(actualStartAt.value);
    }
    if (actualEndAt.present) {
      map['actual_end_at'] = Variable<DateTime>(actualEndAt.value);
    }
    if (cancellationReason.present) {
      map['cancellation_reason'] = Variable<String>(cancellationReason.value);
    }
    if (cancelledAt.present) {
      map['cancelled_at'] = Variable<DateTime>(cancelledAt.value);
    }
    if (cancelledBy.present) {
      map['cancelled_by'] = Variable<String>(cancelledBy.value);
    }
    if (totalPrice.present) {
      map['total_price'] = Variable<double>(totalPrice.value);
    }
    if (paymentStatus.present) {
      map['payment_status'] = Variable<String>(paymentStatus.value);
    }
    if (recurringId.present) {
      map['recurring_id'] = Variable<String>(recurringId.value);
    }
    if (specialRequirements.present) {
      map['special_requirements'] = Variable<String>(specialRequirements.value);
    }
    if (transportation.present) {
      map['transportation'] = Variable<String>(transportation.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (deletedAt.present) {
      map['deleted_at'] = Variable<DateTime>(deletedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('AppointmentsCompanion(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('clientId: $clientId, ')
          ..write('staffId: $staffId, ')
          ..write('scheduledAt: $scheduledAt, ')
          ..write('durationMinutes: $durationMinutes, ')
          ..write('status: $status, ')
          ..write('appointmentType: $appointmentType, ')
          ..write('clientNotes: $clientNotes, ')
          ..write('staffNotes: $staffNotes, ')
          ..write('confirmationMethod: $confirmationMethod, ')
          ..write('confirmedAt: $confirmedAt, ')
          ..write('confirmedBy: $confirmedBy, ')
          ..write('reminderSentAt: $reminderSentAt, ')
          ..write('actualStartAt: $actualStartAt, ')
          ..write('actualEndAt: $actualEndAt, ')
          ..write('cancellationReason: $cancellationReason, ')
          ..write('cancelledAt: $cancelledAt, ')
          ..write('cancelledBy: $cancelledBy, ')
          ..write('totalPrice: $totalPrice, ')
          ..write('paymentStatus: $paymentStatus, ')
          ..write('recurringId: $recurringId, ')
          ..write('specialRequirements: $specialRequirements, ')
          ..write('transportation: $transportation, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $ServiceCategoriesTable extends ServiceCategories
    with TableInfo<$ServiceCategoriesTable, ServiceCategory> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $ServiceCategoriesTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _nameMeta = const VerificationMeta('name');
  @override
  late final GeneratedColumn<String> name = GeneratedColumn<String>(
      'name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _nameEnMeta = const VerificationMeta('nameEn');
  @override
  late final GeneratedColumn<String> nameEn = GeneratedColumn<String>(
      'name_en', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _descriptionMeta =
      const VerificationMeta('description');
  @override
  late final GeneratedColumn<String> description = GeneratedColumn<String>(
      'description', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _colorCodeMeta =
      const VerificationMeta('colorCode');
  @override
  late final GeneratedColumn<String> colorCode = GeneratedColumn<String>(
      'color_code', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _sortOrderMeta =
      const VerificationMeta('sortOrder');
  @override
  late final GeneratedColumn<int> sortOrder = GeneratedColumn<int>(
      'sort_order', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('active'));
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        name,
        nameEn,
        description,
        colorCode,
        sortOrder,
        status,
        createdAt,
        updatedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'service_categories';
  @override
  VerificationContext validateIntegrity(Insertable<ServiceCategory> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('name')) {
      context.handle(
          _nameMeta, name.isAcceptableOrUnknown(data['name']!, _nameMeta));
    } else if (isInserting) {
      context.missing(_nameMeta);
    }
    if (data.containsKey('name_en')) {
      context.handle(_nameEnMeta,
          nameEn.isAcceptableOrUnknown(data['name_en']!, _nameEnMeta));
    }
    if (data.containsKey('description')) {
      context.handle(
          _descriptionMeta,
          description.isAcceptableOrUnknown(
              data['description']!, _descriptionMeta));
    }
    if (data.containsKey('color_code')) {
      context.handle(_colorCodeMeta,
          colorCode.isAcceptableOrUnknown(data['color_code']!, _colorCodeMeta));
    } else if (isInserting) {
      context.missing(_colorCodeMeta);
    }
    if (data.containsKey('sort_order')) {
      context.handle(_sortOrderMeta,
          sortOrder.isAcceptableOrUnknown(data['sort_order']!, _sortOrderMeta));
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  ServiceCategory map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return ServiceCategory(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      name: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}name'])!,
      nameEn: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}name_en']),
      description: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}description']),
      colorCode: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}color_code'])!,
      sortOrder: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}sort_order'])!,
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
    );
  }

  @override
  $ServiceCategoriesTable createAlias(String alias) {
    return $ServiceCategoriesTable(attachedDatabase, alias);
  }
}

class ServiceCategory extends DataClass implements Insertable<ServiceCategory> {
  /// Unique category identifier
  final String id;

  /// Category name in Japanese
  final String name;

  /// Category name in English
  final String? nameEn;

  /// Category description
  final String? description;

  /// Color code for display
  final String colorCode;

  /// Sort order in menus
  final int sortOrder;

  /// Category status: active, inactive
  final String status;

  /// When category was created
  final DateTime createdAt;

  /// When category was updated
  final DateTime updatedAt;
  const ServiceCategory(
      {required this.id,
      required this.name,
      this.nameEn,
      this.description,
      required this.colorCode,
      required this.sortOrder,
      required this.status,
      required this.createdAt,
      required this.updatedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['name'] = Variable<String>(name);
    if (!nullToAbsent || nameEn != null) {
      map['name_en'] = Variable<String>(nameEn);
    }
    if (!nullToAbsent || description != null) {
      map['description'] = Variable<String>(description);
    }
    map['color_code'] = Variable<String>(colorCode);
    map['sort_order'] = Variable<int>(sortOrder);
    map['status'] = Variable<String>(status);
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    return map;
  }

  ServiceCategoriesCompanion toCompanion(bool nullToAbsent) {
    return ServiceCategoriesCompanion(
      id: Value(id),
      name: Value(name),
      nameEn:
          nameEn == null && nullToAbsent ? const Value.absent() : Value(nameEn),
      description: description == null && nullToAbsent
          ? const Value.absent()
          : Value(description),
      colorCode: Value(colorCode),
      sortOrder: Value(sortOrder),
      status: Value(status),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
    );
  }

  factory ServiceCategory.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return ServiceCategory(
      id: serializer.fromJson<String>(json['id']),
      name: serializer.fromJson<String>(json['name']),
      nameEn: serializer.fromJson<String?>(json['nameEn']),
      description: serializer.fromJson<String?>(json['description']),
      colorCode: serializer.fromJson<String>(json['colorCode']),
      sortOrder: serializer.fromJson<int>(json['sortOrder']),
      status: serializer.fromJson<String>(json['status']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'name': serializer.toJson<String>(name),
      'nameEn': serializer.toJson<String?>(nameEn),
      'description': serializer.toJson<String?>(description),
      'colorCode': serializer.toJson<String>(colorCode),
      'sortOrder': serializer.toJson<int>(sortOrder),
      'status': serializer.toJson<String>(status),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
    };
  }

  ServiceCategory copyWith(
          {String? id,
          String? name,
          Value<String?> nameEn = const Value.absent(),
          Value<String?> description = const Value.absent(),
          String? colorCode,
          int? sortOrder,
          String? status,
          DateTime? createdAt,
          DateTime? updatedAt}) =>
      ServiceCategory(
        id: id ?? this.id,
        name: name ?? this.name,
        nameEn: nameEn.present ? nameEn.value : this.nameEn,
        description: description.present ? description.value : this.description,
        colorCode: colorCode ?? this.colorCode,
        sortOrder: sortOrder ?? this.sortOrder,
        status: status ?? this.status,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
      );
  ServiceCategory copyWithCompanion(ServiceCategoriesCompanion data) {
    return ServiceCategory(
      id: data.id.present ? data.id.value : this.id,
      name: data.name.present ? data.name.value : this.name,
      nameEn: data.nameEn.present ? data.nameEn.value : this.nameEn,
      description:
          data.description.present ? data.description.value : this.description,
      colorCode: data.colorCode.present ? data.colorCode.value : this.colorCode,
      sortOrder: data.sortOrder.present ? data.sortOrder.value : this.sortOrder,
      status: data.status.present ? data.status.value : this.status,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('ServiceCategory(')
          ..write('id: $id, ')
          ..write('name: $name, ')
          ..write('nameEn: $nameEn, ')
          ..write('description: $description, ')
          ..write('colorCode: $colorCode, ')
          ..write('sortOrder: $sortOrder, ')
          ..write('status: $status, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(id, name, nameEn, description, colorCode,
      sortOrder, status, createdAt, updatedAt);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is ServiceCategory &&
          other.id == this.id &&
          other.name == this.name &&
          other.nameEn == this.nameEn &&
          other.description == this.description &&
          other.colorCode == this.colorCode &&
          other.sortOrder == this.sortOrder &&
          other.status == this.status &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt);
}

class ServiceCategoriesCompanion extends UpdateCompanion<ServiceCategory> {
  final Value<String> id;
  final Value<String> name;
  final Value<String?> nameEn;
  final Value<String?> description;
  final Value<String> colorCode;
  final Value<int> sortOrder;
  final Value<String> status;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<int> rowid;
  const ServiceCategoriesCompanion({
    this.id = const Value.absent(),
    this.name = const Value.absent(),
    this.nameEn = const Value.absent(),
    this.description = const Value.absent(),
    this.colorCode = const Value.absent(),
    this.sortOrder = const Value.absent(),
    this.status = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  ServiceCategoriesCompanion.insert({
    required String id,
    required String name,
    this.nameEn = const Value.absent(),
    this.description = const Value.absent(),
    required String colorCode,
    this.sortOrder = const Value.absent(),
    this.status = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        name = Value(name),
        colorCode = Value(colorCode),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<ServiceCategory> custom({
    Expression<String>? id,
    Expression<String>? name,
    Expression<String>? nameEn,
    Expression<String>? description,
    Expression<String>? colorCode,
    Expression<int>? sortOrder,
    Expression<String>? status,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (name != null) 'name': name,
      if (nameEn != null) 'name_en': nameEn,
      if (description != null) 'description': description,
      if (colorCode != null) 'color_code': colorCode,
      if (sortOrder != null) 'sort_order': sortOrder,
      if (status != null) 'status': status,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  ServiceCategoriesCompanion copyWith(
      {Value<String>? id,
      Value<String>? name,
      Value<String?>? nameEn,
      Value<String?>? description,
      Value<String>? colorCode,
      Value<int>? sortOrder,
      Value<String>? status,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<int>? rowid}) {
    return ServiceCategoriesCompanion(
      id: id ?? this.id,
      name: name ?? this.name,
      nameEn: nameEn ?? this.nameEn,
      description: description ?? this.description,
      colorCode: colorCode ?? this.colorCode,
      sortOrder: sortOrder ?? this.sortOrder,
      status: status ?? this.status,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (name.present) {
      map['name'] = Variable<String>(name.value);
    }
    if (nameEn.present) {
      map['name_en'] = Variable<String>(nameEn.value);
    }
    if (description.present) {
      map['description'] = Variable<String>(description.value);
    }
    if (colorCode.present) {
      map['color_code'] = Variable<String>(colorCode.value);
    }
    if (sortOrder.present) {
      map['sort_order'] = Variable<int>(sortOrder.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('ServiceCategoriesCompanion(')
          ..write('id: $id, ')
          ..write('name: $name, ')
          ..write('nameEn: $nameEn, ')
          ..write('description: $description, ')
          ..write('colorCode: $colorCode, ')
          ..write('sortOrder: $sortOrder, ')
          ..write('status: $status, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $ServicesTable extends Services with TableInfo<$ServicesTable, Service> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $ServicesTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _categoryIdMeta =
      const VerificationMeta('categoryId');
  @override
  late final GeneratedColumn<String> categoryId = GeneratedColumn<String>(
      'category_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'REFERENCES service_categories (id)'));
  static const VerificationMeta _nameMeta = const VerificationMeta('name');
  @override
  late final GeneratedColumn<String> name = GeneratedColumn<String>(
      'name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _nameEnMeta = const VerificationMeta('nameEn');
  @override
  late final GeneratedColumn<String> nameEn = GeneratedColumn<String>(
      'name_en', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _descriptionMeta =
      const VerificationMeta('description');
  @override
  late final GeneratedColumn<String> description = GeneratedColumn<String>(
      'description', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _durationMinutesMeta =
      const VerificationMeta('durationMinutes');
  @override
  late final GeneratedColumn<int> durationMinutes = GeneratedColumn<int>(
      'duration_minutes', aliasedName, false,
      type: DriftSqlType.int, requiredDuringInsert: true);
  static const VerificationMeta _basePriceMeta =
      const VerificationMeta('basePrice');
  @override
  late final GeneratedColumn<double> basePrice = GeneratedColumn<double>(
      'base_price', aliasedName, false,
      type: DriftSqlType.double, requiredDuringInsert: true);
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('active'));
  static const VerificationMeta _colorCodeMeta =
      const VerificationMeta('colorCode');
  @override
  late final GeneratedColumn<String> colorCode = GeneratedColumn<String>(
      'color_code', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _sortOrderMeta =
      const VerificationMeta('sortOrder');
  @override
  late final GeneratedColumn<int> sortOrder = GeneratedColumn<int>(
      'sort_order', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _skillLevelMeta =
      const VerificationMeta('skillLevel');
  @override
  late final GeneratedColumn<int> skillLevel = GeneratedColumn<int>(
      'skill_level', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(1));
  static const VerificationMeta _bufferTimeMinutesMeta =
      const VerificationMeta('bufferTimeMinutes');
  @override
  late final GeneratedColumn<int> bufferTimeMinutes = GeneratedColumn<int>(
      'buffer_time_minutes', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _onlineBookingEnabledMeta =
      const VerificationMeta('onlineBookingEnabled');
  @override
  late final GeneratedColumn<bool> onlineBookingEnabled = GeneratedColumn<bool>(
      'online_booking_enabled', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'CHECK ("online_booking_enabled" IN (0, 1))'),
      defaultValue: const Constant(true));
  static const VerificationMeta _requiresConsultationMeta =
      const VerificationMeta('requiresConsultation');
  @override
  late final GeneratedColumn<bool> requiresConsultation = GeneratedColumn<bool>(
      'requires_consultation', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'CHECK ("requires_consultation" IN (0, 1))'),
      defaultValue: const Constant(false));
  static const VerificationMeta _ageRestrictionsMeta =
      const VerificationMeta('ageRestrictions');
  @override
  late final GeneratedColumn<String> ageRestrictions = GeneratedColumn<String>(
      'age_restrictions', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _genderRestrictionsMeta =
      const VerificationMeta('genderRestrictions');
  @override
  late final GeneratedColumn<String> genderRestrictions =
      GeneratedColumn<String>('gender_restrictions', aliasedName, false,
          type: DriftSqlType.string,
          requiredDuringInsert: false,
          defaultValue: const Constant('any'));
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        categoryId,
        name,
        nameEn,
        description,
        durationMinutes,
        basePrice,
        status,
        colorCode,
        sortOrder,
        skillLevel,
        bufferTimeMinutes,
        onlineBookingEnabled,
        requiresConsultation,
        ageRestrictions,
        genderRestrictions,
        createdAt,
        updatedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'services';
  @override
  VerificationContext validateIntegrity(Insertable<Service> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('category_id')) {
      context.handle(
          _categoryIdMeta,
          categoryId.isAcceptableOrUnknown(
              data['category_id']!, _categoryIdMeta));
    } else if (isInserting) {
      context.missing(_categoryIdMeta);
    }
    if (data.containsKey('name')) {
      context.handle(
          _nameMeta, name.isAcceptableOrUnknown(data['name']!, _nameMeta));
    } else if (isInserting) {
      context.missing(_nameMeta);
    }
    if (data.containsKey('name_en')) {
      context.handle(_nameEnMeta,
          nameEn.isAcceptableOrUnknown(data['name_en']!, _nameEnMeta));
    }
    if (data.containsKey('description')) {
      context.handle(
          _descriptionMeta,
          description.isAcceptableOrUnknown(
              data['description']!, _descriptionMeta));
    }
    if (data.containsKey('duration_minutes')) {
      context.handle(
          _durationMinutesMeta,
          durationMinutes.isAcceptableOrUnknown(
              data['duration_minutes']!, _durationMinutesMeta));
    } else if (isInserting) {
      context.missing(_durationMinutesMeta);
    }
    if (data.containsKey('base_price')) {
      context.handle(_basePriceMeta,
          basePrice.isAcceptableOrUnknown(data['base_price']!, _basePriceMeta));
    } else if (isInserting) {
      context.missing(_basePriceMeta);
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('color_code')) {
      context.handle(_colorCodeMeta,
          colorCode.isAcceptableOrUnknown(data['color_code']!, _colorCodeMeta));
    }
    if (data.containsKey('sort_order')) {
      context.handle(_sortOrderMeta,
          sortOrder.isAcceptableOrUnknown(data['sort_order']!, _sortOrderMeta));
    }
    if (data.containsKey('skill_level')) {
      context.handle(
          _skillLevelMeta,
          skillLevel.isAcceptableOrUnknown(
              data['skill_level']!, _skillLevelMeta));
    }
    if (data.containsKey('buffer_time_minutes')) {
      context.handle(
          _bufferTimeMinutesMeta,
          bufferTimeMinutes.isAcceptableOrUnknown(
              data['buffer_time_minutes']!, _bufferTimeMinutesMeta));
    }
    if (data.containsKey('online_booking_enabled')) {
      context.handle(
          _onlineBookingEnabledMeta,
          onlineBookingEnabled.isAcceptableOrUnknown(
              data['online_booking_enabled']!, _onlineBookingEnabledMeta));
    }
    if (data.containsKey('requires_consultation')) {
      context.handle(
          _requiresConsultationMeta,
          requiresConsultation.isAcceptableOrUnknown(
              data['requires_consultation']!, _requiresConsultationMeta));
    }
    if (data.containsKey('age_restrictions')) {
      context.handle(
          _ageRestrictionsMeta,
          ageRestrictions.isAcceptableOrUnknown(
              data['age_restrictions']!, _ageRestrictionsMeta));
    }
    if (data.containsKey('gender_restrictions')) {
      context.handle(
          _genderRestrictionsMeta,
          genderRestrictions.isAcceptableOrUnknown(
              data['gender_restrictions']!, _genderRestrictionsMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  Service map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return Service(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      categoryId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}category_id'])!,
      name: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}name'])!,
      nameEn: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}name_en']),
      description: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}description']),
      durationMinutes: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}duration_minutes'])!,
      basePrice: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}base_price'])!,
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      colorCode: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}color_code']),
      sortOrder: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}sort_order'])!,
      skillLevel: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}skill_level'])!,
      bufferTimeMinutes: attachedDatabase.typeMapping.read(
          DriftSqlType.int, data['${effectivePrefix}buffer_time_minutes'])!,
      onlineBookingEnabled: attachedDatabase.typeMapping.read(
          DriftSqlType.bool, data['${effectivePrefix}online_booking_enabled'])!,
      requiresConsultation: attachedDatabase.typeMapping.read(
          DriftSqlType.bool, data['${effectivePrefix}requires_consultation'])!,
      ageRestrictions: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}age_restrictions']),
      genderRestrictions: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}gender_restrictions'])!,
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
    );
  }

  @override
  $ServicesTable createAlias(String alias) {
    return $ServicesTable(attachedDatabase, alias);
  }
}

class Service extends DataClass implements Insertable<Service> {
  /// Unique service identifier
  final String id;

  /// Service category reference
  final String categoryId;

  /// Service name in Japanese
  final String name;

  /// Service name in English
  final String? nameEn;

  /// Service description
  final String? description;

  /// Default duration in minutes
  final int durationMinutes;

  /// Base price
  final double basePrice;

  /// Service status: active, inactive
  final String status;

  /// Color code for calendar display
  final String? colorCode;

  /// Sort order in menus
  final int sortOrder;

  /// Required skill level (1-5)
  final int skillLevel;

  /// Buffer time after service (minutes)
  final int bufferTimeMinutes;

  /// Whether service can be booked online
  final bool onlineBookingEnabled;

  /// Whether service requires consultation
  final bool requiresConsultation;

  /// Age restrictions or requirements
  final String? ageRestrictions;

  /// Gender restrictions: any, female, male
  final String genderRestrictions;

  /// When service was created
  final DateTime createdAt;

  /// When service was updated
  final DateTime updatedAt;
  const Service(
      {required this.id,
      required this.categoryId,
      required this.name,
      this.nameEn,
      this.description,
      required this.durationMinutes,
      required this.basePrice,
      required this.status,
      this.colorCode,
      required this.sortOrder,
      required this.skillLevel,
      required this.bufferTimeMinutes,
      required this.onlineBookingEnabled,
      required this.requiresConsultation,
      this.ageRestrictions,
      required this.genderRestrictions,
      required this.createdAt,
      required this.updatedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['category_id'] = Variable<String>(categoryId);
    map['name'] = Variable<String>(name);
    if (!nullToAbsent || nameEn != null) {
      map['name_en'] = Variable<String>(nameEn);
    }
    if (!nullToAbsent || description != null) {
      map['description'] = Variable<String>(description);
    }
    map['duration_minutes'] = Variable<int>(durationMinutes);
    map['base_price'] = Variable<double>(basePrice);
    map['status'] = Variable<String>(status);
    if (!nullToAbsent || colorCode != null) {
      map['color_code'] = Variable<String>(colorCode);
    }
    map['sort_order'] = Variable<int>(sortOrder);
    map['skill_level'] = Variable<int>(skillLevel);
    map['buffer_time_minutes'] = Variable<int>(bufferTimeMinutes);
    map['online_booking_enabled'] = Variable<bool>(onlineBookingEnabled);
    map['requires_consultation'] = Variable<bool>(requiresConsultation);
    if (!nullToAbsent || ageRestrictions != null) {
      map['age_restrictions'] = Variable<String>(ageRestrictions);
    }
    map['gender_restrictions'] = Variable<String>(genderRestrictions);
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    return map;
  }

  ServicesCompanion toCompanion(bool nullToAbsent) {
    return ServicesCompanion(
      id: Value(id),
      categoryId: Value(categoryId),
      name: Value(name),
      nameEn:
          nameEn == null && nullToAbsent ? const Value.absent() : Value(nameEn),
      description: description == null && nullToAbsent
          ? const Value.absent()
          : Value(description),
      durationMinutes: Value(durationMinutes),
      basePrice: Value(basePrice),
      status: Value(status),
      colorCode: colorCode == null && nullToAbsent
          ? const Value.absent()
          : Value(colorCode),
      sortOrder: Value(sortOrder),
      skillLevel: Value(skillLevel),
      bufferTimeMinutes: Value(bufferTimeMinutes),
      onlineBookingEnabled: Value(onlineBookingEnabled),
      requiresConsultation: Value(requiresConsultation),
      ageRestrictions: ageRestrictions == null && nullToAbsent
          ? const Value.absent()
          : Value(ageRestrictions),
      genderRestrictions: Value(genderRestrictions),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
    );
  }

  factory Service.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return Service(
      id: serializer.fromJson<String>(json['id']),
      categoryId: serializer.fromJson<String>(json['categoryId']),
      name: serializer.fromJson<String>(json['name']),
      nameEn: serializer.fromJson<String?>(json['nameEn']),
      description: serializer.fromJson<String?>(json['description']),
      durationMinutes: serializer.fromJson<int>(json['durationMinutes']),
      basePrice: serializer.fromJson<double>(json['basePrice']),
      status: serializer.fromJson<String>(json['status']),
      colorCode: serializer.fromJson<String?>(json['colorCode']),
      sortOrder: serializer.fromJson<int>(json['sortOrder']),
      skillLevel: serializer.fromJson<int>(json['skillLevel']),
      bufferTimeMinutes: serializer.fromJson<int>(json['bufferTimeMinutes']),
      onlineBookingEnabled:
          serializer.fromJson<bool>(json['onlineBookingEnabled']),
      requiresConsultation:
          serializer.fromJson<bool>(json['requiresConsultation']),
      ageRestrictions: serializer.fromJson<String?>(json['ageRestrictions']),
      genderRestrictions:
          serializer.fromJson<String>(json['genderRestrictions']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'categoryId': serializer.toJson<String>(categoryId),
      'name': serializer.toJson<String>(name),
      'nameEn': serializer.toJson<String?>(nameEn),
      'description': serializer.toJson<String?>(description),
      'durationMinutes': serializer.toJson<int>(durationMinutes),
      'basePrice': serializer.toJson<double>(basePrice),
      'status': serializer.toJson<String>(status),
      'colorCode': serializer.toJson<String?>(colorCode),
      'sortOrder': serializer.toJson<int>(sortOrder),
      'skillLevel': serializer.toJson<int>(skillLevel),
      'bufferTimeMinutes': serializer.toJson<int>(bufferTimeMinutes),
      'onlineBookingEnabled': serializer.toJson<bool>(onlineBookingEnabled),
      'requiresConsultation': serializer.toJson<bool>(requiresConsultation),
      'ageRestrictions': serializer.toJson<String?>(ageRestrictions),
      'genderRestrictions': serializer.toJson<String>(genderRestrictions),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
    };
  }

  Service copyWith(
          {String? id,
          String? categoryId,
          String? name,
          Value<String?> nameEn = const Value.absent(),
          Value<String?> description = const Value.absent(),
          int? durationMinutes,
          double? basePrice,
          String? status,
          Value<String?> colorCode = const Value.absent(),
          int? sortOrder,
          int? skillLevel,
          int? bufferTimeMinutes,
          bool? onlineBookingEnabled,
          bool? requiresConsultation,
          Value<String?> ageRestrictions = const Value.absent(),
          String? genderRestrictions,
          DateTime? createdAt,
          DateTime? updatedAt}) =>
      Service(
        id: id ?? this.id,
        categoryId: categoryId ?? this.categoryId,
        name: name ?? this.name,
        nameEn: nameEn.present ? nameEn.value : this.nameEn,
        description: description.present ? description.value : this.description,
        durationMinutes: durationMinutes ?? this.durationMinutes,
        basePrice: basePrice ?? this.basePrice,
        status: status ?? this.status,
        colorCode: colorCode.present ? colorCode.value : this.colorCode,
        sortOrder: sortOrder ?? this.sortOrder,
        skillLevel: skillLevel ?? this.skillLevel,
        bufferTimeMinutes: bufferTimeMinutes ?? this.bufferTimeMinutes,
        onlineBookingEnabled: onlineBookingEnabled ?? this.onlineBookingEnabled,
        requiresConsultation: requiresConsultation ?? this.requiresConsultation,
        ageRestrictions: ageRestrictions.present
            ? ageRestrictions.value
            : this.ageRestrictions,
        genderRestrictions: genderRestrictions ?? this.genderRestrictions,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
      );
  Service copyWithCompanion(ServicesCompanion data) {
    return Service(
      id: data.id.present ? data.id.value : this.id,
      categoryId:
          data.categoryId.present ? data.categoryId.value : this.categoryId,
      name: data.name.present ? data.name.value : this.name,
      nameEn: data.nameEn.present ? data.nameEn.value : this.nameEn,
      description:
          data.description.present ? data.description.value : this.description,
      durationMinutes: data.durationMinutes.present
          ? data.durationMinutes.value
          : this.durationMinutes,
      basePrice: data.basePrice.present ? data.basePrice.value : this.basePrice,
      status: data.status.present ? data.status.value : this.status,
      colorCode: data.colorCode.present ? data.colorCode.value : this.colorCode,
      sortOrder: data.sortOrder.present ? data.sortOrder.value : this.sortOrder,
      skillLevel:
          data.skillLevel.present ? data.skillLevel.value : this.skillLevel,
      bufferTimeMinutes: data.bufferTimeMinutes.present
          ? data.bufferTimeMinutes.value
          : this.bufferTimeMinutes,
      onlineBookingEnabled: data.onlineBookingEnabled.present
          ? data.onlineBookingEnabled.value
          : this.onlineBookingEnabled,
      requiresConsultation: data.requiresConsultation.present
          ? data.requiresConsultation.value
          : this.requiresConsultation,
      ageRestrictions: data.ageRestrictions.present
          ? data.ageRestrictions.value
          : this.ageRestrictions,
      genderRestrictions: data.genderRestrictions.present
          ? data.genderRestrictions.value
          : this.genderRestrictions,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('Service(')
          ..write('id: $id, ')
          ..write('categoryId: $categoryId, ')
          ..write('name: $name, ')
          ..write('nameEn: $nameEn, ')
          ..write('description: $description, ')
          ..write('durationMinutes: $durationMinutes, ')
          ..write('basePrice: $basePrice, ')
          ..write('status: $status, ')
          ..write('colorCode: $colorCode, ')
          ..write('sortOrder: $sortOrder, ')
          ..write('skillLevel: $skillLevel, ')
          ..write('bufferTimeMinutes: $bufferTimeMinutes, ')
          ..write('onlineBookingEnabled: $onlineBookingEnabled, ')
          ..write('requiresConsultation: $requiresConsultation, ')
          ..write('ageRestrictions: $ageRestrictions, ')
          ..write('genderRestrictions: $genderRestrictions, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(
      id,
      categoryId,
      name,
      nameEn,
      description,
      durationMinutes,
      basePrice,
      status,
      colorCode,
      sortOrder,
      skillLevel,
      bufferTimeMinutes,
      onlineBookingEnabled,
      requiresConsultation,
      ageRestrictions,
      genderRestrictions,
      createdAt,
      updatedAt);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is Service &&
          other.id == this.id &&
          other.categoryId == this.categoryId &&
          other.name == this.name &&
          other.nameEn == this.nameEn &&
          other.description == this.description &&
          other.durationMinutes == this.durationMinutes &&
          other.basePrice == this.basePrice &&
          other.status == this.status &&
          other.colorCode == this.colorCode &&
          other.sortOrder == this.sortOrder &&
          other.skillLevel == this.skillLevel &&
          other.bufferTimeMinutes == this.bufferTimeMinutes &&
          other.onlineBookingEnabled == this.onlineBookingEnabled &&
          other.requiresConsultation == this.requiresConsultation &&
          other.ageRestrictions == this.ageRestrictions &&
          other.genderRestrictions == this.genderRestrictions &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt);
}

class ServicesCompanion extends UpdateCompanion<Service> {
  final Value<String> id;
  final Value<String> categoryId;
  final Value<String> name;
  final Value<String?> nameEn;
  final Value<String?> description;
  final Value<int> durationMinutes;
  final Value<double> basePrice;
  final Value<String> status;
  final Value<String?> colorCode;
  final Value<int> sortOrder;
  final Value<int> skillLevel;
  final Value<int> bufferTimeMinutes;
  final Value<bool> onlineBookingEnabled;
  final Value<bool> requiresConsultation;
  final Value<String?> ageRestrictions;
  final Value<String> genderRestrictions;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<int> rowid;
  const ServicesCompanion({
    this.id = const Value.absent(),
    this.categoryId = const Value.absent(),
    this.name = const Value.absent(),
    this.nameEn = const Value.absent(),
    this.description = const Value.absent(),
    this.durationMinutes = const Value.absent(),
    this.basePrice = const Value.absent(),
    this.status = const Value.absent(),
    this.colorCode = const Value.absent(),
    this.sortOrder = const Value.absent(),
    this.skillLevel = const Value.absent(),
    this.bufferTimeMinutes = const Value.absent(),
    this.onlineBookingEnabled = const Value.absent(),
    this.requiresConsultation = const Value.absent(),
    this.ageRestrictions = const Value.absent(),
    this.genderRestrictions = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  ServicesCompanion.insert({
    required String id,
    required String categoryId,
    required String name,
    this.nameEn = const Value.absent(),
    this.description = const Value.absent(),
    required int durationMinutes,
    required double basePrice,
    this.status = const Value.absent(),
    this.colorCode = const Value.absent(),
    this.sortOrder = const Value.absent(),
    this.skillLevel = const Value.absent(),
    this.bufferTimeMinutes = const Value.absent(),
    this.onlineBookingEnabled = const Value.absent(),
    this.requiresConsultation = const Value.absent(),
    this.ageRestrictions = const Value.absent(),
    this.genderRestrictions = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        categoryId = Value(categoryId),
        name = Value(name),
        durationMinutes = Value(durationMinutes),
        basePrice = Value(basePrice),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<Service> custom({
    Expression<String>? id,
    Expression<String>? categoryId,
    Expression<String>? name,
    Expression<String>? nameEn,
    Expression<String>? description,
    Expression<int>? durationMinutes,
    Expression<double>? basePrice,
    Expression<String>? status,
    Expression<String>? colorCode,
    Expression<int>? sortOrder,
    Expression<int>? skillLevel,
    Expression<int>? bufferTimeMinutes,
    Expression<bool>? onlineBookingEnabled,
    Expression<bool>? requiresConsultation,
    Expression<String>? ageRestrictions,
    Expression<String>? genderRestrictions,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (categoryId != null) 'category_id': categoryId,
      if (name != null) 'name': name,
      if (nameEn != null) 'name_en': nameEn,
      if (description != null) 'description': description,
      if (durationMinutes != null) 'duration_minutes': durationMinutes,
      if (basePrice != null) 'base_price': basePrice,
      if (status != null) 'status': status,
      if (colorCode != null) 'color_code': colorCode,
      if (sortOrder != null) 'sort_order': sortOrder,
      if (skillLevel != null) 'skill_level': skillLevel,
      if (bufferTimeMinutes != null) 'buffer_time_minutes': bufferTimeMinutes,
      if (onlineBookingEnabled != null)
        'online_booking_enabled': onlineBookingEnabled,
      if (requiresConsultation != null)
        'requires_consultation': requiresConsultation,
      if (ageRestrictions != null) 'age_restrictions': ageRestrictions,
      if (genderRestrictions != null) 'gender_restrictions': genderRestrictions,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  ServicesCompanion copyWith(
      {Value<String>? id,
      Value<String>? categoryId,
      Value<String>? name,
      Value<String?>? nameEn,
      Value<String?>? description,
      Value<int>? durationMinutes,
      Value<double>? basePrice,
      Value<String>? status,
      Value<String?>? colorCode,
      Value<int>? sortOrder,
      Value<int>? skillLevel,
      Value<int>? bufferTimeMinutes,
      Value<bool>? onlineBookingEnabled,
      Value<bool>? requiresConsultation,
      Value<String?>? ageRestrictions,
      Value<String>? genderRestrictions,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<int>? rowid}) {
    return ServicesCompanion(
      id: id ?? this.id,
      categoryId: categoryId ?? this.categoryId,
      name: name ?? this.name,
      nameEn: nameEn ?? this.nameEn,
      description: description ?? this.description,
      durationMinutes: durationMinutes ?? this.durationMinutes,
      basePrice: basePrice ?? this.basePrice,
      status: status ?? this.status,
      colorCode: colorCode ?? this.colorCode,
      sortOrder: sortOrder ?? this.sortOrder,
      skillLevel: skillLevel ?? this.skillLevel,
      bufferTimeMinutes: bufferTimeMinutes ?? this.bufferTimeMinutes,
      onlineBookingEnabled: onlineBookingEnabled ?? this.onlineBookingEnabled,
      requiresConsultation: requiresConsultation ?? this.requiresConsultation,
      ageRestrictions: ageRestrictions ?? this.ageRestrictions,
      genderRestrictions: genderRestrictions ?? this.genderRestrictions,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (categoryId.present) {
      map['category_id'] = Variable<String>(categoryId.value);
    }
    if (name.present) {
      map['name'] = Variable<String>(name.value);
    }
    if (nameEn.present) {
      map['name_en'] = Variable<String>(nameEn.value);
    }
    if (description.present) {
      map['description'] = Variable<String>(description.value);
    }
    if (durationMinutes.present) {
      map['duration_minutes'] = Variable<int>(durationMinutes.value);
    }
    if (basePrice.present) {
      map['base_price'] = Variable<double>(basePrice.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (colorCode.present) {
      map['color_code'] = Variable<String>(colorCode.value);
    }
    if (sortOrder.present) {
      map['sort_order'] = Variable<int>(sortOrder.value);
    }
    if (skillLevel.present) {
      map['skill_level'] = Variable<int>(skillLevel.value);
    }
    if (bufferTimeMinutes.present) {
      map['buffer_time_minutes'] = Variable<int>(bufferTimeMinutes.value);
    }
    if (onlineBookingEnabled.present) {
      map['online_booking_enabled'] =
          Variable<bool>(onlineBookingEnabled.value);
    }
    if (requiresConsultation.present) {
      map['requires_consultation'] = Variable<bool>(requiresConsultation.value);
    }
    if (ageRestrictions.present) {
      map['age_restrictions'] = Variable<String>(ageRestrictions.value);
    }
    if (genderRestrictions.present) {
      map['gender_restrictions'] = Variable<String>(genderRestrictions.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('ServicesCompanion(')
          ..write('id: $id, ')
          ..write('categoryId: $categoryId, ')
          ..write('name: $name, ')
          ..write('nameEn: $nameEn, ')
          ..write('description: $description, ')
          ..write('durationMinutes: $durationMinutes, ')
          ..write('basePrice: $basePrice, ')
          ..write('status: $status, ')
          ..write('colorCode: $colorCode, ')
          ..write('sortOrder: $sortOrder, ')
          ..write('skillLevel: $skillLevel, ')
          ..write('bufferTimeMinutes: $bufferTimeMinutes, ')
          ..write('onlineBookingEnabled: $onlineBookingEnabled, ')
          ..write('requiresConsultation: $requiresConsultation, ')
          ..write('ageRestrictions: $ageRestrictions, ')
          ..write('genderRestrictions: $genderRestrictions, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $AppointmentServicesTable extends AppointmentServices
    with TableInfo<$AppointmentServicesTable, AppointmentService> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $AppointmentServicesTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _appointmentIdMeta =
      const VerificationMeta('appointmentId');
  @override
  late final GeneratedColumn<String> appointmentId = GeneratedColumn<String>(
      'appointment_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints:
          GeneratedColumn.constraintIsAlways('REFERENCES appointments (id)'));
  static const VerificationMeta _serviceIdMeta =
      const VerificationMeta('serviceId');
  @override
  late final GeneratedColumn<String> serviceId = GeneratedColumn<String>(
      'service_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints:
          GeneratedColumn.constraintIsAlways('REFERENCES services (id)'));
  static const VerificationMeta _staffIdMeta =
      const VerificationMeta('staffId');
  @override
  late final GeneratedColumn<String> staffId = GeneratedColumn<String>(
      'staff_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _durationMinutesMeta =
      const VerificationMeta('durationMinutes');
  @override
  late final GeneratedColumn<int> durationMinutes = GeneratedColumn<int>(
      'duration_minutes', aliasedName, false,
      type: DriftSqlType.int, requiredDuringInsert: true);
  static const VerificationMeta _priceMeta = const VerificationMeta('price');
  @override
  late final GeneratedColumn<double> price = GeneratedColumn<double>(
      'price', aliasedName, false,
      type: DriftSqlType.double, requiredDuringInsert: true);
  static const VerificationMeta _discountMeta =
      const VerificationMeta('discount');
  @override
  late final GeneratedColumn<double> discount = GeneratedColumn<double>(
      'discount', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _notesMeta = const VerificationMeta('notes');
  @override
  late final GeneratedColumn<String> notes = GeneratedColumn<String>(
      'notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('pending'));
  static const VerificationMeta _sortOrderMeta =
      const VerificationMeta('sortOrder');
  @override
  late final GeneratedColumn<int> sortOrder = GeneratedColumn<int>(
      'sort_order', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _productsUsedMeta =
      const VerificationMeta('productsUsed');
  @override
  late final GeneratedColumn<String> productsUsed = GeneratedColumn<String>(
      'products_used', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _startedAtMeta =
      const VerificationMeta('startedAt');
  @override
  late final GeneratedColumn<DateTime> startedAt = GeneratedColumn<DateTime>(
      'started_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _completedAtMeta =
      const VerificationMeta('completedAt');
  @override
  late final GeneratedColumn<DateTime> completedAt = GeneratedColumn<DateTime>(
      'completed_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        appointmentId,
        serviceId,
        staffId,
        durationMinutes,
        price,
        discount,
        notes,
        status,
        sortOrder,
        productsUsed,
        startedAt,
        completedAt,
        createdAt,
        updatedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'appointment_services';
  @override
  VerificationContext validateIntegrity(Insertable<AppointmentService> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('appointment_id')) {
      context.handle(
          _appointmentIdMeta,
          appointmentId.isAcceptableOrUnknown(
              data['appointment_id']!, _appointmentIdMeta));
    } else if (isInserting) {
      context.missing(_appointmentIdMeta);
    }
    if (data.containsKey('service_id')) {
      context.handle(_serviceIdMeta,
          serviceId.isAcceptableOrUnknown(data['service_id']!, _serviceIdMeta));
    } else if (isInserting) {
      context.missing(_serviceIdMeta);
    }
    if (data.containsKey('staff_id')) {
      context.handle(_staffIdMeta,
          staffId.isAcceptableOrUnknown(data['staff_id']!, _staffIdMeta));
    } else if (isInserting) {
      context.missing(_staffIdMeta);
    }
    if (data.containsKey('duration_minutes')) {
      context.handle(
          _durationMinutesMeta,
          durationMinutes.isAcceptableOrUnknown(
              data['duration_minutes']!, _durationMinutesMeta));
    } else if (isInserting) {
      context.missing(_durationMinutesMeta);
    }
    if (data.containsKey('price')) {
      context.handle(
          _priceMeta, price.isAcceptableOrUnknown(data['price']!, _priceMeta));
    } else if (isInserting) {
      context.missing(_priceMeta);
    }
    if (data.containsKey('discount')) {
      context.handle(_discountMeta,
          discount.isAcceptableOrUnknown(data['discount']!, _discountMeta));
    }
    if (data.containsKey('notes')) {
      context.handle(
          _notesMeta, notes.isAcceptableOrUnknown(data['notes']!, _notesMeta));
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('sort_order')) {
      context.handle(_sortOrderMeta,
          sortOrder.isAcceptableOrUnknown(data['sort_order']!, _sortOrderMeta));
    }
    if (data.containsKey('products_used')) {
      context.handle(
          _productsUsedMeta,
          productsUsed.isAcceptableOrUnknown(
              data['products_used']!, _productsUsedMeta));
    }
    if (data.containsKey('started_at')) {
      context.handle(_startedAtMeta,
          startedAt.isAcceptableOrUnknown(data['started_at']!, _startedAtMeta));
    }
    if (data.containsKey('completed_at')) {
      context.handle(
          _completedAtMeta,
          completedAt.isAcceptableOrUnknown(
              data['completed_at']!, _completedAtMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  AppointmentService map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return AppointmentService(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      appointmentId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}appointment_id'])!,
      serviceId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}service_id'])!,
      staffId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_id'])!,
      durationMinutes: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}duration_minutes'])!,
      price: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}price'])!,
      discount: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}discount'])!,
      notes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}notes']),
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      sortOrder: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}sort_order'])!,
      productsUsed: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}products_used']),
      startedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}started_at']),
      completedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}completed_at']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
    );
  }

  @override
  $AppointmentServicesTable createAlias(String alias) {
    return $AppointmentServicesTable(attachedDatabase, alias);
  }
}

class AppointmentService extends DataClass
    implements Insertable<AppointmentService> {
  /// Unique appointment service identifier
  final String id;

  /// Appointment reference
  final String appointmentId;

  /// Service reference
  final String serviceId;

  /// Staff member performing this service
  final String staffId;

  /// Service duration in minutes
  final int durationMinutes;

  /// Service price at time of booking
  final double price;

  /// Discount applied
  final double discount;

  /// Service notes or customizations
  final String? notes;

  /// Service status: pending, in_progress, completed, cancelled
  final String status;

  /// Order of service in appointment
  final int sortOrder;

  /// Products used during service (JSON array)
  final String? productsUsed;

  /// When service was started
  final DateTime? startedAt;

  /// When service was completed
  final DateTime? completedAt;

  /// When service booking was created
  final DateTime createdAt;

  /// When service booking was updated
  final DateTime updatedAt;
  const AppointmentService(
      {required this.id,
      required this.appointmentId,
      required this.serviceId,
      required this.staffId,
      required this.durationMinutes,
      required this.price,
      required this.discount,
      this.notes,
      required this.status,
      required this.sortOrder,
      this.productsUsed,
      this.startedAt,
      this.completedAt,
      required this.createdAt,
      required this.updatedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['appointment_id'] = Variable<String>(appointmentId);
    map['service_id'] = Variable<String>(serviceId);
    map['staff_id'] = Variable<String>(staffId);
    map['duration_minutes'] = Variable<int>(durationMinutes);
    map['price'] = Variable<double>(price);
    map['discount'] = Variable<double>(discount);
    if (!nullToAbsent || notes != null) {
      map['notes'] = Variable<String>(notes);
    }
    map['status'] = Variable<String>(status);
    map['sort_order'] = Variable<int>(sortOrder);
    if (!nullToAbsent || productsUsed != null) {
      map['products_used'] = Variable<String>(productsUsed);
    }
    if (!nullToAbsent || startedAt != null) {
      map['started_at'] = Variable<DateTime>(startedAt);
    }
    if (!nullToAbsent || completedAt != null) {
      map['completed_at'] = Variable<DateTime>(completedAt);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    return map;
  }

  AppointmentServicesCompanion toCompanion(bool nullToAbsent) {
    return AppointmentServicesCompanion(
      id: Value(id),
      appointmentId: Value(appointmentId),
      serviceId: Value(serviceId),
      staffId: Value(staffId),
      durationMinutes: Value(durationMinutes),
      price: Value(price),
      discount: Value(discount),
      notes:
          notes == null && nullToAbsent ? const Value.absent() : Value(notes),
      status: Value(status),
      sortOrder: Value(sortOrder),
      productsUsed: productsUsed == null && nullToAbsent
          ? const Value.absent()
          : Value(productsUsed),
      startedAt: startedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(startedAt),
      completedAt: completedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(completedAt),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
    );
  }

  factory AppointmentService.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return AppointmentService(
      id: serializer.fromJson<String>(json['id']),
      appointmentId: serializer.fromJson<String>(json['appointmentId']),
      serviceId: serializer.fromJson<String>(json['serviceId']),
      staffId: serializer.fromJson<String>(json['staffId']),
      durationMinutes: serializer.fromJson<int>(json['durationMinutes']),
      price: serializer.fromJson<double>(json['price']),
      discount: serializer.fromJson<double>(json['discount']),
      notes: serializer.fromJson<String?>(json['notes']),
      status: serializer.fromJson<String>(json['status']),
      sortOrder: serializer.fromJson<int>(json['sortOrder']),
      productsUsed: serializer.fromJson<String?>(json['productsUsed']),
      startedAt: serializer.fromJson<DateTime?>(json['startedAt']),
      completedAt: serializer.fromJson<DateTime?>(json['completedAt']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'appointmentId': serializer.toJson<String>(appointmentId),
      'serviceId': serializer.toJson<String>(serviceId),
      'staffId': serializer.toJson<String>(staffId),
      'durationMinutes': serializer.toJson<int>(durationMinutes),
      'price': serializer.toJson<double>(price),
      'discount': serializer.toJson<double>(discount),
      'notes': serializer.toJson<String?>(notes),
      'status': serializer.toJson<String>(status),
      'sortOrder': serializer.toJson<int>(sortOrder),
      'productsUsed': serializer.toJson<String?>(productsUsed),
      'startedAt': serializer.toJson<DateTime?>(startedAt),
      'completedAt': serializer.toJson<DateTime?>(completedAt),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
    };
  }

  AppointmentService copyWith(
          {String? id,
          String? appointmentId,
          String? serviceId,
          String? staffId,
          int? durationMinutes,
          double? price,
          double? discount,
          Value<String?> notes = const Value.absent(),
          String? status,
          int? sortOrder,
          Value<String?> productsUsed = const Value.absent(),
          Value<DateTime?> startedAt = const Value.absent(),
          Value<DateTime?> completedAt = const Value.absent(),
          DateTime? createdAt,
          DateTime? updatedAt}) =>
      AppointmentService(
        id: id ?? this.id,
        appointmentId: appointmentId ?? this.appointmentId,
        serviceId: serviceId ?? this.serviceId,
        staffId: staffId ?? this.staffId,
        durationMinutes: durationMinutes ?? this.durationMinutes,
        price: price ?? this.price,
        discount: discount ?? this.discount,
        notes: notes.present ? notes.value : this.notes,
        status: status ?? this.status,
        sortOrder: sortOrder ?? this.sortOrder,
        productsUsed:
            productsUsed.present ? productsUsed.value : this.productsUsed,
        startedAt: startedAt.present ? startedAt.value : this.startedAt,
        completedAt: completedAt.present ? completedAt.value : this.completedAt,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
      );
  AppointmentService copyWithCompanion(AppointmentServicesCompanion data) {
    return AppointmentService(
      id: data.id.present ? data.id.value : this.id,
      appointmentId: data.appointmentId.present
          ? data.appointmentId.value
          : this.appointmentId,
      serviceId: data.serviceId.present ? data.serviceId.value : this.serviceId,
      staffId: data.staffId.present ? data.staffId.value : this.staffId,
      durationMinutes: data.durationMinutes.present
          ? data.durationMinutes.value
          : this.durationMinutes,
      price: data.price.present ? data.price.value : this.price,
      discount: data.discount.present ? data.discount.value : this.discount,
      notes: data.notes.present ? data.notes.value : this.notes,
      status: data.status.present ? data.status.value : this.status,
      sortOrder: data.sortOrder.present ? data.sortOrder.value : this.sortOrder,
      productsUsed: data.productsUsed.present
          ? data.productsUsed.value
          : this.productsUsed,
      startedAt: data.startedAt.present ? data.startedAt.value : this.startedAt,
      completedAt:
          data.completedAt.present ? data.completedAt.value : this.completedAt,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('AppointmentService(')
          ..write('id: $id, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('serviceId: $serviceId, ')
          ..write('staffId: $staffId, ')
          ..write('durationMinutes: $durationMinutes, ')
          ..write('price: $price, ')
          ..write('discount: $discount, ')
          ..write('notes: $notes, ')
          ..write('status: $status, ')
          ..write('sortOrder: $sortOrder, ')
          ..write('productsUsed: $productsUsed, ')
          ..write('startedAt: $startedAt, ')
          ..write('completedAt: $completedAt, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(
      id,
      appointmentId,
      serviceId,
      staffId,
      durationMinutes,
      price,
      discount,
      notes,
      status,
      sortOrder,
      productsUsed,
      startedAt,
      completedAt,
      createdAt,
      updatedAt);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is AppointmentService &&
          other.id == this.id &&
          other.appointmentId == this.appointmentId &&
          other.serviceId == this.serviceId &&
          other.staffId == this.staffId &&
          other.durationMinutes == this.durationMinutes &&
          other.price == this.price &&
          other.discount == this.discount &&
          other.notes == this.notes &&
          other.status == this.status &&
          other.sortOrder == this.sortOrder &&
          other.productsUsed == this.productsUsed &&
          other.startedAt == this.startedAt &&
          other.completedAt == this.completedAt &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt);
}

class AppointmentServicesCompanion extends UpdateCompanion<AppointmentService> {
  final Value<String> id;
  final Value<String> appointmentId;
  final Value<String> serviceId;
  final Value<String> staffId;
  final Value<int> durationMinutes;
  final Value<double> price;
  final Value<double> discount;
  final Value<String?> notes;
  final Value<String> status;
  final Value<int> sortOrder;
  final Value<String?> productsUsed;
  final Value<DateTime?> startedAt;
  final Value<DateTime?> completedAt;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<int> rowid;
  const AppointmentServicesCompanion({
    this.id = const Value.absent(),
    this.appointmentId = const Value.absent(),
    this.serviceId = const Value.absent(),
    this.staffId = const Value.absent(),
    this.durationMinutes = const Value.absent(),
    this.price = const Value.absent(),
    this.discount = const Value.absent(),
    this.notes = const Value.absent(),
    this.status = const Value.absent(),
    this.sortOrder = const Value.absent(),
    this.productsUsed = const Value.absent(),
    this.startedAt = const Value.absent(),
    this.completedAt = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  AppointmentServicesCompanion.insert({
    required String id,
    required String appointmentId,
    required String serviceId,
    required String staffId,
    required int durationMinutes,
    required double price,
    this.discount = const Value.absent(),
    this.notes = const Value.absent(),
    this.status = const Value.absent(),
    this.sortOrder = const Value.absent(),
    this.productsUsed = const Value.absent(),
    this.startedAt = const Value.absent(),
    this.completedAt = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        appointmentId = Value(appointmentId),
        serviceId = Value(serviceId),
        staffId = Value(staffId),
        durationMinutes = Value(durationMinutes),
        price = Value(price),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<AppointmentService> custom({
    Expression<String>? id,
    Expression<String>? appointmentId,
    Expression<String>? serviceId,
    Expression<String>? staffId,
    Expression<int>? durationMinutes,
    Expression<double>? price,
    Expression<double>? discount,
    Expression<String>? notes,
    Expression<String>? status,
    Expression<int>? sortOrder,
    Expression<String>? productsUsed,
    Expression<DateTime>? startedAt,
    Expression<DateTime>? completedAt,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (appointmentId != null) 'appointment_id': appointmentId,
      if (serviceId != null) 'service_id': serviceId,
      if (staffId != null) 'staff_id': staffId,
      if (durationMinutes != null) 'duration_minutes': durationMinutes,
      if (price != null) 'price': price,
      if (discount != null) 'discount': discount,
      if (notes != null) 'notes': notes,
      if (status != null) 'status': status,
      if (sortOrder != null) 'sort_order': sortOrder,
      if (productsUsed != null) 'products_used': productsUsed,
      if (startedAt != null) 'started_at': startedAt,
      if (completedAt != null) 'completed_at': completedAt,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  AppointmentServicesCompanion copyWith(
      {Value<String>? id,
      Value<String>? appointmentId,
      Value<String>? serviceId,
      Value<String>? staffId,
      Value<int>? durationMinutes,
      Value<double>? price,
      Value<double>? discount,
      Value<String?>? notes,
      Value<String>? status,
      Value<int>? sortOrder,
      Value<String?>? productsUsed,
      Value<DateTime?>? startedAt,
      Value<DateTime?>? completedAt,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<int>? rowid}) {
    return AppointmentServicesCompanion(
      id: id ?? this.id,
      appointmentId: appointmentId ?? this.appointmentId,
      serviceId: serviceId ?? this.serviceId,
      staffId: staffId ?? this.staffId,
      durationMinutes: durationMinutes ?? this.durationMinutes,
      price: price ?? this.price,
      discount: discount ?? this.discount,
      notes: notes ?? this.notes,
      status: status ?? this.status,
      sortOrder: sortOrder ?? this.sortOrder,
      productsUsed: productsUsed ?? this.productsUsed,
      startedAt: startedAt ?? this.startedAt,
      completedAt: completedAt ?? this.completedAt,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (appointmentId.present) {
      map['appointment_id'] = Variable<String>(appointmentId.value);
    }
    if (serviceId.present) {
      map['service_id'] = Variable<String>(serviceId.value);
    }
    if (staffId.present) {
      map['staff_id'] = Variable<String>(staffId.value);
    }
    if (durationMinutes.present) {
      map['duration_minutes'] = Variable<int>(durationMinutes.value);
    }
    if (price.present) {
      map['price'] = Variable<double>(price.value);
    }
    if (discount.present) {
      map['discount'] = Variable<double>(discount.value);
    }
    if (notes.present) {
      map['notes'] = Variable<String>(notes.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (sortOrder.present) {
      map['sort_order'] = Variable<int>(sortOrder.value);
    }
    if (productsUsed.present) {
      map['products_used'] = Variable<String>(productsUsed.value);
    }
    if (startedAt.present) {
      map['started_at'] = Variable<DateTime>(startedAt.value);
    }
    if (completedAt.present) {
      map['completed_at'] = Variable<DateTime>(completedAt.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('AppointmentServicesCompanion(')
          ..write('id: $id, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('serviceId: $serviceId, ')
          ..write('staffId: $staffId, ')
          ..write('durationMinutes: $durationMinutes, ')
          ..write('price: $price, ')
          ..write('discount: $discount, ')
          ..write('notes: $notes, ')
          ..write('status: $status, ')
          ..write('sortOrder: $sortOrder, ')
          ..write('productsUsed: $productsUsed, ')
          ..write('startedAt: $startedAt, ')
          ..write('completedAt: $completedAt, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $InventoryTable extends Inventory
    with TableInfo<$InventoryTable, InventoryProduct> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $InventoryTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _nameMeta = const VerificationMeta('name');
  @override
  late final GeneratedColumn<String> name = GeneratedColumn<String>(
      'name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _nameEnMeta = const VerificationMeta('nameEn');
  @override
  late final GeneratedColumn<String> nameEn = GeneratedColumn<String>(
      'name_en', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _descriptionMeta =
      const VerificationMeta('description');
  @override
  late final GeneratedColumn<String> description = GeneratedColumn<String>(
      'description', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _categoryMeta =
      const VerificationMeta('category');
  @override
  late final GeneratedColumn<String> category = GeneratedColumn<String>(
      'category', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _brandMeta = const VerificationMeta('brand');
  @override
  late final GeneratedColumn<String> brand = GeneratedColumn<String>(
      'brand', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _janCodeMeta =
      const VerificationMeta('janCode');
  @override
  late final GeneratedColumn<String> janCode = GeneratedColumn<String>(
      'jan_code', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _skuMeta = const VerificationMeta('sku');
  @override
  late final GeneratedColumn<String> sku = GeneratedColumn<String>(
      'sku', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _currentStockMeta =
      const VerificationMeta('currentStock');
  @override
  late final GeneratedColumn<int> currentStock = GeneratedColumn<int>(
      'current_stock', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _minStockLevelMeta =
      const VerificationMeta('minStockLevel');
  @override
  late final GeneratedColumn<int> minStockLevel = GeneratedColumn<int>(
      'min_stock_level', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(5));
  static const VerificationMeta _maxStockLevelMeta =
      const VerificationMeta('maxStockLevel');
  @override
  late final GeneratedColumn<int> maxStockLevel = GeneratedColumn<int>(
      'max_stock_level', aliasedName, true,
      type: DriftSqlType.int, requiredDuringInsert: false);
  static const VerificationMeta _unitMeta = const VerificationMeta('unit');
  @override
  late final GeneratedColumn<String> unit = GeneratedColumn<String>(
      'unit', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('piece'));
  static const VerificationMeta _costPriceMeta =
      const VerificationMeta('costPrice');
  @override
  late final GeneratedColumn<double> costPrice = GeneratedColumn<double>(
      'cost_price', aliasedName, false,
      type: DriftSqlType.double, requiredDuringInsert: true);
  static const VerificationMeta _sellingPriceMeta =
      const VerificationMeta('sellingPrice');
  @override
  late final GeneratedColumn<double> sellingPrice = GeneratedColumn<double>(
      'selling_price', aliasedName, false,
      type: DriftSqlType.double, requiredDuringInsert: true);
  static const VerificationMeta _locationMeta =
      const VerificationMeta('location');
  @override
  late final GeneratedColumn<String> location = GeneratedColumn<String>(
      'location', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _supplierMeta =
      const VerificationMeta('supplier');
  @override
  late final GeneratedColumn<String> supplier = GeneratedColumn<String>(
      'supplier', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('active'));
  static const VerificationMeta _isTaxableMeta =
      const VerificationMeta('isTaxable');
  @override
  late final GeneratedColumn<bool> isTaxable = GeneratedColumn<bool>(
      'is_taxable', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints:
          GeneratedColumn.constraintIsAlways('CHECK ("is_taxable" IN (0, 1))'),
      defaultValue: const Constant(true));
  static const VerificationMeta _taxRateMeta =
      const VerificationMeta('taxRate');
  @override
  late final GeneratedColumn<double> taxRate = GeneratedColumn<double>(
      'tax_rate', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.10));
  static const VerificationMeta _expiryDateMeta =
      const VerificationMeta('expiryDate');
  @override
  late final GeneratedColumn<DateTime> expiryDate = GeneratedColumn<DateTime>(
      'expiry_date', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _batchNumberMeta =
      const VerificationMeta('batchNumber');
  @override
  late final GeneratedColumn<String> batchNumber = GeneratedColumn<String>(
      'batch_number', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _weightMeta = const VerificationMeta('weight');
  @override
  late final GeneratedColumn<double> weight = GeneratedColumn<double>(
      'weight', aliasedName, true,
      type: DriftSqlType.double, requiredDuringInsert: false);
  static const VerificationMeta _dimensionsMeta =
      const VerificationMeta('dimensions');
  @override
  late final GeneratedColumn<String> dimensions = GeneratedColumn<String>(
      'dimensions', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _imageUrlsMeta =
      const VerificationMeta('imageUrls');
  @override
  late final GeneratedColumn<String> imageUrls = GeneratedColumn<String>(
      'image_urls', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _notesMeta = const VerificationMeta('notes');
  @override
  late final GeneratedColumn<String> notes = GeneratedColumn<String>(
      'notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _lastCountedAtMeta =
      const VerificationMeta('lastCountedAt');
  @override
  late final GeneratedColumn<DateTime> lastCountedAt =
      GeneratedColumn<DateTime>('last_counted_at', aliasedName, true,
          type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _deletedAtMeta =
      const VerificationMeta('deletedAt');
  @override
  late final GeneratedColumn<DateTime> deletedAt = GeneratedColumn<DateTime>(
      'deleted_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        salonId,
        name,
        nameEn,
        description,
        category,
        brand,
        janCode,
        sku,
        currentStock,
        minStockLevel,
        maxStockLevel,
        unit,
        costPrice,
        sellingPrice,
        location,
        supplier,
        status,
        isTaxable,
        taxRate,
        expiryDate,
        batchNumber,
        weight,
        dimensions,
        imageUrls,
        notes,
        lastCountedAt,
        createdAt,
        updatedAt,
        deletedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'inventory';
  @override
  VerificationContext validateIntegrity(Insertable<InventoryProduct> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('name')) {
      context.handle(
          _nameMeta, name.isAcceptableOrUnknown(data['name']!, _nameMeta));
    } else if (isInserting) {
      context.missing(_nameMeta);
    }
    if (data.containsKey('name_en')) {
      context.handle(_nameEnMeta,
          nameEn.isAcceptableOrUnknown(data['name_en']!, _nameEnMeta));
    }
    if (data.containsKey('description')) {
      context.handle(
          _descriptionMeta,
          description.isAcceptableOrUnknown(
              data['description']!, _descriptionMeta));
    }
    if (data.containsKey('category')) {
      context.handle(_categoryMeta,
          category.isAcceptableOrUnknown(data['category']!, _categoryMeta));
    } else if (isInserting) {
      context.missing(_categoryMeta);
    }
    if (data.containsKey('brand')) {
      context.handle(
          _brandMeta, brand.isAcceptableOrUnknown(data['brand']!, _brandMeta));
    }
    if (data.containsKey('jan_code')) {
      context.handle(_janCodeMeta,
          janCode.isAcceptableOrUnknown(data['jan_code']!, _janCodeMeta));
    }
    if (data.containsKey('sku')) {
      context.handle(
          _skuMeta, sku.isAcceptableOrUnknown(data['sku']!, _skuMeta));
    }
    if (data.containsKey('current_stock')) {
      context.handle(
          _currentStockMeta,
          currentStock.isAcceptableOrUnknown(
              data['current_stock']!, _currentStockMeta));
    }
    if (data.containsKey('min_stock_level')) {
      context.handle(
          _minStockLevelMeta,
          minStockLevel.isAcceptableOrUnknown(
              data['min_stock_level']!, _minStockLevelMeta));
    }
    if (data.containsKey('max_stock_level')) {
      context.handle(
          _maxStockLevelMeta,
          maxStockLevel.isAcceptableOrUnknown(
              data['max_stock_level']!, _maxStockLevelMeta));
    }
    if (data.containsKey('unit')) {
      context.handle(
          _unitMeta, unit.isAcceptableOrUnknown(data['unit']!, _unitMeta));
    }
    if (data.containsKey('cost_price')) {
      context.handle(_costPriceMeta,
          costPrice.isAcceptableOrUnknown(data['cost_price']!, _costPriceMeta));
    } else if (isInserting) {
      context.missing(_costPriceMeta);
    }
    if (data.containsKey('selling_price')) {
      context.handle(
          _sellingPriceMeta,
          sellingPrice.isAcceptableOrUnknown(
              data['selling_price']!, _sellingPriceMeta));
    } else if (isInserting) {
      context.missing(_sellingPriceMeta);
    }
    if (data.containsKey('location')) {
      context.handle(_locationMeta,
          location.isAcceptableOrUnknown(data['location']!, _locationMeta));
    }
    if (data.containsKey('supplier')) {
      context.handle(_supplierMeta,
          supplier.isAcceptableOrUnknown(data['supplier']!, _supplierMeta));
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('is_taxable')) {
      context.handle(_isTaxableMeta,
          isTaxable.isAcceptableOrUnknown(data['is_taxable']!, _isTaxableMeta));
    }
    if (data.containsKey('tax_rate')) {
      context.handle(_taxRateMeta,
          taxRate.isAcceptableOrUnknown(data['tax_rate']!, _taxRateMeta));
    }
    if (data.containsKey('expiry_date')) {
      context.handle(
          _expiryDateMeta,
          expiryDate.isAcceptableOrUnknown(
              data['expiry_date']!, _expiryDateMeta));
    }
    if (data.containsKey('batch_number')) {
      context.handle(
          _batchNumberMeta,
          batchNumber.isAcceptableOrUnknown(
              data['batch_number']!, _batchNumberMeta));
    }
    if (data.containsKey('weight')) {
      context.handle(_weightMeta,
          weight.isAcceptableOrUnknown(data['weight']!, _weightMeta));
    }
    if (data.containsKey('dimensions')) {
      context.handle(
          _dimensionsMeta,
          dimensions.isAcceptableOrUnknown(
              data['dimensions']!, _dimensionsMeta));
    }
    if (data.containsKey('image_urls')) {
      context.handle(_imageUrlsMeta,
          imageUrls.isAcceptableOrUnknown(data['image_urls']!, _imageUrlsMeta));
    }
    if (data.containsKey('notes')) {
      context.handle(
          _notesMeta, notes.isAcceptableOrUnknown(data['notes']!, _notesMeta));
    }
    if (data.containsKey('last_counted_at')) {
      context.handle(
          _lastCountedAtMeta,
          lastCountedAt.isAcceptableOrUnknown(
              data['last_counted_at']!, _lastCountedAtMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    if (data.containsKey('deleted_at')) {
      context.handle(_deletedAtMeta,
          deletedAt.isAcceptableOrUnknown(data['deleted_at']!, _deletedAtMeta));
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  InventoryProduct map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return InventoryProduct(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      name: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}name'])!,
      nameEn: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}name_en']),
      description: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}description']),
      category: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}category'])!,
      brand: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}brand']),
      janCode: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}jan_code']),
      sku: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}sku']),
      currentStock: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}current_stock'])!,
      minStockLevel: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}min_stock_level'])!,
      maxStockLevel: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}max_stock_level']),
      unit: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}unit'])!,
      costPrice: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}cost_price'])!,
      sellingPrice: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}selling_price'])!,
      location: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}location']),
      supplier: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}supplier']),
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      isTaxable: attachedDatabase.typeMapping
          .read(DriftSqlType.bool, data['${effectivePrefix}is_taxable'])!,
      taxRate: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}tax_rate'])!,
      expiryDate: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}expiry_date']),
      batchNumber: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}batch_number']),
      weight: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}weight']),
      dimensions: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}dimensions']),
      imageUrls: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}image_urls']),
      notes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}notes']),
      lastCountedAt: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}last_counted_at']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
      deletedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}deleted_at']),
    );
  }

  @override
  $InventoryTable createAlias(String alias) {
    return $InventoryTable(attachedDatabase, alias);
  }
}

class InventoryProduct extends DataClass
    implements Insertable<InventoryProduct> {
  /// Unique product identifier
  final String id;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Product name in Japanese
  final String name;

  /// Product name in English
  final String? nameEn;

  /// Product description
  final String? description;

  /// Product category (shampoo, conditioner, styling, tools, etc.)
  final String category;

  /// Brand name
  final String? brand;

  /// Japanese Article Number (JAN) barcode
  final String? janCode;

  /// SKU (Stock Keeping Unit)
  final String? sku;

  /// Current stock quantity
  final int currentStock;

  /// Minimum stock level (alert threshold)
  final int minStockLevel;

  /// Maximum stock level
  final int? maxStockLevel;

  /// Unit of measurement (piece, bottle, kg, liter)
  final String unit;

  /// Cost price per unit (excluding tax)
  final double costPrice;

  /// Selling price per unit (including 10% consumption tax)
  final double sellingPrice;

  /// Product location in salon
  final String? location;

  /// Supplier information
  final String? supplier;

  /// Product status: active, inactive, discontinued
  final String status;

  /// Whether product is taxable (default true for Japan)
  final bool isTaxable;

  /// Tax rate (Japan consumption tax)
  final double taxRate;

  /// Expiry date tracking
  final DateTime? expiryDate;

  /// Batch/lot number for tracking
  final String? batchNumber;

  /// Product weight in grams
  final double? weight;

  /// Product dimensions (JSON: {length, width, height})
  final String? dimensions;

  /// Product image URLs (JSON array)
  final String? imageUrls;

  /// Special handling notes
  final String? notes;

  /// Last stock count date
  final DateTime? lastCountedAt;

  /// When product was created
  final DateTime createdAt;

  /// When product was last updated
  final DateTime updatedAt;

  /// Soft delete timestamp
  final DateTime? deletedAt;
  const InventoryProduct(
      {required this.id,
      required this.salonId,
      required this.name,
      this.nameEn,
      this.description,
      required this.category,
      this.brand,
      this.janCode,
      this.sku,
      required this.currentStock,
      required this.minStockLevel,
      this.maxStockLevel,
      required this.unit,
      required this.costPrice,
      required this.sellingPrice,
      this.location,
      this.supplier,
      required this.status,
      required this.isTaxable,
      required this.taxRate,
      this.expiryDate,
      this.batchNumber,
      this.weight,
      this.dimensions,
      this.imageUrls,
      this.notes,
      this.lastCountedAt,
      required this.createdAt,
      required this.updatedAt,
      this.deletedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['salon_id'] = Variable<String>(salonId);
    map['name'] = Variable<String>(name);
    if (!nullToAbsent || nameEn != null) {
      map['name_en'] = Variable<String>(nameEn);
    }
    if (!nullToAbsent || description != null) {
      map['description'] = Variable<String>(description);
    }
    map['category'] = Variable<String>(category);
    if (!nullToAbsent || brand != null) {
      map['brand'] = Variable<String>(brand);
    }
    if (!nullToAbsent || janCode != null) {
      map['jan_code'] = Variable<String>(janCode);
    }
    if (!nullToAbsent || sku != null) {
      map['sku'] = Variable<String>(sku);
    }
    map['current_stock'] = Variable<int>(currentStock);
    map['min_stock_level'] = Variable<int>(minStockLevel);
    if (!nullToAbsent || maxStockLevel != null) {
      map['max_stock_level'] = Variable<int>(maxStockLevel);
    }
    map['unit'] = Variable<String>(unit);
    map['cost_price'] = Variable<double>(costPrice);
    map['selling_price'] = Variable<double>(sellingPrice);
    if (!nullToAbsent || location != null) {
      map['location'] = Variable<String>(location);
    }
    if (!nullToAbsent || supplier != null) {
      map['supplier'] = Variable<String>(supplier);
    }
    map['status'] = Variable<String>(status);
    map['is_taxable'] = Variable<bool>(isTaxable);
    map['tax_rate'] = Variable<double>(taxRate);
    if (!nullToAbsent || expiryDate != null) {
      map['expiry_date'] = Variable<DateTime>(expiryDate);
    }
    if (!nullToAbsent || batchNumber != null) {
      map['batch_number'] = Variable<String>(batchNumber);
    }
    if (!nullToAbsent || weight != null) {
      map['weight'] = Variable<double>(weight);
    }
    if (!nullToAbsent || dimensions != null) {
      map['dimensions'] = Variable<String>(dimensions);
    }
    if (!nullToAbsent || imageUrls != null) {
      map['image_urls'] = Variable<String>(imageUrls);
    }
    if (!nullToAbsent || notes != null) {
      map['notes'] = Variable<String>(notes);
    }
    if (!nullToAbsent || lastCountedAt != null) {
      map['last_counted_at'] = Variable<DateTime>(lastCountedAt);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    if (!nullToAbsent || deletedAt != null) {
      map['deleted_at'] = Variable<DateTime>(deletedAt);
    }
    return map;
  }

  InventoryCompanion toCompanion(bool nullToAbsent) {
    return InventoryCompanion(
      id: Value(id),
      salonId: Value(salonId),
      name: Value(name),
      nameEn:
          nameEn == null && nullToAbsent ? const Value.absent() : Value(nameEn),
      description: description == null && nullToAbsent
          ? const Value.absent()
          : Value(description),
      category: Value(category),
      brand:
          brand == null && nullToAbsent ? const Value.absent() : Value(brand),
      janCode: janCode == null && nullToAbsent
          ? const Value.absent()
          : Value(janCode),
      sku: sku == null && nullToAbsent ? const Value.absent() : Value(sku),
      currentStock: Value(currentStock),
      minStockLevel: Value(minStockLevel),
      maxStockLevel: maxStockLevel == null && nullToAbsent
          ? const Value.absent()
          : Value(maxStockLevel),
      unit: Value(unit),
      costPrice: Value(costPrice),
      sellingPrice: Value(sellingPrice),
      location: location == null && nullToAbsent
          ? const Value.absent()
          : Value(location),
      supplier: supplier == null && nullToAbsent
          ? const Value.absent()
          : Value(supplier),
      status: Value(status),
      isTaxable: Value(isTaxable),
      taxRate: Value(taxRate),
      expiryDate: expiryDate == null && nullToAbsent
          ? const Value.absent()
          : Value(expiryDate),
      batchNumber: batchNumber == null && nullToAbsent
          ? const Value.absent()
          : Value(batchNumber),
      weight:
          weight == null && nullToAbsent ? const Value.absent() : Value(weight),
      dimensions: dimensions == null && nullToAbsent
          ? const Value.absent()
          : Value(dimensions),
      imageUrls: imageUrls == null && nullToAbsent
          ? const Value.absent()
          : Value(imageUrls),
      notes:
          notes == null && nullToAbsent ? const Value.absent() : Value(notes),
      lastCountedAt: lastCountedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(lastCountedAt),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
      deletedAt: deletedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(deletedAt),
    );
  }

  factory InventoryProduct.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return InventoryProduct(
      id: serializer.fromJson<String>(json['id']),
      salonId: serializer.fromJson<String>(json['salonId']),
      name: serializer.fromJson<String>(json['name']),
      nameEn: serializer.fromJson<String?>(json['nameEn']),
      description: serializer.fromJson<String?>(json['description']),
      category: serializer.fromJson<String>(json['category']),
      brand: serializer.fromJson<String?>(json['brand']),
      janCode: serializer.fromJson<String?>(json['janCode']),
      sku: serializer.fromJson<String?>(json['sku']),
      currentStock: serializer.fromJson<int>(json['currentStock']),
      minStockLevel: serializer.fromJson<int>(json['minStockLevel']),
      maxStockLevel: serializer.fromJson<int?>(json['maxStockLevel']),
      unit: serializer.fromJson<String>(json['unit']),
      costPrice: serializer.fromJson<double>(json['costPrice']),
      sellingPrice: serializer.fromJson<double>(json['sellingPrice']),
      location: serializer.fromJson<String?>(json['location']),
      supplier: serializer.fromJson<String?>(json['supplier']),
      status: serializer.fromJson<String>(json['status']),
      isTaxable: serializer.fromJson<bool>(json['isTaxable']),
      taxRate: serializer.fromJson<double>(json['taxRate']),
      expiryDate: serializer.fromJson<DateTime?>(json['expiryDate']),
      batchNumber: serializer.fromJson<String?>(json['batchNumber']),
      weight: serializer.fromJson<double?>(json['weight']),
      dimensions: serializer.fromJson<String?>(json['dimensions']),
      imageUrls: serializer.fromJson<String?>(json['imageUrls']),
      notes: serializer.fromJson<String?>(json['notes']),
      lastCountedAt: serializer.fromJson<DateTime?>(json['lastCountedAt']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
      deletedAt: serializer.fromJson<DateTime?>(json['deletedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'salonId': serializer.toJson<String>(salonId),
      'name': serializer.toJson<String>(name),
      'nameEn': serializer.toJson<String?>(nameEn),
      'description': serializer.toJson<String?>(description),
      'category': serializer.toJson<String>(category),
      'brand': serializer.toJson<String?>(brand),
      'janCode': serializer.toJson<String?>(janCode),
      'sku': serializer.toJson<String?>(sku),
      'currentStock': serializer.toJson<int>(currentStock),
      'minStockLevel': serializer.toJson<int>(minStockLevel),
      'maxStockLevel': serializer.toJson<int?>(maxStockLevel),
      'unit': serializer.toJson<String>(unit),
      'costPrice': serializer.toJson<double>(costPrice),
      'sellingPrice': serializer.toJson<double>(sellingPrice),
      'location': serializer.toJson<String?>(location),
      'supplier': serializer.toJson<String?>(supplier),
      'status': serializer.toJson<String>(status),
      'isTaxable': serializer.toJson<bool>(isTaxable),
      'taxRate': serializer.toJson<double>(taxRate),
      'expiryDate': serializer.toJson<DateTime?>(expiryDate),
      'batchNumber': serializer.toJson<String?>(batchNumber),
      'weight': serializer.toJson<double?>(weight),
      'dimensions': serializer.toJson<String?>(dimensions),
      'imageUrls': serializer.toJson<String?>(imageUrls),
      'notes': serializer.toJson<String?>(notes),
      'lastCountedAt': serializer.toJson<DateTime?>(lastCountedAt),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
      'deletedAt': serializer.toJson<DateTime?>(deletedAt),
    };
  }

  InventoryProduct copyWith(
          {String? id,
          String? salonId,
          String? name,
          Value<String?> nameEn = const Value.absent(),
          Value<String?> description = const Value.absent(),
          String? category,
          Value<String?> brand = const Value.absent(),
          Value<String?> janCode = const Value.absent(),
          Value<String?> sku = const Value.absent(),
          int? currentStock,
          int? minStockLevel,
          Value<int?> maxStockLevel = const Value.absent(),
          String? unit,
          double? costPrice,
          double? sellingPrice,
          Value<String?> location = const Value.absent(),
          Value<String?> supplier = const Value.absent(),
          String? status,
          bool? isTaxable,
          double? taxRate,
          Value<DateTime?> expiryDate = const Value.absent(),
          Value<String?> batchNumber = const Value.absent(),
          Value<double?> weight = const Value.absent(),
          Value<String?> dimensions = const Value.absent(),
          Value<String?> imageUrls = const Value.absent(),
          Value<String?> notes = const Value.absent(),
          Value<DateTime?> lastCountedAt = const Value.absent(),
          DateTime? createdAt,
          DateTime? updatedAt,
          Value<DateTime?> deletedAt = const Value.absent()}) =>
      InventoryProduct(
        id: id ?? this.id,
        salonId: salonId ?? this.salonId,
        name: name ?? this.name,
        nameEn: nameEn.present ? nameEn.value : this.nameEn,
        description: description.present ? description.value : this.description,
        category: category ?? this.category,
        brand: brand.present ? brand.value : this.brand,
        janCode: janCode.present ? janCode.value : this.janCode,
        sku: sku.present ? sku.value : this.sku,
        currentStock: currentStock ?? this.currentStock,
        minStockLevel: minStockLevel ?? this.minStockLevel,
        maxStockLevel:
            maxStockLevel.present ? maxStockLevel.value : this.maxStockLevel,
        unit: unit ?? this.unit,
        costPrice: costPrice ?? this.costPrice,
        sellingPrice: sellingPrice ?? this.sellingPrice,
        location: location.present ? location.value : this.location,
        supplier: supplier.present ? supplier.value : this.supplier,
        status: status ?? this.status,
        isTaxable: isTaxable ?? this.isTaxable,
        taxRate: taxRate ?? this.taxRate,
        expiryDate: expiryDate.present ? expiryDate.value : this.expiryDate,
        batchNumber: batchNumber.present ? batchNumber.value : this.batchNumber,
        weight: weight.present ? weight.value : this.weight,
        dimensions: dimensions.present ? dimensions.value : this.dimensions,
        imageUrls: imageUrls.present ? imageUrls.value : this.imageUrls,
        notes: notes.present ? notes.value : this.notes,
        lastCountedAt:
            lastCountedAt.present ? lastCountedAt.value : this.lastCountedAt,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
        deletedAt: deletedAt.present ? deletedAt.value : this.deletedAt,
      );
  InventoryProduct copyWithCompanion(InventoryCompanion data) {
    return InventoryProduct(
      id: data.id.present ? data.id.value : this.id,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      name: data.name.present ? data.name.value : this.name,
      nameEn: data.nameEn.present ? data.nameEn.value : this.nameEn,
      description:
          data.description.present ? data.description.value : this.description,
      category: data.category.present ? data.category.value : this.category,
      brand: data.brand.present ? data.brand.value : this.brand,
      janCode: data.janCode.present ? data.janCode.value : this.janCode,
      sku: data.sku.present ? data.sku.value : this.sku,
      currentStock: data.currentStock.present
          ? data.currentStock.value
          : this.currentStock,
      minStockLevel: data.minStockLevel.present
          ? data.minStockLevel.value
          : this.minStockLevel,
      maxStockLevel: data.maxStockLevel.present
          ? data.maxStockLevel.value
          : this.maxStockLevel,
      unit: data.unit.present ? data.unit.value : this.unit,
      costPrice: data.costPrice.present ? data.costPrice.value : this.costPrice,
      sellingPrice: data.sellingPrice.present
          ? data.sellingPrice.value
          : this.sellingPrice,
      location: data.location.present ? data.location.value : this.location,
      supplier: data.supplier.present ? data.supplier.value : this.supplier,
      status: data.status.present ? data.status.value : this.status,
      isTaxable: data.isTaxable.present ? data.isTaxable.value : this.isTaxable,
      taxRate: data.taxRate.present ? data.taxRate.value : this.taxRate,
      expiryDate:
          data.expiryDate.present ? data.expiryDate.value : this.expiryDate,
      batchNumber:
          data.batchNumber.present ? data.batchNumber.value : this.batchNumber,
      weight: data.weight.present ? data.weight.value : this.weight,
      dimensions:
          data.dimensions.present ? data.dimensions.value : this.dimensions,
      imageUrls: data.imageUrls.present ? data.imageUrls.value : this.imageUrls,
      notes: data.notes.present ? data.notes.value : this.notes,
      lastCountedAt: data.lastCountedAt.present
          ? data.lastCountedAt.value
          : this.lastCountedAt,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
      deletedAt: data.deletedAt.present ? data.deletedAt.value : this.deletedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('InventoryProduct(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('name: $name, ')
          ..write('nameEn: $nameEn, ')
          ..write('description: $description, ')
          ..write('category: $category, ')
          ..write('brand: $brand, ')
          ..write('janCode: $janCode, ')
          ..write('sku: $sku, ')
          ..write('currentStock: $currentStock, ')
          ..write('minStockLevel: $minStockLevel, ')
          ..write('maxStockLevel: $maxStockLevel, ')
          ..write('unit: $unit, ')
          ..write('costPrice: $costPrice, ')
          ..write('sellingPrice: $sellingPrice, ')
          ..write('location: $location, ')
          ..write('supplier: $supplier, ')
          ..write('status: $status, ')
          ..write('isTaxable: $isTaxable, ')
          ..write('taxRate: $taxRate, ')
          ..write('expiryDate: $expiryDate, ')
          ..write('batchNumber: $batchNumber, ')
          ..write('weight: $weight, ')
          ..write('dimensions: $dimensions, ')
          ..write('imageUrls: $imageUrls, ')
          ..write('notes: $notes, ')
          ..write('lastCountedAt: $lastCountedAt, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hashAll([
        id,
        salonId,
        name,
        nameEn,
        description,
        category,
        brand,
        janCode,
        sku,
        currentStock,
        minStockLevel,
        maxStockLevel,
        unit,
        costPrice,
        sellingPrice,
        location,
        supplier,
        status,
        isTaxable,
        taxRate,
        expiryDate,
        batchNumber,
        weight,
        dimensions,
        imageUrls,
        notes,
        lastCountedAt,
        createdAt,
        updatedAt,
        deletedAt
      ]);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is InventoryProduct &&
          other.id == this.id &&
          other.salonId == this.salonId &&
          other.name == this.name &&
          other.nameEn == this.nameEn &&
          other.description == this.description &&
          other.category == this.category &&
          other.brand == this.brand &&
          other.janCode == this.janCode &&
          other.sku == this.sku &&
          other.currentStock == this.currentStock &&
          other.minStockLevel == this.minStockLevel &&
          other.maxStockLevel == this.maxStockLevel &&
          other.unit == this.unit &&
          other.costPrice == this.costPrice &&
          other.sellingPrice == this.sellingPrice &&
          other.location == this.location &&
          other.supplier == this.supplier &&
          other.status == this.status &&
          other.isTaxable == this.isTaxable &&
          other.taxRate == this.taxRate &&
          other.expiryDate == this.expiryDate &&
          other.batchNumber == this.batchNumber &&
          other.weight == this.weight &&
          other.dimensions == this.dimensions &&
          other.imageUrls == this.imageUrls &&
          other.notes == this.notes &&
          other.lastCountedAt == this.lastCountedAt &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt &&
          other.deletedAt == this.deletedAt);
}

class InventoryCompanion extends UpdateCompanion<InventoryProduct> {
  final Value<String> id;
  final Value<String> salonId;
  final Value<String> name;
  final Value<String?> nameEn;
  final Value<String?> description;
  final Value<String> category;
  final Value<String?> brand;
  final Value<String?> janCode;
  final Value<String?> sku;
  final Value<int> currentStock;
  final Value<int> minStockLevel;
  final Value<int?> maxStockLevel;
  final Value<String> unit;
  final Value<double> costPrice;
  final Value<double> sellingPrice;
  final Value<String?> location;
  final Value<String?> supplier;
  final Value<String> status;
  final Value<bool> isTaxable;
  final Value<double> taxRate;
  final Value<DateTime?> expiryDate;
  final Value<String?> batchNumber;
  final Value<double?> weight;
  final Value<String?> dimensions;
  final Value<String?> imageUrls;
  final Value<String?> notes;
  final Value<DateTime?> lastCountedAt;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<DateTime?> deletedAt;
  final Value<int> rowid;
  const InventoryCompanion({
    this.id = const Value.absent(),
    this.salonId = const Value.absent(),
    this.name = const Value.absent(),
    this.nameEn = const Value.absent(),
    this.description = const Value.absent(),
    this.category = const Value.absent(),
    this.brand = const Value.absent(),
    this.janCode = const Value.absent(),
    this.sku = const Value.absent(),
    this.currentStock = const Value.absent(),
    this.minStockLevel = const Value.absent(),
    this.maxStockLevel = const Value.absent(),
    this.unit = const Value.absent(),
    this.costPrice = const Value.absent(),
    this.sellingPrice = const Value.absent(),
    this.location = const Value.absent(),
    this.supplier = const Value.absent(),
    this.status = const Value.absent(),
    this.isTaxable = const Value.absent(),
    this.taxRate = const Value.absent(),
    this.expiryDate = const Value.absent(),
    this.batchNumber = const Value.absent(),
    this.weight = const Value.absent(),
    this.dimensions = const Value.absent(),
    this.imageUrls = const Value.absent(),
    this.notes = const Value.absent(),
    this.lastCountedAt = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  InventoryCompanion.insert({
    required String id,
    required String salonId,
    required String name,
    this.nameEn = const Value.absent(),
    this.description = const Value.absent(),
    required String category,
    this.brand = const Value.absent(),
    this.janCode = const Value.absent(),
    this.sku = const Value.absent(),
    this.currentStock = const Value.absent(),
    this.minStockLevel = const Value.absent(),
    this.maxStockLevel = const Value.absent(),
    this.unit = const Value.absent(),
    required double costPrice,
    required double sellingPrice,
    this.location = const Value.absent(),
    this.supplier = const Value.absent(),
    this.status = const Value.absent(),
    this.isTaxable = const Value.absent(),
    this.taxRate = const Value.absent(),
    this.expiryDate = const Value.absent(),
    this.batchNumber = const Value.absent(),
    this.weight = const Value.absent(),
    this.dimensions = const Value.absent(),
    this.imageUrls = const Value.absent(),
    this.notes = const Value.absent(),
    this.lastCountedAt = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        salonId = Value(salonId),
        name = Value(name),
        category = Value(category),
        costPrice = Value(costPrice),
        sellingPrice = Value(sellingPrice),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<InventoryProduct> custom({
    Expression<String>? id,
    Expression<String>? salonId,
    Expression<String>? name,
    Expression<String>? nameEn,
    Expression<String>? description,
    Expression<String>? category,
    Expression<String>? brand,
    Expression<String>? janCode,
    Expression<String>? sku,
    Expression<int>? currentStock,
    Expression<int>? minStockLevel,
    Expression<int>? maxStockLevel,
    Expression<String>? unit,
    Expression<double>? costPrice,
    Expression<double>? sellingPrice,
    Expression<String>? location,
    Expression<String>? supplier,
    Expression<String>? status,
    Expression<bool>? isTaxable,
    Expression<double>? taxRate,
    Expression<DateTime>? expiryDate,
    Expression<String>? batchNumber,
    Expression<double>? weight,
    Expression<String>? dimensions,
    Expression<String>? imageUrls,
    Expression<String>? notes,
    Expression<DateTime>? lastCountedAt,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<DateTime>? deletedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (salonId != null) 'salon_id': salonId,
      if (name != null) 'name': name,
      if (nameEn != null) 'name_en': nameEn,
      if (description != null) 'description': description,
      if (category != null) 'category': category,
      if (brand != null) 'brand': brand,
      if (janCode != null) 'jan_code': janCode,
      if (sku != null) 'sku': sku,
      if (currentStock != null) 'current_stock': currentStock,
      if (minStockLevel != null) 'min_stock_level': minStockLevel,
      if (maxStockLevel != null) 'max_stock_level': maxStockLevel,
      if (unit != null) 'unit': unit,
      if (costPrice != null) 'cost_price': costPrice,
      if (sellingPrice != null) 'selling_price': sellingPrice,
      if (location != null) 'location': location,
      if (supplier != null) 'supplier': supplier,
      if (status != null) 'status': status,
      if (isTaxable != null) 'is_taxable': isTaxable,
      if (taxRate != null) 'tax_rate': taxRate,
      if (expiryDate != null) 'expiry_date': expiryDate,
      if (batchNumber != null) 'batch_number': batchNumber,
      if (weight != null) 'weight': weight,
      if (dimensions != null) 'dimensions': dimensions,
      if (imageUrls != null) 'image_urls': imageUrls,
      if (notes != null) 'notes': notes,
      if (lastCountedAt != null) 'last_counted_at': lastCountedAt,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (deletedAt != null) 'deleted_at': deletedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  InventoryCompanion copyWith(
      {Value<String>? id,
      Value<String>? salonId,
      Value<String>? name,
      Value<String?>? nameEn,
      Value<String?>? description,
      Value<String>? category,
      Value<String?>? brand,
      Value<String?>? janCode,
      Value<String?>? sku,
      Value<int>? currentStock,
      Value<int>? minStockLevel,
      Value<int?>? maxStockLevel,
      Value<String>? unit,
      Value<double>? costPrice,
      Value<double>? sellingPrice,
      Value<String?>? location,
      Value<String?>? supplier,
      Value<String>? status,
      Value<bool>? isTaxable,
      Value<double>? taxRate,
      Value<DateTime?>? expiryDate,
      Value<String?>? batchNumber,
      Value<double?>? weight,
      Value<String?>? dimensions,
      Value<String?>? imageUrls,
      Value<String?>? notes,
      Value<DateTime?>? lastCountedAt,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<DateTime?>? deletedAt,
      Value<int>? rowid}) {
    return InventoryCompanion(
      id: id ?? this.id,
      salonId: salonId ?? this.salonId,
      name: name ?? this.name,
      nameEn: nameEn ?? this.nameEn,
      description: description ?? this.description,
      category: category ?? this.category,
      brand: brand ?? this.brand,
      janCode: janCode ?? this.janCode,
      sku: sku ?? this.sku,
      currentStock: currentStock ?? this.currentStock,
      minStockLevel: minStockLevel ?? this.minStockLevel,
      maxStockLevel: maxStockLevel ?? this.maxStockLevel,
      unit: unit ?? this.unit,
      costPrice: costPrice ?? this.costPrice,
      sellingPrice: sellingPrice ?? this.sellingPrice,
      location: location ?? this.location,
      supplier: supplier ?? this.supplier,
      status: status ?? this.status,
      isTaxable: isTaxable ?? this.isTaxable,
      taxRate: taxRate ?? this.taxRate,
      expiryDate: expiryDate ?? this.expiryDate,
      batchNumber: batchNumber ?? this.batchNumber,
      weight: weight ?? this.weight,
      dimensions: dimensions ?? this.dimensions,
      imageUrls: imageUrls ?? this.imageUrls,
      notes: notes ?? this.notes,
      lastCountedAt: lastCountedAt ?? this.lastCountedAt,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      deletedAt: deletedAt ?? this.deletedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (name.present) {
      map['name'] = Variable<String>(name.value);
    }
    if (nameEn.present) {
      map['name_en'] = Variable<String>(nameEn.value);
    }
    if (description.present) {
      map['description'] = Variable<String>(description.value);
    }
    if (category.present) {
      map['category'] = Variable<String>(category.value);
    }
    if (brand.present) {
      map['brand'] = Variable<String>(brand.value);
    }
    if (janCode.present) {
      map['jan_code'] = Variable<String>(janCode.value);
    }
    if (sku.present) {
      map['sku'] = Variable<String>(sku.value);
    }
    if (currentStock.present) {
      map['current_stock'] = Variable<int>(currentStock.value);
    }
    if (minStockLevel.present) {
      map['min_stock_level'] = Variable<int>(minStockLevel.value);
    }
    if (maxStockLevel.present) {
      map['max_stock_level'] = Variable<int>(maxStockLevel.value);
    }
    if (unit.present) {
      map['unit'] = Variable<String>(unit.value);
    }
    if (costPrice.present) {
      map['cost_price'] = Variable<double>(costPrice.value);
    }
    if (sellingPrice.present) {
      map['selling_price'] = Variable<double>(sellingPrice.value);
    }
    if (location.present) {
      map['location'] = Variable<String>(location.value);
    }
    if (supplier.present) {
      map['supplier'] = Variable<String>(supplier.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (isTaxable.present) {
      map['is_taxable'] = Variable<bool>(isTaxable.value);
    }
    if (taxRate.present) {
      map['tax_rate'] = Variable<double>(taxRate.value);
    }
    if (expiryDate.present) {
      map['expiry_date'] = Variable<DateTime>(expiryDate.value);
    }
    if (batchNumber.present) {
      map['batch_number'] = Variable<String>(batchNumber.value);
    }
    if (weight.present) {
      map['weight'] = Variable<double>(weight.value);
    }
    if (dimensions.present) {
      map['dimensions'] = Variable<String>(dimensions.value);
    }
    if (imageUrls.present) {
      map['image_urls'] = Variable<String>(imageUrls.value);
    }
    if (notes.present) {
      map['notes'] = Variable<String>(notes.value);
    }
    if (lastCountedAt.present) {
      map['last_counted_at'] = Variable<DateTime>(lastCountedAt.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (deletedAt.present) {
      map['deleted_at'] = Variable<DateTime>(deletedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('InventoryCompanion(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('name: $name, ')
          ..write('nameEn: $nameEn, ')
          ..write('description: $description, ')
          ..write('category: $category, ')
          ..write('brand: $brand, ')
          ..write('janCode: $janCode, ')
          ..write('sku: $sku, ')
          ..write('currentStock: $currentStock, ')
          ..write('minStockLevel: $minStockLevel, ')
          ..write('maxStockLevel: $maxStockLevel, ')
          ..write('unit: $unit, ')
          ..write('costPrice: $costPrice, ')
          ..write('sellingPrice: $sellingPrice, ')
          ..write('location: $location, ')
          ..write('supplier: $supplier, ')
          ..write('status: $status, ')
          ..write('isTaxable: $isTaxable, ')
          ..write('taxRate: $taxRate, ')
          ..write('expiryDate: $expiryDate, ')
          ..write('batchNumber: $batchNumber, ')
          ..write('weight: $weight, ')
          ..write('dimensions: $dimensions, ')
          ..write('imageUrls: $imageUrls, ')
          ..write('notes: $notes, ')
          ..write('lastCountedAt: $lastCountedAt, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $InventoryMovementsTable extends InventoryMovements
    with TableInfo<$InventoryMovementsTable, InventoryMovement> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $InventoryMovementsTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _productIdMeta =
      const VerificationMeta('productId');
  @override
  late final GeneratedColumn<String> productId = GeneratedColumn<String>(
      'product_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints:
          GeneratedColumn.constraintIsAlways('REFERENCES inventory (id)'));
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _movementTypeMeta =
      const VerificationMeta('movementType');
  @override
  late final GeneratedColumn<String> movementType = GeneratedColumn<String>(
      'movement_type', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _quantityMeta =
      const VerificationMeta('quantity');
  @override
  late final GeneratedColumn<int> quantity = GeneratedColumn<int>(
      'quantity', aliasedName, false,
      type: DriftSqlType.int, requiredDuringInsert: true);
  static const VerificationMeta _stockBeforeMeta =
      const VerificationMeta('stockBefore');
  @override
  late final GeneratedColumn<int> stockBefore = GeneratedColumn<int>(
      'stock_before', aliasedName, false,
      type: DriftSqlType.int, requiredDuringInsert: true);
  static const VerificationMeta _stockAfterMeta =
      const VerificationMeta('stockAfter');
  @override
  late final GeneratedColumn<int> stockAfter = GeneratedColumn<int>(
      'stock_after', aliasedName, false,
      type: DriftSqlType.int, requiredDuringInsert: true);
  static const VerificationMeta _unitCostMeta =
      const VerificationMeta('unitCost');
  @override
  late final GeneratedColumn<double> unitCost = GeneratedColumn<double>(
      'unit_cost', aliasedName, true,
      type: DriftSqlType.double, requiredDuringInsert: false);
  static const VerificationMeta _totalValueMeta =
      const VerificationMeta('totalValue');
  @override
  late final GeneratedColumn<double> totalValue = GeneratedColumn<double>(
      'total_value', aliasedName, true,
      type: DriftSqlType.double, requiredDuringInsert: false);
  static const VerificationMeta _appointmentIdMeta =
      const VerificationMeta('appointmentId');
  @override
  late final GeneratedColumn<String> appointmentId = GeneratedColumn<String>(
      'appointment_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _transactionIdMeta =
      const VerificationMeta('transactionId');
  @override
  late final GeneratedColumn<String> transactionId = GeneratedColumn<String>(
      'transaction_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _staffIdMeta =
      const VerificationMeta('staffId');
  @override
  late final GeneratedColumn<String> staffId = GeneratedColumn<String>(
      'staff_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _reasonMeta = const VerificationMeta('reason');
  @override
  late final GeneratedColumn<String> reason = GeneratedColumn<String>(
      'reason', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _notesMeta = const VerificationMeta('notes');
  @override
  late final GeneratedColumn<String> notes = GeneratedColumn<String>(
      'notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _batchNumberMeta =
      const VerificationMeta('batchNumber');
  @override
  late final GeneratedColumn<String> batchNumber = GeneratedColumn<String>(
      'batch_number', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _supplierMeta =
      const VerificationMeta('supplier');
  @override
  late final GeneratedColumn<String> supplier = GeneratedColumn<String>(
      'supplier', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _invoiceNumberMeta =
      const VerificationMeta('invoiceNumber');
  @override
  late final GeneratedColumn<String> invoiceNumber = GeneratedColumn<String>(
      'invoice_number', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        productId,
        salonId,
        movementType,
        quantity,
        stockBefore,
        stockAfter,
        unitCost,
        totalValue,
        appointmentId,
        transactionId,
        staffId,
        reason,
        notes,
        batchNumber,
        supplier,
        invoiceNumber,
        createdAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'inventory_movements';
  @override
  VerificationContext validateIntegrity(Insertable<InventoryMovement> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('product_id')) {
      context.handle(_productIdMeta,
          productId.isAcceptableOrUnknown(data['product_id']!, _productIdMeta));
    } else if (isInserting) {
      context.missing(_productIdMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('movement_type')) {
      context.handle(
          _movementTypeMeta,
          movementType.isAcceptableOrUnknown(
              data['movement_type']!, _movementTypeMeta));
    } else if (isInserting) {
      context.missing(_movementTypeMeta);
    }
    if (data.containsKey('quantity')) {
      context.handle(_quantityMeta,
          quantity.isAcceptableOrUnknown(data['quantity']!, _quantityMeta));
    } else if (isInserting) {
      context.missing(_quantityMeta);
    }
    if (data.containsKey('stock_before')) {
      context.handle(
          _stockBeforeMeta,
          stockBefore.isAcceptableOrUnknown(
              data['stock_before']!, _stockBeforeMeta));
    } else if (isInserting) {
      context.missing(_stockBeforeMeta);
    }
    if (data.containsKey('stock_after')) {
      context.handle(
          _stockAfterMeta,
          stockAfter.isAcceptableOrUnknown(
              data['stock_after']!, _stockAfterMeta));
    } else if (isInserting) {
      context.missing(_stockAfterMeta);
    }
    if (data.containsKey('unit_cost')) {
      context.handle(_unitCostMeta,
          unitCost.isAcceptableOrUnknown(data['unit_cost']!, _unitCostMeta));
    }
    if (data.containsKey('total_value')) {
      context.handle(
          _totalValueMeta,
          totalValue.isAcceptableOrUnknown(
              data['total_value']!, _totalValueMeta));
    }
    if (data.containsKey('appointment_id')) {
      context.handle(
          _appointmentIdMeta,
          appointmentId.isAcceptableOrUnknown(
              data['appointment_id']!, _appointmentIdMeta));
    }
    if (data.containsKey('transaction_id')) {
      context.handle(
          _transactionIdMeta,
          transactionId.isAcceptableOrUnknown(
              data['transaction_id']!, _transactionIdMeta));
    }
    if (data.containsKey('staff_id')) {
      context.handle(_staffIdMeta,
          staffId.isAcceptableOrUnknown(data['staff_id']!, _staffIdMeta));
    } else if (isInserting) {
      context.missing(_staffIdMeta);
    }
    if (data.containsKey('reason')) {
      context.handle(_reasonMeta,
          reason.isAcceptableOrUnknown(data['reason']!, _reasonMeta));
    }
    if (data.containsKey('notes')) {
      context.handle(
          _notesMeta, notes.isAcceptableOrUnknown(data['notes']!, _notesMeta));
    }
    if (data.containsKey('batch_number')) {
      context.handle(
          _batchNumberMeta,
          batchNumber.isAcceptableOrUnknown(
              data['batch_number']!, _batchNumberMeta));
    }
    if (data.containsKey('supplier')) {
      context.handle(_supplierMeta,
          supplier.isAcceptableOrUnknown(data['supplier']!, _supplierMeta));
    }
    if (data.containsKey('invoice_number')) {
      context.handle(
          _invoiceNumberMeta,
          invoiceNumber.isAcceptableOrUnknown(
              data['invoice_number']!, _invoiceNumberMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  InventoryMovement map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return InventoryMovement(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      productId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}product_id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      movementType: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}movement_type'])!,
      quantity: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}quantity'])!,
      stockBefore: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}stock_before'])!,
      stockAfter: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}stock_after'])!,
      unitCost: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}unit_cost']),
      totalValue: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}total_value']),
      appointmentId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}appointment_id']),
      transactionId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}transaction_id']),
      staffId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_id'])!,
      reason: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}reason']),
      notes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}notes']),
      batchNumber: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}batch_number']),
      supplier: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}supplier']),
      invoiceNumber: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}invoice_number']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
    );
  }

  @override
  $InventoryMovementsTable createAlias(String alias) {
    return $InventoryMovementsTable(attachedDatabase, alias);
  }
}

class InventoryMovement extends DataClass
    implements Insertable<InventoryMovement> {
  /// Unique movement identifier
  final String id;

  /// Product reference
  final String productId;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Movement type: IN, OUT, TRANSFER, ADJUSTMENT, WASTE
  final String movementType;

  /// Quantity changed (positive for IN, negative for OUT)
  final int quantity;

  /// Stock level before movement
  final int stockBefore;

  /// Stock level after movement
  final int stockAfter;

  /// Unit cost at time of movement
  final double? unitCost;

  /// Total value of movement
  final double? totalValue;

  /// Reference to appointment if used in service
  final String? appointmentId;

  /// Reference to POS transaction if sold
  final String? transactionId;

  /// Staff member who performed movement
  final String staffId;

  /// Reason for movement
  final String? reason;

  /// Additional notes
  final String? notes;

  /// Batch/lot number affected
  final String? batchNumber;

  /// Supplier reference for purchases
  final String? supplier;

  /// Invoice/receipt number
  final String? invoiceNumber;

  /// When movement occurred
  final DateTime createdAt;
  const InventoryMovement(
      {required this.id,
      required this.productId,
      required this.salonId,
      required this.movementType,
      required this.quantity,
      required this.stockBefore,
      required this.stockAfter,
      this.unitCost,
      this.totalValue,
      this.appointmentId,
      this.transactionId,
      required this.staffId,
      this.reason,
      this.notes,
      this.batchNumber,
      this.supplier,
      this.invoiceNumber,
      required this.createdAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['product_id'] = Variable<String>(productId);
    map['salon_id'] = Variable<String>(salonId);
    map['movement_type'] = Variable<String>(movementType);
    map['quantity'] = Variable<int>(quantity);
    map['stock_before'] = Variable<int>(stockBefore);
    map['stock_after'] = Variable<int>(stockAfter);
    if (!nullToAbsent || unitCost != null) {
      map['unit_cost'] = Variable<double>(unitCost);
    }
    if (!nullToAbsent || totalValue != null) {
      map['total_value'] = Variable<double>(totalValue);
    }
    if (!nullToAbsent || appointmentId != null) {
      map['appointment_id'] = Variable<String>(appointmentId);
    }
    if (!nullToAbsent || transactionId != null) {
      map['transaction_id'] = Variable<String>(transactionId);
    }
    map['staff_id'] = Variable<String>(staffId);
    if (!nullToAbsent || reason != null) {
      map['reason'] = Variable<String>(reason);
    }
    if (!nullToAbsent || notes != null) {
      map['notes'] = Variable<String>(notes);
    }
    if (!nullToAbsent || batchNumber != null) {
      map['batch_number'] = Variable<String>(batchNumber);
    }
    if (!nullToAbsent || supplier != null) {
      map['supplier'] = Variable<String>(supplier);
    }
    if (!nullToAbsent || invoiceNumber != null) {
      map['invoice_number'] = Variable<String>(invoiceNumber);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    return map;
  }

  InventoryMovementsCompanion toCompanion(bool nullToAbsent) {
    return InventoryMovementsCompanion(
      id: Value(id),
      productId: Value(productId),
      salonId: Value(salonId),
      movementType: Value(movementType),
      quantity: Value(quantity),
      stockBefore: Value(stockBefore),
      stockAfter: Value(stockAfter),
      unitCost: unitCost == null && nullToAbsent
          ? const Value.absent()
          : Value(unitCost),
      totalValue: totalValue == null && nullToAbsent
          ? const Value.absent()
          : Value(totalValue),
      appointmentId: appointmentId == null && nullToAbsent
          ? const Value.absent()
          : Value(appointmentId),
      transactionId: transactionId == null && nullToAbsent
          ? const Value.absent()
          : Value(transactionId),
      staffId: Value(staffId),
      reason:
          reason == null && nullToAbsent ? const Value.absent() : Value(reason),
      notes:
          notes == null && nullToAbsent ? const Value.absent() : Value(notes),
      batchNumber: batchNumber == null && nullToAbsent
          ? const Value.absent()
          : Value(batchNumber),
      supplier: supplier == null && nullToAbsent
          ? const Value.absent()
          : Value(supplier),
      invoiceNumber: invoiceNumber == null && nullToAbsent
          ? const Value.absent()
          : Value(invoiceNumber),
      createdAt: Value(createdAt),
    );
  }

  factory InventoryMovement.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return InventoryMovement(
      id: serializer.fromJson<String>(json['id']),
      productId: serializer.fromJson<String>(json['productId']),
      salonId: serializer.fromJson<String>(json['salonId']),
      movementType: serializer.fromJson<String>(json['movementType']),
      quantity: serializer.fromJson<int>(json['quantity']),
      stockBefore: serializer.fromJson<int>(json['stockBefore']),
      stockAfter: serializer.fromJson<int>(json['stockAfter']),
      unitCost: serializer.fromJson<double?>(json['unitCost']),
      totalValue: serializer.fromJson<double?>(json['totalValue']),
      appointmentId: serializer.fromJson<String?>(json['appointmentId']),
      transactionId: serializer.fromJson<String?>(json['transactionId']),
      staffId: serializer.fromJson<String>(json['staffId']),
      reason: serializer.fromJson<String?>(json['reason']),
      notes: serializer.fromJson<String?>(json['notes']),
      batchNumber: serializer.fromJson<String?>(json['batchNumber']),
      supplier: serializer.fromJson<String?>(json['supplier']),
      invoiceNumber: serializer.fromJson<String?>(json['invoiceNumber']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'productId': serializer.toJson<String>(productId),
      'salonId': serializer.toJson<String>(salonId),
      'movementType': serializer.toJson<String>(movementType),
      'quantity': serializer.toJson<int>(quantity),
      'stockBefore': serializer.toJson<int>(stockBefore),
      'stockAfter': serializer.toJson<int>(stockAfter),
      'unitCost': serializer.toJson<double?>(unitCost),
      'totalValue': serializer.toJson<double?>(totalValue),
      'appointmentId': serializer.toJson<String?>(appointmentId),
      'transactionId': serializer.toJson<String?>(transactionId),
      'staffId': serializer.toJson<String>(staffId),
      'reason': serializer.toJson<String?>(reason),
      'notes': serializer.toJson<String?>(notes),
      'batchNumber': serializer.toJson<String?>(batchNumber),
      'supplier': serializer.toJson<String?>(supplier),
      'invoiceNumber': serializer.toJson<String?>(invoiceNumber),
      'createdAt': serializer.toJson<DateTime>(createdAt),
    };
  }

  InventoryMovement copyWith(
          {String? id,
          String? productId,
          String? salonId,
          String? movementType,
          int? quantity,
          int? stockBefore,
          int? stockAfter,
          Value<double?> unitCost = const Value.absent(),
          Value<double?> totalValue = const Value.absent(),
          Value<String?> appointmentId = const Value.absent(),
          Value<String?> transactionId = const Value.absent(),
          String? staffId,
          Value<String?> reason = const Value.absent(),
          Value<String?> notes = const Value.absent(),
          Value<String?> batchNumber = const Value.absent(),
          Value<String?> supplier = const Value.absent(),
          Value<String?> invoiceNumber = const Value.absent(),
          DateTime? createdAt}) =>
      InventoryMovement(
        id: id ?? this.id,
        productId: productId ?? this.productId,
        salonId: salonId ?? this.salonId,
        movementType: movementType ?? this.movementType,
        quantity: quantity ?? this.quantity,
        stockBefore: stockBefore ?? this.stockBefore,
        stockAfter: stockAfter ?? this.stockAfter,
        unitCost: unitCost.present ? unitCost.value : this.unitCost,
        totalValue: totalValue.present ? totalValue.value : this.totalValue,
        appointmentId:
            appointmentId.present ? appointmentId.value : this.appointmentId,
        transactionId:
            transactionId.present ? transactionId.value : this.transactionId,
        staffId: staffId ?? this.staffId,
        reason: reason.present ? reason.value : this.reason,
        notes: notes.present ? notes.value : this.notes,
        batchNumber: batchNumber.present ? batchNumber.value : this.batchNumber,
        supplier: supplier.present ? supplier.value : this.supplier,
        invoiceNumber:
            invoiceNumber.present ? invoiceNumber.value : this.invoiceNumber,
        createdAt: createdAt ?? this.createdAt,
      );
  InventoryMovement copyWithCompanion(InventoryMovementsCompanion data) {
    return InventoryMovement(
      id: data.id.present ? data.id.value : this.id,
      productId: data.productId.present ? data.productId.value : this.productId,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      movementType: data.movementType.present
          ? data.movementType.value
          : this.movementType,
      quantity: data.quantity.present ? data.quantity.value : this.quantity,
      stockBefore:
          data.stockBefore.present ? data.stockBefore.value : this.stockBefore,
      stockAfter:
          data.stockAfter.present ? data.stockAfter.value : this.stockAfter,
      unitCost: data.unitCost.present ? data.unitCost.value : this.unitCost,
      totalValue:
          data.totalValue.present ? data.totalValue.value : this.totalValue,
      appointmentId: data.appointmentId.present
          ? data.appointmentId.value
          : this.appointmentId,
      transactionId: data.transactionId.present
          ? data.transactionId.value
          : this.transactionId,
      staffId: data.staffId.present ? data.staffId.value : this.staffId,
      reason: data.reason.present ? data.reason.value : this.reason,
      notes: data.notes.present ? data.notes.value : this.notes,
      batchNumber:
          data.batchNumber.present ? data.batchNumber.value : this.batchNumber,
      supplier: data.supplier.present ? data.supplier.value : this.supplier,
      invoiceNumber: data.invoiceNumber.present
          ? data.invoiceNumber.value
          : this.invoiceNumber,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('InventoryMovement(')
          ..write('id: $id, ')
          ..write('productId: $productId, ')
          ..write('salonId: $salonId, ')
          ..write('movementType: $movementType, ')
          ..write('quantity: $quantity, ')
          ..write('stockBefore: $stockBefore, ')
          ..write('stockAfter: $stockAfter, ')
          ..write('unitCost: $unitCost, ')
          ..write('totalValue: $totalValue, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('transactionId: $transactionId, ')
          ..write('staffId: $staffId, ')
          ..write('reason: $reason, ')
          ..write('notes: $notes, ')
          ..write('batchNumber: $batchNumber, ')
          ..write('supplier: $supplier, ')
          ..write('invoiceNumber: $invoiceNumber, ')
          ..write('createdAt: $createdAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(
      id,
      productId,
      salonId,
      movementType,
      quantity,
      stockBefore,
      stockAfter,
      unitCost,
      totalValue,
      appointmentId,
      transactionId,
      staffId,
      reason,
      notes,
      batchNumber,
      supplier,
      invoiceNumber,
      createdAt);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is InventoryMovement &&
          other.id == this.id &&
          other.productId == this.productId &&
          other.salonId == this.salonId &&
          other.movementType == this.movementType &&
          other.quantity == this.quantity &&
          other.stockBefore == this.stockBefore &&
          other.stockAfter == this.stockAfter &&
          other.unitCost == this.unitCost &&
          other.totalValue == this.totalValue &&
          other.appointmentId == this.appointmentId &&
          other.transactionId == this.transactionId &&
          other.staffId == this.staffId &&
          other.reason == this.reason &&
          other.notes == this.notes &&
          other.batchNumber == this.batchNumber &&
          other.supplier == this.supplier &&
          other.invoiceNumber == this.invoiceNumber &&
          other.createdAt == this.createdAt);
}

class InventoryMovementsCompanion extends UpdateCompanion<InventoryMovement> {
  final Value<String> id;
  final Value<String> productId;
  final Value<String> salonId;
  final Value<String> movementType;
  final Value<int> quantity;
  final Value<int> stockBefore;
  final Value<int> stockAfter;
  final Value<double?> unitCost;
  final Value<double?> totalValue;
  final Value<String?> appointmentId;
  final Value<String?> transactionId;
  final Value<String> staffId;
  final Value<String?> reason;
  final Value<String?> notes;
  final Value<String?> batchNumber;
  final Value<String?> supplier;
  final Value<String?> invoiceNumber;
  final Value<DateTime> createdAt;
  final Value<int> rowid;
  const InventoryMovementsCompanion({
    this.id = const Value.absent(),
    this.productId = const Value.absent(),
    this.salonId = const Value.absent(),
    this.movementType = const Value.absent(),
    this.quantity = const Value.absent(),
    this.stockBefore = const Value.absent(),
    this.stockAfter = const Value.absent(),
    this.unitCost = const Value.absent(),
    this.totalValue = const Value.absent(),
    this.appointmentId = const Value.absent(),
    this.transactionId = const Value.absent(),
    this.staffId = const Value.absent(),
    this.reason = const Value.absent(),
    this.notes = const Value.absent(),
    this.batchNumber = const Value.absent(),
    this.supplier = const Value.absent(),
    this.invoiceNumber = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  InventoryMovementsCompanion.insert({
    required String id,
    required String productId,
    required String salonId,
    required String movementType,
    required int quantity,
    required int stockBefore,
    required int stockAfter,
    this.unitCost = const Value.absent(),
    this.totalValue = const Value.absent(),
    this.appointmentId = const Value.absent(),
    this.transactionId = const Value.absent(),
    required String staffId,
    this.reason = const Value.absent(),
    this.notes = const Value.absent(),
    this.batchNumber = const Value.absent(),
    this.supplier = const Value.absent(),
    this.invoiceNumber = const Value.absent(),
    required DateTime createdAt,
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        productId = Value(productId),
        salonId = Value(salonId),
        movementType = Value(movementType),
        quantity = Value(quantity),
        stockBefore = Value(stockBefore),
        stockAfter = Value(stockAfter),
        staffId = Value(staffId),
        createdAt = Value(createdAt);
  static Insertable<InventoryMovement> custom({
    Expression<String>? id,
    Expression<String>? productId,
    Expression<String>? salonId,
    Expression<String>? movementType,
    Expression<int>? quantity,
    Expression<int>? stockBefore,
    Expression<int>? stockAfter,
    Expression<double>? unitCost,
    Expression<double>? totalValue,
    Expression<String>? appointmentId,
    Expression<String>? transactionId,
    Expression<String>? staffId,
    Expression<String>? reason,
    Expression<String>? notes,
    Expression<String>? batchNumber,
    Expression<String>? supplier,
    Expression<String>? invoiceNumber,
    Expression<DateTime>? createdAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (productId != null) 'product_id': productId,
      if (salonId != null) 'salon_id': salonId,
      if (movementType != null) 'movement_type': movementType,
      if (quantity != null) 'quantity': quantity,
      if (stockBefore != null) 'stock_before': stockBefore,
      if (stockAfter != null) 'stock_after': stockAfter,
      if (unitCost != null) 'unit_cost': unitCost,
      if (totalValue != null) 'total_value': totalValue,
      if (appointmentId != null) 'appointment_id': appointmentId,
      if (transactionId != null) 'transaction_id': transactionId,
      if (staffId != null) 'staff_id': staffId,
      if (reason != null) 'reason': reason,
      if (notes != null) 'notes': notes,
      if (batchNumber != null) 'batch_number': batchNumber,
      if (supplier != null) 'supplier': supplier,
      if (invoiceNumber != null) 'invoice_number': invoiceNumber,
      if (createdAt != null) 'created_at': createdAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  InventoryMovementsCompanion copyWith(
      {Value<String>? id,
      Value<String>? productId,
      Value<String>? salonId,
      Value<String>? movementType,
      Value<int>? quantity,
      Value<int>? stockBefore,
      Value<int>? stockAfter,
      Value<double?>? unitCost,
      Value<double?>? totalValue,
      Value<String?>? appointmentId,
      Value<String?>? transactionId,
      Value<String>? staffId,
      Value<String?>? reason,
      Value<String?>? notes,
      Value<String?>? batchNumber,
      Value<String?>? supplier,
      Value<String?>? invoiceNumber,
      Value<DateTime>? createdAt,
      Value<int>? rowid}) {
    return InventoryMovementsCompanion(
      id: id ?? this.id,
      productId: productId ?? this.productId,
      salonId: salonId ?? this.salonId,
      movementType: movementType ?? this.movementType,
      quantity: quantity ?? this.quantity,
      stockBefore: stockBefore ?? this.stockBefore,
      stockAfter: stockAfter ?? this.stockAfter,
      unitCost: unitCost ?? this.unitCost,
      totalValue: totalValue ?? this.totalValue,
      appointmentId: appointmentId ?? this.appointmentId,
      transactionId: transactionId ?? this.transactionId,
      staffId: staffId ?? this.staffId,
      reason: reason ?? this.reason,
      notes: notes ?? this.notes,
      batchNumber: batchNumber ?? this.batchNumber,
      supplier: supplier ?? this.supplier,
      invoiceNumber: invoiceNumber ?? this.invoiceNumber,
      createdAt: createdAt ?? this.createdAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (productId.present) {
      map['product_id'] = Variable<String>(productId.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (movementType.present) {
      map['movement_type'] = Variable<String>(movementType.value);
    }
    if (quantity.present) {
      map['quantity'] = Variable<int>(quantity.value);
    }
    if (stockBefore.present) {
      map['stock_before'] = Variable<int>(stockBefore.value);
    }
    if (stockAfter.present) {
      map['stock_after'] = Variable<int>(stockAfter.value);
    }
    if (unitCost.present) {
      map['unit_cost'] = Variable<double>(unitCost.value);
    }
    if (totalValue.present) {
      map['total_value'] = Variable<double>(totalValue.value);
    }
    if (appointmentId.present) {
      map['appointment_id'] = Variable<String>(appointmentId.value);
    }
    if (transactionId.present) {
      map['transaction_id'] = Variable<String>(transactionId.value);
    }
    if (staffId.present) {
      map['staff_id'] = Variable<String>(staffId.value);
    }
    if (reason.present) {
      map['reason'] = Variable<String>(reason.value);
    }
    if (notes.present) {
      map['notes'] = Variable<String>(notes.value);
    }
    if (batchNumber.present) {
      map['batch_number'] = Variable<String>(batchNumber.value);
    }
    if (supplier.present) {
      map['supplier'] = Variable<String>(supplier.value);
    }
    if (invoiceNumber.present) {
      map['invoice_number'] = Variable<String>(invoiceNumber.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('InventoryMovementsCompanion(')
          ..write('id: $id, ')
          ..write('productId: $productId, ')
          ..write('salonId: $salonId, ')
          ..write('movementType: $movementType, ')
          ..write('quantity: $quantity, ')
          ..write('stockBefore: $stockBefore, ')
          ..write('stockAfter: $stockAfter, ')
          ..write('unitCost: $unitCost, ')
          ..write('totalValue: $totalValue, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('transactionId: $transactionId, ')
          ..write('staffId: $staffId, ')
          ..write('reason: $reason, ')
          ..write('notes: $notes, ')
          ..write('batchNumber: $batchNumber, ')
          ..write('supplier: $supplier, ')
          ..write('invoiceNumber: $invoiceNumber, ')
          ..write('createdAt: $createdAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $PosTransactionsTable extends PosTransactions
    with TableInfo<$PosTransactionsTable, PosTransaction> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $PosTransactionsTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _transactionNumberMeta =
      const VerificationMeta('transactionNumber');
  @override
  late final GeneratedColumn<String> transactionNumber =
      GeneratedColumn<String>('transaction_number', aliasedName, false,
          type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _clientIdMeta =
      const VerificationMeta('clientId');
  @override
  late final GeneratedColumn<String> clientId = GeneratedColumn<String>(
      'client_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _appointmentIdMeta =
      const VerificationMeta('appointmentId');
  @override
  late final GeneratedColumn<String> appointmentId = GeneratedColumn<String>(
      'appointment_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _staffIdMeta =
      const VerificationMeta('staffId');
  @override
  late final GeneratedColumn<String> staffId = GeneratedColumn<String>(
      'staff_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _transactionTypeMeta =
      const VerificationMeta('transactionType');
  @override
  late final GeneratedColumn<String> transactionType = GeneratedColumn<String>(
      'transaction_type', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('mixed'));
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('in_progress'));
  static const VerificationMeta _subtotalMeta =
      const VerificationMeta('subtotal');
  @override
  late final GeneratedColumn<double> subtotal = GeneratedColumn<double>(
      'subtotal', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _discountAmountMeta =
      const VerificationMeta('discountAmount');
  @override
  late final GeneratedColumn<double> discountAmount = GeneratedColumn<double>(
      'discount_amount', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _taxAmountMeta =
      const VerificationMeta('taxAmount');
  @override
  late final GeneratedColumn<double> taxAmount = GeneratedColumn<double>(
      'tax_amount', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _totalAmountMeta =
      const VerificationMeta('totalAmount');
  @override
  late final GeneratedColumn<double> totalAmount = GeneratedColumn<double>(
      'total_amount', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _tenderedAmountMeta =
      const VerificationMeta('tenderedAmount');
  @override
  late final GeneratedColumn<double> tenderedAmount = GeneratedColumn<double>(
      'tendered_amount', aliasedName, true,
      type: DriftSqlType.double, requiredDuringInsert: false);
  static const VerificationMeta _changeAmountMeta =
      const VerificationMeta('changeAmount');
  @override
  late final GeneratedColumn<double> changeAmount = GeneratedColumn<double>(
      'change_amount', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _paymentMethodMeta =
      const VerificationMeta('paymentMethod');
  @override
  late final GeneratedColumn<String> paymentMethod = GeneratedColumn<String>(
      'payment_method', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _paymentStatusMeta =
      const VerificationMeta('paymentStatus');
  @override
  late final GeneratedColumn<String> paymentStatus = GeneratedColumn<String>(
      'payment_status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('pending'));
  static const VerificationMeta _receiptNumberMeta =
      const VerificationMeta('receiptNumber');
  @override
  late final GeneratedColumn<String> receiptNumber = GeneratedColumn<String>(
      'receipt_number', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _customerNotesMeta =
      const VerificationMeta('customerNotes');
  @override
  late final GeneratedColumn<String> customerNotes = GeneratedColumn<String>(
      'customer_notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _internalNotesMeta =
      const VerificationMeta('internalNotes');
  @override
  late final GeneratedColumn<String> internalNotes = GeneratedColumn<String>(
      'internal_notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _refundReasonMeta =
      const VerificationMeta('refundReason');
  @override
  late final GeneratedColumn<String> refundReason = GeneratedColumn<String>(
      'refund_reason', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _originalTransactionIdMeta =
      const VerificationMeta('originalTransactionId');
  @override
  late final GeneratedColumn<String> originalTransactionId =
      GeneratedColumn<String>('original_transaction_id', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _tipsAmountMeta =
      const VerificationMeta('tipsAmount');
  @override
  late final GeneratedColumn<double> tipsAmount = GeneratedColumn<double>(
      'tips_amount', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _pointsEarnedMeta =
      const VerificationMeta('pointsEarned');
  @override
  late final GeneratedColumn<int> pointsEarned = GeneratedColumn<int>(
      'points_earned', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _pointsRedeemedMeta =
      const VerificationMeta('pointsRedeemed');
  @override
  late final GeneratedColumn<int> pointsRedeemed = GeneratedColumn<int>(
      'points_redeemed', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _completedAtMeta =
      const VerificationMeta('completedAt');
  @override
  late final GeneratedColumn<DateTime> completedAt = GeneratedColumn<DateTime>(
      'completed_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _transactionDateMeta =
      const VerificationMeta('transactionDate');
  @override
  late final GeneratedColumn<DateTime> transactionDate =
      GeneratedColumn<DateTime>('transaction_date', aliasedName, false,
          type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        salonId,
        transactionNumber,
        clientId,
        appointmentId,
        staffId,
        transactionType,
        status,
        subtotal,
        discountAmount,
        taxAmount,
        totalAmount,
        tenderedAmount,
        changeAmount,
        paymentMethod,
        paymentStatus,
        receiptNumber,
        customerNotes,
        internalNotes,
        refundReason,
        originalTransactionId,
        tipsAmount,
        pointsEarned,
        pointsRedeemed,
        createdAt,
        completedAt,
        updatedAt,
        transactionDate
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'pos_transactions';
  @override
  VerificationContext validateIntegrity(Insertable<PosTransaction> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('transaction_number')) {
      context.handle(
          _transactionNumberMeta,
          transactionNumber.isAcceptableOrUnknown(
              data['transaction_number']!, _transactionNumberMeta));
    } else if (isInserting) {
      context.missing(_transactionNumberMeta);
    }
    if (data.containsKey('client_id')) {
      context.handle(_clientIdMeta,
          clientId.isAcceptableOrUnknown(data['client_id']!, _clientIdMeta));
    }
    if (data.containsKey('appointment_id')) {
      context.handle(
          _appointmentIdMeta,
          appointmentId.isAcceptableOrUnknown(
              data['appointment_id']!, _appointmentIdMeta));
    }
    if (data.containsKey('staff_id')) {
      context.handle(_staffIdMeta,
          staffId.isAcceptableOrUnknown(data['staff_id']!, _staffIdMeta));
    } else if (isInserting) {
      context.missing(_staffIdMeta);
    }
    if (data.containsKey('transaction_type')) {
      context.handle(
          _transactionTypeMeta,
          transactionType.isAcceptableOrUnknown(
              data['transaction_type']!, _transactionTypeMeta));
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('subtotal')) {
      context.handle(_subtotalMeta,
          subtotal.isAcceptableOrUnknown(data['subtotal']!, _subtotalMeta));
    }
    if (data.containsKey('discount_amount')) {
      context.handle(
          _discountAmountMeta,
          discountAmount.isAcceptableOrUnknown(
              data['discount_amount']!, _discountAmountMeta));
    }
    if (data.containsKey('tax_amount')) {
      context.handle(_taxAmountMeta,
          taxAmount.isAcceptableOrUnknown(data['tax_amount']!, _taxAmountMeta));
    }
    if (data.containsKey('total_amount')) {
      context.handle(
          _totalAmountMeta,
          totalAmount.isAcceptableOrUnknown(
              data['total_amount']!, _totalAmountMeta));
    }
    if (data.containsKey('tendered_amount')) {
      context.handle(
          _tenderedAmountMeta,
          tenderedAmount.isAcceptableOrUnknown(
              data['tendered_amount']!, _tenderedAmountMeta));
    }
    if (data.containsKey('change_amount')) {
      context.handle(
          _changeAmountMeta,
          changeAmount.isAcceptableOrUnknown(
              data['change_amount']!, _changeAmountMeta));
    }
    if (data.containsKey('payment_method')) {
      context.handle(
          _paymentMethodMeta,
          paymentMethod.isAcceptableOrUnknown(
              data['payment_method']!, _paymentMethodMeta));
    } else if (isInserting) {
      context.missing(_paymentMethodMeta);
    }
    if (data.containsKey('payment_status')) {
      context.handle(
          _paymentStatusMeta,
          paymentStatus.isAcceptableOrUnknown(
              data['payment_status']!, _paymentStatusMeta));
    }
    if (data.containsKey('receipt_number')) {
      context.handle(
          _receiptNumberMeta,
          receiptNumber.isAcceptableOrUnknown(
              data['receipt_number']!, _receiptNumberMeta));
    }
    if (data.containsKey('customer_notes')) {
      context.handle(
          _customerNotesMeta,
          customerNotes.isAcceptableOrUnknown(
              data['customer_notes']!, _customerNotesMeta));
    }
    if (data.containsKey('internal_notes')) {
      context.handle(
          _internalNotesMeta,
          internalNotes.isAcceptableOrUnknown(
              data['internal_notes']!, _internalNotesMeta));
    }
    if (data.containsKey('refund_reason')) {
      context.handle(
          _refundReasonMeta,
          refundReason.isAcceptableOrUnknown(
              data['refund_reason']!, _refundReasonMeta));
    }
    if (data.containsKey('original_transaction_id')) {
      context.handle(
          _originalTransactionIdMeta,
          originalTransactionId.isAcceptableOrUnknown(
              data['original_transaction_id']!, _originalTransactionIdMeta));
    }
    if (data.containsKey('tips_amount')) {
      context.handle(
          _tipsAmountMeta,
          tipsAmount.isAcceptableOrUnknown(
              data['tips_amount']!, _tipsAmountMeta));
    }
    if (data.containsKey('points_earned')) {
      context.handle(
          _pointsEarnedMeta,
          pointsEarned.isAcceptableOrUnknown(
              data['points_earned']!, _pointsEarnedMeta));
    }
    if (data.containsKey('points_redeemed')) {
      context.handle(
          _pointsRedeemedMeta,
          pointsRedeemed.isAcceptableOrUnknown(
              data['points_redeemed']!, _pointsRedeemedMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('completed_at')) {
      context.handle(
          _completedAtMeta,
          completedAt.isAcceptableOrUnknown(
              data['completed_at']!, _completedAtMeta));
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    if (data.containsKey('transaction_date')) {
      context.handle(
          _transactionDateMeta,
          transactionDate.isAcceptableOrUnknown(
              data['transaction_date']!, _transactionDateMeta));
    } else if (isInserting) {
      context.missing(_transactionDateMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  PosTransaction map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return PosTransaction(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      transactionNumber: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}transaction_number'])!,
      clientId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}client_id']),
      appointmentId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}appointment_id']),
      staffId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_id'])!,
      transactionType: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}transaction_type'])!,
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      subtotal: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}subtotal'])!,
      discountAmount: attachedDatabase.typeMapping.read(
          DriftSqlType.double, data['${effectivePrefix}discount_amount'])!,
      taxAmount: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}tax_amount'])!,
      totalAmount: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}total_amount'])!,
      tenderedAmount: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}tendered_amount']),
      changeAmount: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}change_amount'])!,
      paymentMethod: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}payment_method'])!,
      paymentStatus: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}payment_status'])!,
      receiptNumber: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}receipt_number']),
      customerNotes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}customer_notes']),
      internalNotes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}internal_notes']),
      refundReason: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}refund_reason']),
      originalTransactionId: attachedDatabase.typeMapping.read(
          DriftSqlType.string,
          data['${effectivePrefix}original_transaction_id']),
      tipsAmount: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}tips_amount'])!,
      pointsEarned: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}points_earned'])!,
      pointsRedeemed: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}points_redeemed'])!,
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      completedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}completed_at']),
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
      transactionDate: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}transaction_date'])!,
    );
  }

  @override
  $PosTransactionsTable createAlias(String alias) {
    return $PosTransactionsTable(attachedDatabase, alias);
  }
}

class PosTransaction extends DataClass implements Insertable<PosTransaction> {
  /// Unique transaction identifier
  final String id;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Transaction number (human-readable)
  final String transactionNumber;

  /// Client reference (can be null for walk-ins)
  final String? clientId;

  /// Associated appointment (can be null for retail sales)
  final String? appointmentId;

  /// Staff member who processed the transaction
  final String staffId;

  /// Transaction type: service, retail, mixed
  final String transactionType;

  /// Transaction status: in_progress, completed, cancelled, refunded
  final String status;

  /// Subtotal before tax
  final double subtotal;

  /// Discount amount
  final double discountAmount;

  /// Tax amount (10% consumption tax in Japan)
  final double taxAmount;

  /// Total amount including tax
  final double totalAmount;

  /// Amount tendered by customer
  final double? tenderedAmount;

  /// Change given to customer
  final double changeAmount;

  /// Payment method: cash, card, mobile_pay, mixed
  final String paymentMethod;

  /// Payment status: pending, completed, failed
  final String paymentStatus;

  /// Receipt number
  final String? receiptNumber;

  /// Customer notes or special requests
  final String? customerNotes;

  /// Internal transaction notes
  final String? internalNotes;

  /// Refund reason if applicable
  final String? refundReason;

  /// Original transaction ID for refunds
  final String? originalTransactionId;

  /// Tips amount
  final double tipsAmount;

  /// Points earned by customer
  final int pointsEarned;

  /// Points redeemed by customer
  final int pointsRedeemed;

  /// When transaction was started
  final DateTime createdAt;

  /// When transaction was completed
  final DateTime? completedAt;

  /// When transaction was last updated
  final DateTime updatedAt;

  /// Transaction date (for daily reporting)
  final DateTime transactionDate;
  const PosTransaction(
      {required this.id,
      required this.salonId,
      required this.transactionNumber,
      this.clientId,
      this.appointmentId,
      required this.staffId,
      required this.transactionType,
      required this.status,
      required this.subtotal,
      required this.discountAmount,
      required this.taxAmount,
      required this.totalAmount,
      this.tenderedAmount,
      required this.changeAmount,
      required this.paymentMethod,
      required this.paymentStatus,
      this.receiptNumber,
      this.customerNotes,
      this.internalNotes,
      this.refundReason,
      this.originalTransactionId,
      required this.tipsAmount,
      required this.pointsEarned,
      required this.pointsRedeemed,
      required this.createdAt,
      this.completedAt,
      required this.updatedAt,
      required this.transactionDate});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['salon_id'] = Variable<String>(salonId);
    map['transaction_number'] = Variable<String>(transactionNumber);
    if (!nullToAbsent || clientId != null) {
      map['client_id'] = Variable<String>(clientId);
    }
    if (!nullToAbsent || appointmentId != null) {
      map['appointment_id'] = Variable<String>(appointmentId);
    }
    map['staff_id'] = Variable<String>(staffId);
    map['transaction_type'] = Variable<String>(transactionType);
    map['status'] = Variable<String>(status);
    map['subtotal'] = Variable<double>(subtotal);
    map['discount_amount'] = Variable<double>(discountAmount);
    map['tax_amount'] = Variable<double>(taxAmount);
    map['total_amount'] = Variable<double>(totalAmount);
    if (!nullToAbsent || tenderedAmount != null) {
      map['tendered_amount'] = Variable<double>(tenderedAmount);
    }
    map['change_amount'] = Variable<double>(changeAmount);
    map['payment_method'] = Variable<String>(paymentMethod);
    map['payment_status'] = Variable<String>(paymentStatus);
    if (!nullToAbsent || receiptNumber != null) {
      map['receipt_number'] = Variable<String>(receiptNumber);
    }
    if (!nullToAbsent || customerNotes != null) {
      map['customer_notes'] = Variable<String>(customerNotes);
    }
    if (!nullToAbsent || internalNotes != null) {
      map['internal_notes'] = Variable<String>(internalNotes);
    }
    if (!nullToAbsent || refundReason != null) {
      map['refund_reason'] = Variable<String>(refundReason);
    }
    if (!nullToAbsent || originalTransactionId != null) {
      map['original_transaction_id'] = Variable<String>(originalTransactionId);
    }
    map['tips_amount'] = Variable<double>(tipsAmount);
    map['points_earned'] = Variable<int>(pointsEarned);
    map['points_redeemed'] = Variable<int>(pointsRedeemed);
    map['created_at'] = Variable<DateTime>(createdAt);
    if (!nullToAbsent || completedAt != null) {
      map['completed_at'] = Variable<DateTime>(completedAt);
    }
    map['updated_at'] = Variable<DateTime>(updatedAt);
    map['transaction_date'] = Variable<DateTime>(transactionDate);
    return map;
  }

  PosTransactionsCompanion toCompanion(bool nullToAbsent) {
    return PosTransactionsCompanion(
      id: Value(id),
      salonId: Value(salonId),
      transactionNumber: Value(transactionNumber),
      clientId: clientId == null && nullToAbsent
          ? const Value.absent()
          : Value(clientId),
      appointmentId: appointmentId == null && nullToAbsent
          ? const Value.absent()
          : Value(appointmentId),
      staffId: Value(staffId),
      transactionType: Value(transactionType),
      status: Value(status),
      subtotal: Value(subtotal),
      discountAmount: Value(discountAmount),
      taxAmount: Value(taxAmount),
      totalAmount: Value(totalAmount),
      tenderedAmount: tenderedAmount == null && nullToAbsent
          ? const Value.absent()
          : Value(tenderedAmount),
      changeAmount: Value(changeAmount),
      paymentMethod: Value(paymentMethod),
      paymentStatus: Value(paymentStatus),
      receiptNumber: receiptNumber == null && nullToAbsent
          ? const Value.absent()
          : Value(receiptNumber),
      customerNotes: customerNotes == null && nullToAbsent
          ? const Value.absent()
          : Value(customerNotes),
      internalNotes: internalNotes == null && nullToAbsent
          ? const Value.absent()
          : Value(internalNotes),
      refundReason: refundReason == null && nullToAbsent
          ? const Value.absent()
          : Value(refundReason),
      originalTransactionId: originalTransactionId == null && nullToAbsent
          ? const Value.absent()
          : Value(originalTransactionId),
      tipsAmount: Value(tipsAmount),
      pointsEarned: Value(pointsEarned),
      pointsRedeemed: Value(pointsRedeemed),
      createdAt: Value(createdAt),
      completedAt: completedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(completedAt),
      updatedAt: Value(updatedAt),
      transactionDate: Value(transactionDate),
    );
  }

  factory PosTransaction.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return PosTransaction(
      id: serializer.fromJson<String>(json['id']),
      salonId: serializer.fromJson<String>(json['salonId']),
      transactionNumber: serializer.fromJson<String>(json['transactionNumber']),
      clientId: serializer.fromJson<String?>(json['clientId']),
      appointmentId: serializer.fromJson<String?>(json['appointmentId']),
      staffId: serializer.fromJson<String>(json['staffId']),
      transactionType: serializer.fromJson<String>(json['transactionType']),
      status: serializer.fromJson<String>(json['status']),
      subtotal: serializer.fromJson<double>(json['subtotal']),
      discountAmount: serializer.fromJson<double>(json['discountAmount']),
      taxAmount: serializer.fromJson<double>(json['taxAmount']),
      totalAmount: serializer.fromJson<double>(json['totalAmount']),
      tenderedAmount: serializer.fromJson<double?>(json['tenderedAmount']),
      changeAmount: serializer.fromJson<double>(json['changeAmount']),
      paymentMethod: serializer.fromJson<String>(json['paymentMethod']),
      paymentStatus: serializer.fromJson<String>(json['paymentStatus']),
      receiptNumber: serializer.fromJson<String?>(json['receiptNumber']),
      customerNotes: serializer.fromJson<String?>(json['customerNotes']),
      internalNotes: serializer.fromJson<String?>(json['internalNotes']),
      refundReason: serializer.fromJson<String?>(json['refundReason']),
      originalTransactionId:
          serializer.fromJson<String?>(json['originalTransactionId']),
      tipsAmount: serializer.fromJson<double>(json['tipsAmount']),
      pointsEarned: serializer.fromJson<int>(json['pointsEarned']),
      pointsRedeemed: serializer.fromJson<int>(json['pointsRedeemed']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      completedAt: serializer.fromJson<DateTime?>(json['completedAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
      transactionDate: serializer.fromJson<DateTime>(json['transactionDate']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'salonId': serializer.toJson<String>(salonId),
      'transactionNumber': serializer.toJson<String>(transactionNumber),
      'clientId': serializer.toJson<String?>(clientId),
      'appointmentId': serializer.toJson<String?>(appointmentId),
      'staffId': serializer.toJson<String>(staffId),
      'transactionType': serializer.toJson<String>(transactionType),
      'status': serializer.toJson<String>(status),
      'subtotal': serializer.toJson<double>(subtotal),
      'discountAmount': serializer.toJson<double>(discountAmount),
      'taxAmount': serializer.toJson<double>(taxAmount),
      'totalAmount': serializer.toJson<double>(totalAmount),
      'tenderedAmount': serializer.toJson<double?>(tenderedAmount),
      'changeAmount': serializer.toJson<double>(changeAmount),
      'paymentMethod': serializer.toJson<String>(paymentMethod),
      'paymentStatus': serializer.toJson<String>(paymentStatus),
      'receiptNumber': serializer.toJson<String?>(receiptNumber),
      'customerNotes': serializer.toJson<String?>(customerNotes),
      'internalNotes': serializer.toJson<String?>(internalNotes),
      'refundReason': serializer.toJson<String?>(refundReason),
      'originalTransactionId':
          serializer.toJson<String?>(originalTransactionId),
      'tipsAmount': serializer.toJson<double>(tipsAmount),
      'pointsEarned': serializer.toJson<int>(pointsEarned),
      'pointsRedeemed': serializer.toJson<int>(pointsRedeemed),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'completedAt': serializer.toJson<DateTime?>(completedAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
      'transactionDate': serializer.toJson<DateTime>(transactionDate),
    };
  }

  PosTransaction copyWith(
          {String? id,
          String? salonId,
          String? transactionNumber,
          Value<String?> clientId = const Value.absent(),
          Value<String?> appointmentId = const Value.absent(),
          String? staffId,
          String? transactionType,
          String? status,
          double? subtotal,
          double? discountAmount,
          double? taxAmount,
          double? totalAmount,
          Value<double?> tenderedAmount = const Value.absent(),
          double? changeAmount,
          String? paymentMethod,
          String? paymentStatus,
          Value<String?> receiptNumber = const Value.absent(),
          Value<String?> customerNotes = const Value.absent(),
          Value<String?> internalNotes = const Value.absent(),
          Value<String?> refundReason = const Value.absent(),
          Value<String?> originalTransactionId = const Value.absent(),
          double? tipsAmount,
          int? pointsEarned,
          int? pointsRedeemed,
          DateTime? createdAt,
          Value<DateTime?> completedAt = const Value.absent(),
          DateTime? updatedAt,
          DateTime? transactionDate}) =>
      PosTransaction(
        id: id ?? this.id,
        salonId: salonId ?? this.salonId,
        transactionNumber: transactionNumber ?? this.transactionNumber,
        clientId: clientId.present ? clientId.value : this.clientId,
        appointmentId:
            appointmentId.present ? appointmentId.value : this.appointmentId,
        staffId: staffId ?? this.staffId,
        transactionType: transactionType ?? this.transactionType,
        status: status ?? this.status,
        subtotal: subtotal ?? this.subtotal,
        discountAmount: discountAmount ?? this.discountAmount,
        taxAmount: taxAmount ?? this.taxAmount,
        totalAmount: totalAmount ?? this.totalAmount,
        tenderedAmount:
            tenderedAmount.present ? tenderedAmount.value : this.tenderedAmount,
        changeAmount: changeAmount ?? this.changeAmount,
        paymentMethod: paymentMethod ?? this.paymentMethod,
        paymentStatus: paymentStatus ?? this.paymentStatus,
        receiptNumber:
            receiptNumber.present ? receiptNumber.value : this.receiptNumber,
        customerNotes:
            customerNotes.present ? customerNotes.value : this.customerNotes,
        internalNotes:
            internalNotes.present ? internalNotes.value : this.internalNotes,
        refundReason:
            refundReason.present ? refundReason.value : this.refundReason,
        originalTransactionId: originalTransactionId.present
            ? originalTransactionId.value
            : this.originalTransactionId,
        tipsAmount: tipsAmount ?? this.tipsAmount,
        pointsEarned: pointsEarned ?? this.pointsEarned,
        pointsRedeemed: pointsRedeemed ?? this.pointsRedeemed,
        createdAt: createdAt ?? this.createdAt,
        completedAt: completedAt.present ? completedAt.value : this.completedAt,
        updatedAt: updatedAt ?? this.updatedAt,
        transactionDate: transactionDate ?? this.transactionDate,
      );
  PosTransaction copyWithCompanion(PosTransactionsCompanion data) {
    return PosTransaction(
      id: data.id.present ? data.id.value : this.id,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      transactionNumber: data.transactionNumber.present
          ? data.transactionNumber.value
          : this.transactionNumber,
      clientId: data.clientId.present ? data.clientId.value : this.clientId,
      appointmentId: data.appointmentId.present
          ? data.appointmentId.value
          : this.appointmentId,
      staffId: data.staffId.present ? data.staffId.value : this.staffId,
      transactionType: data.transactionType.present
          ? data.transactionType.value
          : this.transactionType,
      status: data.status.present ? data.status.value : this.status,
      subtotal: data.subtotal.present ? data.subtotal.value : this.subtotal,
      discountAmount: data.discountAmount.present
          ? data.discountAmount.value
          : this.discountAmount,
      taxAmount: data.taxAmount.present ? data.taxAmount.value : this.taxAmount,
      totalAmount:
          data.totalAmount.present ? data.totalAmount.value : this.totalAmount,
      tenderedAmount: data.tenderedAmount.present
          ? data.tenderedAmount.value
          : this.tenderedAmount,
      changeAmount: data.changeAmount.present
          ? data.changeAmount.value
          : this.changeAmount,
      paymentMethod: data.paymentMethod.present
          ? data.paymentMethod.value
          : this.paymentMethod,
      paymentStatus: data.paymentStatus.present
          ? data.paymentStatus.value
          : this.paymentStatus,
      receiptNumber: data.receiptNumber.present
          ? data.receiptNumber.value
          : this.receiptNumber,
      customerNotes: data.customerNotes.present
          ? data.customerNotes.value
          : this.customerNotes,
      internalNotes: data.internalNotes.present
          ? data.internalNotes.value
          : this.internalNotes,
      refundReason: data.refundReason.present
          ? data.refundReason.value
          : this.refundReason,
      originalTransactionId: data.originalTransactionId.present
          ? data.originalTransactionId.value
          : this.originalTransactionId,
      tipsAmount:
          data.tipsAmount.present ? data.tipsAmount.value : this.tipsAmount,
      pointsEarned: data.pointsEarned.present
          ? data.pointsEarned.value
          : this.pointsEarned,
      pointsRedeemed: data.pointsRedeemed.present
          ? data.pointsRedeemed.value
          : this.pointsRedeemed,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      completedAt:
          data.completedAt.present ? data.completedAt.value : this.completedAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
      transactionDate: data.transactionDate.present
          ? data.transactionDate.value
          : this.transactionDate,
    );
  }

  @override
  String toString() {
    return (StringBuffer('PosTransaction(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('transactionNumber: $transactionNumber, ')
          ..write('clientId: $clientId, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('staffId: $staffId, ')
          ..write('transactionType: $transactionType, ')
          ..write('status: $status, ')
          ..write('subtotal: $subtotal, ')
          ..write('discountAmount: $discountAmount, ')
          ..write('taxAmount: $taxAmount, ')
          ..write('totalAmount: $totalAmount, ')
          ..write('tenderedAmount: $tenderedAmount, ')
          ..write('changeAmount: $changeAmount, ')
          ..write('paymentMethod: $paymentMethod, ')
          ..write('paymentStatus: $paymentStatus, ')
          ..write('receiptNumber: $receiptNumber, ')
          ..write('customerNotes: $customerNotes, ')
          ..write('internalNotes: $internalNotes, ')
          ..write('refundReason: $refundReason, ')
          ..write('originalTransactionId: $originalTransactionId, ')
          ..write('tipsAmount: $tipsAmount, ')
          ..write('pointsEarned: $pointsEarned, ')
          ..write('pointsRedeemed: $pointsRedeemed, ')
          ..write('createdAt: $createdAt, ')
          ..write('completedAt: $completedAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('transactionDate: $transactionDate')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hashAll([
        id,
        salonId,
        transactionNumber,
        clientId,
        appointmentId,
        staffId,
        transactionType,
        status,
        subtotal,
        discountAmount,
        taxAmount,
        totalAmount,
        tenderedAmount,
        changeAmount,
        paymentMethod,
        paymentStatus,
        receiptNumber,
        customerNotes,
        internalNotes,
        refundReason,
        originalTransactionId,
        tipsAmount,
        pointsEarned,
        pointsRedeemed,
        createdAt,
        completedAt,
        updatedAt,
        transactionDate
      ]);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is PosTransaction &&
          other.id == this.id &&
          other.salonId == this.salonId &&
          other.transactionNumber == this.transactionNumber &&
          other.clientId == this.clientId &&
          other.appointmentId == this.appointmentId &&
          other.staffId == this.staffId &&
          other.transactionType == this.transactionType &&
          other.status == this.status &&
          other.subtotal == this.subtotal &&
          other.discountAmount == this.discountAmount &&
          other.taxAmount == this.taxAmount &&
          other.totalAmount == this.totalAmount &&
          other.tenderedAmount == this.tenderedAmount &&
          other.changeAmount == this.changeAmount &&
          other.paymentMethod == this.paymentMethod &&
          other.paymentStatus == this.paymentStatus &&
          other.receiptNumber == this.receiptNumber &&
          other.customerNotes == this.customerNotes &&
          other.internalNotes == this.internalNotes &&
          other.refundReason == this.refundReason &&
          other.originalTransactionId == this.originalTransactionId &&
          other.tipsAmount == this.tipsAmount &&
          other.pointsEarned == this.pointsEarned &&
          other.pointsRedeemed == this.pointsRedeemed &&
          other.createdAt == this.createdAt &&
          other.completedAt == this.completedAt &&
          other.updatedAt == this.updatedAt &&
          other.transactionDate == this.transactionDate);
}

class PosTransactionsCompanion extends UpdateCompanion<PosTransaction> {
  final Value<String> id;
  final Value<String> salonId;
  final Value<String> transactionNumber;
  final Value<String?> clientId;
  final Value<String?> appointmentId;
  final Value<String> staffId;
  final Value<String> transactionType;
  final Value<String> status;
  final Value<double> subtotal;
  final Value<double> discountAmount;
  final Value<double> taxAmount;
  final Value<double> totalAmount;
  final Value<double?> tenderedAmount;
  final Value<double> changeAmount;
  final Value<String> paymentMethod;
  final Value<String> paymentStatus;
  final Value<String?> receiptNumber;
  final Value<String?> customerNotes;
  final Value<String?> internalNotes;
  final Value<String?> refundReason;
  final Value<String?> originalTransactionId;
  final Value<double> tipsAmount;
  final Value<int> pointsEarned;
  final Value<int> pointsRedeemed;
  final Value<DateTime> createdAt;
  final Value<DateTime?> completedAt;
  final Value<DateTime> updatedAt;
  final Value<DateTime> transactionDate;
  final Value<int> rowid;
  const PosTransactionsCompanion({
    this.id = const Value.absent(),
    this.salonId = const Value.absent(),
    this.transactionNumber = const Value.absent(),
    this.clientId = const Value.absent(),
    this.appointmentId = const Value.absent(),
    this.staffId = const Value.absent(),
    this.transactionType = const Value.absent(),
    this.status = const Value.absent(),
    this.subtotal = const Value.absent(),
    this.discountAmount = const Value.absent(),
    this.taxAmount = const Value.absent(),
    this.totalAmount = const Value.absent(),
    this.tenderedAmount = const Value.absent(),
    this.changeAmount = const Value.absent(),
    this.paymentMethod = const Value.absent(),
    this.paymentStatus = const Value.absent(),
    this.receiptNumber = const Value.absent(),
    this.customerNotes = const Value.absent(),
    this.internalNotes = const Value.absent(),
    this.refundReason = const Value.absent(),
    this.originalTransactionId = const Value.absent(),
    this.tipsAmount = const Value.absent(),
    this.pointsEarned = const Value.absent(),
    this.pointsRedeemed = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.completedAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.transactionDate = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  PosTransactionsCompanion.insert({
    required String id,
    required String salonId,
    required String transactionNumber,
    this.clientId = const Value.absent(),
    this.appointmentId = const Value.absent(),
    required String staffId,
    this.transactionType = const Value.absent(),
    this.status = const Value.absent(),
    this.subtotal = const Value.absent(),
    this.discountAmount = const Value.absent(),
    this.taxAmount = const Value.absent(),
    this.totalAmount = const Value.absent(),
    this.tenderedAmount = const Value.absent(),
    this.changeAmount = const Value.absent(),
    required String paymentMethod,
    this.paymentStatus = const Value.absent(),
    this.receiptNumber = const Value.absent(),
    this.customerNotes = const Value.absent(),
    this.internalNotes = const Value.absent(),
    this.refundReason = const Value.absent(),
    this.originalTransactionId = const Value.absent(),
    this.tipsAmount = const Value.absent(),
    this.pointsEarned = const Value.absent(),
    this.pointsRedeemed = const Value.absent(),
    required DateTime createdAt,
    this.completedAt = const Value.absent(),
    required DateTime updatedAt,
    required DateTime transactionDate,
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        salonId = Value(salonId),
        transactionNumber = Value(transactionNumber),
        staffId = Value(staffId),
        paymentMethod = Value(paymentMethod),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt),
        transactionDate = Value(transactionDate);
  static Insertable<PosTransaction> custom({
    Expression<String>? id,
    Expression<String>? salonId,
    Expression<String>? transactionNumber,
    Expression<String>? clientId,
    Expression<String>? appointmentId,
    Expression<String>? staffId,
    Expression<String>? transactionType,
    Expression<String>? status,
    Expression<double>? subtotal,
    Expression<double>? discountAmount,
    Expression<double>? taxAmount,
    Expression<double>? totalAmount,
    Expression<double>? tenderedAmount,
    Expression<double>? changeAmount,
    Expression<String>? paymentMethod,
    Expression<String>? paymentStatus,
    Expression<String>? receiptNumber,
    Expression<String>? customerNotes,
    Expression<String>? internalNotes,
    Expression<String>? refundReason,
    Expression<String>? originalTransactionId,
    Expression<double>? tipsAmount,
    Expression<int>? pointsEarned,
    Expression<int>? pointsRedeemed,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? completedAt,
    Expression<DateTime>? updatedAt,
    Expression<DateTime>? transactionDate,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (salonId != null) 'salon_id': salonId,
      if (transactionNumber != null) 'transaction_number': transactionNumber,
      if (clientId != null) 'client_id': clientId,
      if (appointmentId != null) 'appointment_id': appointmentId,
      if (staffId != null) 'staff_id': staffId,
      if (transactionType != null) 'transaction_type': transactionType,
      if (status != null) 'status': status,
      if (subtotal != null) 'subtotal': subtotal,
      if (discountAmount != null) 'discount_amount': discountAmount,
      if (taxAmount != null) 'tax_amount': taxAmount,
      if (totalAmount != null) 'total_amount': totalAmount,
      if (tenderedAmount != null) 'tendered_amount': tenderedAmount,
      if (changeAmount != null) 'change_amount': changeAmount,
      if (paymentMethod != null) 'payment_method': paymentMethod,
      if (paymentStatus != null) 'payment_status': paymentStatus,
      if (receiptNumber != null) 'receipt_number': receiptNumber,
      if (customerNotes != null) 'customer_notes': customerNotes,
      if (internalNotes != null) 'internal_notes': internalNotes,
      if (refundReason != null) 'refund_reason': refundReason,
      if (originalTransactionId != null)
        'original_transaction_id': originalTransactionId,
      if (tipsAmount != null) 'tips_amount': tipsAmount,
      if (pointsEarned != null) 'points_earned': pointsEarned,
      if (pointsRedeemed != null) 'points_redeemed': pointsRedeemed,
      if (createdAt != null) 'created_at': createdAt,
      if (completedAt != null) 'completed_at': completedAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (transactionDate != null) 'transaction_date': transactionDate,
      if (rowid != null) 'rowid': rowid,
    });
  }

  PosTransactionsCompanion copyWith(
      {Value<String>? id,
      Value<String>? salonId,
      Value<String>? transactionNumber,
      Value<String?>? clientId,
      Value<String?>? appointmentId,
      Value<String>? staffId,
      Value<String>? transactionType,
      Value<String>? status,
      Value<double>? subtotal,
      Value<double>? discountAmount,
      Value<double>? taxAmount,
      Value<double>? totalAmount,
      Value<double?>? tenderedAmount,
      Value<double>? changeAmount,
      Value<String>? paymentMethod,
      Value<String>? paymentStatus,
      Value<String?>? receiptNumber,
      Value<String?>? customerNotes,
      Value<String?>? internalNotes,
      Value<String?>? refundReason,
      Value<String?>? originalTransactionId,
      Value<double>? tipsAmount,
      Value<int>? pointsEarned,
      Value<int>? pointsRedeemed,
      Value<DateTime>? createdAt,
      Value<DateTime?>? completedAt,
      Value<DateTime>? updatedAt,
      Value<DateTime>? transactionDate,
      Value<int>? rowid}) {
    return PosTransactionsCompanion(
      id: id ?? this.id,
      salonId: salonId ?? this.salonId,
      transactionNumber: transactionNumber ?? this.transactionNumber,
      clientId: clientId ?? this.clientId,
      appointmentId: appointmentId ?? this.appointmentId,
      staffId: staffId ?? this.staffId,
      transactionType: transactionType ?? this.transactionType,
      status: status ?? this.status,
      subtotal: subtotal ?? this.subtotal,
      discountAmount: discountAmount ?? this.discountAmount,
      taxAmount: taxAmount ?? this.taxAmount,
      totalAmount: totalAmount ?? this.totalAmount,
      tenderedAmount: tenderedAmount ?? this.tenderedAmount,
      changeAmount: changeAmount ?? this.changeAmount,
      paymentMethod: paymentMethod ?? this.paymentMethod,
      paymentStatus: paymentStatus ?? this.paymentStatus,
      receiptNumber: receiptNumber ?? this.receiptNumber,
      customerNotes: customerNotes ?? this.customerNotes,
      internalNotes: internalNotes ?? this.internalNotes,
      refundReason: refundReason ?? this.refundReason,
      originalTransactionId:
          originalTransactionId ?? this.originalTransactionId,
      tipsAmount: tipsAmount ?? this.tipsAmount,
      pointsEarned: pointsEarned ?? this.pointsEarned,
      pointsRedeemed: pointsRedeemed ?? this.pointsRedeemed,
      createdAt: createdAt ?? this.createdAt,
      completedAt: completedAt ?? this.completedAt,
      updatedAt: updatedAt ?? this.updatedAt,
      transactionDate: transactionDate ?? this.transactionDate,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (transactionNumber.present) {
      map['transaction_number'] = Variable<String>(transactionNumber.value);
    }
    if (clientId.present) {
      map['client_id'] = Variable<String>(clientId.value);
    }
    if (appointmentId.present) {
      map['appointment_id'] = Variable<String>(appointmentId.value);
    }
    if (staffId.present) {
      map['staff_id'] = Variable<String>(staffId.value);
    }
    if (transactionType.present) {
      map['transaction_type'] = Variable<String>(transactionType.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (subtotal.present) {
      map['subtotal'] = Variable<double>(subtotal.value);
    }
    if (discountAmount.present) {
      map['discount_amount'] = Variable<double>(discountAmount.value);
    }
    if (taxAmount.present) {
      map['tax_amount'] = Variable<double>(taxAmount.value);
    }
    if (totalAmount.present) {
      map['total_amount'] = Variable<double>(totalAmount.value);
    }
    if (tenderedAmount.present) {
      map['tendered_amount'] = Variable<double>(tenderedAmount.value);
    }
    if (changeAmount.present) {
      map['change_amount'] = Variable<double>(changeAmount.value);
    }
    if (paymentMethod.present) {
      map['payment_method'] = Variable<String>(paymentMethod.value);
    }
    if (paymentStatus.present) {
      map['payment_status'] = Variable<String>(paymentStatus.value);
    }
    if (receiptNumber.present) {
      map['receipt_number'] = Variable<String>(receiptNumber.value);
    }
    if (customerNotes.present) {
      map['customer_notes'] = Variable<String>(customerNotes.value);
    }
    if (internalNotes.present) {
      map['internal_notes'] = Variable<String>(internalNotes.value);
    }
    if (refundReason.present) {
      map['refund_reason'] = Variable<String>(refundReason.value);
    }
    if (originalTransactionId.present) {
      map['original_transaction_id'] =
          Variable<String>(originalTransactionId.value);
    }
    if (tipsAmount.present) {
      map['tips_amount'] = Variable<double>(tipsAmount.value);
    }
    if (pointsEarned.present) {
      map['points_earned'] = Variable<int>(pointsEarned.value);
    }
    if (pointsRedeemed.present) {
      map['points_redeemed'] = Variable<int>(pointsRedeemed.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (completedAt.present) {
      map['completed_at'] = Variable<DateTime>(completedAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (transactionDate.present) {
      map['transaction_date'] = Variable<DateTime>(transactionDate.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('PosTransactionsCompanion(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('transactionNumber: $transactionNumber, ')
          ..write('clientId: $clientId, ')
          ..write('appointmentId: $appointmentId, ')
          ..write('staffId: $staffId, ')
          ..write('transactionType: $transactionType, ')
          ..write('status: $status, ')
          ..write('subtotal: $subtotal, ')
          ..write('discountAmount: $discountAmount, ')
          ..write('taxAmount: $taxAmount, ')
          ..write('totalAmount: $totalAmount, ')
          ..write('tenderedAmount: $tenderedAmount, ')
          ..write('changeAmount: $changeAmount, ')
          ..write('paymentMethod: $paymentMethod, ')
          ..write('paymentStatus: $paymentStatus, ')
          ..write('receiptNumber: $receiptNumber, ')
          ..write('customerNotes: $customerNotes, ')
          ..write('internalNotes: $internalNotes, ')
          ..write('refundReason: $refundReason, ')
          ..write('originalTransactionId: $originalTransactionId, ')
          ..write('tipsAmount: $tipsAmount, ')
          ..write('pointsEarned: $pointsEarned, ')
          ..write('pointsRedeemed: $pointsRedeemed, ')
          ..write('createdAt: $createdAt, ')
          ..write('completedAt: $completedAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('transactionDate: $transactionDate, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $PosTransactionItemsTable extends PosTransactionItems
    with TableInfo<$PosTransactionItemsTable, PosTransactionItem> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $PosTransactionItemsTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _transactionIdMeta =
      const VerificationMeta('transactionId');
  @override
  late final GeneratedColumn<String> transactionId = GeneratedColumn<String>(
      'transaction_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'REFERENCES pos_transactions (id)'));
  static const VerificationMeta _itemTypeMeta =
      const VerificationMeta('itemType');
  @override
  late final GeneratedColumn<String> itemType = GeneratedColumn<String>(
      'item_type', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _serviceIdMeta =
      const VerificationMeta('serviceId');
  @override
  late final GeneratedColumn<String> serviceId = GeneratedColumn<String>(
      'service_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _productIdMeta =
      const VerificationMeta('productId');
  @override
  late final GeneratedColumn<String> productId = GeneratedColumn<String>(
      'product_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _staffIdMeta =
      const VerificationMeta('staffId');
  @override
  late final GeneratedColumn<String> staffId = GeneratedColumn<String>(
      'staff_id', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _itemNameMeta =
      const VerificationMeta('itemName');
  @override
  late final GeneratedColumn<String> itemName = GeneratedColumn<String>(
      'item_name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _categoryMeta =
      const VerificationMeta('category');
  @override
  late final GeneratedColumn<String> category = GeneratedColumn<String>(
      'category', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _quantityMeta =
      const VerificationMeta('quantity');
  @override
  late final GeneratedColumn<int> quantity = GeneratedColumn<int>(
      'quantity', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(1));
  static const VerificationMeta _unitPriceMeta =
      const VerificationMeta('unitPrice');
  @override
  late final GeneratedColumn<double> unitPrice = GeneratedColumn<double>(
      'unit_price', aliasedName, false,
      type: DriftSqlType.double, requiredDuringInsert: true);
  static const VerificationMeta _unitDiscountMeta =
      const VerificationMeta('unitDiscount');
  @override
  late final GeneratedColumn<double> unitDiscount = GeneratedColumn<double>(
      'unit_discount', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _lineSubtotalMeta =
      const VerificationMeta('lineSubtotal');
  @override
  late final GeneratedColumn<double> lineSubtotal = GeneratedColumn<double>(
      'line_subtotal', aliasedName, false,
      type: DriftSqlType.double, requiredDuringInsert: true);
  static const VerificationMeta _taxRateMeta =
      const VerificationMeta('taxRate');
  @override
  late final GeneratedColumn<double> taxRate = GeneratedColumn<double>(
      'tax_rate', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.10));
  static const VerificationMeta _lineTaxMeta =
      const VerificationMeta('lineTax');
  @override
  late final GeneratedColumn<double> lineTax = GeneratedColumn<double>(
      'line_tax', aliasedName, false,
      type: DriftSqlType.double, requiredDuringInsert: true);
  static const VerificationMeta _lineTotalMeta =
      const VerificationMeta('lineTotal');
  @override
  late final GeneratedColumn<double> lineTotal = GeneratedColumn<double>(
      'line_total', aliasedName, false,
      type: DriftSqlType.double, requiredDuringInsert: true);
  static const VerificationMeta _commissionRateMeta =
      const VerificationMeta('commissionRate');
  @override
  late final GeneratedColumn<double> commissionRate = GeneratedColumn<double>(
      'commission_rate', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _commissionAmountMeta =
      const VerificationMeta('commissionAmount');
  @override
  late final GeneratedColumn<double> commissionAmount = GeneratedColumn<double>(
      'commission_amount', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _serviceDurationMeta =
      const VerificationMeta('serviceDuration');
  @override
  late final GeneratedColumn<int> serviceDuration = GeneratedColumn<int>(
      'service_duration', aliasedName, true,
      type: DriftSqlType.int, requiredDuringInsert: false);
  static const VerificationMeta _notesMeta = const VerificationMeta('notes');
  @override
  late final GeneratedColumn<String> notes = GeneratedColumn<String>(
      'notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        transactionId,
        itemType,
        serviceId,
        productId,
        staffId,
        itemName,
        category,
        quantity,
        unitPrice,
        unitDiscount,
        lineSubtotal,
        taxRate,
        lineTax,
        lineTotal,
        commissionRate,
        commissionAmount,
        serviceDuration,
        notes,
        createdAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'pos_transaction_items';
  @override
  VerificationContext validateIntegrity(Insertable<PosTransactionItem> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('transaction_id')) {
      context.handle(
          _transactionIdMeta,
          transactionId.isAcceptableOrUnknown(
              data['transaction_id']!, _transactionIdMeta));
    } else if (isInserting) {
      context.missing(_transactionIdMeta);
    }
    if (data.containsKey('item_type')) {
      context.handle(_itemTypeMeta,
          itemType.isAcceptableOrUnknown(data['item_type']!, _itemTypeMeta));
    } else if (isInserting) {
      context.missing(_itemTypeMeta);
    }
    if (data.containsKey('service_id')) {
      context.handle(_serviceIdMeta,
          serviceId.isAcceptableOrUnknown(data['service_id']!, _serviceIdMeta));
    }
    if (data.containsKey('product_id')) {
      context.handle(_productIdMeta,
          productId.isAcceptableOrUnknown(data['product_id']!, _productIdMeta));
    }
    if (data.containsKey('staff_id')) {
      context.handle(_staffIdMeta,
          staffId.isAcceptableOrUnknown(data['staff_id']!, _staffIdMeta));
    }
    if (data.containsKey('item_name')) {
      context.handle(_itemNameMeta,
          itemName.isAcceptableOrUnknown(data['item_name']!, _itemNameMeta));
    } else if (isInserting) {
      context.missing(_itemNameMeta);
    }
    if (data.containsKey('category')) {
      context.handle(_categoryMeta,
          category.isAcceptableOrUnknown(data['category']!, _categoryMeta));
    }
    if (data.containsKey('quantity')) {
      context.handle(_quantityMeta,
          quantity.isAcceptableOrUnknown(data['quantity']!, _quantityMeta));
    }
    if (data.containsKey('unit_price')) {
      context.handle(_unitPriceMeta,
          unitPrice.isAcceptableOrUnknown(data['unit_price']!, _unitPriceMeta));
    } else if (isInserting) {
      context.missing(_unitPriceMeta);
    }
    if (data.containsKey('unit_discount')) {
      context.handle(
          _unitDiscountMeta,
          unitDiscount.isAcceptableOrUnknown(
              data['unit_discount']!, _unitDiscountMeta));
    }
    if (data.containsKey('line_subtotal')) {
      context.handle(
          _lineSubtotalMeta,
          lineSubtotal.isAcceptableOrUnknown(
              data['line_subtotal']!, _lineSubtotalMeta));
    } else if (isInserting) {
      context.missing(_lineSubtotalMeta);
    }
    if (data.containsKey('tax_rate')) {
      context.handle(_taxRateMeta,
          taxRate.isAcceptableOrUnknown(data['tax_rate']!, _taxRateMeta));
    }
    if (data.containsKey('line_tax')) {
      context.handle(_lineTaxMeta,
          lineTax.isAcceptableOrUnknown(data['line_tax']!, _lineTaxMeta));
    } else if (isInserting) {
      context.missing(_lineTaxMeta);
    }
    if (data.containsKey('line_total')) {
      context.handle(_lineTotalMeta,
          lineTotal.isAcceptableOrUnknown(data['line_total']!, _lineTotalMeta));
    } else if (isInserting) {
      context.missing(_lineTotalMeta);
    }
    if (data.containsKey('commission_rate')) {
      context.handle(
          _commissionRateMeta,
          commissionRate.isAcceptableOrUnknown(
              data['commission_rate']!, _commissionRateMeta));
    }
    if (data.containsKey('commission_amount')) {
      context.handle(
          _commissionAmountMeta,
          commissionAmount.isAcceptableOrUnknown(
              data['commission_amount']!, _commissionAmountMeta));
    }
    if (data.containsKey('service_duration')) {
      context.handle(
          _serviceDurationMeta,
          serviceDuration.isAcceptableOrUnknown(
              data['service_duration']!, _serviceDurationMeta));
    }
    if (data.containsKey('notes')) {
      context.handle(
          _notesMeta, notes.isAcceptableOrUnknown(data['notes']!, _notesMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  PosTransactionItem map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return PosTransactionItem(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      transactionId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}transaction_id'])!,
      itemType: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}item_type'])!,
      serviceId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}service_id']),
      productId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}product_id']),
      staffId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_id']),
      itemName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}item_name'])!,
      category: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}category']),
      quantity: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}quantity'])!,
      unitPrice: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}unit_price'])!,
      unitDiscount: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}unit_discount'])!,
      lineSubtotal: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}line_subtotal'])!,
      taxRate: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}tax_rate'])!,
      lineTax: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}line_tax'])!,
      lineTotal: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}line_total'])!,
      commissionRate: attachedDatabase.typeMapping.read(
          DriftSqlType.double, data['${effectivePrefix}commission_rate'])!,
      commissionAmount: attachedDatabase.typeMapping.read(
          DriftSqlType.double, data['${effectivePrefix}commission_amount'])!,
      serviceDuration: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}service_duration']),
      notes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}notes']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
    );
  }

  @override
  $PosTransactionItemsTable createAlias(String alias) {
    return $PosTransactionItemsTable(attachedDatabase, alias);
  }
}

class PosTransactionItem extends DataClass
    implements Insertable<PosTransactionItem> {
  /// Unique item identifier
  final String id;

  /// Transaction reference
  final String transactionId;

  /// Item type: service, product
  final String itemType;

  /// Service reference (for services)
  final String? serviceId;

  /// Product reference (for retail items)
  final String? productId;

  /// Staff member who performed the service
  final String? staffId;

  /// Item name (captured at time of sale)
  final String itemName;

  /// Item category
  final String? category;

  /// Quantity
  final int quantity;

  /// Unit price (excluding tax)
  final double unitPrice;

  /// Discount per unit
  final double unitDiscount;

  /// Line subtotal (quantity * (unitPrice - unitDiscount))
  final double lineSubtotal;

  /// Tax rate applied
  final double taxRate;

  /// Line tax amount
  final double lineTax;

  /// Line total including tax
  final double lineTotal;

  /// Commission rate for staff
  final double commissionRate;

  /// Commission amount for staff
  final double commissionAmount;

  /// Service duration in minutes (for services)
  final int? serviceDuration;

  /// Item notes or customizations
  final String? notes;

  /// When item was added to transaction
  final DateTime createdAt;
  const PosTransactionItem(
      {required this.id,
      required this.transactionId,
      required this.itemType,
      this.serviceId,
      this.productId,
      this.staffId,
      required this.itemName,
      this.category,
      required this.quantity,
      required this.unitPrice,
      required this.unitDiscount,
      required this.lineSubtotal,
      required this.taxRate,
      required this.lineTax,
      required this.lineTotal,
      required this.commissionRate,
      required this.commissionAmount,
      this.serviceDuration,
      this.notes,
      required this.createdAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['transaction_id'] = Variable<String>(transactionId);
    map['item_type'] = Variable<String>(itemType);
    if (!nullToAbsent || serviceId != null) {
      map['service_id'] = Variable<String>(serviceId);
    }
    if (!nullToAbsent || productId != null) {
      map['product_id'] = Variable<String>(productId);
    }
    if (!nullToAbsent || staffId != null) {
      map['staff_id'] = Variable<String>(staffId);
    }
    map['item_name'] = Variable<String>(itemName);
    if (!nullToAbsent || category != null) {
      map['category'] = Variable<String>(category);
    }
    map['quantity'] = Variable<int>(quantity);
    map['unit_price'] = Variable<double>(unitPrice);
    map['unit_discount'] = Variable<double>(unitDiscount);
    map['line_subtotal'] = Variable<double>(lineSubtotal);
    map['tax_rate'] = Variable<double>(taxRate);
    map['line_tax'] = Variable<double>(lineTax);
    map['line_total'] = Variable<double>(lineTotal);
    map['commission_rate'] = Variable<double>(commissionRate);
    map['commission_amount'] = Variable<double>(commissionAmount);
    if (!nullToAbsent || serviceDuration != null) {
      map['service_duration'] = Variable<int>(serviceDuration);
    }
    if (!nullToAbsent || notes != null) {
      map['notes'] = Variable<String>(notes);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    return map;
  }

  PosTransactionItemsCompanion toCompanion(bool nullToAbsent) {
    return PosTransactionItemsCompanion(
      id: Value(id),
      transactionId: Value(transactionId),
      itemType: Value(itemType),
      serviceId: serviceId == null && nullToAbsent
          ? const Value.absent()
          : Value(serviceId),
      productId: productId == null && nullToAbsent
          ? const Value.absent()
          : Value(productId),
      staffId: staffId == null && nullToAbsent
          ? const Value.absent()
          : Value(staffId),
      itemName: Value(itemName),
      category: category == null && nullToAbsent
          ? const Value.absent()
          : Value(category),
      quantity: Value(quantity),
      unitPrice: Value(unitPrice),
      unitDiscount: Value(unitDiscount),
      lineSubtotal: Value(lineSubtotal),
      taxRate: Value(taxRate),
      lineTax: Value(lineTax),
      lineTotal: Value(lineTotal),
      commissionRate: Value(commissionRate),
      commissionAmount: Value(commissionAmount),
      serviceDuration: serviceDuration == null && nullToAbsent
          ? const Value.absent()
          : Value(serviceDuration),
      notes:
          notes == null && nullToAbsent ? const Value.absent() : Value(notes),
      createdAt: Value(createdAt),
    );
  }

  factory PosTransactionItem.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return PosTransactionItem(
      id: serializer.fromJson<String>(json['id']),
      transactionId: serializer.fromJson<String>(json['transactionId']),
      itemType: serializer.fromJson<String>(json['itemType']),
      serviceId: serializer.fromJson<String?>(json['serviceId']),
      productId: serializer.fromJson<String?>(json['productId']),
      staffId: serializer.fromJson<String?>(json['staffId']),
      itemName: serializer.fromJson<String>(json['itemName']),
      category: serializer.fromJson<String?>(json['category']),
      quantity: serializer.fromJson<int>(json['quantity']),
      unitPrice: serializer.fromJson<double>(json['unitPrice']),
      unitDiscount: serializer.fromJson<double>(json['unitDiscount']),
      lineSubtotal: serializer.fromJson<double>(json['lineSubtotal']),
      taxRate: serializer.fromJson<double>(json['taxRate']),
      lineTax: serializer.fromJson<double>(json['lineTax']),
      lineTotal: serializer.fromJson<double>(json['lineTotal']),
      commissionRate: serializer.fromJson<double>(json['commissionRate']),
      commissionAmount: serializer.fromJson<double>(json['commissionAmount']),
      serviceDuration: serializer.fromJson<int?>(json['serviceDuration']),
      notes: serializer.fromJson<String?>(json['notes']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'transactionId': serializer.toJson<String>(transactionId),
      'itemType': serializer.toJson<String>(itemType),
      'serviceId': serializer.toJson<String?>(serviceId),
      'productId': serializer.toJson<String?>(productId),
      'staffId': serializer.toJson<String?>(staffId),
      'itemName': serializer.toJson<String>(itemName),
      'category': serializer.toJson<String?>(category),
      'quantity': serializer.toJson<int>(quantity),
      'unitPrice': serializer.toJson<double>(unitPrice),
      'unitDiscount': serializer.toJson<double>(unitDiscount),
      'lineSubtotal': serializer.toJson<double>(lineSubtotal),
      'taxRate': serializer.toJson<double>(taxRate),
      'lineTax': serializer.toJson<double>(lineTax),
      'lineTotal': serializer.toJson<double>(lineTotal),
      'commissionRate': serializer.toJson<double>(commissionRate),
      'commissionAmount': serializer.toJson<double>(commissionAmount),
      'serviceDuration': serializer.toJson<int?>(serviceDuration),
      'notes': serializer.toJson<String?>(notes),
      'createdAt': serializer.toJson<DateTime>(createdAt),
    };
  }

  PosTransactionItem copyWith(
          {String? id,
          String? transactionId,
          String? itemType,
          Value<String?> serviceId = const Value.absent(),
          Value<String?> productId = const Value.absent(),
          Value<String?> staffId = const Value.absent(),
          String? itemName,
          Value<String?> category = const Value.absent(),
          int? quantity,
          double? unitPrice,
          double? unitDiscount,
          double? lineSubtotal,
          double? taxRate,
          double? lineTax,
          double? lineTotal,
          double? commissionRate,
          double? commissionAmount,
          Value<int?> serviceDuration = const Value.absent(),
          Value<String?> notes = const Value.absent(),
          DateTime? createdAt}) =>
      PosTransactionItem(
        id: id ?? this.id,
        transactionId: transactionId ?? this.transactionId,
        itemType: itemType ?? this.itemType,
        serviceId: serviceId.present ? serviceId.value : this.serviceId,
        productId: productId.present ? productId.value : this.productId,
        staffId: staffId.present ? staffId.value : this.staffId,
        itemName: itemName ?? this.itemName,
        category: category.present ? category.value : this.category,
        quantity: quantity ?? this.quantity,
        unitPrice: unitPrice ?? this.unitPrice,
        unitDiscount: unitDiscount ?? this.unitDiscount,
        lineSubtotal: lineSubtotal ?? this.lineSubtotal,
        taxRate: taxRate ?? this.taxRate,
        lineTax: lineTax ?? this.lineTax,
        lineTotal: lineTotal ?? this.lineTotal,
        commissionRate: commissionRate ?? this.commissionRate,
        commissionAmount: commissionAmount ?? this.commissionAmount,
        serviceDuration: serviceDuration.present
            ? serviceDuration.value
            : this.serviceDuration,
        notes: notes.present ? notes.value : this.notes,
        createdAt: createdAt ?? this.createdAt,
      );
  PosTransactionItem copyWithCompanion(PosTransactionItemsCompanion data) {
    return PosTransactionItem(
      id: data.id.present ? data.id.value : this.id,
      transactionId: data.transactionId.present
          ? data.transactionId.value
          : this.transactionId,
      itemType: data.itemType.present ? data.itemType.value : this.itemType,
      serviceId: data.serviceId.present ? data.serviceId.value : this.serviceId,
      productId: data.productId.present ? data.productId.value : this.productId,
      staffId: data.staffId.present ? data.staffId.value : this.staffId,
      itemName: data.itemName.present ? data.itemName.value : this.itemName,
      category: data.category.present ? data.category.value : this.category,
      quantity: data.quantity.present ? data.quantity.value : this.quantity,
      unitPrice: data.unitPrice.present ? data.unitPrice.value : this.unitPrice,
      unitDiscount: data.unitDiscount.present
          ? data.unitDiscount.value
          : this.unitDiscount,
      lineSubtotal: data.lineSubtotal.present
          ? data.lineSubtotal.value
          : this.lineSubtotal,
      taxRate: data.taxRate.present ? data.taxRate.value : this.taxRate,
      lineTax: data.lineTax.present ? data.lineTax.value : this.lineTax,
      lineTotal: data.lineTotal.present ? data.lineTotal.value : this.lineTotal,
      commissionRate: data.commissionRate.present
          ? data.commissionRate.value
          : this.commissionRate,
      commissionAmount: data.commissionAmount.present
          ? data.commissionAmount.value
          : this.commissionAmount,
      serviceDuration: data.serviceDuration.present
          ? data.serviceDuration.value
          : this.serviceDuration,
      notes: data.notes.present ? data.notes.value : this.notes,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('PosTransactionItem(')
          ..write('id: $id, ')
          ..write('transactionId: $transactionId, ')
          ..write('itemType: $itemType, ')
          ..write('serviceId: $serviceId, ')
          ..write('productId: $productId, ')
          ..write('staffId: $staffId, ')
          ..write('itemName: $itemName, ')
          ..write('category: $category, ')
          ..write('quantity: $quantity, ')
          ..write('unitPrice: $unitPrice, ')
          ..write('unitDiscount: $unitDiscount, ')
          ..write('lineSubtotal: $lineSubtotal, ')
          ..write('taxRate: $taxRate, ')
          ..write('lineTax: $lineTax, ')
          ..write('lineTotal: $lineTotal, ')
          ..write('commissionRate: $commissionRate, ')
          ..write('commissionAmount: $commissionAmount, ')
          ..write('serviceDuration: $serviceDuration, ')
          ..write('notes: $notes, ')
          ..write('createdAt: $createdAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hash(
      id,
      transactionId,
      itemType,
      serviceId,
      productId,
      staffId,
      itemName,
      category,
      quantity,
      unitPrice,
      unitDiscount,
      lineSubtotal,
      taxRate,
      lineTax,
      lineTotal,
      commissionRate,
      commissionAmount,
      serviceDuration,
      notes,
      createdAt);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is PosTransactionItem &&
          other.id == this.id &&
          other.transactionId == this.transactionId &&
          other.itemType == this.itemType &&
          other.serviceId == this.serviceId &&
          other.productId == this.productId &&
          other.staffId == this.staffId &&
          other.itemName == this.itemName &&
          other.category == this.category &&
          other.quantity == this.quantity &&
          other.unitPrice == this.unitPrice &&
          other.unitDiscount == this.unitDiscount &&
          other.lineSubtotal == this.lineSubtotal &&
          other.taxRate == this.taxRate &&
          other.lineTax == this.lineTax &&
          other.lineTotal == this.lineTotal &&
          other.commissionRate == this.commissionRate &&
          other.commissionAmount == this.commissionAmount &&
          other.serviceDuration == this.serviceDuration &&
          other.notes == this.notes &&
          other.createdAt == this.createdAt);
}

class PosTransactionItemsCompanion extends UpdateCompanion<PosTransactionItem> {
  final Value<String> id;
  final Value<String> transactionId;
  final Value<String> itemType;
  final Value<String?> serviceId;
  final Value<String?> productId;
  final Value<String?> staffId;
  final Value<String> itemName;
  final Value<String?> category;
  final Value<int> quantity;
  final Value<double> unitPrice;
  final Value<double> unitDiscount;
  final Value<double> lineSubtotal;
  final Value<double> taxRate;
  final Value<double> lineTax;
  final Value<double> lineTotal;
  final Value<double> commissionRate;
  final Value<double> commissionAmount;
  final Value<int?> serviceDuration;
  final Value<String?> notes;
  final Value<DateTime> createdAt;
  final Value<int> rowid;
  const PosTransactionItemsCompanion({
    this.id = const Value.absent(),
    this.transactionId = const Value.absent(),
    this.itemType = const Value.absent(),
    this.serviceId = const Value.absent(),
    this.productId = const Value.absent(),
    this.staffId = const Value.absent(),
    this.itemName = const Value.absent(),
    this.category = const Value.absent(),
    this.quantity = const Value.absent(),
    this.unitPrice = const Value.absent(),
    this.unitDiscount = const Value.absent(),
    this.lineSubtotal = const Value.absent(),
    this.taxRate = const Value.absent(),
    this.lineTax = const Value.absent(),
    this.lineTotal = const Value.absent(),
    this.commissionRate = const Value.absent(),
    this.commissionAmount = const Value.absent(),
    this.serviceDuration = const Value.absent(),
    this.notes = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  PosTransactionItemsCompanion.insert({
    required String id,
    required String transactionId,
    required String itemType,
    this.serviceId = const Value.absent(),
    this.productId = const Value.absent(),
    this.staffId = const Value.absent(),
    required String itemName,
    this.category = const Value.absent(),
    this.quantity = const Value.absent(),
    required double unitPrice,
    this.unitDiscount = const Value.absent(),
    required double lineSubtotal,
    this.taxRate = const Value.absent(),
    required double lineTax,
    required double lineTotal,
    this.commissionRate = const Value.absent(),
    this.commissionAmount = const Value.absent(),
    this.serviceDuration = const Value.absent(),
    this.notes = const Value.absent(),
    required DateTime createdAt,
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        transactionId = Value(transactionId),
        itemType = Value(itemType),
        itemName = Value(itemName),
        unitPrice = Value(unitPrice),
        lineSubtotal = Value(lineSubtotal),
        lineTax = Value(lineTax),
        lineTotal = Value(lineTotal),
        createdAt = Value(createdAt);
  static Insertable<PosTransactionItem> custom({
    Expression<String>? id,
    Expression<String>? transactionId,
    Expression<String>? itemType,
    Expression<String>? serviceId,
    Expression<String>? productId,
    Expression<String>? staffId,
    Expression<String>? itemName,
    Expression<String>? category,
    Expression<int>? quantity,
    Expression<double>? unitPrice,
    Expression<double>? unitDiscount,
    Expression<double>? lineSubtotal,
    Expression<double>? taxRate,
    Expression<double>? lineTax,
    Expression<double>? lineTotal,
    Expression<double>? commissionRate,
    Expression<double>? commissionAmount,
    Expression<int>? serviceDuration,
    Expression<String>? notes,
    Expression<DateTime>? createdAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (transactionId != null) 'transaction_id': transactionId,
      if (itemType != null) 'item_type': itemType,
      if (serviceId != null) 'service_id': serviceId,
      if (productId != null) 'product_id': productId,
      if (staffId != null) 'staff_id': staffId,
      if (itemName != null) 'item_name': itemName,
      if (category != null) 'category': category,
      if (quantity != null) 'quantity': quantity,
      if (unitPrice != null) 'unit_price': unitPrice,
      if (unitDiscount != null) 'unit_discount': unitDiscount,
      if (lineSubtotal != null) 'line_subtotal': lineSubtotal,
      if (taxRate != null) 'tax_rate': taxRate,
      if (lineTax != null) 'line_tax': lineTax,
      if (lineTotal != null) 'line_total': lineTotal,
      if (commissionRate != null) 'commission_rate': commissionRate,
      if (commissionAmount != null) 'commission_amount': commissionAmount,
      if (serviceDuration != null) 'service_duration': serviceDuration,
      if (notes != null) 'notes': notes,
      if (createdAt != null) 'created_at': createdAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  PosTransactionItemsCompanion copyWith(
      {Value<String>? id,
      Value<String>? transactionId,
      Value<String>? itemType,
      Value<String?>? serviceId,
      Value<String?>? productId,
      Value<String?>? staffId,
      Value<String>? itemName,
      Value<String?>? category,
      Value<int>? quantity,
      Value<double>? unitPrice,
      Value<double>? unitDiscount,
      Value<double>? lineSubtotal,
      Value<double>? taxRate,
      Value<double>? lineTax,
      Value<double>? lineTotal,
      Value<double>? commissionRate,
      Value<double>? commissionAmount,
      Value<int?>? serviceDuration,
      Value<String?>? notes,
      Value<DateTime>? createdAt,
      Value<int>? rowid}) {
    return PosTransactionItemsCompanion(
      id: id ?? this.id,
      transactionId: transactionId ?? this.transactionId,
      itemType: itemType ?? this.itemType,
      serviceId: serviceId ?? this.serviceId,
      productId: productId ?? this.productId,
      staffId: staffId ?? this.staffId,
      itemName: itemName ?? this.itemName,
      category: category ?? this.category,
      quantity: quantity ?? this.quantity,
      unitPrice: unitPrice ?? this.unitPrice,
      unitDiscount: unitDiscount ?? this.unitDiscount,
      lineSubtotal: lineSubtotal ?? this.lineSubtotal,
      taxRate: taxRate ?? this.taxRate,
      lineTax: lineTax ?? this.lineTax,
      lineTotal: lineTotal ?? this.lineTotal,
      commissionRate: commissionRate ?? this.commissionRate,
      commissionAmount: commissionAmount ?? this.commissionAmount,
      serviceDuration: serviceDuration ?? this.serviceDuration,
      notes: notes ?? this.notes,
      createdAt: createdAt ?? this.createdAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (transactionId.present) {
      map['transaction_id'] = Variable<String>(transactionId.value);
    }
    if (itemType.present) {
      map['item_type'] = Variable<String>(itemType.value);
    }
    if (serviceId.present) {
      map['service_id'] = Variable<String>(serviceId.value);
    }
    if (productId.present) {
      map['product_id'] = Variable<String>(productId.value);
    }
    if (staffId.present) {
      map['staff_id'] = Variable<String>(staffId.value);
    }
    if (itemName.present) {
      map['item_name'] = Variable<String>(itemName.value);
    }
    if (category.present) {
      map['category'] = Variable<String>(category.value);
    }
    if (quantity.present) {
      map['quantity'] = Variable<int>(quantity.value);
    }
    if (unitPrice.present) {
      map['unit_price'] = Variable<double>(unitPrice.value);
    }
    if (unitDiscount.present) {
      map['unit_discount'] = Variable<double>(unitDiscount.value);
    }
    if (lineSubtotal.present) {
      map['line_subtotal'] = Variable<double>(lineSubtotal.value);
    }
    if (taxRate.present) {
      map['tax_rate'] = Variable<double>(taxRate.value);
    }
    if (lineTax.present) {
      map['line_tax'] = Variable<double>(lineTax.value);
    }
    if (lineTotal.present) {
      map['line_total'] = Variable<double>(lineTotal.value);
    }
    if (commissionRate.present) {
      map['commission_rate'] = Variable<double>(commissionRate.value);
    }
    if (commissionAmount.present) {
      map['commission_amount'] = Variable<double>(commissionAmount.value);
    }
    if (serviceDuration.present) {
      map['service_duration'] = Variable<int>(serviceDuration.value);
    }
    if (notes.present) {
      map['notes'] = Variable<String>(notes.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('PosTransactionItemsCompanion(')
          ..write('id: $id, ')
          ..write('transactionId: $transactionId, ')
          ..write('itemType: $itemType, ')
          ..write('serviceId: $serviceId, ')
          ..write('productId: $productId, ')
          ..write('staffId: $staffId, ')
          ..write('itemName: $itemName, ')
          ..write('category: $category, ')
          ..write('quantity: $quantity, ')
          ..write('unitPrice: $unitPrice, ')
          ..write('unitDiscount: $unitDiscount, ')
          ..write('lineSubtotal: $lineSubtotal, ')
          ..write('taxRate: $taxRate, ')
          ..write('lineTax: $lineTax, ')
          ..write('lineTotal: $lineTotal, ')
          ..write('commissionRate: $commissionRate, ')
          ..write('commissionAmount: $commissionAmount, ')
          ..write('serviceDuration: $serviceDuration, ')
          ..write('notes: $notes, ')
          ..write('createdAt: $createdAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $StaffTable extends Staff with TableInfo<$StaffTable, StaffMember> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $StaffTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _employeeIdMeta =
      const VerificationMeta('employeeId');
  @override
  late final GeneratedColumn<String> employeeId = GeneratedColumn<String>(
      'employee_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _familyNameMeta =
      const VerificationMeta('familyName');
  @override
  late final GeneratedColumn<String> familyName = GeneratedColumn<String>(
      'family_name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _givenNameMeta =
      const VerificationMeta('givenName');
  @override
  late final GeneratedColumn<String> givenName = GeneratedColumn<String>(
      'given_name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _familyNameFuriganaMeta =
      const VerificationMeta('familyNameFurigana');
  @override
  late final GeneratedColumn<String> familyNameFurigana =
      GeneratedColumn<String>('family_name_furigana', aliasedName, false,
          type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _givenNameFuriganaMeta =
      const VerificationMeta('givenNameFurigana');
  @override
  late final GeneratedColumn<String> givenNameFurigana =
      GeneratedColumn<String>('given_name_furigana', aliasedName, false,
          type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _displayNameMeta =
      const VerificationMeta('displayName');
  @override
  late final GeneratedColumn<String> displayName = GeneratedColumn<String>(
      'display_name', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _phoneNumberMeta =
      const VerificationMeta('phoneNumber');
  @override
  late final GeneratedColumn<String> phoneNumber = GeneratedColumn<String>(
      'phone_number', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _emailMeta = const VerificationMeta('email');
  @override
  late final GeneratedColumn<String> email = GeneratedColumn<String>(
      'email', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _birthDateMeta =
      const VerificationMeta('birthDate');
  @override
  late final GeneratedColumn<DateTime> birthDate = GeneratedColumn<DateTime>(
      'birth_date', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _genderMeta = const VerificationMeta('gender');
  @override
  late final GeneratedColumn<String> gender = GeneratedColumn<String>(
      'gender', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _addressMeta =
      const VerificationMeta('address');
  @override
  late final GeneratedColumn<String> address = GeneratedColumn<String>(
      'address', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _postalCodeMeta =
      const VerificationMeta('postalCode');
  @override
  late final GeneratedColumn<String> postalCode = GeneratedColumn<String>(
      'postal_code', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _emergencyContactNameMeta =
      const VerificationMeta('emergencyContactName');
  @override
  late final GeneratedColumn<String> emergencyContactName =
      GeneratedColumn<String>('emergency_contact_name', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _emergencyContactPhoneMeta =
      const VerificationMeta('emergencyContactPhone');
  @override
  late final GeneratedColumn<String> emergencyContactPhone =
      GeneratedColumn<String>('emergency_contact_phone', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _positionMeta =
      const VerificationMeta('position');
  @override
  late final GeneratedColumn<String> position = GeneratedColumn<String>(
      'position', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _departmentMeta =
      const VerificationMeta('department');
  @override
  late final GeneratedColumn<String> department = GeneratedColumn<String>(
      'department', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _employmentStatusMeta =
      const VerificationMeta('employmentStatus');
  @override
  late final GeneratedColumn<String> employmentStatus = GeneratedColumn<String>(
      'employment_status', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _staffLevelMeta =
      const VerificationMeta('staffLevel');
  @override
  late final GeneratedColumn<String> staffLevel = GeneratedColumn<String>(
      'staff_level', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('junior'));
  static const VerificationMeta _hireDateMeta =
      const VerificationMeta('hireDate');
  @override
  late final GeneratedColumn<DateTime> hireDate = GeneratedColumn<DateTime>(
      'hire_date', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _hourlyRateMeta =
      const VerificationMeta('hourlyRate');
  @override
  late final GeneratedColumn<double> hourlyRate = GeneratedColumn<double>(
      'hourly_rate', aliasedName, true,
      type: DriftSqlType.double, requiredDuringInsert: false);
  static const VerificationMeta _monthlySalaryMeta =
      const VerificationMeta('monthlySalary');
  @override
  late final GeneratedColumn<double> monthlySalary = GeneratedColumn<double>(
      'monthly_salary', aliasedName, true,
      type: DriftSqlType.double, requiredDuringInsert: false);
  static const VerificationMeta _commissionRateMeta =
      const VerificationMeta('commissionRate');
  @override
  late final GeneratedColumn<double> commissionRate = GeneratedColumn<double>(
      'commission_rate', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _skillsMeta = const VerificationMeta('skills');
  @override
  late final GeneratedColumn<String> skills = GeneratedColumn<String>(
      'skills', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _availableServicesMeta =
      const VerificationMeta('availableServices');
  @override
  late final GeneratedColumn<String> availableServices =
      GeneratedColumn<String>('available_services', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _photoUrlMeta =
      const VerificationMeta('photoUrl');
  @override
  late final GeneratedColumn<String> photoUrl = GeneratedColumn<String>(
      'photo_url', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _bioMeta = const VerificationMeta('bio');
  @override
  late final GeneratedColumn<String> bio = GeneratedColumn<String>(
      'bio', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _workStatusMeta =
      const VerificationMeta('workStatus');
  @override
  late final GeneratedColumn<String> workStatus = GeneratedColumn<String>(
      'work_status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('active'));
  static const VerificationMeta _loginPinMeta =
      const VerificationMeta('loginPin');
  @override
  late final GeneratedColumn<String> loginPin = GeneratedColumn<String>(
      'login_pin', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _permissionsMeta =
      const VerificationMeta('permissions');
  @override
  late final GeneratedColumn<String> permissions = GeneratedColumn<String>(
      'permissions', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _preferredLanguageMeta =
      const VerificationMeta('preferredLanguage');
  @override
  late final GeneratedColumn<String> preferredLanguage =
      GeneratedColumn<String>('preferred_language', aliasedName, false,
          type: DriftSqlType.string,
          requiredDuringInsert: false,
          defaultValue: const Constant('ja'));
  static const VerificationMeta _notificationSettingsMeta =
      const VerificationMeta('notificationSettings');
  @override
  late final GeneratedColumn<String> notificationSettings =
      GeneratedColumn<String>('notification_settings', aliasedName, true,
          type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _performanceNotesMeta =
      const VerificationMeta('performanceNotes');
  @override
  late final GeneratedColumn<String> performanceNotes = GeneratedColumn<String>(
      'performance_notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _lastLoginAtMeta =
      const VerificationMeta('lastLoginAt');
  @override
  late final GeneratedColumn<DateTime> lastLoginAt = GeneratedColumn<DateTime>(
      'last_login_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _deletedAtMeta =
      const VerificationMeta('deletedAt');
  @override
  late final GeneratedColumn<DateTime> deletedAt = GeneratedColumn<DateTime>(
      'deleted_at', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        salonId,
        employeeId,
        familyName,
        givenName,
        familyNameFurigana,
        givenNameFurigana,
        displayName,
        phoneNumber,
        email,
        birthDate,
        gender,
        address,
        postalCode,
        emergencyContactName,
        emergencyContactPhone,
        position,
        department,
        employmentStatus,
        staffLevel,
        hireDate,
        hourlyRate,
        monthlySalary,
        commissionRate,
        skills,
        availableServices,
        photoUrl,
        bio,
        workStatus,
        loginPin,
        permissions,
        preferredLanguage,
        notificationSettings,
        performanceNotes,
        lastLoginAt,
        createdAt,
        updatedAt,
        deletedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'staff';
  @override
  VerificationContext validateIntegrity(Insertable<StaffMember> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('employee_id')) {
      context.handle(
          _employeeIdMeta,
          employeeId.isAcceptableOrUnknown(
              data['employee_id']!, _employeeIdMeta));
    } else if (isInserting) {
      context.missing(_employeeIdMeta);
    }
    if (data.containsKey('family_name')) {
      context.handle(
          _familyNameMeta,
          familyName.isAcceptableOrUnknown(
              data['family_name']!, _familyNameMeta));
    } else if (isInserting) {
      context.missing(_familyNameMeta);
    }
    if (data.containsKey('given_name')) {
      context.handle(_givenNameMeta,
          givenName.isAcceptableOrUnknown(data['given_name']!, _givenNameMeta));
    } else if (isInserting) {
      context.missing(_givenNameMeta);
    }
    if (data.containsKey('family_name_furigana')) {
      context.handle(
          _familyNameFuriganaMeta,
          familyNameFurigana.isAcceptableOrUnknown(
              data['family_name_furigana']!, _familyNameFuriganaMeta));
    } else if (isInserting) {
      context.missing(_familyNameFuriganaMeta);
    }
    if (data.containsKey('given_name_furigana')) {
      context.handle(
          _givenNameFuriganaMeta,
          givenNameFurigana.isAcceptableOrUnknown(
              data['given_name_furigana']!, _givenNameFuriganaMeta));
    } else if (isInserting) {
      context.missing(_givenNameFuriganaMeta);
    }
    if (data.containsKey('display_name')) {
      context.handle(
          _displayNameMeta,
          displayName.isAcceptableOrUnknown(
              data['display_name']!, _displayNameMeta));
    } else if (isInserting) {
      context.missing(_displayNameMeta);
    }
    if (data.containsKey('phone_number')) {
      context.handle(
          _phoneNumberMeta,
          phoneNumber.isAcceptableOrUnknown(
              data['phone_number']!, _phoneNumberMeta));
    }
    if (data.containsKey('email')) {
      context.handle(
          _emailMeta, email.isAcceptableOrUnknown(data['email']!, _emailMeta));
    }
    if (data.containsKey('birth_date')) {
      context.handle(_birthDateMeta,
          birthDate.isAcceptableOrUnknown(data['birth_date']!, _birthDateMeta));
    }
    if (data.containsKey('gender')) {
      context.handle(_genderMeta,
          gender.isAcceptableOrUnknown(data['gender']!, _genderMeta));
    }
    if (data.containsKey('address')) {
      context.handle(_addressMeta,
          address.isAcceptableOrUnknown(data['address']!, _addressMeta));
    }
    if (data.containsKey('postal_code')) {
      context.handle(
          _postalCodeMeta,
          postalCode.isAcceptableOrUnknown(
              data['postal_code']!, _postalCodeMeta));
    }
    if (data.containsKey('emergency_contact_name')) {
      context.handle(
          _emergencyContactNameMeta,
          emergencyContactName.isAcceptableOrUnknown(
              data['emergency_contact_name']!, _emergencyContactNameMeta));
    }
    if (data.containsKey('emergency_contact_phone')) {
      context.handle(
          _emergencyContactPhoneMeta,
          emergencyContactPhone.isAcceptableOrUnknown(
              data['emergency_contact_phone']!, _emergencyContactPhoneMeta));
    }
    if (data.containsKey('position')) {
      context.handle(_positionMeta,
          position.isAcceptableOrUnknown(data['position']!, _positionMeta));
    } else if (isInserting) {
      context.missing(_positionMeta);
    }
    if (data.containsKey('department')) {
      context.handle(
          _departmentMeta,
          department.isAcceptableOrUnknown(
              data['department']!, _departmentMeta));
    } else if (isInserting) {
      context.missing(_departmentMeta);
    }
    if (data.containsKey('employment_status')) {
      context.handle(
          _employmentStatusMeta,
          employmentStatus.isAcceptableOrUnknown(
              data['employment_status']!, _employmentStatusMeta));
    } else if (isInserting) {
      context.missing(_employmentStatusMeta);
    }
    if (data.containsKey('staff_level')) {
      context.handle(
          _staffLevelMeta,
          staffLevel.isAcceptableOrUnknown(
              data['staff_level']!, _staffLevelMeta));
    }
    if (data.containsKey('hire_date')) {
      context.handle(_hireDateMeta,
          hireDate.isAcceptableOrUnknown(data['hire_date']!, _hireDateMeta));
    } else if (isInserting) {
      context.missing(_hireDateMeta);
    }
    if (data.containsKey('hourly_rate')) {
      context.handle(
          _hourlyRateMeta,
          hourlyRate.isAcceptableOrUnknown(
              data['hourly_rate']!, _hourlyRateMeta));
    }
    if (data.containsKey('monthly_salary')) {
      context.handle(
          _monthlySalaryMeta,
          monthlySalary.isAcceptableOrUnknown(
              data['monthly_salary']!, _monthlySalaryMeta));
    }
    if (data.containsKey('commission_rate')) {
      context.handle(
          _commissionRateMeta,
          commissionRate.isAcceptableOrUnknown(
              data['commission_rate']!, _commissionRateMeta));
    }
    if (data.containsKey('skills')) {
      context.handle(_skillsMeta,
          skills.isAcceptableOrUnknown(data['skills']!, _skillsMeta));
    }
    if (data.containsKey('available_services')) {
      context.handle(
          _availableServicesMeta,
          availableServices.isAcceptableOrUnknown(
              data['available_services']!, _availableServicesMeta));
    }
    if (data.containsKey('photo_url')) {
      context.handle(_photoUrlMeta,
          photoUrl.isAcceptableOrUnknown(data['photo_url']!, _photoUrlMeta));
    }
    if (data.containsKey('bio')) {
      context.handle(
          _bioMeta, bio.isAcceptableOrUnknown(data['bio']!, _bioMeta));
    }
    if (data.containsKey('work_status')) {
      context.handle(
          _workStatusMeta,
          workStatus.isAcceptableOrUnknown(
              data['work_status']!, _workStatusMeta));
    }
    if (data.containsKey('login_pin')) {
      context.handle(_loginPinMeta,
          loginPin.isAcceptableOrUnknown(data['login_pin']!, _loginPinMeta));
    }
    if (data.containsKey('permissions')) {
      context.handle(
          _permissionsMeta,
          permissions.isAcceptableOrUnknown(
              data['permissions']!, _permissionsMeta));
    }
    if (data.containsKey('preferred_language')) {
      context.handle(
          _preferredLanguageMeta,
          preferredLanguage.isAcceptableOrUnknown(
              data['preferred_language']!, _preferredLanguageMeta));
    }
    if (data.containsKey('notification_settings')) {
      context.handle(
          _notificationSettingsMeta,
          notificationSettings.isAcceptableOrUnknown(
              data['notification_settings']!, _notificationSettingsMeta));
    }
    if (data.containsKey('performance_notes')) {
      context.handle(
          _performanceNotesMeta,
          performanceNotes.isAcceptableOrUnknown(
              data['performance_notes']!, _performanceNotesMeta));
    }
    if (data.containsKey('last_login_at')) {
      context.handle(
          _lastLoginAtMeta,
          lastLoginAt.isAcceptableOrUnknown(
              data['last_login_at']!, _lastLoginAtMeta));
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    if (data.containsKey('deleted_at')) {
      context.handle(_deletedAtMeta,
          deletedAt.isAcceptableOrUnknown(data['deleted_at']!, _deletedAtMeta));
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  StaffMember map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return StaffMember(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      employeeId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}employee_id'])!,
      familyName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}family_name'])!,
      givenName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}given_name'])!,
      familyNameFurigana: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}family_name_furigana'])!,
      givenNameFurigana: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}given_name_furigana'])!,
      displayName: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}display_name'])!,
      phoneNumber: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}phone_number']),
      email: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}email']),
      birthDate: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}birth_date']),
      gender: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}gender']),
      address: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}address']),
      postalCode: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}postal_code']),
      emergencyContactName: attachedDatabase.typeMapping.read(
          DriftSqlType.string,
          data['${effectivePrefix}emergency_contact_name']),
      emergencyContactPhone: attachedDatabase.typeMapping.read(
          DriftSqlType.string,
          data['${effectivePrefix}emergency_contact_phone']),
      position: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}position'])!,
      department: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}department'])!,
      employmentStatus: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}employment_status'])!,
      staffLevel: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_level'])!,
      hireDate: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}hire_date'])!,
      hourlyRate: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}hourly_rate']),
      monthlySalary: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}monthly_salary']),
      commissionRate: attachedDatabase.typeMapping.read(
          DriftSqlType.double, data['${effectivePrefix}commission_rate'])!,
      skills: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}skills']),
      availableServices: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}available_services']),
      photoUrl: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}photo_url']),
      bio: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}bio']),
      workStatus: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}work_status'])!,
      loginPin: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}login_pin']),
      permissions: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}permissions']),
      preferredLanguage: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}preferred_language'])!,
      notificationSettings: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}notification_settings']),
      performanceNotes: attachedDatabase.typeMapping.read(
          DriftSqlType.string, data['${effectivePrefix}performance_notes']),
      lastLoginAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}last_login_at']),
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
      deletedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}deleted_at']),
    );
  }

  @override
  $StaffTable createAlias(String alias) {
    return $StaffTable(attachedDatabase, alias);
  }
}

class StaffMember extends DataClass implements Insertable<StaffMember> {
  /// Unique staff identifier
  final String id;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Staff employee ID or number
  final String employeeId;

  /// Family name (姓) - Japanese naming convention
  final String familyName;

  /// Given name (名) - Japanese naming convention
  final String givenName;

  /// Furigana for family name
  final String familyNameFurigana;

  /// Furigana for given name
  final String givenNameFurigana;

  /// Display name for schedule and customer-facing areas
  final String displayName;

  /// Phone number in Japanese format
  final String? phoneNumber;

  /// Email address
  final String? email;

  /// Birth date (for age verification and benefits)
  final DateTime? birthDate;

  /// Gender: male, female, other, prefer_not_to_say
  final String? gender;

  /// Address
  final String? address;

  /// Postal code in Japanese format
  final String? postalCode;

  /// Emergency contact name
  final String? emergencyContactName;

  /// Emergency contact phone
  final String? emergencyContactPhone;

  /// Job role/position
  final String position;

  /// Department (hair, nail, spa, reception, management)
  final String department;

  /// Employment status: full_time, part_time, contract, intern
  final String employmentStatus;

  /// Staff level/rank (junior, senior, manager, owner)
  final String staffLevel;

  /// Hire date
  final DateTime hireDate;

  /// Hourly rate (for hourly employees)
  final double? hourlyRate;

  /// Monthly salary (for salaried employees)
  final double? monthlySalary;

  /// Commission rate (percentage)
  final double commissionRate;

  /// Skills and certifications (JSON array)
  final String? skills;

  /// Services this staff member can perform (JSON array of service IDs)
  final String? availableServices;

  /// Staff photo URL
  final String? photoUrl;

  /// Staff bio or description
  final String? bio;

  /// Work status: active, inactive, on_leave, terminated
  final String workStatus;

  /// Login pin for POS system (encrypted)
  final String? loginPin;

  /// Permissions (JSON object)
  final String? permissions;

  /// Preferred language: ja, en
  final String preferredLanguage;

  /// Notification preferences (JSON)
  final String? notificationSettings;

  /// Performance notes
  final String? performanceNotes;

  /// Last login timestamp
  final DateTime? lastLoginAt;

  /// When staff record was created
  final DateTime createdAt;

  /// When staff record was last updated
  final DateTime updatedAt;

  /// Soft delete timestamp
  final DateTime? deletedAt;
  const StaffMember(
      {required this.id,
      required this.salonId,
      required this.employeeId,
      required this.familyName,
      required this.givenName,
      required this.familyNameFurigana,
      required this.givenNameFurigana,
      required this.displayName,
      this.phoneNumber,
      this.email,
      this.birthDate,
      this.gender,
      this.address,
      this.postalCode,
      this.emergencyContactName,
      this.emergencyContactPhone,
      required this.position,
      required this.department,
      required this.employmentStatus,
      required this.staffLevel,
      required this.hireDate,
      this.hourlyRate,
      this.monthlySalary,
      required this.commissionRate,
      this.skills,
      this.availableServices,
      this.photoUrl,
      this.bio,
      required this.workStatus,
      this.loginPin,
      this.permissions,
      required this.preferredLanguage,
      this.notificationSettings,
      this.performanceNotes,
      this.lastLoginAt,
      required this.createdAt,
      required this.updatedAt,
      this.deletedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['salon_id'] = Variable<String>(salonId);
    map['employee_id'] = Variable<String>(employeeId);
    map['family_name'] = Variable<String>(familyName);
    map['given_name'] = Variable<String>(givenName);
    map['family_name_furigana'] = Variable<String>(familyNameFurigana);
    map['given_name_furigana'] = Variable<String>(givenNameFurigana);
    map['display_name'] = Variable<String>(displayName);
    if (!nullToAbsent || phoneNumber != null) {
      map['phone_number'] = Variable<String>(phoneNumber);
    }
    if (!nullToAbsent || email != null) {
      map['email'] = Variable<String>(email);
    }
    if (!nullToAbsent || birthDate != null) {
      map['birth_date'] = Variable<DateTime>(birthDate);
    }
    if (!nullToAbsent || gender != null) {
      map['gender'] = Variable<String>(gender);
    }
    if (!nullToAbsent || address != null) {
      map['address'] = Variable<String>(address);
    }
    if (!nullToAbsent || postalCode != null) {
      map['postal_code'] = Variable<String>(postalCode);
    }
    if (!nullToAbsent || emergencyContactName != null) {
      map['emergency_contact_name'] = Variable<String>(emergencyContactName);
    }
    if (!nullToAbsent || emergencyContactPhone != null) {
      map['emergency_contact_phone'] = Variable<String>(emergencyContactPhone);
    }
    map['position'] = Variable<String>(position);
    map['department'] = Variable<String>(department);
    map['employment_status'] = Variable<String>(employmentStatus);
    map['staff_level'] = Variable<String>(staffLevel);
    map['hire_date'] = Variable<DateTime>(hireDate);
    if (!nullToAbsent || hourlyRate != null) {
      map['hourly_rate'] = Variable<double>(hourlyRate);
    }
    if (!nullToAbsent || monthlySalary != null) {
      map['monthly_salary'] = Variable<double>(monthlySalary);
    }
    map['commission_rate'] = Variable<double>(commissionRate);
    if (!nullToAbsent || skills != null) {
      map['skills'] = Variable<String>(skills);
    }
    if (!nullToAbsent || availableServices != null) {
      map['available_services'] = Variable<String>(availableServices);
    }
    if (!nullToAbsent || photoUrl != null) {
      map['photo_url'] = Variable<String>(photoUrl);
    }
    if (!nullToAbsent || bio != null) {
      map['bio'] = Variable<String>(bio);
    }
    map['work_status'] = Variable<String>(workStatus);
    if (!nullToAbsent || loginPin != null) {
      map['login_pin'] = Variable<String>(loginPin);
    }
    if (!nullToAbsent || permissions != null) {
      map['permissions'] = Variable<String>(permissions);
    }
    map['preferred_language'] = Variable<String>(preferredLanguage);
    if (!nullToAbsent || notificationSettings != null) {
      map['notification_settings'] = Variable<String>(notificationSettings);
    }
    if (!nullToAbsent || performanceNotes != null) {
      map['performance_notes'] = Variable<String>(performanceNotes);
    }
    if (!nullToAbsent || lastLoginAt != null) {
      map['last_login_at'] = Variable<DateTime>(lastLoginAt);
    }
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    if (!nullToAbsent || deletedAt != null) {
      map['deleted_at'] = Variable<DateTime>(deletedAt);
    }
    return map;
  }

  StaffCompanion toCompanion(bool nullToAbsent) {
    return StaffCompanion(
      id: Value(id),
      salonId: Value(salonId),
      employeeId: Value(employeeId),
      familyName: Value(familyName),
      givenName: Value(givenName),
      familyNameFurigana: Value(familyNameFurigana),
      givenNameFurigana: Value(givenNameFurigana),
      displayName: Value(displayName),
      phoneNumber: phoneNumber == null && nullToAbsent
          ? const Value.absent()
          : Value(phoneNumber),
      email:
          email == null && nullToAbsent ? const Value.absent() : Value(email),
      birthDate: birthDate == null && nullToAbsent
          ? const Value.absent()
          : Value(birthDate),
      gender:
          gender == null && nullToAbsent ? const Value.absent() : Value(gender),
      address: address == null && nullToAbsent
          ? const Value.absent()
          : Value(address),
      postalCode: postalCode == null && nullToAbsent
          ? const Value.absent()
          : Value(postalCode),
      emergencyContactName: emergencyContactName == null && nullToAbsent
          ? const Value.absent()
          : Value(emergencyContactName),
      emergencyContactPhone: emergencyContactPhone == null && nullToAbsent
          ? const Value.absent()
          : Value(emergencyContactPhone),
      position: Value(position),
      department: Value(department),
      employmentStatus: Value(employmentStatus),
      staffLevel: Value(staffLevel),
      hireDate: Value(hireDate),
      hourlyRate: hourlyRate == null && nullToAbsent
          ? const Value.absent()
          : Value(hourlyRate),
      monthlySalary: monthlySalary == null && nullToAbsent
          ? const Value.absent()
          : Value(monthlySalary),
      commissionRate: Value(commissionRate),
      skills:
          skills == null && nullToAbsent ? const Value.absent() : Value(skills),
      availableServices: availableServices == null && nullToAbsent
          ? const Value.absent()
          : Value(availableServices),
      photoUrl: photoUrl == null && nullToAbsent
          ? const Value.absent()
          : Value(photoUrl),
      bio: bio == null && nullToAbsent ? const Value.absent() : Value(bio),
      workStatus: Value(workStatus),
      loginPin: loginPin == null && nullToAbsent
          ? const Value.absent()
          : Value(loginPin),
      permissions: permissions == null && nullToAbsent
          ? const Value.absent()
          : Value(permissions),
      preferredLanguage: Value(preferredLanguage),
      notificationSettings: notificationSettings == null && nullToAbsent
          ? const Value.absent()
          : Value(notificationSettings),
      performanceNotes: performanceNotes == null && nullToAbsent
          ? const Value.absent()
          : Value(performanceNotes),
      lastLoginAt: lastLoginAt == null && nullToAbsent
          ? const Value.absent()
          : Value(lastLoginAt),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
      deletedAt: deletedAt == null && nullToAbsent
          ? const Value.absent()
          : Value(deletedAt),
    );
  }

  factory StaffMember.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return StaffMember(
      id: serializer.fromJson<String>(json['id']),
      salonId: serializer.fromJson<String>(json['salonId']),
      employeeId: serializer.fromJson<String>(json['employeeId']),
      familyName: serializer.fromJson<String>(json['familyName']),
      givenName: serializer.fromJson<String>(json['givenName']),
      familyNameFurigana:
          serializer.fromJson<String>(json['familyNameFurigana']),
      givenNameFurigana: serializer.fromJson<String>(json['givenNameFurigana']),
      displayName: serializer.fromJson<String>(json['displayName']),
      phoneNumber: serializer.fromJson<String?>(json['phoneNumber']),
      email: serializer.fromJson<String?>(json['email']),
      birthDate: serializer.fromJson<DateTime?>(json['birthDate']),
      gender: serializer.fromJson<String?>(json['gender']),
      address: serializer.fromJson<String?>(json['address']),
      postalCode: serializer.fromJson<String?>(json['postalCode']),
      emergencyContactName:
          serializer.fromJson<String?>(json['emergencyContactName']),
      emergencyContactPhone:
          serializer.fromJson<String?>(json['emergencyContactPhone']),
      position: serializer.fromJson<String>(json['position']),
      department: serializer.fromJson<String>(json['department']),
      employmentStatus: serializer.fromJson<String>(json['employmentStatus']),
      staffLevel: serializer.fromJson<String>(json['staffLevel']),
      hireDate: serializer.fromJson<DateTime>(json['hireDate']),
      hourlyRate: serializer.fromJson<double?>(json['hourlyRate']),
      monthlySalary: serializer.fromJson<double?>(json['monthlySalary']),
      commissionRate: serializer.fromJson<double>(json['commissionRate']),
      skills: serializer.fromJson<String?>(json['skills']),
      availableServices:
          serializer.fromJson<String?>(json['availableServices']),
      photoUrl: serializer.fromJson<String?>(json['photoUrl']),
      bio: serializer.fromJson<String?>(json['bio']),
      workStatus: serializer.fromJson<String>(json['workStatus']),
      loginPin: serializer.fromJson<String?>(json['loginPin']),
      permissions: serializer.fromJson<String?>(json['permissions']),
      preferredLanguage: serializer.fromJson<String>(json['preferredLanguage']),
      notificationSettings:
          serializer.fromJson<String?>(json['notificationSettings']),
      performanceNotes: serializer.fromJson<String?>(json['performanceNotes']),
      lastLoginAt: serializer.fromJson<DateTime?>(json['lastLoginAt']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
      deletedAt: serializer.fromJson<DateTime?>(json['deletedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'salonId': serializer.toJson<String>(salonId),
      'employeeId': serializer.toJson<String>(employeeId),
      'familyName': serializer.toJson<String>(familyName),
      'givenName': serializer.toJson<String>(givenName),
      'familyNameFurigana': serializer.toJson<String>(familyNameFurigana),
      'givenNameFurigana': serializer.toJson<String>(givenNameFurigana),
      'displayName': serializer.toJson<String>(displayName),
      'phoneNumber': serializer.toJson<String?>(phoneNumber),
      'email': serializer.toJson<String?>(email),
      'birthDate': serializer.toJson<DateTime?>(birthDate),
      'gender': serializer.toJson<String?>(gender),
      'address': serializer.toJson<String?>(address),
      'postalCode': serializer.toJson<String?>(postalCode),
      'emergencyContactName': serializer.toJson<String?>(emergencyContactName),
      'emergencyContactPhone':
          serializer.toJson<String?>(emergencyContactPhone),
      'position': serializer.toJson<String>(position),
      'department': serializer.toJson<String>(department),
      'employmentStatus': serializer.toJson<String>(employmentStatus),
      'staffLevel': serializer.toJson<String>(staffLevel),
      'hireDate': serializer.toJson<DateTime>(hireDate),
      'hourlyRate': serializer.toJson<double?>(hourlyRate),
      'monthlySalary': serializer.toJson<double?>(monthlySalary),
      'commissionRate': serializer.toJson<double>(commissionRate),
      'skills': serializer.toJson<String?>(skills),
      'availableServices': serializer.toJson<String?>(availableServices),
      'photoUrl': serializer.toJson<String?>(photoUrl),
      'bio': serializer.toJson<String?>(bio),
      'workStatus': serializer.toJson<String>(workStatus),
      'loginPin': serializer.toJson<String?>(loginPin),
      'permissions': serializer.toJson<String?>(permissions),
      'preferredLanguage': serializer.toJson<String>(preferredLanguage),
      'notificationSettings': serializer.toJson<String?>(notificationSettings),
      'performanceNotes': serializer.toJson<String?>(performanceNotes),
      'lastLoginAt': serializer.toJson<DateTime?>(lastLoginAt),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
      'deletedAt': serializer.toJson<DateTime?>(deletedAt),
    };
  }

  StaffMember copyWith(
          {String? id,
          String? salonId,
          String? employeeId,
          String? familyName,
          String? givenName,
          String? familyNameFurigana,
          String? givenNameFurigana,
          String? displayName,
          Value<String?> phoneNumber = const Value.absent(),
          Value<String?> email = const Value.absent(),
          Value<DateTime?> birthDate = const Value.absent(),
          Value<String?> gender = const Value.absent(),
          Value<String?> address = const Value.absent(),
          Value<String?> postalCode = const Value.absent(),
          Value<String?> emergencyContactName = const Value.absent(),
          Value<String?> emergencyContactPhone = const Value.absent(),
          String? position,
          String? department,
          String? employmentStatus,
          String? staffLevel,
          DateTime? hireDate,
          Value<double?> hourlyRate = const Value.absent(),
          Value<double?> monthlySalary = const Value.absent(),
          double? commissionRate,
          Value<String?> skills = const Value.absent(),
          Value<String?> availableServices = const Value.absent(),
          Value<String?> photoUrl = const Value.absent(),
          Value<String?> bio = const Value.absent(),
          String? workStatus,
          Value<String?> loginPin = const Value.absent(),
          Value<String?> permissions = const Value.absent(),
          String? preferredLanguage,
          Value<String?> notificationSettings = const Value.absent(),
          Value<String?> performanceNotes = const Value.absent(),
          Value<DateTime?> lastLoginAt = const Value.absent(),
          DateTime? createdAt,
          DateTime? updatedAt,
          Value<DateTime?> deletedAt = const Value.absent()}) =>
      StaffMember(
        id: id ?? this.id,
        salonId: salonId ?? this.salonId,
        employeeId: employeeId ?? this.employeeId,
        familyName: familyName ?? this.familyName,
        givenName: givenName ?? this.givenName,
        familyNameFurigana: familyNameFurigana ?? this.familyNameFurigana,
        givenNameFurigana: givenNameFurigana ?? this.givenNameFurigana,
        displayName: displayName ?? this.displayName,
        phoneNumber: phoneNumber.present ? phoneNumber.value : this.phoneNumber,
        email: email.present ? email.value : this.email,
        birthDate: birthDate.present ? birthDate.value : this.birthDate,
        gender: gender.present ? gender.value : this.gender,
        address: address.present ? address.value : this.address,
        postalCode: postalCode.present ? postalCode.value : this.postalCode,
        emergencyContactName: emergencyContactName.present
            ? emergencyContactName.value
            : this.emergencyContactName,
        emergencyContactPhone: emergencyContactPhone.present
            ? emergencyContactPhone.value
            : this.emergencyContactPhone,
        position: position ?? this.position,
        department: department ?? this.department,
        employmentStatus: employmentStatus ?? this.employmentStatus,
        staffLevel: staffLevel ?? this.staffLevel,
        hireDate: hireDate ?? this.hireDate,
        hourlyRate: hourlyRate.present ? hourlyRate.value : this.hourlyRate,
        monthlySalary:
            monthlySalary.present ? monthlySalary.value : this.monthlySalary,
        commissionRate: commissionRate ?? this.commissionRate,
        skills: skills.present ? skills.value : this.skills,
        availableServices: availableServices.present
            ? availableServices.value
            : this.availableServices,
        photoUrl: photoUrl.present ? photoUrl.value : this.photoUrl,
        bio: bio.present ? bio.value : this.bio,
        workStatus: workStatus ?? this.workStatus,
        loginPin: loginPin.present ? loginPin.value : this.loginPin,
        permissions: permissions.present ? permissions.value : this.permissions,
        preferredLanguage: preferredLanguage ?? this.preferredLanguage,
        notificationSettings: notificationSettings.present
            ? notificationSettings.value
            : this.notificationSettings,
        performanceNotes: performanceNotes.present
            ? performanceNotes.value
            : this.performanceNotes,
        lastLoginAt: lastLoginAt.present ? lastLoginAt.value : this.lastLoginAt,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
        deletedAt: deletedAt.present ? deletedAt.value : this.deletedAt,
      );
  StaffMember copyWithCompanion(StaffCompanion data) {
    return StaffMember(
      id: data.id.present ? data.id.value : this.id,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      employeeId:
          data.employeeId.present ? data.employeeId.value : this.employeeId,
      familyName:
          data.familyName.present ? data.familyName.value : this.familyName,
      givenName: data.givenName.present ? data.givenName.value : this.givenName,
      familyNameFurigana: data.familyNameFurigana.present
          ? data.familyNameFurigana.value
          : this.familyNameFurigana,
      givenNameFurigana: data.givenNameFurigana.present
          ? data.givenNameFurigana.value
          : this.givenNameFurigana,
      displayName:
          data.displayName.present ? data.displayName.value : this.displayName,
      phoneNumber:
          data.phoneNumber.present ? data.phoneNumber.value : this.phoneNumber,
      email: data.email.present ? data.email.value : this.email,
      birthDate: data.birthDate.present ? data.birthDate.value : this.birthDate,
      gender: data.gender.present ? data.gender.value : this.gender,
      address: data.address.present ? data.address.value : this.address,
      postalCode:
          data.postalCode.present ? data.postalCode.value : this.postalCode,
      emergencyContactName: data.emergencyContactName.present
          ? data.emergencyContactName.value
          : this.emergencyContactName,
      emergencyContactPhone: data.emergencyContactPhone.present
          ? data.emergencyContactPhone.value
          : this.emergencyContactPhone,
      position: data.position.present ? data.position.value : this.position,
      department:
          data.department.present ? data.department.value : this.department,
      employmentStatus: data.employmentStatus.present
          ? data.employmentStatus.value
          : this.employmentStatus,
      staffLevel:
          data.staffLevel.present ? data.staffLevel.value : this.staffLevel,
      hireDate: data.hireDate.present ? data.hireDate.value : this.hireDate,
      hourlyRate:
          data.hourlyRate.present ? data.hourlyRate.value : this.hourlyRate,
      monthlySalary: data.monthlySalary.present
          ? data.monthlySalary.value
          : this.monthlySalary,
      commissionRate: data.commissionRate.present
          ? data.commissionRate.value
          : this.commissionRate,
      skills: data.skills.present ? data.skills.value : this.skills,
      availableServices: data.availableServices.present
          ? data.availableServices.value
          : this.availableServices,
      photoUrl: data.photoUrl.present ? data.photoUrl.value : this.photoUrl,
      bio: data.bio.present ? data.bio.value : this.bio,
      workStatus:
          data.workStatus.present ? data.workStatus.value : this.workStatus,
      loginPin: data.loginPin.present ? data.loginPin.value : this.loginPin,
      permissions:
          data.permissions.present ? data.permissions.value : this.permissions,
      preferredLanguage: data.preferredLanguage.present
          ? data.preferredLanguage.value
          : this.preferredLanguage,
      notificationSettings: data.notificationSettings.present
          ? data.notificationSettings.value
          : this.notificationSettings,
      performanceNotes: data.performanceNotes.present
          ? data.performanceNotes.value
          : this.performanceNotes,
      lastLoginAt:
          data.lastLoginAt.present ? data.lastLoginAt.value : this.lastLoginAt,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
      deletedAt: data.deletedAt.present ? data.deletedAt.value : this.deletedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('StaffMember(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('employeeId: $employeeId, ')
          ..write('familyName: $familyName, ')
          ..write('givenName: $givenName, ')
          ..write('familyNameFurigana: $familyNameFurigana, ')
          ..write('givenNameFurigana: $givenNameFurigana, ')
          ..write('displayName: $displayName, ')
          ..write('phoneNumber: $phoneNumber, ')
          ..write('email: $email, ')
          ..write('birthDate: $birthDate, ')
          ..write('gender: $gender, ')
          ..write('address: $address, ')
          ..write('postalCode: $postalCode, ')
          ..write('emergencyContactName: $emergencyContactName, ')
          ..write('emergencyContactPhone: $emergencyContactPhone, ')
          ..write('position: $position, ')
          ..write('department: $department, ')
          ..write('employmentStatus: $employmentStatus, ')
          ..write('staffLevel: $staffLevel, ')
          ..write('hireDate: $hireDate, ')
          ..write('hourlyRate: $hourlyRate, ')
          ..write('monthlySalary: $monthlySalary, ')
          ..write('commissionRate: $commissionRate, ')
          ..write('skills: $skills, ')
          ..write('availableServices: $availableServices, ')
          ..write('photoUrl: $photoUrl, ')
          ..write('bio: $bio, ')
          ..write('workStatus: $workStatus, ')
          ..write('loginPin: $loginPin, ')
          ..write('permissions: $permissions, ')
          ..write('preferredLanguage: $preferredLanguage, ')
          ..write('notificationSettings: $notificationSettings, ')
          ..write('performanceNotes: $performanceNotes, ')
          ..write('lastLoginAt: $lastLoginAt, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hashAll([
        id,
        salonId,
        employeeId,
        familyName,
        givenName,
        familyNameFurigana,
        givenNameFurigana,
        displayName,
        phoneNumber,
        email,
        birthDate,
        gender,
        address,
        postalCode,
        emergencyContactName,
        emergencyContactPhone,
        position,
        department,
        employmentStatus,
        staffLevel,
        hireDate,
        hourlyRate,
        monthlySalary,
        commissionRate,
        skills,
        availableServices,
        photoUrl,
        bio,
        workStatus,
        loginPin,
        permissions,
        preferredLanguage,
        notificationSettings,
        performanceNotes,
        lastLoginAt,
        createdAt,
        updatedAt,
        deletedAt
      ]);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is StaffMember &&
          other.id == this.id &&
          other.salonId == this.salonId &&
          other.employeeId == this.employeeId &&
          other.familyName == this.familyName &&
          other.givenName == this.givenName &&
          other.familyNameFurigana == this.familyNameFurigana &&
          other.givenNameFurigana == this.givenNameFurigana &&
          other.displayName == this.displayName &&
          other.phoneNumber == this.phoneNumber &&
          other.email == this.email &&
          other.birthDate == this.birthDate &&
          other.gender == this.gender &&
          other.address == this.address &&
          other.postalCode == this.postalCode &&
          other.emergencyContactName == this.emergencyContactName &&
          other.emergencyContactPhone == this.emergencyContactPhone &&
          other.position == this.position &&
          other.department == this.department &&
          other.employmentStatus == this.employmentStatus &&
          other.staffLevel == this.staffLevel &&
          other.hireDate == this.hireDate &&
          other.hourlyRate == this.hourlyRate &&
          other.monthlySalary == this.monthlySalary &&
          other.commissionRate == this.commissionRate &&
          other.skills == this.skills &&
          other.availableServices == this.availableServices &&
          other.photoUrl == this.photoUrl &&
          other.bio == this.bio &&
          other.workStatus == this.workStatus &&
          other.loginPin == this.loginPin &&
          other.permissions == this.permissions &&
          other.preferredLanguage == this.preferredLanguage &&
          other.notificationSettings == this.notificationSettings &&
          other.performanceNotes == this.performanceNotes &&
          other.lastLoginAt == this.lastLoginAt &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt &&
          other.deletedAt == this.deletedAt);
}

class StaffCompanion extends UpdateCompanion<StaffMember> {
  final Value<String> id;
  final Value<String> salonId;
  final Value<String> employeeId;
  final Value<String> familyName;
  final Value<String> givenName;
  final Value<String> familyNameFurigana;
  final Value<String> givenNameFurigana;
  final Value<String> displayName;
  final Value<String?> phoneNumber;
  final Value<String?> email;
  final Value<DateTime?> birthDate;
  final Value<String?> gender;
  final Value<String?> address;
  final Value<String?> postalCode;
  final Value<String?> emergencyContactName;
  final Value<String?> emergencyContactPhone;
  final Value<String> position;
  final Value<String> department;
  final Value<String> employmentStatus;
  final Value<String> staffLevel;
  final Value<DateTime> hireDate;
  final Value<double?> hourlyRate;
  final Value<double?> monthlySalary;
  final Value<double> commissionRate;
  final Value<String?> skills;
  final Value<String?> availableServices;
  final Value<String?> photoUrl;
  final Value<String?> bio;
  final Value<String> workStatus;
  final Value<String?> loginPin;
  final Value<String?> permissions;
  final Value<String> preferredLanguage;
  final Value<String?> notificationSettings;
  final Value<String?> performanceNotes;
  final Value<DateTime?> lastLoginAt;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<DateTime?> deletedAt;
  final Value<int> rowid;
  const StaffCompanion({
    this.id = const Value.absent(),
    this.salonId = const Value.absent(),
    this.employeeId = const Value.absent(),
    this.familyName = const Value.absent(),
    this.givenName = const Value.absent(),
    this.familyNameFurigana = const Value.absent(),
    this.givenNameFurigana = const Value.absent(),
    this.displayName = const Value.absent(),
    this.phoneNumber = const Value.absent(),
    this.email = const Value.absent(),
    this.birthDate = const Value.absent(),
    this.gender = const Value.absent(),
    this.address = const Value.absent(),
    this.postalCode = const Value.absent(),
    this.emergencyContactName = const Value.absent(),
    this.emergencyContactPhone = const Value.absent(),
    this.position = const Value.absent(),
    this.department = const Value.absent(),
    this.employmentStatus = const Value.absent(),
    this.staffLevel = const Value.absent(),
    this.hireDate = const Value.absent(),
    this.hourlyRate = const Value.absent(),
    this.monthlySalary = const Value.absent(),
    this.commissionRate = const Value.absent(),
    this.skills = const Value.absent(),
    this.availableServices = const Value.absent(),
    this.photoUrl = const Value.absent(),
    this.bio = const Value.absent(),
    this.workStatus = const Value.absent(),
    this.loginPin = const Value.absent(),
    this.permissions = const Value.absent(),
    this.preferredLanguage = const Value.absent(),
    this.notificationSettings = const Value.absent(),
    this.performanceNotes = const Value.absent(),
    this.lastLoginAt = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  StaffCompanion.insert({
    required String id,
    required String salonId,
    required String employeeId,
    required String familyName,
    required String givenName,
    required String familyNameFurigana,
    required String givenNameFurigana,
    required String displayName,
    this.phoneNumber = const Value.absent(),
    this.email = const Value.absent(),
    this.birthDate = const Value.absent(),
    this.gender = const Value.absent(),
    this.address = const Value.absent(),
    this.postalCode = const Value.absent(),
    this.emergencyContactName = const Value.absent(),
    this.emergencyContactPhone = const Value.absent(),
    required String position,
    required String department,
    required String employmentStatus,
    this.staffLevel = const Value.absent(),
    required DateTime hireDate,
    this.hourlyRate = const Value.absent(),
    this.monthlySalary = const Value.absent(),
    this.commissionRate = const Value.absent(),
    this.skills = const Value.absent(),
    this.availableServices = const Value.absent(),
    this.photoUrl = const Value.absent(),
    this.bio = const Value.absent(),
    this.workStatus = const Value.absent(),
    this.loginPin = const Value.absent(),
    this.permissions = const Value.absent(),
    this.preferredLanguage = const Value.absent(),
    this.notificationSettings = const Value.absent(),
    this.performanceNotes = const Value.absent(),
    this.lastLoginAt = const Value.absent(),
    required DateTime createdAt,
    required DateTime updatedAt,
    this.deletedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        salonId = Value(salonId),
        employeeId = Value(employeeId),
        familyName = Value(familyName),
        givenName = Value(givenName),
        familyNameFurigana = Value(familyNameFurigana),
        givenNameFurigana = Value(givenNameFurigana),
        displayName = Value(displayName),
        position = Value(position),
        department = Value(department),
        employmentStatus = Value(employmentStatus),
        hireDate = Value(hireDate),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<StaffMember> custom({
    Expression<String>? id,
    Expression<String>? salonId,
    Expression<String>? employeeId,
    Expression<String>? familyName,
    Expression<String>? givenName,
    Expression<String>? familyNameFurigana,
    Expression<String>? givenNameFurigana,
    Expression<String>? displayName,
    Expression<String>? phoneNumber,
    Expression<String>? email,
    Expression<DateTime>? birthDate,
    Expression<String>? gender,
    Expression<String>? address,
    Expression<String>? postalCode,
    Expression<String>? emergencyContactName,
    Expression<String>? emergencyContactPhone,
    Expression<String>? position,
    Expression<String>? department,
    Expression<String>? employmentStatus,
    Expression<String>? staffLevel,
    Expression<DateTime>? hireDate,
    Expression<double>? hourlyRate,
    Expression<double>? monthlySalary,
    Expression<double>? commissionRate,
    Expression<String>? skills,
    Expression<String>? availableServices,
    Expression<String>? photoUrl,
    Expression<String>? bio,
    Expression<String>? workStatus,
    Expression<String>? loginPin,
    Expression<String>? permissions,
    Expression<String>? preferredLanguage,
    Expression<String>? notificationSettings,
    Expression<String>? performanceNotes,
    Expression<DateTime>? lastLoginAt,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<DateTime>? deletedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (salonId != null) 'salon_id': salonId,
      if (employeeId != null) 'employee_id': employeeId,
      if (familyName != null) 'family_name': familyName,
      if (givenName != null) 'given_name': givenName,
      if (familyNameFurigana != null)
        'family_name_furigana': familyNameFurigana,
      if (givenNameFurigana != null) 'given_name_furigana': givenNameFurigana,
      if (displayName != null) 'display_name': displayName,
      if (phoneNumber != null) 'phone_number': phoneNumber,
      if (email != null) 'email': email,
      if (birthDate != null) 'birth_date': birthDate,
      if (gender != null) 'gender': gender,
      if (address != null) 'address': address,
      if (postalCode != null) 'postal_code': postalCode,
      if (emergencyContactName != null)
        'emergency_contact_name': emergencyContactName,
      if (emergencyContactPhone != null)
        'emergency_contact_phone': emergencyContactPhone,
      if (position != null) 'position': position,
      if (department != null) 'department': department,
      if (employmentStatus != null) 'employment_status': employmentStatus,
      if (staffLevel != null) 'staff_level': staffLevel,
      if (hireDate != null) 'hire_date': hireDate,
      if (hourlyRate != null) 'hourly_rate': hourlyRate,
      if (monthlySalary != null) 'monthly_salary': monthlySalary,
      if (commissionRate != null) 'commission_rate': commissionRate,
      if (skills != null) 'skills': skills,
      if (availableServices != null) 'available_services': availableServices,
      if (photoUrl != null) 'photo_url': photoUrl,
      if (bio != null) 'bio': bio,
      if (workStatus != null) 'work_status': workStatus,
      if (loginPin != null) 'login_pin': loginPin,
      if (permissions != null) 'permissions': permissions,
      if (preferredLanguage != null) 'preferred_language': preferredLanguage,
      if (notificationSettings != null)
        'notification_settings': notificationSettings,
      if (performanceNotes != null) 'performance_notes': performanceNotes,
      if (lastLoginAt != null) 'last_login_at': lastLoginAt,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (deletedAt != null) 'deleted_at': deletedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  StaffCompanion copyWith(
      {Value<String>? id,
      Value<String>? salonId,
      Value<String>? employeeId,
      Value<String>? familyName,
      Value<String>? givenName,
      Value<String>? familyNameFurigana,
      Value<String>? givenNameFurigana,
      Value<String>? displayName,
      Value<String?>? phoneNumber,
      Value<String?>? email,
      Value<DateTime?>? birthDate,
      Value<String?>? gender,
      Value<String?>? address,
      Value<String?>? postalCode,
      Value<String?>? emergencyContactName,
      Value<String?>? emergencyContactPhone,
      Value<String>? position,
      Value<String>? department,
      Value<String>? employmentStatus,
      Value<String>? staffLevel,
      Value<DateTime>? hireDate,
      Value<double?>? hourlyRate,
      Value<double?>? monthlySalary,
      Value<double>? commissionRate,
      Value<String?>? skills,
      Value<String?>? availableServices,
      Value<String?>? photoUrl,
      Value<String?>? bio,
      Value<String>? workStatus,
      Value<String?>? loginPin,
      Value<String?>? permissions,
      Value<String>? preferredLanguage,
      Value<String?>? notificationSettings,
      Value<String?>? performanceNotes,
      Value<DateTime?>? lastLoginAt,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<DateTime?>? deletedAt,
      Value<int>? rowid}) {
    return StaffCompanion(
      id: id ?? this.id,
      salonId: salonId ?? this.salonId,
      employeeId: employeeId ?? this.employeeId,
      familyName: familyName ?? this.familyName,
      givenName: givenName ?? this.givenName,
      familyNameFurigana: familyNameFurigana ?? this.familyNameFurigana,
      givenNameFurigana: givenNameFurigana ?? this.givenNameFurigana,
      displayName: displayName ?? this.displayName,
      phoneNumber: phoneNumber ?? this.phoneNumber,
      email: email ?? this.email,
      birthDate: birthDate ?? this.birthDate,
      gender: gender ?? this.gender,
      address: address ?? this.address,
      postalCode: postalCode ?? this.postalCode,
      emergencyContactName: emergencyContactName ?? this.emergencyContactName,
      emergencyContactPhone:
          emergencyContactPhone ?? this.emergencyContactPhone,
      position: position ?? this.position,
      department: department ?? this.department,
      employmentStatus: employmentStatus ?? this.employmentStatus,
      staffLevel: staffLevel ?? this.staffLevel,
      hireDate: hireDate ?? this.hireDate,
      hourlyRate: hourlyRate ?? this.hourlyRate,
      monthlySalary: monthlySalary ?? this.monthlySalary,
      commissionRate: commissionRate ?? this.commissionRate,
      skills: skills ?? this.skills,
      availableServices: availableServices ?? this.availableServices,
      photoUrl: photoUrl ?? this.photoUrl,
      bio: bio ?? this.bio,
      workStatus: workStatus ?? this.workStatus,
      loginPin: loginPin ?? this.loginPin,
      permissions: permissions ?? this.permissions,
      preferredLanguage: preferredLanguage ?? this.preferredLanguage,
      notificationSettings: notificationSettings ?? this.notificationSettings,
      performanceNotes: performanceNotes ?? this.performanceNotes,
      lastLoginAt: lastLoginAt ?? this.lastLoginAt,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      deletedAt: deletedAt ?? this.deletedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (employeeId.present) {
      map['employee_id'] = Variable<String>(employeeId.value);
    }
    if (familyName.present) {
      map['family_name'] = Variable<String>(familyName.value);
    }
    if (givenName.present) {
      map['given_name'] = Variable<String>(givenName.value);
    }
    if (familyNameFurigana.present) {
      map['family_name_furigana'] = Variable<String>(familyNameFurigana.value);
    }
    if (givenNameFurigana.present) {
      map['given_name_furigana'] = Variable<String>(givenNameFurigana.value);
    }
    if (displayName.present) {
      map['display_name'] = Variable<String>(displayName.value);
    }
    if (phoneNumber.present) {
      map['phone_number'] = Variable<String>(phoneNumber.value);
    }
    if (email.present) {
      map['email'] = Variable<String>(email.value);
    }
    if (birthDate.present) {
      map['birth_date'] = Variable<DateTime>(birthDate.value);
    }
    if (gender.present) {
      map['gender'] = Variable<String>(gender.value);
    }
    if (address.present) {
      map['address'] = Variable<String>(address.value);
    }
    if (postalCode.present) {
      map['postal_code'] = Variable<String>(postalCode.value);
    }
    if (emergencyContactName.present) {
      map['emergency_contact_name'] =
          Variable<String>(emergencyContactName.value);
    }
    if (emergencyContactPhone.present) {
      map['emergency_contact_phone'] =
          Variable<String>(emergencyContactPhone.value);
    }
    if (position.present) {
      map['position'] = Variable<String>(position.value);
    }
    if (department.present) {
      map['department'] = Variable<String>(department.value);
    }
    if (employmentStatus.present) {
      map['employment_status'] = Variable<String>(employmentStatus.value);
    }
    if (staffLevel.present) {
      map['staff_level'] = Variable<String>(staffLevel.value);
    }
    if (hireDate.present) {
      map['hire_date'] = Variable<DateTime>(hireDate.value);
    }
    if (hourlyRate.present) {
      map['hourly_rate'] = Variable<double>(hourlyRate.value);
    }
    if (monthlySalary.present) {
      map['monthly_salary'] = Variable<double>(monthlySalary.value);
    }
    if (commissionRate.present) {
      map['commission_rate'] = Variable<double>(commissionRate.value);
    }
    if (skills.present) {
      map['skills'] = Variable<String>(skills.value);
    }
    if (availableServices.present) {
      map['available_services'] = Variable<String>(availableServices.value);
    }
    if (photoUrl.present) {
      map['photo_url'] = Variable<String>(photoUrl.value);
    }
    if (bio.present) {
      map['bio'] = Variable<String>(bio.value);
    }
    if (workStatus.present) {
      map['work_status'] = Variable<String>(workStatus.value);
    }
    if (loginPin.present) {
      map['login_pin'] = Variable<String>(loginPin.value);
    }
    if (permissions.present) {
      map['permissions'] = Variable<String>(permissions.value);
    }
    if (preferredLanguage.present) {
      map['preferred_language'] = Variable<String>(preferredLanguage.value);
    }
    if (notificationSettings.present) {
      map['notification_settings'] =
          Variable<String>(notificationSettings.value);
    }
    if (performanceNotes.present) {
      map['performance_notes'] = Variable<String>(performanceNotes.value);
    }
    if (lastLoginAt.present) {
      map['last_login_at'] = Variable<DateTime>(lastLoginAt.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (deletedAt.present) {
      map['deleted_at'] = Variable<DateTime>(deletedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('StaffCompanion(')
          ..write('id: $id, ')
          ..write('salonId: $salonId, ')
          ..write('employeeId: $employeeId, ')
          ..write('familyName: $familyName, ')
          ..write('givenName: $givenName, ')
          ..write('familyNameFurigana: $familyNameFurigana, ')
          ..write('givenNameFurigana: $givenNameFurigana, ')
          ..write('displayName: $displayName, ')
          ..write('phoneNumber: $phoneNumber, ')
          ..write('email: $email, ')
          ..write('birthDate: $birthDate, ')
          ..write('gender: $gender, ')
          ..write('address: $address, ')
          ..write('postalCode: $postalCode, ')
          ..write('emergencyContactName: $emergencyContactName, ')
          ..write('emergencyContactPhone: $emergencyContactPhone, ')
          ..write('position: $position, ')
          ..write('department: $department, ')
          ..write('employmentStatus: $employmentStatus, ')
          ..write('staffLevel: $staffLevel, ')
          ..write('hireDate: $hireDate, ')
          ..write('hourlyRate: $hourlyRate, ')
          ..write('monthlySalary: $monthlySalary, ')
          ..write('commissionRate: $commissionRate, ')
          ..write('skills: $skills, ')
          ..write('availableServices: $availableServices, ')
          ..write('photoUrl: $photoUrl, ')
          ..write('bio: $bio, ')
          ..write('workStatus: $workStatus, ')
          ..write('loginPin: $loginPin, ')
          ..write('permissions: $permissions, ')
          ..write('preferredLanguage: $preferredLanguage, ')
          ..write('notificationSettings: $notificationSettings, ')
          ..write('performanceNotes: $performanceNotes, ')
          ..write('lastLoginAt: $lastLoginAt, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('deletedAt: $deletedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

class $StaffSchedulesTable extends StaffSchedules
    with TableInfo<$StaffSchedulesTable, StaffSchedule> {
  @override
  final GeneratedDatabase attachedDatabase;
  final String? _alias;
  $StaffSchedulesTable(this.attachedDatabase, [this._alias]);
  static const VerificationMeta _idMeta = const VerificationMeta('id');
  @override
  late final GeneratedColumn<String> id = GeneratedColumn<String>(
      'id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _staffIdMeta =
      const VerificationMeta('staffId');
  @override
  late final GeneratedColumn<String> staffId = GeneratedColumn<String>(
      'staff_id', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: true,
      defaultConstraints:
          GeneratedColumn.constraintIsAlways('REFERENCES staff (id)'));
  static const VerificationMeta _salonIdMeta =
      const VerificationMeta('salonId');
  @override
  late final GeneratedColumn<String> salonId = GeneratedColumn<String>(
      'salon_id', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _scheduleDateMeta =
      const VerificationMeta('scheduleDate');
  @override
  late final GeneratedColumn<DateTime> scheduleDate = GeneratedColumn<DateTime>(
      'schedule_date', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _dayOfWeekMeta =
      const VerificationMeta('dayOfWeek');
  @override
  late final GeneratedColumn<int> dayOfWeek = GeneratedColumn<int>(
      'day_of_week', aliasedName, false,
      type: DriftSqlType.int, requiredDuringInsert: true);
  static const VerificationMeta _startTimeMeta =
      const VerificationMeta('startTime');
  @override
  late final GeneratedColumn<DateTime> startTime = GeneratedColumn<DateTime>(
      'start_time', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _endTimeMeta =
      const VerificationMeta('endTime');
  @override
  late final GeneratedColumn<DateTime> endTime = GeneratedColumn<DateTime>(
      'end_time', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _breakStartTimeMeta =
      const VerificationMeta('breakStartTime');
  @override
  late final GeneratedColumn<DateTime> breakStartTime =
      GeneratedColumn<DateTime>('break_start_time', aliasedName, true,
          type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _breakEndTimeMeta =
      const VerificationMeta('breakEndTime');
  @override
  late final GeneratedColumn<DateTime> breakEndTime = GeneratedColumn<DateTime>(
      'break_end_time', aliasedName, true,
      type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _isAvailableMeta =
      const VerificationMeta('isAvailable');
  @override
  late final GeneratedColumn<bool> isAvailable = GeneratedColumn<bool>(
      'is_available', aliasedName, false,
      type: DriftSqlType.bool,
      requiredDuringInsert: false,
      defaultConstraints: GeneratedColumn.constraintIsAlways(
          'CHECK ("is_available" IN (0, 1))'),
      defaultValue: const Constant(true));
  static const VerificationMeta _statusMeta = const VerificationMeta('status');
  @override
  late final GeneratedColumn<String> status = GeneratedColumn<String>(
      'status', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('scheduled'));
  static const VerificationMeta _scheduleTypeMeta =
      const VerificationMeta('scheduleType');
  @override
  late final GeneratedColumn<String> scheduleType = GeneratedColumn<String>(
      'schedule_type', aliasedName, false,
      type: DriftSqlType.string,
      requiredDuringInsert: false,
      defaultValue: const Constant('regular'));
  static const VerificationMeta _locationMeta =
      const VerificationMeta('location');
  @override
  late final GeneratedColumn<String> location = GeneratedColumn<String>(
      'location', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _notesMeta = const VerificationMeta('notes');
  @override
  late final GeneratedColumn<String> notes = GeneratedColumn<String>(
      'notes', aliasedName, true,
      type: DriftSqlType.string, requiredDuringInsert: false);
  static const VerificationMeta _overtimeHoursMeta =
      const VerificationMeta('overtimeHours');
  @override
  late final GeneratedColumn<double> overtimeHours = GeneratedColumn<double>(
      'overtime_hours', aliasedName, false,
      type: DriftSqlType.double,
      requiredDuringInsert: false,
      defaultValue: const Constant(0.0));
  static const VerificationMeta _actualStartTimeMeta =
      const VerificationMeta('actualStartTime');
  @override
  late final GeneratedColumn<DateTime> actualStartTime =
      GeneratedColumn<DateTime>('actual_start_time', aliasedName, true,
          type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _actualEndTimeMeta =
      const VerificationMeta('actualEndTime');
  @override
  late final GeneratedColumn<DateTime> actualEndTime =
      GeneratedColumn<DateTime>('actual_end_time', aliasedName, true,
          type: DriftSqlType.dateTime, requiredDuringInsert: false);
  static const VerificationMeta _lateMinutesMeta =
      const VerificationMeta('lateMinutes');
  @override
  late final GeneratedColumn<int> lateMinutes = GeneratedColumn<int>(
      'late_minutes', aliasedName, false,
      type: DriftSqlType.int,
      requiredDuringInsert: false,
      defaultValue: const Constant(0));
  static const VerificationMeta _createdByMeta =
      const VerificationMeta('createdBy');
  @override
  late final GeneratedColumn<String> createdBy = GeneratedColumn<String>(
      'created_by', aliasedName, false,
      type: DriftSqlType.string, requiredDuringInsert: true);
  static const VerificationMeta _createdAtMeta =
      const VerificationMeta('createdAt');
  @override
  late final GeneratedColumn<DateTime> createdAt = GeneratedColumn<DateTime>(
      'created_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  static const VerificationMeta _updatedAtMeta =
      const VerificationMeta('updatedAt');
  @override
  late final GeneratedColumn<DateTime> updatedAt = GeneratedColumn<DateTime>(
      'updated_at', aliasedName, false,
      type: DriftSqlType.dateTime, requiredDuringInsert: true);
  @override
  List<GeneratedColumn> get $columns => [
        id,
        staffId,
        salonId,
        scheduleDate,
        dayOfWeek,
        startTime,
        endTime,
        breakStartTime,
        breakEndTime,
        isAvailable,
        status,
        scheduleType,
        location,
        notes,
        overtimeHours,
        actualStartTime,
        actualEndTime,
        lateMinutes,
        createdBy,
        createdAt,
        updatedAt
      ];
  @override
  String get aliasedName => _alias ?? actualTableName;
  @override
  String get actualTableName => $name;
  static const String $name = 'staff_schedules';
  @override
  VerificationContext validateIntegrity(Insertable<StaffSchedule> instance,
      {bool isInserting = false}) {
    final context = VerificationContext();
    final data = instance.toColumns(true);
    if (data.containsKey('id')) {
      context.handle(_idMeta, id.isAcceptableOrUnknown(data['id']!, _idMeta));
    } else if (isInserting) {
      context.missing(_idMeta);
    }
    if (data.containsKey('staff_id')) {
      context.handle(_staffIdMeta,
          staffId.isAcceptableOrUnknown(data['staff_id']!, _staffIdMeta));
    } else if (isInserting) {
      context.missing(_staffIdMeta);
    }
    if (data.containsKey('salon_id')) {
      context.handle(_salonIdMeta,
          salonId.isAcceptableOrUnknown(data['salon_id']!, _salonIdMeta));
    } else if (isInserting) {
      context.missing(_salonIdMeta);
    }
    if (data.containsKey('schedule_date')) {
      context.handle(
          _scheduleDateMeta,
          scheduleDate.isAcceptableOrUnknown(
              data['schedule_date']!, _scheduleDateMeta));
    } else if (isInserting) {
      context.missing(_scheduleDateMeta);
    }
    if (data.containsKey('day_of_week')) {
      context.handle(
          _dayOfWeekMeta,
          dayOfWeek.isAcceptableOrUnknown(
              data['day_of_week']!, _dayOfWeekMeta));
    } else if (isInserting) {
      context.missing(_dayOfWeekMeta);
    }
    if (data.containsKey('start_time')) {
      context.handle(_startTimeMeta,
          startTime.isAcceptableOrUnknown(data['start_time']!, _startTimeMeta));
    } else if (isInserting) {
      context.missing(_startTimeMeta);
    }
    if (data.containsKey('end_time')) {
      context.handle(_endTimeMeta,
          endTime.isAcceptableOrUnknown(data['end_time']!, _endTimeMeta));
    } else if (isInserting) {
      context.missing(_endTimeMeta);
    }
    if (data.containsKey('break_start_time')) {
      context.handle(
          _breakStartTimeMeta,
          breakStartTime.isAcceptableOrUnknown(
              data['break_start_time']!, _breakStartTimeMeta));
    }
    if (data.containsKey('break_end_time')) {
      context.handle(
          _breakEndTimeMeta,
          breakEndTime.isAcceptableOrUnknown(
              data['break_end_time']!, _breakEndTimeMeta));
    }
    if (data.containsKey('is_available')) {
      context.handle(
          _isAvailableMeta,
          isAvailable.isAcceptableOrUnknown(
              data['is_available']!, _isAvailableMeta));
    }
    if (data.containsKey('status')) {
      context.handle(_statusMeta,
          status.isAcceptableOrUnknown(data['status']!, _statusMeta));
    }
    if (data.containsKey('schedule_type')) {
      context.handle(
          _scheduleTypeMeta,
          scheduleType.isAcceptableOrUnknown(
              data['schedule_type']!, _scheduleTypeMeta));
    }
    if (data.containsKey('location')) {
      context.handle(_locationMeta,
          location.isAcceptableOrUnknown(data['location']!, _locationMeta));
    }
    if (data.containsKey('notes')) {
      context.handle(
          _notesMeta, notes.isAcceptableOrUnknown(data['notes']!, _notesMeta));
    }
    if (data.containsKey('overtime_hours')) {
      context.handle(
          _overtimeHoursMeta,
          overtimeHours.isAcceptableOrUnknown(
              data['overtime_hours']!, _overtimeHoursMeta));
    }
    if (data.containsKey('actual_start_time')) {
      context.handle(
          _actualStartTimeMeta,
          actualStartTime.isAcceptableOrUnknown(
              data['actual_start_time']!, _actualStartTimeMeta));
    }
    if (data.containsKey('actual_end_time')) {
      context.handle(
          _actualEndTimeMeta,
          actualEndTime.isAcceptableOrUnknown(
              data['actual_end_time']!, _actualEndTimeMeta));
    }
    if (data.containsKey('late_minutes')) {
      context.handle(
          _lateMinutesMeta,
          lateMinutes.isAcceptableOrUnknown(
              data['late_minutes']!, _lateMinutesMeta));
    }
    if (data.containsKey('created_by')) {
      context.handle(_createdByMeta,
          createdBy.isAcceptableOrUnknown(data['created_by']!, _createdByMeta));
    } else if (isInserting) {
      context.missing(_createdByMeta);
    }
    if (data.containsKey('created_at')) {
      context.handle(_createdAtMeta,
          createdAt.isAcceptableOrUnknown(data['created_at']!, _createdAtMeta));
    } else if (isInserting) {
      context.missing(_createdAtMeta);
    }
    if (data.containsKey('updated_at')) {
      context.handle(_updatedAtMeta,
          updatedAt.isAcceptableOrUnknown(data['updated_at']!, _updatedAtMeta));
    } else if (isInserting) {
      context.missing(_updatedAtMeta);
    }
    return context;
  }

  @override
  Set<GeneratedColumn> get $primaryKey => {id};
  @override
  StaffSchedule map(Map<String, dynamic> data, {String? tablePrefix}) {
    final effectivePrefix = tablePrefix != null ? '$tablePrefix.' : '';
    return StaffSchedule(
      id: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}id'])!,
      staffId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}staff_id'])!,
      salonId: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}salon_id'])!,
      scheduleDate: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}schedule_date'])!,
      dayOfWeek: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}day_of_week'])!,
      startTime: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}start_time'])!,
      endTime: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}end_time'])!,
      breakStartTime: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}break_start_time']),
      breakEndTime: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}break_end_time']),
      isAvailable: attachedDatabase.typeMapping
          .read(DriftSqlType.bool, data['${effectivePrefix}is_available'])!,
      status: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}status'])!,
      scheduleType: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}schedule_type'])!,
      location: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}location']),
      notes: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}notes']),
      overtimeHours: attachedDatabase.typeMapping
          .read(DriftSqlType.double, data['${effectivePrefix}overtime_hours'])!,
      actualStartTime: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}actual_start_time']),
      actualEndTime: attachedDatabase.typeMapping.read(
          DriftSqlType.dateTime, data['${effectivePrefix}actual_end_time']),
      lateMinutes: attachedDatabase.typeMapping
          .read(DriftSqlType.int, data['${effectivePrefix}late_minutes'])!,
      createdBy: attachedDatabase.typeMapping
          .read(DriftSqlType.string, data['${effectivePrefix}created_by'])!,
      createdAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}created_at'])!,
      updatedAt: attachedDatabase.typeMapping
          .read(DriftSqlType.dateTime, data['${effectivePrefix}updated_at'])!,
    );
  }

  @override
  $StaffSchedulesTable createAlias(String alias) {
    return $StaffSchedulesTable(attachedDatabase, alias);
  }
}

class StaffSchedule extends DataClass implements Insertable<StaffSchedule> {
  /// Unique schedule identifier
  final String id;

  /// Staff reference
  final String staffId;

  /// Salon ID for multi-tenant isolation
  final String salonId;

  /// Schedule date
  final DateTime scheduleDate;

  /// Day of week (0=Sunday, 1=Monday, etc.)
  final int dayOfWeek;

  /// Shift start time
  final DateTime startTime;

  /// Shift end time
  final DateTime endTime;

  /// Break start time
  final DateTime? breakStartTime;

  /// Break end time
  final DateTime? breakEndTime;

  /// Whether staff is available for appointments
  final bool isAvailable;

  /// Schedule status: scheduled, confirmed, cancelled, completed
  final String status;

  /// Schedule type: regular, overtime, holiday, training
  final String scheduleType;

  /// Location/station assignment
  final String? location;

  /// Special notes for the day
  final String? notes;

  /// Overtime hours (if applicable)
  final double overtimeHours;

  /// Actual clock-in time
  final DateTime? actualStartTime;

  /// Actual clock-out time
  final DateTime? actualEndTime;

  /// Late minutes (if any)
  final int lateMinutes;

  /// Who created this schedule entry
  final String createdBy;

  /// When schedule was created
  final DateTime createdAt;

  /// When schedule was last updated
  final DateTime updatedAt;
  const StaffSchedule(
      {required this.id,
      required this.staffId,
      required this.salonId,
      required this.scheduleDate,
      required this.dayOfWeek,
      required this.startTime,
      required this.endTime,
      this.breakStartTime,
      this.breakEndTime,
      required this.isAvailable,
      required this.status,
      required this.scheduleType,
      this.location,
      this.notes,
      required this.overtimeHours,
      this.actualStartTime,
      this.actualEndTime,
      required this.lateMinutes,
      required this.createdBy,
      required this.createdAt,
      required this.updatedAt});
  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    map['id'] = Variable<String>(id);
    map['staff_id'] = Variable<String>(staffId);
    map['salon_id'] = Variable<String>(salonId);
    map['schedule_date'] = Variable<DateTime>(scheduleDate);
    map['day_of_week'] = Variable<int>(dayOfWeek);
    map['start_time'] = Variable<DateTime>(startTime);
    map['end_time'] = Variable<DateTime>(endTime);
    if (!nullToAbsent || breakStartTime != null) {
      map['break_start_time'] = Variable<DateTime>(breakStartTime);
    }
    if (!nullToAbsent || breakEndTime != null) {
      map['break_end_time'] = Variable<DateTime>(breakEndTime);
    }
    map['is_available'] = Variable<bool>(isAvailable);
    map['status'] = Variable<String>(status);
    map['schedule_type'] = Variable<String>(scheduleType);
    if (!nullToAbsent || location != null) {
      map['location'] = Variable<String>(location);
    }
    if (!nullToAbsent || notes != null) {
      map['notes'] = Variable<String>(notes);
    }
    map['overtime_hours'] = Variable<double>(overtimeHours);
    if (!nullToAbsent || actualStartTime != null) {
      map['actual_start_time'] = Variable<DateTime>(actualStartTime);
    }
    if (!nullToAbsent || actualEndTime != null) {
      map['actual_end_time'] = Variable<DateTime>(actualEndTime);
    }
    map['late_minutes'] = Variable<int>(lateMinutes);
    map['created_by'] = Variable<String>(createdBy);
    map['created_at'] = Variable<DateTime>(createdAt);
    map['updated_at'] = Variable<DateTime>(updatedAt);
    return map;
  }

  StaffSchedulesCompanion toCompanion(bool nullToAbsent) {
    return StaffSchedulesCompanion(
      id: Value(id),
      staffId: Value(staffId),
      salonId: Value(salonId),
      scheduleDate: Value(scheduleDate),
      dayOfWeek: Value(dayOfWeek),
      startTime: Value(startTime),
      endTime: Value(endTime),
      breakStartTime: breakStartTime == null && nullToAbsent
          ? const Value.absent()
          : Value(breakStartTime),
      breakEndTime: breakEndTime == null && nullToAbsent
          ? const Value.absent()
          : Value(breakEndTime),
      isAvailable: Value(isAvailable),
      status: Value(status),
      scheduleType: Value(scheduleType),
      location: location == null && nullToAbsent
          ? const Value.absent()
          : Value(location),
      notes:
          notes == null && nullToAbsent ? const Value.absent() : Value(notes),
      overtimeHours: Value(overtimeHours),
      actualStartTime: actualStartTime == null && nullToAbsent
          ? const Value.absent()
          : Value(actualStartTime),
      actualEndTime: actualEndTime == null && nullToAbsent
          ? const Value.absent()
          : Value(actualEndTime),
      lateMinutes: Value(lateMinutes),
      createdBy: Value(createdBy),
      createdAt: Value(createdAt),
      updatedAt: Value(updatedAt),
    );
  }

  factory StaffSchedule.fromJson(Map<String, dynamic> json,
      {ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return StaffSchedule(
      id: serializer.fromJson<String>(json['id']),
      staffId: serializer.fromJson<String>(json['staffId']),
      salonId: serializer.fromJson<String>(json['salonId']),
      scheduleDate: serializer.fromJson<DateTime>(json['scheduleDate']),
      dayOfWeek: serializer.fromJson<int>(json['dayOfWeek']),
      startTime: serializer.fromJson<DateTime>(json['startTime']),
      endTime: serializer.fromJson<DateTime>(json['endTime']),
      breakStartTime: serializer.fromJson<DateTime?>(json['breakStartTime']),
      breakEndTime: serializer.fromJson<DateTime?>(json['breakEndTime']),
      isAvailable: serializer.fromJson<bool>(json['isAvailable']),
      status: serializer.fromJson<String>(json['status']),
      scheduleType: serializer.fromJson<String>(json['scheduleType']),
      location: serializer.fromJson<String?>(json['location']),
      notes: serializer.fromJson<String?>(json['notes']),
      overtimeHours: serializer.fromJson<double>(json['overtimeHours']),
      actualStartTime: serializer.fromJson<DateTime?>(json['actualStartTime']),
      actualEndTime: serializer.fromJson<DateTime?>(json['actualEndTime']),
      lateMinutes: serializer.fromJson<int>(json['lateMinutes']),
      createdBy: serializer.fromJson<String>(json['createdBy']),
      createdAt: serializer.fromJson<DateTime>(json['createdAt']),
      updatedAt: serializer.fromJson<DateTime>(json['updatedAt']),
    );
  }
  @override
  Map<String, dynamic> toJson({ValueSerializer? serializer}) {
    serializer ??= driftRuntimeOptions.defaultSerializer;
    return <String, dynamic>{
      'id': serializer.toJson<String>(id),
      'staffId': serializer.toJson<String>(staffId),
      'salonId': serializer.toJson<String>(salonId),
      'scheduleDate': serializer.toJson<DateTime>(scheduleDate),
      'dayOfWeek': serializer.toJson<int>(dayOfWeek),
      'startTime': serializer.toJson<DateTime>(startTime),
      'endTime': serializer.toJson<DateTime>(endTime),
      'breakStartTime': serializer.toJson<DateTime?>(breakStartTime),
      'breakEndTime': serializer.toJson<DateTime?>(breakEndTime),
      'isAvailable': serializer.toJson<bool>(isAvailable),
      'status': serializer.toJson<String>(status),
      'scheduleType': serializer.toJson<String>(scheduleType),
      'location': serializer.toJson<String?>(location),
      'notes': serializer.toJson<String?>(notes),
      'overtimeHours': serializer.toJson<double>(overtimeHours),
      'actualStartTime': serializer.toJson<DateTime?>(actualStartTime),
      'actualEndTime': serializer.toJson<DateTime?>(actualEndTime),
      'lateMinutes': serializer.toJson<int>(lateMinutes),
      'createdBy': serializer.toJson<String>(createdBy),
      'createdAt': serializer.toJson<DateTime>(createdAt),
      'updatedAt': serializer.toJson<DateTime>(updatedAt),
    };
  }

  StaffSchedule copyWith(
          {String? id,
          String? staffId,
          String? salonId,
          DateTime? scheduleDate,
          int? dayOfWeek,
          DateTime? startTime,
          DateTime? endTime,
          Value<DateTime?> breakStartTime = const Value.absent(),
          Value<DateTime?> breakEndTime = const Value.absent(),
          bool? isAvailable,
          String? status,
          String? scheduleType,
          Value<String?> location = const Value.absent(),
          Value<String?> notes = const Value.absent(),
          double? overtimeHours,
          Value<DateTime?> actualStartTime = const Value.absent(),
          Value<DateTime?> actualEndTime = const Value.absent(),
          int? lateMinutes,
          String? createdBy,
          DateTime? createdAt,
          DateTime? updatedAt}) =>
      StaffSchedule(
        id: id ?? this.id,
        staffId: staffId ?? this.staffId,
        salonId: salonId ?? this.salonId,
        scheduleDate: scheduleDate ?? this.scheduleDate,
        dayOfWeek: dayOfWeek ?? this.dayOfWeek,
        startTime: startTime ?? this.startTime,
        endTime: endTime ?? this.endTime,
        breakStartTime:
            breakStartTime.present ? breakStartTime.value : this.breakStartTime,
        breakEndTime:
            breakEndTime.present ? breakEndTime.value : this.breakEndTime,
        isAvailable: isAvailable ?? this.isAvailable,
        status: status ?? this.status,
        scheduleType: scheduleType ?? this.scheduleType,
        location: location.present ? location.value : this.location,
        notes: notes.present ? notes.value : this.notes,
        overtimeHours: overtimeHours ?? this.overtimeHours,
        actualStartTime: actualStartTime.present
            ? actualStartTime.value
            : this.actualStartTime,
        actualEndTime:
            actualEndTime.present ? actualEndTime.value : this.actualEndTime,
        lateMinutes: lateMinutes ?? this.lateMinutes,
        createdBy: createdBy ?? this.createdBy,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
      );
  StaffSchedule copyWithCompanion(StaffSchedulesCompanion data) {
    return StaffSchedule(
      id: data.id.present ? data.id.value : this.id,
      staffId: data.staffId.present ? data.staffId.value : this.staffId,
      salonId: data.salonId.present ? data.salonId.value : this.salonId,
      scheduleDate: data.scheduleDate.present
          ? data.scheduleDate.value
          : this.scheduleDate,
      dayOfWeek: data.dayOfWeek.present ? data.dayOfWeek.value : this.dayOfWeek,
      startTime: data.startTime.present ? data.startTime.value : this.startTime,
      endTime: data.endTime.present ? data.endTime.value : this.endTime,
      breakStartTime: data.breakStartTime.present
          ? data.breakStartTime.value
          : this.breakStartTime,
      breakEndTime: data.breakEndTime.present
          ? data.breakEndTime.value
          : this.breakEndTime,
      isAvailable:
          data.isAvailable.present ? data.isAvailable.value : this.isAvailable,
      status: data.status.present ? data.status.value : this.status,
      scheduleType: data.scheduleType.present
          ? data.scheduleType.value
          : this.scheduleType,
      location: data.location.present ? data.location.value : this.location,
      notes: data.notes.present ? data.notes.value : this.notes,
      overtimeHours: data.overtimeHours.present
          ? data.overtimeHours.value
          : this.overtimeHours,
      actualStartTime: data.actualStartTime.present
          ? data.actualStartTime.value
          : this.actualStartTime,
      actualEndTime: data.actualEndTime.present
          ? data.actualEndTime.value
          : this.actualEndTime,
      lateMinutes:
          data.lateMinutes.present ? data.lateMinutes.value : this.lateMinutes,
      createdBy: data.createdBy.present ? data.createdBy.value : this.createdBy,
      createdAt: data.createdAt.present ? data.createdAt.value : this.createdAt,
      updatedAt: data.updatedAt.present ? data.updatedAt.value : this.updatedAt,
    );
  }

  @override
  String toString() {
    return (StringBuffer('StaffSchedule(')
          ..write('id: $id, ')
          ..write('staffId: $staffId, ')
          ..write('salonId: $salonId, ')
          ..write('scheduleDate: $scheduleDate, ')
          ..write('dayOfWeek: $dayOfWeek, ')
          ..write('startTime: $startTime, ')
          ..write('endTime: $endTime, ')
          ..write('breakStartTime: $breakStartTime, ')
          ..write('breakEndTime: $breakEndTime, ')
          ..write('isAvailable: $isAvailable, ')
          ..write('status: $status, ')
          ..write('scheduleType: $scheduleType, ')
          ..write('location: $location, ')
          ..write('notes: $notes, ')
          ..write('overtimeHours: $overtimeHours, ')
          ..write('actualStartTime: $actualStartTime, ')
          ..write('actualEndTime: $actualEndTime, ')
          ..write('lateMinutes: $lateMinutes, ')
          ..write('createdBy: $createdBy, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt')
          ..write(')'))
        .toString();
  }

  @override
  int get hashCode => Object.hashAll([
        id,
        staffId,
        salonId,
        scheduleDate,
        dayOfWeek,
        startTime,
        endTime,
        breakStartTime,
        breakEndTime,
        isAvailable,
        status,
        scheduleType,
        location,
        notes,
        overtimeHours,
        actualStartTime,
        actualEndTime,
        lateMinutes,
        createdBy,
        createdAt,
        updatedAt
      ]);
  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      (other is StaffSchedule &&
          other.id == this.id &&
          other.staffId == this.staffId &&
          other.salonId == this.salonId &&
          other.scheduleDate == this.scheduleDate &&
          other.dayOfWeek == this.dayOfWeek &&
          other.startTime == this.startTime &&
          other.endTime == this.endTime &&
          other.breakStartTime == this.breakStartTime &&
          other.breakEndTime == this.breakEndTime &&
          other.isAvailable == this.isAvailable &&
          other.status == this.status &&
          other.scheduleType == this.scheduleType &&
          other.location == this.location &&
          other.notes == this.notes &&
          other.overtimeHours == this.overtimeHours &&
          other.actualStartTime == this.actualStartTime &&
          other.actualEndTime == this.actualEndTime &&
          other.lateMinutes == this.lateMinutes &&
          other.createdBy == this.createdBy &&
          other.createdAt == this.createdAt &&
          other.updatedAt == this.updatedAt);
}

class StaffSchedulesCompanion extends UpdateCompanion<StaffSchedule> {
  final Value<String> id;
  final Value<String> staffId;
  final Value<String> salonId;
  final Value<DateTime> scheduleDate;
  final Value<int> dayOfWeek;
  final Value<DateTime> startTime;
  final Value<DateTime> endTime;
  final Value<DateTime?> breakStartTime;
  final Value<DateTime?> breakEndTime;
  final Value<bool> isAvailable;
  final Value<String> status;
  final Value<String> scheduleType;
  final Value<String?> location;
  final Value<String?> notes;
  final Value<double> overtimeHours;
  final Value<DateTime?> actualStartTime;
  final Value<DateTime?> actualEndTime;
  final Value<int> lateMinutes;
  final Value<String> createdBy;
  final Value<DateTime> createdAt;
  final Value<DateTime> updatedAt;
  final Value<int> rowid;
  const StaffSchedulesCompanion({
    this.id = const Value.absent(),
    this.staffId = const Value.absent(),
    this.salonId = const Value.absent(),
    this.scheduleDate = const Value.absent(),
    this.dayOfWeek = const Value.absent(),
    this.startTime = const Value.absent(),
    this.endTime = const Value.absent(),
    this.breakStartTime = const Value.absent(),
    this.breakEndTime = const Value.absent(),
    this.isAvailable = const Value.absent(),
    this.status = const Value.absent(),
    this.scheduleType = const Value.absent(),
    this.location = const Value.absent(),
    this.notes = const Value.absent(),
    this.overtimeHours = const Value.absent(),
    this.actualStartTime = const Value.absent(),
    this.actualEndTime = const Value.absent(),
    this.lateMinutes = const Value.absent(),
    this.createdBy = const Value.absent(),
    this.createdAt = const Value.absent(),
    this.updatedAt = const Value.absent(),
    this.rowid = const Value.absent(),
  });
  StaffSchedulesCompanion.insert({
    required String id,
    required String staffId,
    required String salonId,
    required DateTime scheduleDate,
    required int dayOfWeek,
    required DateTime startTime,
    required DateTime endTime,
    this.breakStartTime = const Value.absent(),
    this.breakEndTime = const Value.absent(),
    this.isAvailable = const Value.absent(),
    this.status = const Value.absent(),
    this.scheduleType = const Value.absent(),
    this.location = const Value.absent(),
    this.notes = const Value.absent(),
    this.overtimeHours = const Value.absent(),
    this.actualStartTime = const Value.absent(),
    this.actualEndTime = const Value.absent(),
    this.lateMinutes = const Value.absent(),
    required String createdBy,
    required DateTime createdAt,
    required DateTime updatedAt,
    this.rowid = const Value.absent(),
  })  : id = Value(id),
        staffId = Value(staffId),
        salonId = Value(salonId),
        scheduleDate = Value(scheduleDate),
        dayOfWeek = Value(dayOfWeek),
        startTime = Value(startTime),
        endTime = Value(endTime),
        createdBy = Value(createdBy),
        createdAt = Value(createdAt),
        updatedAt = Value(updatedAt);
  static Insertable<StaffSchedule> custom({
    Expression<String>? id,
    Expression<String>? staffId,
    Expression<String>? salonId,
    Expression<DateTime>? scheduleDate,
    Expression<int>? dayOfWeek,
    Expression<DateTime>? startTime,
    Expression<DateTime>? endTime,
    Expression<DateTime>? breakStartTime,
    Expression<DateTime>? breakEndTime,
    Expression<bool>? isAvailable,
    Expression<String>? status,
    Expression<String>? scheduleType,
    Expression<String>? location,
    Expression<String>? notes,
    Expression<double>? overtimeHours,
    Expression<DateTime>? actualStartTime,
    Expression<DateTime>? actualEndTime,
    Expression<int>? lateMinutes,
    Expression<String>? createdBy,
    Expression<DateTime>? createdAt,
    Expression<DateTime>? updatedAt,
    Expression<int>? rowid,
  }) {
    return RawValuesInsertable({
      if (id != null) 'id': id,
      if (staffId != null) 'staff_id': staffId,
      if (salonId != null) 'salon_id': salonId,
      if (scheduleDate != null) 'schedule_date': scheduleDate,
      if (dayOfWeek != null) 'day_of_week': dayOfWeek,
      if (startTime != null) 'start_time': startTime,
      if (endTime != null) 'end_time': endTime,
      if (breakStartTime != null) 'break_start_time': breakStartTime,
      if (breakEndTime != null) 'break_end_time': breakEndTime,
      if (isAvailable != null) 'is_available': isAvailable,
      if (status != null) 'status': status,
      if (scheduleType != null) 'schedule_type': scheduleType,
      if (location != null) 'location': location,
      if (notes != null) 'notes': notes,
      if (overtimeHours != null) 'overtime_hours': overtimeHours,
      if (actualStartTime != null) 'actual_start_time': actualStartTime,
      if (actualEndTime != null) 'actual_end_time': actualEndTime,
      if (lateMinutes != null) 'late_minutes': lateMinutes,
      if (createdBy != null) 'created_by': createdBy,
      if (createdAt != null) 'created_at': createdAt,
      if (updatedAt != null) 'updated_at': updatedAt,
      if (rowid != null) 'rowid': rowid,
    });
  }

  StaffSchedulesCompanion copyWith(
      {Value<String>? id,
      Value<String>? staffId,
      Value<String>? salonId,
      Value<DateTime>? scheduleDate,
      Value<int>? dayOfWeek,
      Value<DateTime>? startTime,
      Value<DateTime>? endTime,
      Value<DateTime?>? breakStartTime,
      Value<DateTime?>? breakEndTime,
      Value<bool>? isAvailable,
      Value<String>? status,
      Value<String>? scheduleType,
      Value<String?>? location,
      Value<String?>? notes,
      Value<double>? overtimeHours,
      Value<DateTime?>? actualStartTime,
      Value<DateTime?>? actualEndTime,
      Value<int>? lateMinutes,
      Value<String>? createdBy,
      Value<DateTime>? createdAt,
      Value<DateTime>? updatedAt,
      Value<int>? rowid}) {
    return StaffSchedulesCompanion(
      id: id ?? this.id,
      staffId: staffId ?? this.staffId,
      salonId: salonId ?? this.salonId,
      scheduleDate: scheduleDate ?? this.scheduleDate,
      dayOfWeek: dayOfWeek ?? this.dayOfWeek,
      startTime: startTime ?? this.startTime,
      endTime: endTime ?? this.endTime,
      breakStartTime: breakStartTime ?? this.breakStartTime,
      breakEndTime: breakEndTime ?? this.breakEndTime,
      isAvailable: isAvailable ?? this.isAvailable,
      status: status ?? this.status,
      scheduleType: scheduleType ?? this.scheduleType,
      location: location ?? this.location,
      notes: notes ?? this.notes,
      overtimeHours: overtimeHours ?? this.overtimeHours,
      actualStartTime: actualStartTime ?? this.actualStartTime,
      actualEndTime: actualEndTime ?? this.actualEndTime,
      lateMinutes: lateMinutes ?? this.lateMinutes,
      createdBy: createdBy ?? this.createdBy,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      rowid: rowid ?? this.rowid,
    );
  }

  @override
  Map<String, Expression> toColumns(bool nullToAbsent) {
    final map = <String, Expression>{};
    if (id.present) {
      map['id'] = Variable<String>(id.value);
    }
    if (staffId.present) {
      map['staff_id'] = Variable<String>(staffId.value);
    }
    if (salonId.present) {
      map['salon_id'] = Variable<String>(salonId.value);
    }
    if (scheduleDate.present) {
      map['schedule_date'] = Variable<DateTime>(scheduleDate.value);
    }
    if (dayOfWeek.present) {
      map['day_of_week'] = Variable<int>(dayOfWeek.value);
    }
    if (startTime.present) {
      map['start_time'] = Variable<DateTime>(startTime.value);
    }
    if (endTime.present) {
      map['end_time'] = Variable<DateTime>(endTime.value);
    }
    if (breakStartTime.present) {
      map['break_start_time'] = Variable<DateTime>(breakStartTime.value);
    }
    if (breakEndTime.present) {
      map['break_end_time'] = Variable<DateTime>(breakEndTime.value);
    }
    if (isAvailable.present) {
      map['is_available'] = Variable<bool>(isAvailable.value);
    }
    if (status.present) {
      map['status'] = Variable<String>(status.value);
    }
    if (scheduleType.present) {
      map['schedule_type'] = Variable<String>(scheduleType.value);
    }
    if (location.present) {
      map['location'] = Variable<String>(location.value);
    }
    if (notes.present) {
      map['notes'] = Variable<String>(notes.value);
    }
    if (overtimeHours.present) {
      map['overtime_hours'] = Variable<double>(overtimeHours.value);
    }
    if (actualStartTime.present) {
      map['actual_start_time'] = Variable<DateTime>(actualStartTime.value);
    }
    if (actualEndTime.present) {
      map['actual_end_time'] = Variable<DateTime>(actualEndTime.value);
    }
    if (lateMinutes.present) {
      map['late_minutes'] = Variable<int>(lateMinutes.value);
    }
    if (createdBy.present) {
      map['created_by'] = Variable<String>(createdBy.value);
    }
    if (createdAt.present) {
      map['created_at'] = Variable<DateTime>(createdAt.value);
    }
    if (updatedAt.present) {
      map['updated_at'] = Variable<DateTime>(updatedAt.value);
    }
    if (rowid.present) {
      map['rowid'] = Variable<int>(rowid.value);
    }
    return map;
  }

  @override
  String toString() {
    return (StringBuffer('StaffSchedulesCompanion(')
          ..write('id: $id, ')
          ..write('staffId: $staffId, ')
          ..write('salonId: $salonId, ')
          ..write('scheduleDate: $scheduleDate, ')
          ..write('dayOfWeek: $dayOfWeek, ')
          ..write('startTime: $startTime, ')
          ..write('endTime: $endTime, ')
          ..write('breakStartTime: $breakStartTime, ')
          ..write('breakEndTime: $breakEndTime, ')
          ..write('isAvailable: $isAvailable, ')
          ..write('status: $status, ')
          ..write('scheduleType: $scheduleType, ')
          ..write('location: $location, ')
          ..write('notes: $notes, ')
          ..write('overtimeHours: $overtimeHours, ')
          ..write('actualStartTime: $actualStartTime, ')
          ..write('actualEndTime: $actualEndTime, ')
          ..write('lateMinutes: $lateMinutes, ')
          ..write('createdBy: $createdBy, ')
          ..write('createdAt: $createdAt, ')
          ..write('updatedAt: $updatedAt, ')
          ..write('rowid: $rowid')
          ..write(')'))
        .toString();
  }
}

abstract class _$AppDatabase extends GeneratedDatabase {
  _$AppDatabase(QueryExecutor e) : super(e);
  $AppDatabaseManager get managers => $AppDatabaseManager(this);
  late final $SyncOperationsTable syncOperations = $SyncOperationsTable(this);
  late final $SyncConflictsTable syncConflicts = $SyncConflictsTable(this);
  late final $SyncMetadataTable syncMetadata = $SyncMetadataTable(this);
  late final $ClientsTable clients = $ClientsTable(this);
  late final $ClientNotesTable clientNotes = $ClientNotesTable(this);
  late final $ClientPhotosTable clientPhotos = $ClientPhotosTable(this);
  late final $AppointmentsTable appointments = $AppointmentsTable(this);
  late final $ServiceCategoriesTable serviceCategories =
      $ServiceCategoriesTable(this);
  late final $ServicesTable services = $ServicesTable(this);
  late final $AppointmentServicesTable appointmentServices =
      $AppointmentServicesTable(this);
  late final $InventoryTable inventory = $InventoryTable(this);
  late final $InventoryMovementsTable inventoryMovements =
      $InventoryMovementsTable(this);
  late final $PosTransactionsTable posTransactions =
      $PosTransactionsTable(this);
  late final $PosTransactionItemsTable posTransactionItems =
      $PosTransactionItemsTable(this);
  late final $StaffTable staff = $StaffTable(this);
  late final $StaffSchedulesTable staffSchedules = $StaffSchedulesTable(this);
  late final ClientsDao clientsDao = ClientsDao(this as AppDatabase);
  late final AppointmentsDao appointmentsDao =
      AppointmentsDao(this as AppDatabase);
  late final InventoryDao inventoryDao = InventoryDao(this as AppDatabase);
  late final PosDao posDao = PosDao(this as AppDatabase);
  late final StaffDao staffDao = StaffDao(this as AppDatabase);
  late final SyncDao syncDao = SyncDao(this as dynamic /* = invalid*/);
  @override
  Iterable<TableInfo<Table, Object?>> get allTables =>
      allSchemaEntities.whereType<TableInfo<Table, Object?>>();
  @override
  List<DatabaseSchemaEntity> get allSchemaEntities => [
        syncOperations,
        syncConflicts,
        syncMetadata,
        clients,
        clientNotes,
        clientPhotos,
        appointments,
        serviceCategories,
        services,
        appointmentServices,
        inventory,
        inventoryMovements,
        posTransactions,
        posTransactionItems,
        staff,
        staffSchedules
      ];
}

typedef $$SyncOperationsTableCreateCompanionBuilder = SyncOperationsCompanion
    Function({
  required String id,
  required String salonId,
  required String operationType,
  required String tableName,
  required String recordId,
  required String dataSnapshot,
  required DateTime createdAt,
  Value<DateTime?> lastAttemptAt,
  Value<int> retryCount,
  Value<String?> lastError,
  Value<String> status,
  Value<int> priority,
  Value<bool> needsReview,
  Value<int> rowid,
});
typedef $$SyncOperationsTableUpdateCompanionBuilder = SyncOperationsCompanion
    Function({
  Value<String> id,
  Value<String> salonId,
  Value<String> operationType,
  Value<String> tableName,
  Value<String> recordId,
  Value<String> dataSnapshot,
  Value<DateTime> createdAt,
  Value<DateTime?> lastAttemptAt,
  Value<int> retryCount,
  Value<String?> lastError,
  Value<String> status,
  Value<int> priority,
  Value<bool> needsReview,
  Value<int> rowid,
});

final class $$SyncOperationsTableReferences
    extends BaseReferences<_$AppDatabase, $SyncOperationsTable, SyncOperation> {
  $$SyncOperationsTableReferences(
      super.$_db, super.$_table, super.$_typedResult);

  static MultiTypedResultKey<$SyncConflictsTable, List<SyncConflict>>
      _syncConflictsRefsTable(_$AppDatabase db) =>
          MultiTypedResultKey.fromTable(db.syncConflicts,
              aliasName: $_aliasNameGenerator(
                  db.syncOperations.id, db.syncConflicts.syncOperationId));

  $$SyncConflictsTableProcessedTableManager get syncConflictsRefs {
    final manager = $$SyncConflictsTableTableManager($_db, $_db.syncConflicts)
        .filter(
            (f) => f.syncOperationId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache = $_typedResult.readTableOrNull(_syncConflictsRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }
}

class $$SyncOperationsTableFilterComposer
    extends Composer<_$AppDatabase, $SyncOperationsTable> {
  $$SyncOperationsTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get operationType => $composableBuilder(
      column: $table.operationType, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get tableName => $composableBuilder(
      column: $table.tableName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get recordId => $composableBuilder(
      column: $table.recordId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get dataSnapshot => $composableBuilder(
      column: $table.dataSnapshot, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get lastAttemptAt => $composableBuilder(
      column: $table.lastAttemptAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get retryCount => $composableBuilder(
      column: $table.retryCount, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get lastError => $composableBuilder(
      column: $table.lastError, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get priority => $composableBuilder(
      column: $table.priority, builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get needsReview => $composableBuilder(
      column: $table.needsReview, builder: (column) => ColumnFilters(column));

  Expression<bool> syncConflictsRefs(
      Expression<bool> Function($$SyncConflictsTableFilterComposer f) f) {
    final $$SyncConflictsTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.syncConflicts,
        getReferencedColumn: (t) => t.syncOperationId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$SyncConflictsTableFilterComposer(
              $db: $db,
              $table: $db.syncConflicts,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$SyncOperationsTableOrderingComposer
    extends Composer<_$AppDatabase, $SyncOperationsTable> {
  $$SyncOperationsTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get operationType => $composableBuilder(
      column: $table.operationType,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get tableName => $composableBuilder(
      column: $table.tableName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get recordId => $composableBuilder(
      column: $table.recordId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get dataSnapshot => $composableBuilder(
      column: $table.dataSnapshot,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get lastAttemptAt => $composableBuilder(
      column: $table.lastAttemptAt,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get retryCount => $composableBuilder(
      column: $table.retryCount, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get lastError => $composableBuilder(
      column: $table.lastError, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get priority => $composableBuilder(
      column: $table.priority, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get needsReview => $composableBuilder(
      column: $table.needsReview, builder: (column) => ColumnOrderings(column));
}

class $$SyncOperationsTableAnnotationComposer
    extends Composer<_$AppDatabase, $SyncOperationsTable> {
  $$SyncOperationsTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get operationType => $composableBuilder(
      column: $table.operationType, builder: (column) => column);

  GeneratedColumn<String> get tableName =>
      $composableBuilder(column: $table.tableName, builder: (column) => column);

  GeneratedColumn<String> get recordId =>
      $composableBuilder(column: $table.recordId, builder: (column) => column);

  GeneratedColumn<String> get dataSnapshot => $composableBuilder(
      column: $table.dataSnapshot, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get lastAttemptAt => $composableBuilder(
      column: $table.lastAttemptAt, builder: (column) => column);

  GeneratedColumn<int> get retryCount => $composableBuilder(
      column: $table.retryCount, builder: (column) => column);

  GeneratedColumn<String> get lastError =>
      $composableBuilder(column: $table.lastError, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<int> get priority =>
      $composableBuilder(column: $table.priority, builder: (column) => column);

  GeneratedColumn<bool> get needsReview => $composableBuilder(
      column: $table.needsReview, builder: (column) => column);

  Expression<T> syncConflictsRefs<T extends Object>(
      Expression<T> Function($$SyncConflictsTableAnnotationComposer a) f) {
    final $$SyncConflictsTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.syncConflicts,
        getReferencedColumn: (t) => t.syncOperationId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$SyncConflictsTableAnnotationComposer(
              $db: $db,
              $table: $db.syncConflicts,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$SyncOperationsTableTableManager extends RootTableManager<
    _$AppDatabase,
    $SyncOperationsTable,
    SyncOperation,
    $$SyncOperationsTableFilterComposer,
    $$SyncOperationsTableOrderingComposer,
    $$SyncOperationsTableAnnotationComposer,
    $$SyncOperationsTableCreateCompanionBuilder,
    $$SyncOperationsTableUpdateCompanionBuilder,
    (SyncOperation, $$SyncOperationsTableReferences),
    SyncOperation,
    PrefetchHooks Function({bool syncConflictsRefs})> {
  $$SyncOperationsTableTableManager(
      _$AppDatabase db, $SyncOperationsTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$SyncOperationsTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$SyncOperationsTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$SyncOperationsTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> operationType = const Value.absent(),
            Value<String> tableName = const Value.absent(),
            Value<String> recordId = const Value.absent(),
            Value<String> dataSnapshot = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime?> lastAttemptAt = const Value.absent(),
            Value<int> retryCount = const Value.absent(),
            Value<String?> lastError = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<int> priority = const Value.absent(),
            Value<bool> needsReview = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              SyncOperationsCompanion(
            id: id,
            salonId: salonId,
            operationType: operationType,
            tableName: tableName,
            recordId: recordId,
            dataSnapshot: dataSnapshot,
            createdAt: createdAt,
            lastAttemptAt: lastAttemptAt,
            retryCount: retryCount,
            lastError: lastError,
            status: status,
            priority: priority,
            needsReview: needsReview,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String salonId,
            required String operationType,
            required String tableName,
            required String recordId,
            required String dataSnapshot,
            required DateTime createdAt,
            Value<DateTime?> lastAttemptAt = const Value.absent(),
            Value<int> retryCount = const Value.absent(),
            Value<String?> lastError = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<int> priority = const Value.absent(),
            Value<bool> needsReview = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              SyncOperationsCompanion.insert(
            id: id,
            salonId: salonId,
            operationType: operationType,
            tableName: tableName,
            recordId: recordId,
            dataSnapshot: dataSnapshot,
            createdAt: createdAt,
            lastAttemptAt: lastAttemptAt,
            retryCount: retryCount,
            lastError: lastError,
            status: status,
            priority: priority,
            needsReview: needsReview,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$SyncOperationsTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({syncConflictsRefs = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [
                if (syncConflictsRefs) db.syncConflicts
              ],
              addJoins: null,
              getPrefetchedDataCallback: (items) async {
                return [
                  if (syncConflictsRefs)
                    await $_getPrefetchedData<SyncOperation, $SyncOperationsTable,
                            SyncConflict>(
                        currentTable: table,
                        referencedTable: $$SyncOperationsTableReferences
                            ._syncConflictsRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$SyncOperationsTableReferences(db, table, p0)
                                .syncConflictsRefs,
                        referencedItemsForCurrentItem:
                            (item, referencedItems) => referencedItems
                                .where((e) => e.syncOperationId == item.id),
                        typedResults: items)
                ];
              },
            );
          },
        ));
}

typedef $$SyncOperationsTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $SyncOperationsTable,
    SyncOperation,
    $$SyncOperationsTableFilterComposer,
    $$SyncOperationsTableOrderingComposer,
    $$SyncOperationsTableAnnotationComposer,
    $$SyncOperationsTableCreateCompanionBuilder,
    $$SyncOperationsTableUpdateCompanionBuilder,
    (SyncOperation, $$SyncOperationsTableReferences),
    SyncOperation,
    PrefetchHooks Function({bool syncConflictsRefs})>;
typedef $$SyncConflictsTableCreateCompanionBuilder = SyncConflictsCompanion
    Function({
  required String id,
  required String syncOperationId,
  required String salonId,
  required String tableName,
  required String recordId,
  required String localData,
  required String remoteData,
  required String conflictType,
  required String resolutionStrategy,
  Value<String?> resolvedData,
  required DateTime detectedAt,
  Value<DateTime?> resolvedAt,
  Value<bool> autoResolved,
  Value<String?> resolvedBy,
  Value<String?> resolutionNotes,
  Value<int> rowid,
});
typedef $$SyncConflictsTableUpdateCompanionBuilder = SyncConflictsCompanion
    Function({
  Value<String> id,
  Value<String> syncOperationId,
  Value<String> salonId,
  Value<String> tableName,
  Value<String> recordId,
  Value<String> localData,
  Value<String> remoteData,
  Value<String> conflictType,
  Value<String> resolutionStrategy,
  Value<String?> resolvedData,
  Value<DateTime> detectedAt,
  Value<DateTime?> resolvedAt,
  Value<bool> autoResolved,
  Value<String?> resolvedBy,
  Value<String?> resolutionNotes,
  Value<int> rowid,
});

final class $$SyncConflictsTableReferences
    extends BaseReferences<_$AppDatabase, $SyncConflictsTable, SyncConflict> {
  $$SyncConflictsTableReferences(
      super.$_db, super.$_table, super.$_typedResult);

  static $SyncOperationsTable _syncOperationIdTable(_$AppDatabase db) =>
      db.syncOperations.createAlias($_aliasNameGenerator(
          db.syncConflicts.syncOperationId, db.syncOperations.id));

  $$SyncOperationsTableProcessedTableManager get syncOperationId {
    final $_column = $_itemColumn<String>('sync_operation_id')!;

    final manager = $$SyncOperationsTableTableManager($_db, $_db.syncOperations)
        .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_syncOperationIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }
}

class $$SyncConflictsTableFilterComposer
    extends Composer<_$AppDatabase, $SyncConflictsTable> {
  $$SyncConflictsTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get tableName => $composableBuilder(
      column: $table.tableName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get recordId => $composableBuilder(
      column: $table.recordId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get localData => $composableBuilder(
      column: $table.localData, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get remoteData => $composableBuilder(
      column: $table.remoteData, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get conflictType => $composableBuilder(
      column: $table.conflictType, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get resolutionStrategy => $composableBuilder(
      column: $table.resolutionStrategy,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get resolvedData => $composableBuilder(
      column: $table.resolvedData, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get detectedAt => $composableBuilder(
      column: $table.detectedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get resolvedAt => $composableBuilder(
      column: $table.resolvedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get autoResolved => $composableBuilder(
      column: $table.autoResolved, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get resolvedBy => $composableBuilder(
      column: $table.resolvedBy, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get resolutionNotes => $composableBuilder(
      column: $table.resolutionNotes,
      builder: (column) => ColumnFilters(column));

  $$SyncOperationsTableFilterComposer get syncOperationId {
    final $$SyncOperationsTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.syncOperationId,
        referencedTable: $db.syncOperations,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$SyncOperationsTableFilterComposer(
              $db: $db,
              $table: $db.syncOperations,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$SyncConflictsTableOrderingComposer
    extends Composer<_$AppDatabase, $SyncConflictsTable> {
  $$SyncConflictsTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get tableName => $composableBuilder(
      column: $table.tableName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get recordId => $composableBuilder(
      column: $table.recordId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get localData => $composableBuilder(
      column: $table.localData, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get remoteData => $composableBuilder(
      column: $table.remoteData, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get conflictType => $composableBuilder(
      column: $table.conflictType,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get resolutionStrategy => $composableBuilder(
      column: $table.resolutionStrategy,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get resolvedData => $composableBuilder(
      column: $table.resolvedData,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get detectedAt => $composableBuilder(
      column: $table.detectedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get resolvedAt => $composableBuilder(
      column: $table.resolvedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get autoResolved => $composableBuilder(
      column: $table.autoResolved,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get resolvedBy => $composableBuilder(
      column: $table.resolvedBy, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get resolutionNotes => $composableBuilder(
      column: $table.resolutionNotes,
      builder: (column) => ColumnOrderings(column));

  $$SyncOperationsTableOrderingComposer get syncOperationId {
    final $$SyncOperationsTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.syncOperationId,
        referencedTable: $db.syncOperations,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$SyncOperationsTableOrderingComposer(
              $db: $db,
              $table: $db.syncOperations,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$SyncConflictsTableAnnotationComposer
    extends Composer<_$AppDatabase, $SyncConflictsTable> {
  $$SyncConflictsTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get tableName =>
      $composableBuilder(column: $table.tableName, builder: (column) => column);

  GeneratedColumn<String> get recordId =>
      $composableBuilder(column: $table.recordId, builder: (column) => column);

  GeneratedColumn<String> get localData =>
      $composableBuilder(column: $table.localData, builder: (column) => column);

  GeneratedColumn<String> get remoteData => $composableBuilder(
      column: $table.remoteData, builder: (column) => column);

  GeneratedColumn<String> get conflictType => $composableBuilder(
      column: $table.conflictType, builder: (column) => column);

  GeneratedColumn<String> get resolutionStrategy => $composableBuilder(
      column: $table.resolutionStrategy, builder: (column) => column);

  GeneratedColumn<String> get resolvedData => $composableBuilder(
      column: $table.resolvedData, builder: (column) => column);

  GeneratedColumn<DateTime> get detectedAt => $composableBuilder(
      column: $table.detectedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get resolvedAt => $composableBuilder(
      column: $table.resolvedAt, builder: (column) => column);

  GeneratedColumn<bool> get autoResolved => $composableBuilder(
      column: $table.autoResolved, builder: (column) => column);

  GeneratedColumn<String> get resolvedBy => $composableBuilder(
      column: $table.resolvedBy, builder: (column) => column);

  GeneratedColumn<String> get resolutionNotes => $composableBuilder(
      column: $table.resolutionNotes, builder: (column) => column);

  $$SyncOperationsTableAnnotationComposer get syncOperationId {
    final $$SyncOperationsTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.syncOperationId,
        referencedTable: $db.syncOperations,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$SyncOperationsTableAnnotationComposer(
              $db: $db,
              $table: $db.syncOperations,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$SyncConflictsTableTableManager extends RootTableManager<
    _$AppDatabase,
    $SyncConflictsTable,
    SyncConflict,
    $$SyncConflictsTableFilterComposer,
    $$SyncConflictsTableOrderingComposer,
    $$SyncConflictsTableAnnotationComposer,
    $$SyncConflictsTableCreateCompanionBuilder,
    $$SyncConflictsTableUpdateCompanionBuilder,
    (SyncConflict, $$SyncConflictsTableReferences),
    SyncConflict,
    PrefetchHooks Function({bool syncOperationId})> {
  $$SyncConflictsTableTableManager(_$AppDatabase db, $SyncConflictsTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$SyncConflictsTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$SyncConflictsTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$SyncConflictsTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> syncOperationId = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> tableName = const Value.absent(),
            Value<String> recordId = const Value.absent(),
            Value<String> localData = const Value.absent(),
            Value<String> remoteData = const Value.absent(),
            Value<String> conflictType = const Value.absent(),
            Value<String> resolutionStrategy = const Value.absent(),
            Value<String?> resolvedData = const Value.absent(),
            Value<DateTime> detectedAt = const Value.absent(),
            Value<DateTime?> resolvedAt = const Value.absent(),
            Value<bool> autoResolved = const Value.absent(),
            Value<String?> resolvedBy = const Value.absent(),
            Value<String?> resolutionNotes = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              SyncConflictsCompanion(
            id: id,
            syncOperationId: syncOperationId,
            salonId: salonId,
            tableName: tableName,
            recordId: recordId,
            localData: localData,
            remoteData: remoteData,
            conflictType: conflictType,
            resolutionStrategy: resolutionStrategy,
            resolvedData: resolvedData,
            detectedAt: detectedAt,
            resolvedAt: resolvedAt,
            autoResolved: autoResolved,
            resolvedBy: resolvedBy,
            resolutionNotes: resolutionNotes,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String syncOperationId,
            required String salonId,
            required String tableName,
            required String recordId,
            required String localData,
            required String remoteData,
            required String conflictType,
            required String resolutionStrategy,
            Value<String?> resolvedData = const Value.absent(),
            required DateTime detectedAt,
            Value<DateTime?> resolvedAt = const Value.absent(),
            Value<bool> autoResolved = const Value.absent(),
            Value<String?> resolvedBy = const Value.absent(),
            Value<String?> resolutionNotes = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              SyncConflictsCompanion.insert(
            id: id,
            syncOperationId: syncOperationId,
            salonId: salonId,
            tableName: tableName,
            recordId: recordId,
            localData: localData,
            remoteData: remoteData,
            conflictType: conflictType,
            resolutionStrategy: resolutionStrategy,
            resolvedData: resolvedData,
            detectedAt: detectedAt,
            resolvedAt: resolvedAt,
            autoResolved: autoResolved,
            resolvedBy: resolvedBy,
            resolutionNotes: resolutionNotes,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$SyncConflictsTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({syncOperationId = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [],
              addJoins: <
                  T extends TableManagerState<
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic>>(state) {
                if (syncOperationId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.syncOperationId,
                    referencedTable: $$SyncConflictsTableReferences
                        ._syncOperationIdTable(db),
                    referencedColumn: $$SyncConflictsTableReferences
                        ._syncOperationIdTable(db)
                        .id,
                  ) as T;
                }

                return state;
              },
              getPrefetchedDataCallback: (items) async {
                return [];
              },
            );
          },
        ));
}

typedef $$SyncConflictsTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $SyncConflictsTable,
    SyncConflict,
    $$SyncConflictsTableFilterComposer,
    $$SyncConflictsTableOrderingComposer,
    $$SyncConflictsTableAnnotationComposer,
    $$SyncConflictsTableCreateCompanionBuilder,
    $$SyncConflictsTableUpdateCompanionBuilder,
    (SyncConflict, $$SyncConflictsTableReferences),
    SyncConflict,
    PrefetchHooks Function({bool syncOperationId})>;
typedef $$SyncMetadataTableCreateCompanionBuilder = SyncMetadataCompanion
    Function({
  required String key,
  required String salonId,
  Value<String?> tableName,
  required String value,
  Value<DateTime?> lastSyncAt,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<int> rowid,
});
typedef $$SyncMetadataTableUpdateCompanionBuilder = SyncMetadataCompanion
    Function({
  Value<String> key,
  Value<String> salonId,
  Value<String?> tableName,
  Value<String> value,
  Value<DateTime?> lastSyncAt,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<int> rowid,
});

class $$SyncMetadataTableFilterComposer
    extends Composer<_$AppDatabase, $SyncMetadataTable> {
  $$SyncMetadataTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get key => $composableBuilder(
      column: $table.key, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get tableName => $composableBuilder(
      column: $table.tableName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get value => $composableBuilder(
      column: $table.value, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get lastSyncAt => $composableBuilder(
      column: $table.lastSyncAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));
}

class $$SyncMetadataTableOrderingComposer
    extends Composer<_$AppDatabase, $SyncMetadataTable> {
  $$SyncMetadataTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get key => $composableBuilder(
      column: $table.key, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get tableName => $composableBuilder(
      column: $table.tableName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get value => $composableBuilder(
      column: $table.value, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get lastSyncAt => $composableBuilder(
      column: $table.lastSyncAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));
}

class $$SyncMetadataTableAnnotationComposer
    extends Composer<_$AppDatabase, $SyncMetadataTable> {
  $$SyncMetadataTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get key =>
      $composableBuilder(column: $table.key, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get tableName =>
      $composableBuilder(column: $table.tableName, builder: (column) => column);

  GeneratedColumn<String> get value =>
      $composableBuilder(column: $table.value, builder: (column) => column);

  GeneratedColumn<DateTime> get lastSyncAt => $composableBuilder(
      column: $table.lastSyncAt, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);
}

class $$SyncMetadataTableTableManager extends RootTableManager<
    _$AppDatabase,
    $SyncMetadataTable,
    SyncMetadata,
    $$SyncMetadataTableFilterComposer,
    $$SyncMetadataTableOrderingComposer,
    $$SyncMetadataTableAnnotationComposer,
    $$SyncMetadataTableCreateCompanionBuilder,
    $$SyncMetadataTableUpdateCompanionBuilder,
    (
      SyncMetadata,
      BaseReferences<_$AppDatabase, $SyncMetadataTable, SyncMetadata>
    ),
    SyncMetadata,
    PrefetchHooks Function()> {
  $$SyncMetadataTableTableManager(_$AppDatabase db, $SyncMetadataTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$SyncMetadataTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$SyncMetadataTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$SyncMetadataTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> key = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String?> tableName = const Value.absent(),
            Value<String> value = const Value.absent(),
            Value<DateTime?> lastSyncAt = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              SyncMetadataCompanion(
            key: key,
            salonId: salonId,
            tableName: tableName,
            value: value,
            lastSyncAt: lastSyncAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String key,
            required String salonId,
            Value<String?> tableName = const Value.absent(),
            required String value,
            Value<DateTime?> lastSyncAt = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<int> rowid = const Value.absent(),
          }) =>
              SyncMetadataCompanion.insert(
            key: key,
            salonId: salonId,
            tableName: tableName,
            value: value,
            lastSyncAt: lastSyncAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (e.readTable(table), BaseReferences(db, table, e)))
              .toList(),
          prefetchHooksCallback: null,
        ));
}

typedef $$SyncMetadataTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $SyncMetadataTable,
    SyncMetadata,
    $$SyncMetadataTableFilterComposer,
    $$SyncMetadataTableOrderingComposer,
    $$SyncMetadataTableAnnotationComposer,
    $$SyncMetadataTableCreateCompanionBuilder,
    $$SyncMetadataTableUpdateCompanionBuilder,
    (
      SyncMetadata,
      BaseReferences<_$AppDatabase, $SyncMetadataTable, SyncMetadata>
    ),
    SyncMetadata,
    PrefetchHooks Function()>;
typedef $$ClientsTableCreateCompanionBuilder = ClientsCompanion Function({
  required String id,
  required String salonId,
  required String familyName,
  required String givenName,
  required String familyNameFurigana,
  required String givenNameFurigana,
  Value<String?> phoneNumber,
  Value<String?> email,
  Value<DateTime?> birthDate,
  Value<String?> gender,
  Value<String?> address,
  Value<String?> postalCode,
  Value<String?> emergencyContactName,
  Value<String?> emergencyContactPhone,
  Value<String?> notes,
  Value<String?> allergies,
  Value<String?> preferredContact,
  Value<String?> lineId,
  Value<String?> tags,
  Value<int> totalVisits,
  Value<double> totalSpent,
  Value<DateTime?> lastVisitAt,
  Value<String> status,
  Value<bool> marketingOptIn,
  Value<bool> dataProcessingConsent,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});
typedef $$ClientsTableUpdateCompanionBuilder = ClientsCompanion Function({
  Value<String> id,
  Value<String> salonId,
  Value<String> familyName,
  Value<String> givenName,
  Value<String> familyNameFurigana,
  Value<String> givenNameFurigana,
  Value<String?> phoneNumber,
  Value<String?> email,
  Value<DateTime?> birthDate,
  Value<String?> gender,
  Value<String?> address,
  Value<String?> postalCode,
  Value<String?> emergencyContactName,
  Value<String?> emergencyContactPhone,
  Value<String?> notes,
  Value<String?> allergies,
  Value<String?> preferredContact,
  Value<String?> lineId,
  Value<String?> tags,
  Value<int> totalVisits,
  Value<double> totalSpent,
  Value<DateTime?> lastVisitAt,
  Value<String> status,
  Value<bool> marketingOptIn,
  Value<bool> dataProcessingConsent,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});

final class $$ClientsTableReferences
    extends BaseReferences<_$AppDatabase, $ClientsTable, Client> {
  $$ClientsTableReferences(super.$_db, super.$_table, super.$_typedResult);

  static MultiTypedResultKey<$ClientNotesTable, List<ClientNote>>
      _clientNotesRefsTable(_$AppDatabase db) =>
          MultiTypedResultKey.fromTable(db.clientNotes,
              aliasName:
                  $_aliasNameGenerator(db.clients.id, db.clientNotes.clientId));

  $$ClientNotesTableProcessedTableManager get clientNotesRefs {
    final manager = $$ClientNotesTableTableManager($_db, $_db.clientNotes)
        .filter((f) => f.clientId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache = $_typedResult.readTableOrNull(_clientNotesRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }

  static MultiTypedResultKey<$ClientPhotosTable, List<ClientPhoto>>
      _clientPhotosRefsTable(_$AppDatabase db) => MultiTypedResultKey.fromTable(
          db.clientPhotos,
          aliasName:
              $_aliasNameGenerator(db.clients.id, db.clientPhotos.clientId));

  $$ClientPhotosTableProcessedTableManager get clientPhotosRefs {
    final manager = $$ClientPhotosTableTableManager($_db, $_db.clientPhotos)
        .filter((f) => f.clientId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache = $_typedResult.readTableOrNull(_clientPhotosRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }
}

class $$ClientsTableFilterComposer
    extends Composer<_$AppDatabase, $ClientsTable> {
  $$ClientsTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get familyName => $composableBuilder(
      column: $table.familyName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get givenName => $composableBuilder(
      column: $table.givenName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get familyNameFurigana => $composableBuilder(
      column: $table.familyNameFurigana,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get givenNameFurigana => $composableBuilder(
      column: $table.givenNameFurigana,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get phoneNumber => $composableBuilder(
      column: $table.phoneNumber, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get email => $composableBuilder(
      column: $table.email, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get birthDate => $composableBuilder(
      column: $table.birthDate, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get gender => $composableBuilder(
      column: $table.gender, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get address => $composableBuilder(
      column: $table.address, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get postalCode => $composableBuilder(
      column: $table.postalCode, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get emergencyContactName => $composableBuilder(
      column: $table.emergencyContactName,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get emergencyContactPhone => $composableBuilder(
      column: $table.emergencyContactPhone,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get allergies => $composableBuilder(
      column: $table.allergies, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get preferredContact => $composableBuilder(
      column: $table.preferredContact,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get lineId => $composableBuilder(
      column: $table.lineId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get tags => $composableBuilder(
      column: $table.tags, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get totalVisits => $composableBuilder(
      column: $table.totalVisits, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get totalSpent => $composableBuilder(
      column: $table.totalSpent, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get lastVisitAt => $composableBuilder(
      column: $table.lastVisitAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get marketingOptIn => $composableBuilder(
      column: $table.marketingOptIn,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get dataProcessingConsent => $composableBuilder(
      column: $table.dataProcessingConsent,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnFilters(column));

  Expression<bool> clientNotesRefs(
      Expression<bool> Function($$ClientNotesTableFilterComposer f) f) {
    final $$ClientNotesTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.clientNotes,
        getReferencedColumn: (t) => t.clientId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientNotesTableFilterComposer(
              $db: $db,
              $table: $db.clientNotes,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }

  Expression<bool> clientPhotosRefs(
      Expression<bool> Function($$ClientPhotosTableFilterComposer f) f) {
    final $$ClientPhotosTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.clientPhotos,
        getReferencedColumn: (t) => t.clientId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientPhotosTableFilterComposer(
              $db: $db,
              $table: $db.clientPhotos,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$ClientsTableOrderingComposer
    extends Composer<_$AppDatabase, $ClientsTable> {
  $$ClientsTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get familyName => $composableBuilder(
      column: $table.familyName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get givenName => $composableBuilder(
      column: $table.givenName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get familyNameFurigana => $composableBuilder(
      column: $table.familyNameFurigana,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get givenNameFurigana => $composableBuilder(
      column: $table.givenNameFurigana,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get phoneNumber => $composableBuilder(
      column: $table.phoneNumber, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get email => $composableBuilder(
      column: $table.email, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get birthDate => $composableBuilder(
      column: $table.birthDate, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get gender => $composableBuilder(
      column: $table.gender, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get address => $composableBuilder(
      column: $table.address, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get postalCode => $composableBuilder(
      column: $table.postalCode, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get emergencyContactName => $composableBuilder(
      column: $table.emergencyContactName,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get emergencyContactPhone => $composableBuilder(
      column: $table.emergencyContactPhone,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get allergies => $composableBuilder(
      column: $table.allergies, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get preferredContact => $composableBuilder(
      column: $table.preferredContact,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get lineId => $composableBuilder(
      column: $table.lineId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get tags => $composableBuilder(
      column: $table.tags, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get totalVisits => $composableBuilder(
      column: $table.totalVisits, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get totalSpent => $composableBuilder(
      column: $table.totalSpent, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get lastVisitAt => $composableBuilder(
      column: $table.lastVisitAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get marketingOptIn => $composableBuilder(
      column: $table.marketingOptIn,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get dataProcessingConsent => $composableBuilder(
      column: $table.dataProcessingConsent,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnOrderings(column));
}

class $$ClientsTableAnnotationComposer
    extends Composer<_$AppDatabase, $ClientsTable> {
  $$ClientsTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get familyName => $composableBuilder(
      column: $table.familyName, builder: (column) => column);

  GeneratedColumn<String> get givenName =>
      $composableBuilder(column: $table.givenName, builder: (column) => column);

  GeneratedColumn<String> get familyNameFurigana => $composableBuilder(
      column: $table.familyNameFurigana, builder: (column) => column);

  GeneratedColumn<String> get givenNameFurigana => $composableBuilder(
      column: $table.givenNameFurigana, builder: (column) => column);

  GeneratedColumn<String> get phoneNumber => $composableBuilder(
      column: $table.phoneNumber, builder: (column) => column);

  GeneratedColumn<String> get email =>
      $composableBuilder(column: $table.email, builder: (column) => column);

  GeneratedColumn<DateTime> get birthDate =>
      $composableBuilder(column: $table.birthDate, builder: (column) => column);

  GeneratedColumn<String> get gender =>
      $composableBuilder(column: $table.gender, builder: (column) => column);

  GeneratedColumn<String> get address =>
      $composableBuilder(column: $table.address, builder: (column) => column);

  GeneratedColumn<String> get postalCode => $composableBuilder(
      column: $table.postalCode, builder: (column) => column);

  GeneratedColumn<String> get emergencyContactName => $composableBuilder(
      column: $table.emergencyContactName, builder: (column) => column);

  GeneratedColumn<String> get emergencyContactPhone => $composableBuilder(
      column: $table.emergencyContactPhone, builder: (column) => column);

  GeneratedColumn<String> get notes =>
      $composableBuilder(column: $table.notes, builder: (column) => column);

  GeneratedColumn<String> get allergies =>
      $composableBuilder(column: $table.allergies, builder: (column) => column);

  GeneratedColumn<String> get preferredContact => $composableBuilder(
      column: $table.preferredContact, builder: (column) => column);

  GeneratedColumn<String> get lineId =>
      $composableBuilder(column: $table.lineId, builder: (column) => column);

  GeneratedColumn<String> get tags =>
      $composableBuilder(column: $table.tags, builder: (column) => column);

  GeneratedColumn<int> get totalVisits => $composableBuilder(
      column: $table.totalVisits, builder: (column) => column);

  GeneratedColumn<double> get totalSpent => $composableBuilder(
      column: $table.totalSpent, builder: (column) => column);

  GeneratedColumn<DateTime> get lastVisitAt => $composableBuilder(
      column: $table.lastVisitAt, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<bool> get marketingOptIn => $composableBuilder(
      column: $table.marketingOptIn, builder: (column) => column);

  GeneratedColumn<bool> get dataProcessingConsent => $composableBuilder(
      column: $table.dataProcessingConsent, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get deletedAt =>
      $composableBuilder(column: $table.deletedAt, builder: (column) => column);

  Expression<T> clientNotesRefs<T extends Object>(
      Expression<T> Function($$ClientNotesTableAnnotationComposer a) f) {
    final $$ClientNotesTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.clientNotes,
        getReferencedColumn: (t) => t.clientId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientNotesTableAnnotationComposer(
              $db: $db,
              $table: $db.clientNotes,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }

  Expression<T> clientPhotosRefs<T extends Object>(
      Expression<T> Function($$ClientPhotosTableAnnotationComposer a) f) {
    final $$ClientPhotosTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.clientPhotos,
        getReferencedColumn: (t) => t.clientId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientPhotosTableAnnotationComposer(
              $db: $db,
              $table: $db.clientPhotos,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$ClientsTableTableManager extends RootTableManager<
    _$AppDatabase,
    $ClientsTable,
    Client,
    $$ClientsTableFilterComposer,
    $$ClientsTableOrderingComposer,
    $$ClientsTableAnnotationComposer,
    $$ClientsTableCreateCompanionBuilder,
    $$ClientsTableUpdateCompanionBuilder,
    (Client, $$ClientsTableReferences),
    Client,
    PrefetchHooks Function({bool clientNotesRefs, bool clientPhotosRefs})> {
  $$ClientsTableTableManager(_$AppDatabase db, $ClientsTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$ClientsTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$ClientsTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$ClientsTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> familyName = const Value.absent(),
            Value<String> givenName = const Value.absent(),
            Value<String> familyNameFurigana = const Value.absent(),
            Value<String> givenNameFurigana = const Value.absent(),
            Value<String?> phoneNumber = const Value.absent(),
            Value<String?> email = const Value.absent(),
            Value<DateTime?> birthDate = const Value.absent(),
            Value<String?> gender = const Value.absent(),
            Value<String?> address = const Value.absent(),
            Value<String?> postalCode = const Value.absent(),
            Value<String?> emergencyContactName = const Value.absent(),
            Value<String?> emergencyContactPhone = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<String?> allergies = const Value.absent(),
            Value<String?> preferredContact = const Value.absent(),
            Value<String?> lineId = const Value.absent(),
            Value<String?> tags = const Value.absent(),
            Value<int> totalVisits = const Value.absent(),
            Value<double> totalSpent = const Value.absent(),
            Value<DateTime?> lastVisitAt = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<bool> marketingOptIn = const Value.absent(),
            Value<bool> dataProcessingConsent = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              ClientsCompanion(
            id: id,
            salonId: salonId,
            familyName: familyName,
            givenName: givenName,
            familyNameFurigana: familyNameFurigana,
            givenNameFurigana: givenNameFurigana,
            phoneNumber: phoneNumber,
            email: email,
            birthDate: birthDate,
            gender: gender,
            address: address,
            postalCode: postalCode,
            emergencyContactName: emergencyContactName,
            emergencyContactPhone: emergencyContactPhone,
            notes: notes,
            allergies: allergies,
            preferredContact: preferredContact,
            lineId: lineId,
            tags: tags,
            totalVisits: totalVisits,
            totalSpent: totalSpent,
            lastVisitAt: lastVisitAt,
            status: status,
            marketingOptIn: marketingOptIn,
            dataProcessingConsent: dataProcessingConsent,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String salonId,
            required String familyName,
            required String givenName,
            required String familyNameFurigana,
            required String givenNameFurigana,
            Value<String?> phoneNumber = const Value.absent(),
            Value<String?> email = const Value.absent(),
            Value<DateTime?> birthDate = const Value.absent(),
            Value<String?> gender = const Value.absent(),
            Value<String?> address = const Value.absent(),
            Value<String?> postalCode = const Value.absent(),
            Value<String?> emergencyContactName = const Value.absent(),
            Value<String?> emergencyContactPhone = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<String?> allergies = const Value.absent(),
            Value<String?> preferredContact = const Value.absent(),
            Value<String?> lineId = const Value.absent(),
            Value<String?> tags = const Value.absent(),
            Value<int> totalVisits = const Value.absent(),
            Value<double> totalSpent = const Value.absent(),
            Value<DateTime?> lastVisitAt = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<bool> marketingOptIn = const Value.absent(),
            Value<bool> dataProcessingConsent = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              ClientsCompanion.insert(
            id: id,
            salonId: salonId,
            familyName: familyName,
            givenName: givenName,
            familyNameFurigana: familyNameFurigana,
            givenNameFurigana: givenNameFurigana,
            phoneNumber: phoneNumber,
            email: email,
            birthDate: birthDate,
            gender: gender,
            address: address,
            postalCode: postalCode,
            emergencyContactName: emergencyContactName,
            emergencyContactPhone: emergencyContactPhone,
            notes: notes,
            allergies: allergies,
            preferredContact: preferredContact,
            lineId: lineId,
            tags: tags,
            totalVisits: totalVisits,
            totalSpent: totalSpent,
            lastVisitAt: lastVisitAt,
            status: status,
            marketingOptIn: marketingOptIn,
            dataProcessingConsent: dataProcessingConsent,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) =>
                  (e.readTable(table), $$ClientsTableReferences(db, table, e)))
              .toList(),
          prefetchHooksCallback: (
              {clientNotesRefs = false, clientPhotosRefs = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [
                if (clientNotesRefs) db.clientNotes,
                if (clientPhotosRefs) db.clientPhotos
              ],
              addJoins: null,
              getPrefetchedDataCallback: (items) async {
                return [
                  if (clientNotesRefs)
                    await $_getPrefetchedData<Client, $ClientsTable,
                            ClientNote>(
                        currentTable: table,
                        referencedTable:
                            $$ClientsTableReferences._clientNotesRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$ClientsTableReferences(db, table, p0)
                                .clientNotesRefs,
                        referencedItemsForCurrentItem: (item,
                                referencedItems) =>
                            referencedItems.where((e) => e.clientId == item.id),
                        typedResults: items),
                  if (clientPhotosRefs)
                    await $_getPrefetchedData<Client, $ClientsTable,
                            ClientPhoto>(
                        currentTable: table,
                        referencedTable:
                            $$ClientsTableReferences._clientPhotosRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$ClientsTableReferences(db, table, p0)
                                .clientPhotosRefs,
                        referencedItemsForCurrentItem: (item,
                                referencedItems) =>
                            referencedItems.where((e) => e.clientId == item.id),
                        typedResults: items)
                ];
              },
            );
          },
        ));
}

typedef $$ClientsTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $ClientsTable,
    Client,
    $$ClientsTableFilterComposer,
    $$ClientsTableOrderingComposer,
    $$ClientsTableAnnotationComposer,
    $$ClientsTableCreateCompanionBuilder,
    $$ClientsTableUpdateCompanionBuilder,
    (Client, $$ClientsTableReferences),
    Client,
    PrefetchHooks Function({bool clientNotesRefs, bool clientPhotosRefs})>;
typedef $$ClientNotesTableCreateCompanionBuilder = ClientNotesCompanion
    Function({
  required String id,
  required String clientId,
  required String salonId,
  required String staffId,
  required String content,
  Value<String> noteType,
  Value<String> privacyLevel,
  Value<String?> appointmentId,
  Value<String?> tags,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<int> rowid,
});
typedef $$ClientNotesTableUpdateCompanionBuilder = ClientNotesCompanion
    Function({
  Value<String> id,
  Value<String> clientId,
  Value<String> salonId,
  Value<String> staffId,
  Value<String> content,
  Value<String> noteType,
  Value<String> privacyLevel,
  Value<String?> appointmentId,
  Value<String?> tags,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<int> rowid,
});

final class $$ClientNotesTableReferences
    extends BaseReferences<_$AppDatabase, $ClientNotesTable, ClientNote> {
  $$ClientNotesTableReferences(super.$_db, super.$_table, super.$_typedResult);

  static $ClientsTable _clientIdTable(_$AppDatabase db) =>
      db.clients.createAlias(
          $_aliasNameGenerator(db.clientNotes.clientId, db.clients.id));

  $$ClientsTableProcessedTableManager get clientId {
    final $_column = $_itemColumn<String>('client_id')!;

    final manager = $$ClientsTableTableManager($_db, $_db.clients)
        .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_clientIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }
}

class $$ClientNotesTableFilterComposer
    extends Composer<_$AppDatabase, $ClientNotesTable> {
  $$ClientNotesTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get content => $composableBuilder(
      column: $table.content, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get noteType => $composableBuilder(
      column: $table.noteType, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get privacyLevel => $composableBuilder(
      column: $table.privacyLevel, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get tags => $composableBuilder(
      column: $table.tags, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  $$ClientsTableFilterComposer get clientId {
    final $$ClientsTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.clientId,
        referencedTable: $db.clients,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientsTableFilterComposer(
              $db: $db,
              $table: $db.clients,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$ClientNotesTableOrderingComposer
    extends Composer<_$AppDatabase, $ClientNotesTable> {
  $$ClientNotesTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get content => $composableBuilder(
      column: $table.content, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get noteType => $composableBuilder(
      column: $table.noteType, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get privacyLevel => $composableBuilder(
      column: $table.privacyLevel,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get tags => $composableBuilder(
      column: $table.tags, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  $$ClientsTableOrderingComposer get clientId {
    final $$ClientsTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.clientId,
        referencedTable: $db.clients,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientsTableOrderingComposer(
              $db: $db,
              $table: $db.clients,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$ClientNotesTableAnnotationComposer
    extends Composer<_$AppDatabase, $ClientNotesTable> {
  $$ClientNotesTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get staffId =>
      $composableBuilder(column: $table.staffId, builder: (column) => column);

  GeneratedColumn<String> get content =>
      $composableBuilder(column: $table.content, builder: (column) => column);

  GeneratedColumn<String> get noteType =>
      $composableBuilder(column: $table.noteType, builder: (column) => column);

  GeneratedColumn<String> get privacyLevel => $composableBuilder(
      column: $table.privacyLevel, builder: (column) => column);

  GeneratedColumn<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId, builder: (column) => column);

  GeneratedColumn<String> get tags =>
      $composableBuilder(column: $table.tags, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  $$ClientsTableAnnotationComposer get clientId {
    final $$ClientsTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.clientId,
        referencedTable: $db.clients,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientsTableAnnotationComposer(
              $db: $db,
              $table: $db.clients,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$ClientNotesTableTableManager extends RootTableManager<
    _$AppDatabase,
    $ClientNotesTable,
    ClientNote,
    $$ClientNotesTableFilterComposer,
    $$ClientNotesTableOrderingComposer,
    $$ClientNotesTableAnnotationComposer,
    $$ClientNotesTableCreateCompanionBuilder,
    $$ClientNotesTableUpdateCompanionBuilder,
    (ClientNote, $$ClientNotesTableReferences),
    ClientNote,
    PrefetchHooks Function({bool clientId})> {
  $$ClientNotesTableTableManager(_$AppDatabase db, $ClientNotesTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$ClientNotesTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$ClientNotesTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$ClientNotesTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> clientId = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> staffId = const Value.absent(),
            Value<String> content = const Value.absent(),
            Value<String> noteType = const Value.absent(),
            Value<String> privacyLevel = const Value.absent(),
            Value<String?> appointmentId = const Value.absent(),
            Value<String?> tags = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              ClientNotesCompanion(
            id: id,
            clientId: clientId,
            salonId: salonId,
            staffId: staffId,
            content: content,
            noteType: noteType,
            privacyLevel: privacyLevel,
            appointmentId: appointmentId,
            tags: tags,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String clientId,
            required String salonId,
            required String staffId,
            required String content,
            Value<String> noteType = const Value.absent(),
            Value<String> privacyLevel = const Value.absent(),
            Value<String?> appointmentId = const Value.absent(),
            Value<String?> tags = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<int> rowid = const Value.absent(),
          }) =>
              ClientNotesCompanion.insert(
            id: id,
            clientId: clientId,
            salonId: salonId,
            staffId: staffId,
            content: content,
            noteType: noteType,
            privacyLevel: privacyLevel,
            appointmentId: appointmentId,
            tags: tags,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$ClientNotesTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({clientId = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [],
              addJoins: <
                  T extends TableManagerState<
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic>>(state) {
                if (clientId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.clientId,
                    referencedTable:
                        $$ClientNotesTableReferences._clientIdTable(db),
                    referencedColumn:
                        $$ClientNotesTableReferences._clientIdTable(db).id,
                  ) as T;
                }

                return state;
              },
              getPrefetchedDataCallback: (items) async {
                return [];
              },
            );
          },
        ));
}

typedef $$ClientNotesTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $ClientNotesTable,
    ClientNote,
    $$ClientNotesTableFilterComposer,
    $$ClientNotesTableOrderingComposer,
    $$ClientNotesTableAnnotationComposer,
    $$ClientNotesTableCreateCompanionBuilder,
    $$ClientNotesTableUpdateCompanionBuilder,
    (ClientNote, $$ClientNotesTableReferences),
    ClientNote,
    PrefetchHooks Function({bool clientId})>;
typedef $$ClientPhotosTableCreateCompanionBuilder = ClientPhotosCompanion
    Function({
  required String id,
  required String clientId,
  required String salonId,
  required String staffId,
  required String photoUrl,
  Value<String?> thumbnailUrl,
  required String photoType,
  Value<String?> appointmentId,
  Value<String?> description,
  Value<String?> tags,
  Value<bool> clientConsent,
  Value<bool> marketingConsent,
  Value<int?> fileSizeBytes,
  Value<String?> dimensions,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});
typedef $$ClientPhotosTableUpdateCompanionBuilder = ClientPhotosCompanion
    Function({
  Value<String> id,
  Value<String> clientId,
  Value<String> salonId,
  Value<String> staffId,
  Value<String> photoUrl,
  Value<String?> thumbnailUrl,
  Value<String> photoType,
  Value<String?> appointmentId,
  Value<String?> description,
  Value<String?> tags,
  Value<bool> clientConsent,
  Value<bool> marketingConsent,
  Value<int?> fileSizeBytes,
  Value<String?> dimensions,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});

final class $$ClientPhotosTableReferences
    extends BaseReferences<_$AppDatabase, $ClientPhotosTable, ClientPhoto> {
  $$ClientPhotosTableReferences(super.$_db, super.$_table, super.$_typedResult);

  static $ClientsTable _clientIdTable(_$AppDatabase db) =>
      db.clients.createAlias(
          $_aliasNameGenerator(db.clientPhotos.clientId, db.clients.id));

  $$ClientsTableProcessedTableManager get clientId {
    final $_column = $_itemColumn<String>('client_id')!;

    final manager = $$ClientsTableTableManager($_db, $_db.clients)
        .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_clientIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }
}

class $$ClientPhotosTableFilterComposer
    extends Composer<_$AppDatabase, $ClientPhotosTable> {
  $$ClientPhotosTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get photoUrl => $composableBuilder(
      column: $table.photoUrl, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get thumbnailUrl => $composableBuilder(
      column: $table.thumbnailUrl, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get photoType => $composableBuilder(
      column: $table.photoType, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get tags => $composableBuilder(
      column: $table.tags, builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get clientConsent => $composableBuilder(
      column: $table.clientConsent, builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get marketingConsent => $composableBuilder(
      column: $table.marketingConsent,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get fileSizeBytes => $composableBuilder(
      column: $table.fileSizeBytes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get dimensions => $composableBuilder(
      column: $table.dimensions, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnFilters(column));

  $$ClientsTableFilterComposer get clientId {
    final $$ClientsTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.clientId,
        referencedTable: $db.clients,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientsTableFilterComposer(
              $db: $db,
              $table: $db.clients,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$ClientPhotosTableOrderingComposer
    extends Composer<_$AppDatabase, $ClientPhotosTable> {
  $$ClientPhotosTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get photoUrl => $composableBuilder(
      column: $table.photoUrl, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get thumbnailUrl => $composableBuilder(
      column: $table.thumbnailUrl,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get photoType => $composableBuilder(
      column: $table.photoType, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get tags => $composableBuilder(
      column: $table.tags, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get clientConsent => $composableBuilder(
      column: $table.clientConsent,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get marketingConsent => $composableBuilder(
      column: $table.marketingConsent,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get fileSizeBytes => $composableBuilder(
      column: $table.fileSizeBytes,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get dimensions => $composableBuilder(
      column: $table.dimensions, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnOrderings(column));

  $$ClientsTableOrderingComposer get clientId {
    final $$ClientsTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.clientId,
        referencedTable: $db.clients,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientsTableOrderingComposer(
              $db: $db,
              $table: $db.clients,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$ClientPhotosTableAnnotationComposer
    extends Composer<_$AppDatabase, $ClientPhotosTable> {
  $$ClientPhotosTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get staffId =>
      $composableBuilder(column: $table.staffId, builder: (column) => column);

  GeneratedColumn<String> get photoUrl =>
      $composableBuilder(column: $table.photoUrl, builder: (column) => column);

  GeneratedColumn<String> get thumbnailUrl => $composableBuilder(
      column: $table.thumbnailUrl, builder: (column) => column);

  GeneratedColumn<String> get photoType =>
      $composableBuilder(column: $table.photoType, builder: (column) => column);

  GeneratedColumn<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId, builder: (column) => column);

  GeneratedColumn<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => column);

  GeneratedColumn<String> get tags =>
      $composableBuilder(column: $table.tags, builder: (column) => column);

  GeneratedColumn<bool> get clientConsent => $composableBuilder(
      column: $table.clientConsent, builder: (column) => column);

  GeneratedColumn<bool> get marketingConsent => $composableBuilder(
      column: $table.marketingConsent, builder: (column) => column);

  GeneratedColumn<int> get fileSizeBytes => $composableBuilder(
      column: $table.fileSizeBytes, builder: (column) => column);

  GeneratedColumn<String> get dimensions => $composableBuilder(
      column: $table.dimensions, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get deletedAt =>
      $composableBuilder(column: $table.deletedAt, builder: (column) => column);

  $$ClientsTableAnnotationComposer get clientId {
    final $$ClientsTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.clientId,
        referencedTable: $db.clients,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ClientsTableAnnotationComposer(
              $db: $db,
              $table: $db.clients,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$ClientPhotosTableTableManager extends RootTableManager<
    _$AppDatabase,
    $ClientPhotosTable,
    ClientPhoto,
    $$ClientPhotosTableFilterComposer,
    $$ClientPhotosTableOrderingComposer,
    $$ClientPhotosTableAnnotationComposer,
    $$ClientPhotosTableCreateCompanionBuilder,
    $$ClientPhotosTableUpdateCompanionBuilder,
    (ClientPhoto, $$ClientPhotosTableReferences),
    ClientPhoto,
    PrefetchHooks Function({bool clientId})> {
  $$ClientPhotosTableTableManager(_$AppDatabase db, $ClientPhotosTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$ClientPhotosTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$ClientPhotosTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$ClientPhotosTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> clientId = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> staffId = const Value.absent(),
            Value<String> photoUrl = const Value.absent(),
            Value<String?> thumbnailUrl = const Value.absent(),
            Value<String> photoType = const Value.absent(),
            Value<String?> appointmentId = const Value.absent(),
            Value<String?> description = const Value.absent(),
            Value<String?> tags = const Value.absent(),
            Value<bool> clientConsent = const Value.absent(),
            Value<bool> marketingConsent = const Value.absent(),
            Value<int?> fileSizeBytes = const Value.absent(),
            Value<String?> dimensions = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              ClientPhotosCompanion(
            id: id,
            clientId: clientId,
            salonId: salonId,
            staffId: staffId,
            photoUrl: photoUrl,
            thumbnailUrl: thumbnailUrl,
            photoType: photoType,
            appointmentId: appointmentId,
            description: description,
            tags: tags,
            clientConsent: clientConsent,
            marketingConsent: marketingConsent,
            fileSizeBytes: fileSizeBytes,
            dimensions: dimensions,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String clientId,
            required String salonId,
            required String staffId,
            required String photoUrl,
            Value<String?> thumbnailUrl = const Value.absent(),
            required String photoType,
            Value<String?> appointmentId = const Value.absent(),
            Value<String?> description = const Value.absent(),
            Value<String?> tags = const Value.absent(),
            Value<bool> clientConsent = const Value.absent(),
            Value<bool> marketingConsent = const Value.absent(),
            Value<int?> fileSizeBytes = const Value.absent(),
            Value<String?> dimensions = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              ClientPhotosCompanion.insert(
            id: id,
            clientId: clientId,
            salonId: salonId,
            staffId: staffId,
            photoUrl: photoUrl,
            thumbnailUrl: thumbnailUrl,
            photoType: photoType,
            appointmentId: appointmentId,
            description: description,
            tags: tags,
            clientConsent: clientConsent,
            marketingConsent: marketingConsent,
            fileSizeBytes: fileSizeBytes,
            dimensions: dimensions,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$ClientPhotosTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({clientId = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [],
              addJoins: <
                  T extends TableManagerState<
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic>>(state) {
                if (clientId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.clientId,
                    referencedTable:
                        $$ClientPhotosTableReferences._clientIdTable(db),
                    referencedColumn:
                        $$ClientPhotosTableReferences._clientIdTable(db).id,
                  ) as T;
                }

                return state;
              },
              getPrefetchedDataCallback: (items) async {
                return [];
              },
            );
          },
        ));
}

typedef $$ClientPhotosTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $ClientPhotosTable,
    ClientPhoto,
    $$ClientPhotosTableFilterComposer,
    $$ClientPhotosTableOrderingComposer,
    $$ClientPhotosTableAnnotationComposer,
    $$ClientPhotosTableCreateCompanionBuilder,
    $$ClientPhotosTableUpdateCompanionBuilder,
    (ClientPhoto, $$ClientPhotosTableReferences),
    ClientPhoto,
    PrefetchHooks Function({bool clientId})>;
typedef $$AppointmentsTableCreateCompanionBuilder = AppointmentsCompanion
    Function({
  required String id,
  required String salonId,
  required String clientId,
  required String staffId,
  required DateTime scheduledAt,
  required int durationMinutes,
  Value<String> status,
  Value<String> appointmentType,
  Value<String?> clientNotes,
  Value<String?> staffNotes,
  Value<String?> confirmationMethod,
  Value<DateTime?> confirmedAt,
  Value<String?> confirmedBy,
  Value<DateTime?> reminderSentAt,
  Value<DateTime?> actualStartAt,
  Value<DateTime?> actualEndAt,
  Value<String?> cancellationReason,
  Value<DateTime?> cancelledAt,
  Value<String?> cancelledBy,
  Value<double> totalPrice,
  Value<String> paymentStatus,
  Value<String?> recurringId,
  Value<String?> specialRequirements,
  Value<String?> transportation,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});
typedef $$AppointmentsTableUpdateCompanionBuilder = AppointmentsCompanion
    Function({
  Value<String> id,
  Value<String> salonId,
  Value<String> clientId,
  Value<String> staffId,
  Value<DateTime> scheduledAt,
  Value<int> durationMinutes,
  Value<String> status,
  Value<String> appointmentType,
  Value<String?> clientNotes,
  Value<String?> staffNotes,
  Value<String?> confirmationMethod,
  Value<DateTime?> confirmedAt,
  Value<String?> confirmedBy,
  Value<DateTime?> reminderSentAt,
  Value<DateTime?> actualStartAt,
  Value<DateTime?> actualEndAt,
  Value<String?> cancellationReason,
  Value<DateTime?> cancelledAt,
  Value<String?> cancelledBy,
  Value<double> totalPrice,
  Value<String> paymentStatus,
  Value<String?> recurringId,
  Value<String?> specialRequirements,
  Value<String?> transportation,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});

final class $$AppointmentsTableReferences
    extends BaseReferences<_$AppDatabase, $AppointmentsTable, Appointment> {
  $$AppointmentsTableReferences(super.$_db, super.$_table, super.$_typedResult);

  static MultiTypedResultKey<$AppointmentServicesTable,
      List<AppointmentService>> _appointmentServicesRefsTable(
          _$AppDatabase db) =>
      MultiTypedResultKey.fromTable(db.appointmentServices,
          aliasName: $_aliasNameGenerator(
              db.appointments.id, db.appointmentServices.appointmentId));

  $$AppointmentServicesTableProcessedTableManager get appointmentServicesRefs {
    final manager = $$AppointmentServicesTableTableManager(
            $_db, $_db.appointmentServices)
        .filter(
            (f) => f.appointmentId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache =
        $_typedResult.readTableOrNull(_appointmentServicesRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }
}

class $$AppointmentsTableFilterComposer
    extends Composer<_$AppDatabase, $AppointmentsTable> {
  $$AppointmentsTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get clientId => $composableBuilder(
      column: $table.clientId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get scheduledAt => $composableBuilder(
      column: $table.scheduledAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get appointmentType => $composableBuilder(
      column: $table.appointmentType,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get clientNotes => $composableBuilder(
      column: $table.clientNotes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffNotes => $composableBuilder(
      column: $table.staffNotes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get confirmationMethod => $composableBuilder(
      column: $table.confirmationMethod,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get confirmedAt => $composableBuilder(
      column: $table.confirmedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get confirmedBy => $composableBuilder(
      column: $table.confirmedBy, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get reminderSentAt => $composableBuilder(
      column: $table.reminderSentAt,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get actualStartAt => $composableBuilder(
      column: $table.actualStartAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get actualEndAt => $composableBuilder(
      column: $table.actualEndAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get cancellationReason => $composableBuilder(
      column: $table.cancellationReason,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get cancelledAt => $composableBuilder(
      column: $table.cancelledAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get cancelledBy => $composableBuilder(
      column: $table.cancelledBy, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get totalPrice => $composableBuilder(
      column: $table.totalPrice, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get paymentStatus => $composableBuilder(
      column: $table.paymentStatus, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get recurringId => $composableBuilder(
      column: $table.recurringId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get specialRequirements => $composableBuilder(
      column: $table.specialRequirements,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get transportation => $composableBuilder(
      column: $table.transportation,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnFilters(column));

  Expression<bool> appointmentServicesRefs(
      Expression<bool> Function($$AppointmentServicesTableFilterComposer f) f) {
    final $$AppointmentServicesTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.appointmentServices,
        getReferencedColumn: (t) => t.appointmentId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$AppointmentServicesTableFilterComposer(
              $db: $db,
              $table: $db.appointmentServices,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$AppointmentsTableOrderingComposer
    extends Composer<_$AppDatabase, $AppointmentsTable> {
  $$AppointmentsTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get clientId => $composableBuilder(
      column: $table.clientId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get scheduledAt => $composableBuilder(
      column: $table.scheduledAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get appointmentType => $composableBuilder(
      column: $table.appointmentType,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get clientNotes => $composableBuilder(
      column: $table.clientNotes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffNotes => $composableBuilder(
      column: $table.staffNotes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get confirmationMethod => $composableBuilder(
      column: $table.confirmationMethod,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get confirmedAt => $composableBuilder(
      column: $table.confirmedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get confirmedBy => $composableBuilder(
      column: $table.confirmedBy, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get reminderSentAt => $composableBuilder(
      column: $table.reminderSentAt,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get actualStartAt => $composableBuilder(
      column: $table.actualStartAt,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get actualEndAt => $composableBuilder(
      column: $table.actualEndAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get cancellationReason => $composableBuilder(
      column: $table.cancellationReason,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get cancelledAt => $composableBuilder(
      column: $table.cancelledAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get cancelledBy => $composableBuilder(
      column: $table.cancelledBy, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get totalPrice => $composableBuilder(
      column: $table.totalPrice, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get paymentStatus => $composableBuilder(
      column: $table.paymentStatus,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get recurringId => $composableBuilder(
      column: $table.recurringId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get specialRequirements => $composableBuilder(
      column: $table.specialRequirements,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get transportation => $composableBuilder(
      column: $table.transportation,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnOrderings(column));
}

class $$AppointmentsTableAnnotationComposer
    extends Composer<_$AppDatabase, $AppointmentsTable> {
  $$AppointmentsTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get clientId =>
      $composableBuilder(column: $table.clientId, builder: (column) => column);

  GeneratedColumn<String> get staffId =>
      $composableBuilder(column: $table.staffId, builder: (column) => column);

  GeneratedColumn<DateTime> get scheduledAt => $composableBuilder(
      column: $table.scheduledAt, builder: (column) => column);

  GeneratedColumn<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<String> get appointmentType => $composableBuilder(
      column: $table.appointmentType, builder: (column) => column);

  GeneratedColumn<String> get clientNotes => $composableBuilder(
      column: $table.clientNotes, builder: (column) => column);

  GeneratedColumn<String> get staffNotes => $composableBuilder(
      column: $table.staffNotes, builder: (column) => column);

  GeneratedColumn<String> get confirmationMethod => $composableBuilder(
      column: $table.confirmationMethod, builder: (column) => column);

  GeneratedColumn<DateTime> get confirmedAt => $composableBuilder(
      column: $table.confirmedAt, builder: (column) => column);

  GeneratedColumn<String> get confirmedBy => $composableBuilder(
      column: $table.confirmedBy, builder: (column) => column);

  GeneratedColumn<DateTime> get reminderSentAt => $composableBuilder(
      column: $table.reminderSentAt, builder: (column) => column);

  GeneratedColumn<DateTime> get actualStartAt => $composableBuilder(
      column: $table.actualStartAt, builder: (column) => column);

  GeneratedColumn<DateTime> get actualEndAt => $composableBuilder(
      column: $table.actualEndAt, builder: (column) => column);

  GeneratedColumn<String> get cancellationReason => $composableBuilder(
      column: $table.cancellationReason, builder: (column) => column);

  GeneratedColumn<DateTime> get cancelledAt => $composableBuilder(
      column: $table.cancelledAt, builder: (column) => column);

  GeneratedColumn<String> get cancelledBy => $composableBuilder(
      column: $table.cancelledBy, builder: (column) => column);

  GeneratedColumn<double> get totalPrice => $composableBuilder(
      column: $table.totalPrice, builder: (column) => column);

  GeneratedColumn<String> get paymentStatus => $composableBuilder(
      column: $table.paymentStatus, builder: (column) => column);

  GeneratedColumn<String> get recurringId => $composableBuilder(
      column: $table.recurringId, builder: (column) => column);

  GeneratedColumn<String> get specialRequirements => $composableBuilder(
      column: $table.specialRequirements, builder: (column) => column);

  GeneratedColumn<String> get transportation => $composableBuilder(
      column: $table.transportation, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get deletedAt =>
      $composableBuilder(column: $table.deletedAt, builder: (column) => column);

  Expression<T> appointmentServicesRefs<T extends Object>(
      Expression<T> Function($$AppointmentServicesTableAnnotationComposer a)
          f) {
    final $$AppointmentServicesTableAnnotationComposer composer =
        $composerBuilder(
            composer: this,
            getCurrentColumn: (t) => t.id,
            referencedTable: $db.appointmentServices,
            getReferencedColumn: (t) => t.appointmentId,
            builder: (joinBuilder,
                    {$addJoinBuilderToRootComposer,
                    $removeJoinBuilderFromRootComposer}) =>
                $$AppointmentServicesTableAnnotationComposer(
                  $db: $db,
                  $table: $db.appointmentServices,
                  $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
                  joinBuilder: joinBuilder,
                  $removeJoinBuilderFromRootComposer:
                      $removeJoinBuilderFromRootComposer,
                ));
    return f(composer);
  }
}

class $$AppointmentsTableTableManager extends RootTableManager<
    _$AppDatabase,
    $AppointmentsTable,
    Appointment,
    $$AppointmentsTableFilterComposer,
    $$AppointmentsTableOrderingComposer,
    $$AppointmentsTableAnnotationComposer,
    $$AppointmentsTableCreateCompanionBuilder,
    $$AppointmentsTableUpdateCompanionBuilder,
    (Appointment, $$AppointmentsTableReferences),
    Appointment,
    PrefetchHooks Function({bool appointmentServicesRefs})> {
  $$AppointmentsTableTableManager(_$AppDatabase db, $AppointmentsTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$AppointmentsTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$AppointmentsTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$AppointmentsTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> clientId = const Value.absent(),
            Value<String> staffId = const Value.absent(),
            Value<DateTime> scheduledAt = const Value.absent(),
            Value<int> durationMinutes = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<String> appointmentType = const Value.absent(),
            Value<String?> clientNotes = const Value.absent(),
            Value<String?> staffNotes = const Value.absent(),
            Value<String?> confirmationMethod = const Value.absent(),
            Value<DateTime?> confirmedAt = const Value.absent(),
            Value<String?> confirmedBy = const Value.absent(),
            Value<DateTime?> reminderSentAt = const Value.absent(),
            Value<DateTime?> actualStartAt = const Value.absent(),
            Value<DateTime?> actualEndAt = const Value.absent(),
            Value<String?> cancellationReason = const Value.absent(),
            Value<DateTime?> cancelledAt = const Value.absent(),
            Value<String?> cancelledBy = const Value.absent(),
            Value<double> totalPrice = const Value.absent(),
            Value<String> paymentStatus = const Value.absent(),
            Value<String?> recurringId = const Value.absent(),
            Value<String?> specialRequirements = const Value.absent(),
            Value<String?> transportation = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              AppointmentsCompanion(
            id: id,
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: scheduledAt,
            durationMinutes: durationMinutes,
            status: status,
            appointmentType: appointmentType,
            clientNotes: clientNotes,
            staffNotes: staffNotes,
            confirmationMethod: confirmationMethod,
            confirmedAt: confirmedAt,
            confirmedBy: confirmedBy,
            reminderSentAt: reminderSentAt,
            actualStartAt: actualStartAt,
            actualEndAt: actualEndAt,
            cancellationReason: cancellationReason,
            cancelledAt: cancelledAt,
            cancelledBy: cancelledBy,
            totalPrice: totalPrice,
            paymentStatus: paymentStatus,
            recurringId: recurringId,
            specialRequirements: specialRequirements,
            transportation: transportation,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String salonId,
            required String clientId,
            required String staffId,
            required DateTime scheduledAt,
            required int durationMinutes,
            Value<String> status = const Value.absent(),
            Value<String> appointmentType = const Value.absent(),
            Value<String?> clientNotes = const Value.absent(),
            Value<String?> staffNotes = const Value.absent(),
            Value<String?> confirmationMethod = const Value.absent(),
            Value<DateTime?> confirmedAt = const Value.absent(),
            Value<String?> confirmedBy = const Value.absent(),
            Value<DateTime?> reminderSentAt = const Value.absent(),
            Value<DateTime?> actualStartAt = const Value.absent(),
            Value<DateTime?> actualEndAt = const Value.absent(),
            Value<String?> cancellationReason = const Value.absent(),
            Value<DateTime?> cancelledAt = const Value.absent(),
            Value<String?> cancelledBy = const Value.absent(),
            Value<double> totalPrice = const Value.absent(),
            Value<String> paymentStatus = const Value.absent(),
            Value<String?> recurringId = const Value.absent(),
            Value<String?> specialRequirements = const Value.absent(),
            Value<String?> transportation = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              AppointmentsCompanion.insert(
            id: id,
            salonId: salonId,
            clientId: clientId,
            staffId: staffId,
            scheduledAt: scheduledAt,
            durationMinutes: durationMinutes,
            status: status,
            appointmentType: appointmentType,
            clientNotes: clientNotes,
            staffNotes: staffNotes,
            confirmationMethod: confirmationMethod,
            confirmedAt: confirmedAt,
            confirmedBy: confirmedBy,
            reminderSentAt: reminderSentAt,
            actualStartAt: actualStartAt,
            actualEndAt: actualEndAt,
            cancellationReason: cancellationReason,
            cancelledAt: cancelledAt,
            cancelledBy: cancelledBy,
            totalPrice: totalPrice,
            paymentStatus: paymentStatus,
            recurringId: recurringId,
            specialRequirements: specialRequirements,
            transportation: transportation,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$AppointmentsTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({appointmentServicesRefs = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [
                if (appointmentServicesRefs) db.appointmentServices
              ],
              addJoins: null,
              getPrefetchedDataCallback: (items) async {
                return [
                  if (appointmentServicesRefs)
                    await $_getPrefetchedData<Appointment, $AppointmentsTable,
                            AppointmentService>(
                        currentTable: table,
                        referencedTable: $$AppointmentsTableReferences
                            ._appointmentServicesRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$AppointmentsTableReferences(db, table, p0)
                                .appointmentServicesRefs,
                        referencedItemsForCurrentItem:
                            (item, referencedItems) => referencedItems
                                .where((e) => e.appointmentId == item.id),
                        typedResults: items)
                ];
              },
            );
          },
        ));
}

typedef $$AppointmentsTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $AppointmentsTable,
    Appointment,
    $$AppointmentsTableFilterComposer,
    $$AppointmentsTableOrderingComposer,
    $$AppointmentsTableAnnotationComposer,
    $$AppointmentsTableCreateCompanionBuilder,
    $$AppointmentsTableUpdateCompanionBuilder,
    (Appointment, $$AppointmentsTableReferences),
    Appointment,
    PrefetchHooks Function({bool appointmentServicesRefs})>;
typedef $$ServiceCategoriesTableCreateCompanionBuilder
    = ServiceCategoriesCompanion Function({
  required String id,
  required String name,
  Value<String?> nameEn,
  Value<String?> description,
  required String colorCode,
  Value<int> sortOrder,
  Value<String> status,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<int> rowid,
});
typedef $$ServiceCategoriesTableUpdateCompanionBuilder
    = ServiceCategoriesCompanion Function({
  Value<String> id,
  Value<String> name,
  Value<String?> nameEn,
  Value<String?> description,
  Value<String> colorCode,
  Value<int> sortOrder,
  Value<String> status,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<int> rowid,
});

final class $$ServiceCategoriesTableReferences extends BaseReferences<
    _$AppDatabase, $ServiceCategoriesTable, ServiceCategory> {
  $$ServiceCategoriesTableReferences(
      super.$_db, super.$_table, super.$_typedResult);

  static MultiTypedResultKey<$ServicesTable, List<Service>> _servicesRefsTable(
          _$AppDatabase db) =>
      MultiTypedResultKey.fromTable(db.services,
          aliasName: $_aliasNameGenerator(
              db.serviceCategories.id, db.services.categoryId));

  $$ServicesTableProcessedTableManager get servicesRefs {
    final manager = $$ServicesTableTableManager($_db, $_db.services)
        .filter((f) => f.categoryId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache = $_typedResult.readTableOrNull(_servicesRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }
}

class $$ServiceCategoriesTableFilterComposer
    extends Composer<_$AppDatabase, $ServiceCategoriesTable> {
  $$ServiceCategoriesTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get name => $composableBuilder(
      column: $table.name, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get nameEn => $composableBuilder(
      column: $table.nameEn, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get colorCode => $composableBuilder(
      column: $table.colorCode, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get sortOrder => $composableBuilder(
      column: $table.sortOrder, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  Expression<bool> servicesRefs(
      Expression<bool> Function($$ServicesTableFilterComposer f) f) {
    final $$ServicesTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.services,
        getReferencedColumn: (t) => t.categoryId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ServicesTableFilterComposer(
              $db: $db,
              $table: $db.services,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$ServiceCategoriesTableOrderingComposer
    extends Composer<_$AppDatabase, $ServiceCategoriesTable> {
  $$ServiceCategoriesTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get name => $composableBuilder(
      column: $table.name, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get nameEn => $composableBuilder(
      column: $table.nameEn, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get colorCode => $composableBuilder(
      column: $table.colorCode, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get sortOrder => $composableBuilder(
      column: $table.sortOrder, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));
}

class $$ServiceCategoriesTableAnnotationComposer
    extends Composer<_$AppDatabase, $ServiceCategoriesTable> {
  $$ServiceCategoriesTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get name =>
      $composableBuilder(column: $table.name, builder: (column) => column);

  GeneratedColumn<String> get nameEn =>
      $composableBuilder(column: $table.nameEn, builder: (column) => column);

  GeneratedColumn<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => column);

  GeneratedColumn<String> get colorCode =>
      $composableBuilder(column: $table.colorCode, builder: (column) => column);

  GeneratedColumn<int> get sortOrder =>
      $composableBuilder(column: $table.sortOrder, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  Expression<T> servicesRefs<T extends Object>(
      Expression<T> Function($$ServicesTableAnnotationComposer a) f) {
    final $$ServicesTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.services,
        getReferencedColumn: (t) => t.categoryId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ServicesTableAnnotationComposer(
              $db: $db,
              $table: $db.services,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$ServiceCategoriesTableTableManager extends RootTableManager<
    _$AppDatabase,
    $ServiceCategoriesTable,
    ServiceCategory,
    $$ServiceCategoriesTableFilterComposer,
    $$ServiceCategoriesTableOrderingComposer,
    $$ServiceCategoriesTableAnnotationComposer,
    $$ServiceCategoriesTableCreateCompanionBuilder,
    $$ServiceCategoriesTableUpdateCompanionBuilder,
    (ServiceCategory, $$ServiceCategoriesTableReferences),
    ServiceCategory,
    PrefetchHooks Function({bool servicesRefs})> {
  $$ServiceCategoriesTableTableManager(
      _$AppDatabase db, $ServiceCategoriesTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$ServiceCategoriesTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$ServiceCategoriesTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$ServiceCategoriesTableAnnotationComposer(
                  $db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> name = const Value.absent(),
            Value<String?> nameEn = const Value.absent(),
            Value<String?> description = const Value.absent(),
            Value<String> colorCode = const Value.absent(),
            Value<int> sortOrder = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              ServiceCategoriesCompanion(
            id: id,
            name: name,
            nameEn: nameEn,
            description: description,
            colorCode: colorCode,
            sortOrder: sortOrder,
            status: status,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String name,
            Value<String?> nameEn = const Value.absent(),
            Value<String?> description = const Value.absent(),
            required String colorCode,
            Value<int> sortOrder = const Value.absent(),
            Value<String> status = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<int> rowid = const Value.absent(),
          }) =>
              ServiceCategoriesCompanion.insert(
            id: id,
            name: name,
            nameEn: nameEn,
            description: description,
            colorCode: colorCode,
            sortOrder: sortOrder,
            status: status,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$ServiceCategoriesTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({servicesRefs = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [if (servicesRefs) db.services],
              addJoins: null,
              getPrefetchedDataCallback: (items) async {
                return [
                  if (servicesRefs)
                    await $_getPrefetchedData<ServiceCategory, $ServiceCategoriesTable,
                            Service>(
                        currentTable: table,
                        referencedTable: $$ServiceCategoriesTableReferences
                            ._servicesRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$ServiceCategoriesTableReferences(db, table, p0)
                                .servicesRefs,
                        referencedItemsForCurrentItem:
                            (item, referencedItems) => referencedItems
                                .where((e) => e.categoryId == item.id),
                        typedResults: items)
                ];
              },
            );
          },
        ));
}

typedef $$ServiceCategoriesTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $ServiceCategoriesTable,
    ServiceCategory,
    $$ServiceCategoriesTableFilterComposer,
    $$ServiceCategoriesTableOrderingComposer,
    $$ServiceCategoriesTableAnnotationComposer,
    $$ServiceCategoriesTableCreateCompanionBuilder,
    $$ServiceCategoriesTableUpdateCompanionBuilder,
    (ServiceCategory, $$ServiceCategoriesTableReferences),
    ServiceCategory,
    PrefetchHooks Function({bool servicesRefs})>;
typedef $$ServicesTableCreateCompanionBuilder = ServicesCompanion Function({
  required String id,
  required String categoryId,
  required String name,
  Value<String?> nameEn,
  Value<String?> description,
  required int durationMinutes,
  required double basePrice,
  Value<String> status,
  Value<String?> colorCode,
  Value<int> sortOrder,
  Value<int> skillLevel,
  Value<int> bufferTimeMinutes,
  Value<bool> onlineBookingEnabled,
  Value<bool> requiresConsultation,
  Value<String?> ageRestrictions,
  Value<String> genderRestrictions,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<int> rowid,
});
typedef $$ServicesTableUpdateCompanionBuilder = ServicesCompanion Function({
  Value<String> id,
  Value<String> categoryId,
  Value<String> name,
  Value<String?> nameEn,
  Value<String?> description,
  Value<int> durationMinutes,
  Value<double> basePrice,
  Value<String> status,
  Value<String?> colorCode,
  Value<int> sortOrder,
  Value<int> skillLevel,
  Value<int> bufferTimeMinutes,
  Value<bool> onlineBookingEnabled,
  Value<bool> requiresConsultation,
  Value<String?> ageRestrictions,
  Value<String> genderRestrictions,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<int> rowid,
});

final class $$ServicesTableReferences
    extends BaseReferences<_$AppDatabase, $ServicesTable, Service> {
  $$ServicesTableReferences(super.$_db, super.$_table, super.$_typedResult);

  static $ServiceCategoriesTable _categoryIdTable(_$AppDatabase db) =>
      db.serviceCategories.createAlias($_aliasNameGenerator(
          db.services.categoryId, db.serviceCategories.id));

  $$ServiceCategoriesTableProcessedTableManager get categoryId {
    final $_column = $_itemColumn<String>('category_id')!;

    final manager =
        $$ServiceCategoriesTableTableManager($_db, $_db.serviceCategories)
            .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_categoryIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }

  static MultiTypedResultKey<$AppointmentServicesTable,
      List<AppointmentService>> _appointmentServicesRefsTable(
          _$AppDatabase db) =>
      MultiTypedResultKey.fromTable(db.appointmentServices,
          aliasName: $_aliasNameGenerator(
              db.services.id, db.appointmentServices.serviceId));

  $$AppointmentServicesTableProcessedTableManager get appointmentServicesRefs {
    final manager = $$AppointmentServicesTableTableManager(
            $_db, $_db.appointmentServices)
        .filter((f) => f.serviceId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache =
        $_typedResult.readTableOrNull(_appointmentServicesRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }
}

class $$ServicesTableFilterComposer
    extends Composer<_$AppDatabase, $ServicesTable> {
  $$ServicesTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get name => $composableBuilder(
      column: $table.name, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get nameEn => $composableBuilder(
      column: $table.nameEn, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get basePrice => $composableBuilder(
      column: $table.basePrice, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get colorCode => $composableBuilder(
      column: $table.colorCode, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get sortOrder => $composableBuilder(
      column: $table.sortOrder, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get skillLevel => $composableBuilder(
      column: $table.skillLevel, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get bufferTimeMinutes => $composableBuilder(
      column: $table.bufferTimeMinutes,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get onlineBookingEnabled => $composableBuilder(
      column: $table.onlineBookingEnabled,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get requiresConsultation => $composableBuilder(
      column: $table.requiresConsultation,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get ageRestrictions => $composableBuilder(
      column: $table.ageRestrictions,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get genderRestrictions => $composableBuilder(
      column: $table.genderRestrictions,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  $$ServiceCategoriesTableFilterComposer get categoryId {
    final $$ServiceCategoriesTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.categoryId,
        referencedTable: $db.serviceCategories,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ServiceCategoriesTableFilterComposer(
              $db: $db,
              $table: $db.serviceCategories,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }

  Expression<bool> appointmentServicesRefs(
      Expression<bool> Function($$AppointmentServicesTableFilterComposer f) f) {
    final $$AppointmentServicesTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.appointmentServices,
        getReferencedColumn: (t) => t.serviceId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$AppointmentServicesTableFilterComposer(
              $db: $db,
              $table: $db.appointmentServices,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$ServicesTableOrderingComposer
    extends Composer<_$AppDatabase, $ServicesTable> {
  $$ServicesTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get name => $composableBuilder(
      column: $table.name, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get nameEn => $composableBuilder(
      column: $table.nameEn, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get basePrice => $composableBuilder(
      column: $table.basePrice, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get colorCode => $composableBuilder(
      column: $table.colorCode, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get sortOrder => $composableBuilder(
      column: $table.sortOrder, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get skillLevel => $composableBuilder(
      column: $table.skillLevel, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get bufferTimeMinutes => $composableBuilder(
      column: $table.bufferTimeMinutes,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get onlineBookingEnabled => $composableBuilder(
      column: $table.onlineBookingEnabled,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get requiresConsultation => $composableBuilder(
      column: $table.requiresConsultation,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get ageRestrictions => $composableBuilder(
      column: $table.ageRestrictions,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get genderRestrictions => $composableBuilder(
      column: $table.genderRestrictions,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  $$ServiceCategoriesTableOrderingComposer get categoryId {
    final $$ServiceCategoriesTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.categoryId,
        referencedTable: $db.serviceCategories,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ServiceCategoriesTableOrderingComposer(
              $db: $db,
              $table: $db.serviceCategories,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$ServicesTableAnnotationComposer
    extends Composer<_$AppDatabase, $ServicesTable> {
  $$ServicesTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get name =>
      $composableBuilder(column: $table.name, builder: (column) => column);

  GeneratedColumn<String> get nameEn =>
      $composableBuilder(column: $table.nameEn, builder: (column) => column);

  GeneratedColumn<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => column);

  GeneratedColumn<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes, builder: (column) => column);

  GeneratedColumn<double> get basePrice =>
      $composableBuilder(column: $table.basePrice, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<String> get colorCode =>
      $composableBuilder(column: $table.colorCode, builder: (column) => column);

  GeneratedColumn<int> get sortOrder =>
      $composableBuilder(column: $table.sortOrder, builder: (column) => column);

  GeneratedColumn<int> get skillLevel => $composableBuilder(
      column: $table.skillLevel, builder: (column) => column);

  GeneratedColumn<int> get bufferTimeMinutes => $composableBuilder(
      column: $table.bufferTimeMinutes, builder: (column) => column);

  GeneratedColumn<bool> get onlineBookingEnabled => $composableBuilder(
      column: $table.onlineBookingEnabled, builder: (column) => column);

  GeneratedColumn<bool> get requiresConsultation => $composableBuilder(
      column: $table.requiresConsultation, builder: (column) => column);

  GeneratedColumn<String> get ageRestrictions => $composableBuilder(
      column: $table.ageRestrictions, builder: (column) => column);

  GeneratedColumn<String> get genderRestrictions => $composableBuilder(
      column: $table.genderRestrictions, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  $$ServiceCategoriesTableAnnotationComposer get categoryId {
    final $$ServiceCategoriesTableAnnotationComposer composer =
        $composerBuilder(
            composer: this,
            getCurrentColumn: (t) => t.categoryId,
            referencedTable: $db.serviceCategories,
            getReferencedColumn: (t) => t.id,
            builder: (joinBuilder,
                    {$addJoinBuilderToRootComposer,
                    $removeJoinBuilderFromRootComposer}) =>
                $$ServiceCategoriesTableAnnotationComposer(
                  $db: $db,
                  $table: $db.serviceCategories,
                  $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
                  joinBuilder: joinBuilder,
                  $removeJoinBuilderFromRootComposer:
                      $removeJoinBuilderFromRootComposer,
                ));
    return composer;
  }

  Expression<T> appointmentServicesRefs<T extends Object>(
      Expression<T> Function($$AppointmentServicesTableAnnotationComposer a)
          f) {
    final $$AppointmentServicesTableAnnotationComposer composer =
        $composerBuilder(
            composer: this,
            getCurrentColumn: (t) => t.id,
            referencedTable: $db.appointmentServices,
            getReferencedColumn: (t) => t.serviceId,
            builder: (joinBuilder,
                    {$addJoinBuilderToRootComposer,
                    $removeJoinBuilderFromRootComposer}) =>
                $$AppointmentServicesTableAnnotationComposer(
                  $db: $db,
                  $table: $db.appointmentServices,
                  $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
                  joinBuilder: joinBuilder,
                  $removeJoinBuilderFromRootComposer:
                      $removeJoinBuilderFromRootComposer,
                ));
    return f(composer);
  }
}

class $$ServicesTableTableManager extends RootTableManager<
    _$AppDatabase,
    $ServicesTable,
    Service,
    $$ServicesTableFilterComposer,
    $$ServicesTableOrderingComposer,
    $$ServicesTableAnnotationComposer,
    $$ServicesTableCreateCompanionBuilder,
    $$ServicesTableUpdateCompanionBuilder,
    (Service, $$ServicesTableReferences),
    Service,
    PrefetchHooks Function({bool categoryId, bool appointmentServicesRefs})> {
  $$ServicesTableTableManager(_$AppDatabase db, $ServicesTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$ServicesTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$ServicesTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$ServicesTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> categoryId = const Value.absent(),
            Value<String> name = const Value.absent(),
            Value<String?> nameEn = const Value.absent(),
            Value<String?> description = const Value.absent(),
            Value<int> durationMinutes = const Value.absent(),
            Value<double> basePrice = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<String?> colorCode = const Value.absent(),
            Value<int> sortOrder = const Value.absent(),
            Value<int> skillLevel = const Value.absent(),
            Value<int> bufferTimeMinutes = const Value.absent(),
            Value<bool> onlineBookingEnabled = const Value.absent(),
            Value<bool> requiresConsultation = const Value.absent(),
            Value<String?> ageRestrictions = const Value.absent(),
            Value<String> genderRestrictions = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              ServicesCompanion(
            id: id,
            categoryId: categoryId,
            name: name,
            nameEn: nameEn,
            description: description,
            durationMinutes: durationMinutes,
            basePrice: basePrice,
            status: status,
            colorCode: colorCode,
            sortOrder: sortOrder,
            skillLevel: skillLevel,
            bufferTimeMinutes: bufferTimeMinutes,
            onlineBookingEnabled: onlineBookingEnabled,
            requiresConsultation: requiresConsultation,
            ageRestrictions: ageRestrictions,
            genderRestrictions: genderRestrictions,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String categoryId,
            required String name,
            Value<String?> nameEn = const Value.absent(),
            Value<String?> description = const Value.absent(),
            required int durationMinutes,
            required double basePrice,
            Value<String> status = const Value.absent(),
            Value<String?> colorCode = const Value.absent(),
            Value<int> sortOrder = const Value.absent(),
            Value<int> skillLevel = const Value.absent(),
            Value<int> bufferTimeMinutes = const Value.absent(),
            Value<bool> onlineBookingEnabled = const Value.absent(),
            Value<bool> requiresConsultation = const Value.absent(),
            Value<String?> ageRestrictions = const Value.absent(),
            Value<String> genderRestrictions = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<int> rowid = const Value.absent(),
          }) =>
              ServicesCompanion.insert(
            id: id,
            categoryId: categoryId,
            name: name,
            nameEn: nameEn,
            description: description,
            durationMinutes: durationMinutes,
            basePrice: basePrice,
            status: status,
            colorCode: colorCode,
            sortOrder: sortOrder,
            skillLevel: skillLevel,
            bufferTimeMinutes: bufferTimeMinutes,
            onlineBookingEnabled: onlineBookingEnabled,
            requiresConsultation: requiresConsultation,
            ageRestrictions: ageRestrictions,
            genderRestrictions: genderRestrictions,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) =>
                  (e.readTable(table), $$ServicesTableReferences(db, table, e)))
              .toList(),
          prefetchHooksCallback: (
              {categoryId = false, appointmentServicesRefs = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [
                if (appointmentServicesRefs) db.appointmentServices
              ],
              addJoins: <
                  T extends TableManagerState<
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic>>(state) {
                if (categoryId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.categoryId,
                    referencedTable:
                        $$ServicesTableReferences._categoryIdTable(db),
                    referencedColumn:
                        $$ServicesTableReferences._categoryIdTable(db).id,
                  ) as T;
                }

                return state;
              },
              getPrefetchedDataCallback: (items) async {
                return [
                  if (appointmentServicesRefs)
                    await $_getPrefetchedData<Service, $ServicesTable,
                            AppointmentService>(
                        currentTable: table,
                        referencedTable: $$ServicesTableReferences
                            ._appointmentServicesRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$ServicesTableReferences(db, table, p0)
                                .appointmentServicesRefs,
                        referencedItemsForCurrentItem:
                            (item, referencedItems) => referencedItems
                                .where((e) => e.serviceId == item.id),
                        typedResults: items)
                ];
              },
            );
          },
        ));
}

typedef $$ServicesTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $ServicesTable,
    Service,
    $$ServicesTableFilterComposer,
    $$ServicesTableOrderingComposer,
    $$ServicesTableAnnotationComposer,
    $$ServicesTableCreateCompanionBuilder,
    $$ServicesTableUpdateCompanionBuilder,
    (Service, $$ServicesTableReferences),
    Service,
    PrefetchHooks Function({bool categoryId, bool appointmentServicesRefs})>;
typedef $$AppointmentServicesTableCreateCompanionBuilder
    = AppointmentServicesCompanion Function({
  required String id,
  required String appointmentId,
  required String serviceId,
  required String staffId,
  required int durationMinutes,
  required double price,
  Value<double> discount,
  Value<String?> notes,
  Value<String> status,
  Value<int> sortOrder,
  Value<String?> productsUsed,
  Value<DateTime?> startedAt,
  Value<DateTime?> completedAt,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<int> rowid,
});
typedef $$AppointmentServicesTableUpdateCompanionBuilder
    = AppointmentServicesCompanion Function({
  Value<String> id,
  Value<String> appointmentId,
  Value<String> serviceId,
  Value<String> staffId,
  Value<int> durationMinutes,
  Value<double> price,
  Value<double> discount,
  Value<String?> notes,
  Value<String> status,
  Value<int> sortOrder,
  Value<String?> productsUsed,
  Value<DateTime?> startedAt,
  Value<DateTime?> completedAt,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<int> rowid,
});

final class $$AppointmentServicesTableReferences extends BaseReferences<
    _$AppDatabase, $AppointmentServicesTable, AppointmentService> {
  $$AppointmentServicesTableReferences(
      super.$_db, super.$_table, super.$_typedResult);

  static $AppointmentsTable _appointmentIdTable(_$AppDatabase db) =>
      db.appointments.createAlias($_aliasNameGenerator(
          db.appointmentServices.appointmentId, db.appointments.id));

  $$AppointmentsTableProcessedTableManager get appointmentId {
    final $_column = $_itemColumn<String>('appointment_id')!;

    final manager = $$AppointmentsTableTableManager($_db, $_db.appointments)
        .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_appointmentIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }

  static $ServicesTable _serviceIdTable(_$AppDatabase db) =>
      db.services.createAlias($_aliasNameGenerator(
          db.appointmentServices.serviceId, db.services.id));

  $$ServicesTableProcessedTableManager get serviceId {
    final $_column = $_itemColumn<String>('service_id')!;

    final manager = $$ServicesTableTableManager($_db, $_db.services)
        .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_serviceIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }
}

class $$AppointmentServicesTableFilterComposer
    extends Composer<_$AppDatabase, $AppointmentServicesTable> {
  $$AppointmentServicesTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get price => $composableBuilder(
      column: $table.price, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get discount => $composableBuilder(
      column: $table.discount, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get sortOrder => $composableBuilder(
      column: $table.sortOrder, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get productsUsed => $composableBuilder(
      column: $table.productsUsed, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get startedAt => $composableBuilder(
      column: $table.startedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get completedAt => $composableBuilder(
      column: $table.completedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  $$AppointmentsTableFilterComposer get appointmentId {
    final $$AppointmentsTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.appointmentId,
        referencedTable: $db.appointments,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$AppointmentsTableFilterComposer(
              $db: $db,
              $table: $db.appointments,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }

  $$ServicesTableFilterComposer get serviceId {
    final $$ServicesTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.serviceId,
        referencedTable: $db.services,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ServicesTableFilterComposer(
              $db: $db,
              $table: $db.services,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$AppointmentServicesTableOrderingComposer
    extends Composer<_$AppDatabase, $AppointmentServicesTable> {
  $$AppointmentServicesTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get price => $composableBuilder(
      column: $table.price, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get discount => $composableBuilder(
      column: $table.discount, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get sortOrder => $composableBuilder(
      column: $table.sortOrder, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get productsUsed => $composableBuilder(
      column: $table.productsUsed,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get startedAt => $composableBuilder(
      column: $table.startedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get completedAt => $composableBuilder(
      column: $table.completedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  $$AppointmentsTableOrderingComposer get appointmentId {
    final $$AppointmentsTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.appointmentId,
        referencedTable: $db.appointments,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$AppointmentsTableOrderingComposer(
              $db: $db,
              $table: $db.appointments,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }

  $$ServicesTableOrderingComposer get serviceId {
    final $$ServicesTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.serviceId,
        referencedTable: $db.services,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ServicesTableOrderingComposer(
              $db: $db,
              $table: $db.services,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$AppointmentServicesTableAnnotationComposer
    extends Composer<_$AppDatabase, $AppointmentServicesTable> {
  $$AppointmentServicesTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get staffId =>
      $composableBuilder(column: $table.staffId, builder: (column) => column);

  GeneratedColumn<int> get durationMinutes => $composableBuilder(
      column: $table.durationMinutes, builder: (column) => column);

  GeneratedColumn<double> get price =>
      $composableBuilder(column: $table.price, builder: (column) => column);

  GeneratedColumn<double> get discount =>
      $composableBuilder(column: $table.discount, builder: (column) => column);

  GeneratedColumn<String> get notes =>
      $composableBuilder(column: $table.notes, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<int> get sortOrder =>
      $composableBuilder(column: $table.sortOrder, builder: (column) => column);

  GeneratedColumn<String> get productsUsed => $composableBuilder(
      column: $table.productsUsed, builder: (column) => column);

  GeneratedColumn<DateTime> get startedAt =>
      $composableBuilder(column: $table.startedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get completedAt => $composableBuilder(
      column: $table.completedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  $$AppointmentsTableAnnotationComposer get appointmentId {
    final $$AppointmentsTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.appointmentId,
        referencedTable: $db.appointments,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$AppointmentsTableAnnotationComposer(
              $db: $db,
              $table: $db.appointments,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }

  $$ServicesTableAnnotationComposer get serviceId {
    final $$ServicesTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.serviceId,
        referencedTable: $db.services,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$ServicesTableAnnotationComposer(
              $db: $db,
              $table: $db.services,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$AppointmentServicesTableTableManager extends RootTableManager<
    _$AppDatabase,
    $AppointmentServicesTable,
    AppointmentService,
    $$AppointmentServicesTableFilterComposer,
    $$AppointmentServicesTableOrderingComposer,
    $$AppointmentServicesTableAnnotationComposer,
    $$AppointmentServicesTableCreateCompanionBuilder,
    $$AppointmentServicesTableUpdateCompanionBuilder,
    (AppointmentService, $$AppointmentServicesTableReferences),
    AppointmentService,
    PrefetchHooks Function({bool appointmentId, bool serviceId})> {
  $$AppointmentServicesTableTableManager(
      _$AppDatabase db, $AppointmentServicesTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$AppointmentServicesTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$AppointmentServicesTableOrderingComposer(
                  $db: db, $table: table),
          createComputedFieldComposer: () =>
              $$AppointmentServicesTableAnnotationComposer(
                  $db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> appointmentId = const Value.absent(),
            Value<String> serviceId = const Value.absent(),
            Value<String> staffId = const Value.absent(),
            Value<int> durationMinutes = const Value.absent(),
            Value<double> price = const Value.absent(),
            Value<double> discount = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<int> sortOrder = const Value.absent(),
            Value<String?> productsUsed = const Value.absent(),
            Value<DateTime?> startedAt = const Value.absent(),
            Value<DateTime?> completedAt = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              AppointmentServicesCompanion(
            id: id,
            appointmentId: appointmentId,
            serviceId: serviceId,
            staffId: staffId,
            durationMinutes: durationMinutes,
            price: price,
            discount: discount,
            notes: notes,
            status: status,
            sortOrder: sortOrder,
            productsUsed: productsUsed,
            startedAt: startedAt,
            completedAt: completedAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String appointmentId,
            required String serviceId,
            required String staffId,
            required int durationMinutes,
            required double price,
            Value<double> discount = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<int> sortOrder = const Value.absent(),
            Value<String?> productsUsed = const Value.absent(),
            Value<DateTime?> startedAt = const Value.absent(),
            Value<DateTime?> completedAt = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<int> rowid = const Value.absent(),
          }) =>
              AppointmentServicesCompanion.insert(
            id: id,
            appointmentId: appointmentId,
            serviceId: serviceId,
            staffId: staffId,
            durationMinutes: durationMinutes,
            price: price,
            discount: discount,
            notes: notes,
            status: status,
            sortOrder: sortOrder,
            productsUsed: productsUsed,
            startedAt: startedAt,
            completedAt: completedAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$AppointmentServicesTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({appointmentId = false, serviceId = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [],
              addJoins: <
                  T extends TableManagerState<
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic>>(state) {
                if (appointmentId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.appointmentId,
                    referencedTable: $$AppointmentServicesTableReferences
                        ._appointmentIdTable(db),
                    referencedColumn: $$AppointmentServicesTableReferences
                        ._appointmentIdTable(db)
                        .id,
                  ) as T;
                }
                if (serviceId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.serviceId,
                    referencedTable: $$AppointmentServicesTableReferences
                        ._serviceIdTable(db),
                    referencedColumn: $$AppointmentServicesTableReferences
                        ._serviceIdTable(db)
                        .id,
                  ) as T;
                }

                return state;
              },
              getPrefetchedDataCallback: (items) async {
                return [];
              },
            );
          },
        ));
}

typedef $$AppointmentServicesTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $AppointmentServicesTable,
    AppointmentService,
    $$AppointmentServicesTableFilterComposer,
    $$AppointmentServicesTableOrderingComposer,
    $$AppointmentServicesTableAnnotationComposer,
    $$AppointmentServicesTableCreateCompanionBuilder,
    $$AppointmentServicesTableUpdateCompanionBuilder,
    (AppointmentService, $$AppointmentServicesTableReferences),
    AppointmentService,
    PrefetchHooks Function({bool appointmentId, bool serviceId})>;
typedef $$InventoryTableCreateCompanionBuilder = InventoryCompanion Function({
  required String id,
  required String salonId,
  required String name,
  Value<String?> nameEn,
  Value<String?> description,
  required String category,
  Value<String?> brand,
  Value<String?> janCode,
  Value<String?> sku,
  Value<int> currentStock,
  Value<int> minStockLevel,
  Value<int?> maxStockLevel,
  Value<String> unit,
  required double costPrice,
  required double sellingPrice,
  Value<String?> location,
  Value<String?> supplier,
  Value<String> status,
  Value<bool> isTaxable,
  Value<double> taxRate,
  Value<DateTime?> expiryDate,
  Value<String?> batchNumber,
  Value<double?> weight,
  Value<String?> dimensions,
  Value<String?> imageUrls,
  Value<String?> notes,
  Value<DateTime?> lastCountedAt,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});
typedef $$InventoryTableUpdateCompanionBuilder = InventoryCompanion Function({
  Value<String> id,
  Value<String> salonId,
  Value<String> name,
  Value<String?> nameEn,
  Value<String?> description,
  Value<String> category,
  Value<String?> brand,
  Value<String?> janCode,
  Value<String?> sku,
  Value<int> currentStock,
  Value<int> minStockLevel,
  Value<int?> maxStockLevel,
  Value<String> unit,
  Value<double> costPrice,
  Value<double> sellingPrice,
  Value<String?> location,
  Value<String?> supplier,
  Value<String> status,
  Value<bool> isTaxable,
  Value<double> taxRate,
  Value<DateTime?> expiryDate,
  Value<String?> batchNumber,
  Value<double?> weight,
  Value<String?> dimensions,
  Value<String?> imageUrls,
  Value<String?> notes,
  Value<DateTime?> lastCountedAt,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});

final class $$InventoryTableReferences
    extends BaseReferences<_$AppDatabase, $InventoryTable, InventoryProduct> {
  $$InventoryTableReferences(super.$_db, super.$_table, super.$_typedResult);

  static MultiTypedResultKey<$InventoryMovementsTable, List<InventoryMovement>>
      _inventoryMovementsRefsTable(_$AppDatabase db) =>
          MultiTypedResultKey.fromTable(db.inventoryMovements,
              aliasName: $_aliasNameGenerator(
                  db.inventory.id, db.inventoryMovements.productId));

  $$InventoryMovementsTableProcessedTableManager get inventoryMovementsRefs {
    final manager = $$InventoryMovementsTableTableManager(
            $_db, $_db.inventoryMovements)
        .filter((f) => f.productId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache =
        $_typedResult.readTableOrNull(_inventoryMovementsRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }
}

class $$InventoryTableFilterComposer
    extends Composer<_$AppDatabase, $InventoryTable> {
  $$InventoryTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get name => $composableBuilder(
      column: $table.name, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get nameEn => $composableBuilder(
      column: $table.nameEn, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get category => $composableBuilder(
      column: $table.category, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get brand => $composableBuilder(
      column: $table.brand, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get janCode => $composableBuilder(
      column: $table.janCode, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get sku => $composableBuilder(
      column: $table.sku, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get currentStock => $composableBuilder(
      column: $table.currentStock, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get minStockLevel => $composableBuilder(
      column: $table.minStockLevel, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get maxStockLevel => $composableBuilder(
      column: $table.maxStockLevel, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get unit => $composableBuilder(
      column: $table.unit, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get costPrice => $composableBuilder(
      column: $table.costPrice, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get sellingPrice => $composableBuilder(
      column: $table.sellingPrice, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get location => $composableBuilder(
      column: $table.location, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get supplier => $composableBuilder(
      column: $table.supplier, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get isTaxable => $composableBuilder(
      column: $table.isTaxable, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get taxRate => $composableBuilder(
      column: $table.taxRate, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get expiryDate => $composableBuilder(
      column: $table.expiryDate, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get batchNumber => $composableBuilder(
      column: $table.batchNumber, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get weight => $composableBuilder(
      column: $table.weight, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get dimensions => $composableBuilder(
      column: $table.dimensions, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get imageUrls => $composableBuilder(
      column: $table.imageUrls, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get lastCountedAt => $composableBuilder(
      column: $table.lastCountedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnFilters(column));

  Expression<bool> inventoryMovementsRefs(
      Expression<bool> Function($$InventoryMovementsTableFilterComposer f) f) {
    final $$InventoryMovementsTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.inventoryMovements,
        getReferencedColumn: (t) => t.productId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$InventoryMovementsTableFilterComposer(
              $db: $db,
              $table: $db.inventoryMovements,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$InventoryTableOrderingComposer
    extends Composer<_$AppDatabase, $InventoryTable> {
  $$InventoryTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get name => $composableBuilder(
      column: $table.name, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get nameEn => $composableBuilder(
      column: $table.nameEn, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get category => $composableBuilder(
      column: $table.category, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get brand => $composableBuilder(
      column: $table.brand, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get janCode => $composableBuilder(
      column: $table.janCode, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get sku => $composableBuilder(
      column: $table.sku, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get currentStock => $composableBuilder(
      column: $table.currentStock,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get minStockLevel => $composableBuilder(
      column: $table.minStockLevel,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get maxStockLevel => $composableBuilder(
      column: $table.maxStockLevel,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get unit => $composableBuilder(
      column: $table.unit, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get costPrice => $composableBuilder(
      column: $table.costPrice, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get sellingPrice => $composableBuilder(
      column: $table.sellingPrice,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get location => $composableBuilder(
      column: $table.location, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get supplier => $composableBuilder(
      column: $table.supplier, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get isTaxable => $composableBuilder(
      column: $table.isTaxable, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get taxRate => $composableBuilder(
      column: $table.taxRate, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get expiryDate => $composableBuilder(
      column: $table.expiryDate, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get batchNumber => $composableBuilder(
      column: $table.batchNumber, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get weight => $composableBuilder(
      column: $table.weight, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get dimensions => $composableBuilder(
      column: $table.dimensions, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get imageUrls => $composableBuilder(
      column: $table.imageUrls, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get lastCountedAt => $composableBuilder(
      column: $table.lastCountedAt,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnOrderings(column));
}

class $$InventoryTableAnnotationComposer
    extends Composer<_$AppDatabase, $InventoryTable> {
  $$InventoryTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get name =>
      $composableBuilder(column: $table.name, builder: (column) => column);

  GeneratedColumn<String> get nameEn =>
      $composableBuilder(column: $table.nameEn, builder: (column) => column);

  GeneratedColumn<String> get description => $composableBuilder(
      column: $table.description, builder: (column) => column);

  GeneratedColumn<String> get category =>
      $composableBuilder(column: $table.category, builder: (column) => column);

  GeneratedColumn<String> get brand =>
      $composableBuilder(column: $table.brand, builder: (column) => column);

  GeneratedColumn<String> get janCode =>
      $composableBuilder(column: $table.janCode, builder: (column) => column);

  GeneratedColumn<String> get sku =>
      $composableBuilder(column: $table.sku, builder: (column) => column);

  GeneratedColumn<int> get currentStock => $composableBuilder(
      column: $table.currentStock, builder: (column) => column);

  GeneratedColumn<int> get minStockLevel => $composableBuilder(
      column: $table.minStockLevel, builder: (column) => column);

  GeneratedColumn<int> get maxStockLevel => $composableBuilder(
      column: $table.maxStockLevel, builder: (column) => column);

  GeneratedColumn<String> get unit =>
      $composableBuilder(column: $table.unit, builder: (column) => column);

  GeneratedColumn<double> get costPrice =>
      $composableBuilder(column: $table.costPrice, builder: (column) => column);

  GeneratedColumn<double> get sellingPrice => $composableBuilder(
      column: $table.sellingPrice, builder: (column) => column);

  GeneratedColumn<String> get location =>
      $composableBuilder(column: $table.location, builder: (column) => column);

  GeneratedColumn<String> get supplier =>
      $composableBuilder(column: $table.supplier, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<bool> get isTaxable =>
      $composableBuilder(column: $table.isTaxable, builder: (column) => column);

  GeneratedColumn<double> get taxRate =>
      $composableBuilder(column: $table.taxRate, builder: (column) => column);

  GeneratedColumn<DateTime> get expiryDate => $composableBuilder(
      column: $table.expiryDate, builder: (column) => column);

  GeneratedColumn<String> get batchNumber => $composableBuilder(
      column: $table.batchNumber, builder: (column) => column);

  GeneratedColumn<double> get weight =>
      $composableBuilder(column: $table.weight, builder: (column) => column);

  GeneratedColumn<String> get dimensions => $composableBuilder(
      column: $table.dimensions, builder: (column) => column);

  GeneratedColumn<String> get imageUrls =>
      $composableBuilder(column: $table.imageUrls, builder: (column) => column);

  GeneratedColumn<String> get notes =>
      $composableBuilder(column: $table.notes, builder: (column) => column);

  GeneratedColumn<DateTime> get lastCountedAt => $composableBuilder(
      column: $table.lastCountedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get deletedAt =>
      $composableBuilder(column: $table.deletedAt, builder: (column) => column);

  Expression<T> inventoryMovementsRefs<T extends Object>(
      Expression<T> Function($$InventoryMovementsTableAnnotationComposer a) f) {
    final $$InventoryMovementsTableAnnotationComposer composer =
        $composerBuilder(
            composer: this,
            getCurrentColumn: (t) => t.id,
            referencedTable: $db.inventoryMovements,
            getReferencedColumn: (t) => t.productId,
            builder: (joinBuilder,
                    {$addJoinBuilderToRootComposer,
                    $removeJoinBuilderFromRootComposer}) =>
                $$InventoryMovementsTableAnnotationComposer(
                  $db: $db,
                  $table: $db.inventoryMovements,
                  $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
                  joinBuilder: joinBuilder,
                  $removeJoinBuilderFromRootComposer:
                      $removeJoinBuilderFromRootComposer,
                ));
    return f(composer);
  }
}

class $$InventoryTableTableManager extends RootTableManager<
    _$AppDatabase,
    $InventoryTable,
    InventoryProduct,
    $$InventoryTableFilterComposer,
    $$InventoryTableOrderingComposer,
    $$InventoryTableAnnotationComposer,
    $$InventoryTableCreateCompanionBuilder,
    $$InventoryTableUpdateCompanionBuilder,
    (InventoryProduct, $$InventoryTableReferences),
    InventoryProduct,
    PrefetchHooks Function({bool inventoryMovementsRefs})> {
  $$InventoryTableTableManager(_$AppDatabase db, $InventoryTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$InventoryTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$InventoryTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$InventoryTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> name = const Value.absent(),
            Value<String?> nameEn = const Value.absent(),
            Value<String?> description = const Value.absent(),
            Value<String> category = const Value.absent(),
            Value<String?> brand = const Value.absent(),
            Value<String?> janCode = const Value.absent(),
            Value<String?> sku = const Value.absent(),
            Value<int> currentStock = const Value.absent(),
            Value<int> minStockLevel = const Value.absent(),
            Value<int?> maxStockLevel = const Value.absent(),
            Value<String> unit = const Value.absent(),
            Value<double> costPrice = const Value.absent(),
            Value<double> sellingPrice = const Value.absent(),
            Value<String?> location = const Value.absent(),
            Value<String?> supplier = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<bool> isTaxable = const Value.absent(),
            Value<double> taxRate = const Value.absent(),
            Value<DateTime?> expiryDate = const Value.absent(),
            Value<String?> batchNumber = const Value.absent(),
            Value<double?> weight = const Value.absent(),
            Value<String?> dimensions = const Value.absent(),
            Value<String?> imageUrls = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<DateTime?> lastCountedAt = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              InventoryCompanion(
            id: id,
            salonId: salonId,
            name: name,
            nameEn: nameEn,
            description: description,
            category: category,
            brand: brand,
            janCode: janCode,
            sku: sku,
            currentStock: currentStock,
            minStockLevel: minStockLevel,
            maxStockLevel: maxStockLevel,
            unit: unit,
            costPrice: costPrice,
            sellingPrice: sellingPrice,
            location: location,
            supplier: supplier,
            status: status,
            isTaxable: isTaxable,
            taxRate: taxRate,
            expiryDate: expiryDate,
            batchNumber: batchNumber,
            weight: weight,
            dimensions: dimensions,
            imageUrls: imageUrls,
            notes: notes,
            lastCountedAt: lastCountedAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String salonId,
            required String name,
            Value<String?> nameEn = const Value.absent(),
            Value<String?> description = const Value.absent(),
            required String category,
            Value<String?> brand = const Value.absent(),
            Value<String?> janCode = const Value.absent(),
            Value<String?> sku = const Value.absent(),
            Value<int> currentStock = const Value.absent(),
            Value<int> minStockLevel = const Value.absent(),
            Value<int?> maxStockLevel = const Value.absent(),
            Value<String> unit = const Value.absent(),
            required double costPrice,
            required double sellingPrice,
            Value<String?> location = const Value.absent(),
            Value<String?> supplier = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<bool> isTaxable = const Value.absent(),
            Value<double> taxRate = const Value.absent(),
            Value<DateTime?> expiryDate = const Value.absent(),
            Value<String?> batchNumber = const Value.absent(),
            Value<double?> weight = const Value.absent(),
            Value<String?> dimensions = const Value.absent(),
            Value<String?> imageUrls = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<DateTime?> lastCountedAt = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              InventoryCompanion.insert(
            id: id,
            salonId: salonId,
            name: name,
            nameEn: nameEn,
            description: description,
            category: category,
            brand: brand,
            janCode: janCode,
            sku: sku,
            currentStock: currentStock,
            minStockLevel: minStockLevel,
            maxStockLevel: maxStockLevel,
            unit: unit,
            costPrice: costPrice,
            sellingPrice: sellingPrice,
            location: location,
            supplier: supplier,
            status: status,
            isTaxable: isTaxable,
            taxRate: taxRate,
            expiryDate: expiryDate,
            batchNumber: batchNumber,
            weight: weight,
            dimensions: dimensions,
            imageUrls: imageUrls,
            notes: notes,
            lastCountedAt: lastCountedAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$InventoryTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({inventoryMovementsRefs = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [
                if (inventoryMovementsRefs) db.inventoryMovements
              ],
              addJoins: null,
              getPrefetchedDataCallback: (items) async {
                return [
                  if (inventoryMovementsRefs)
                    await $_getPrefetchedData<InventoryProduct, $InventoryTable,
                            InventoryMovement>(
                        currentTable: table,
                        referencedTable: $$InventoryTableReferences
                            ._inventoryMovementsRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$InventoryTableReferences(db, table, p0)
                                .inventoryMovementsRefs,
                        referencedItemsForCurrentItem:
                            (item, referencedItems) => referencedItems
                                .where((e) => e.productId == item.id),
                        typedResults: items)
                ];
              },
            );
          },
        ));
}

typedef $$InventoryTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $InventoryTable,
    InventoryProduct,
    $$InventoryTableFilterComposer,
    $$InventoryTableOrderingComposer,
    $$InventoryTableAnnotationComposer,
    $$InventoryTableCreateCompanionBuilder,
    $$InventoryTableUpdateCompanionBuilder,
    (InventoryProduct, $$InventoryTableReferences),
    InventoryProduct,
    PrefetchHooks Function({bool inventoryMovementsRefs})>;
typedef $$InventoryMovementsTableCreateCompanionBuilder
    = InventoryMovementsCompanion Function({
  required String id,
  required String productId,
  required String salonId,
  required String movementType,
  required int quantity,
  required int stockBefore,
  required int stockAfter,
  Value<double?> unitCost,
  Value<double?> totalValue,
  Value<String?> appointmentId,
  Value<String?> transactionId,
  required String staffId,
  Value<String?> reason,
  Value<String?> notes,
  Value<String?> batchNumber,
  Value<String?> supplier,
  Value<String?> invoiceNumber,
  required DateTime createdAt,
  Value<int> rowid,
});
typedef $$InventoryMovementsTableUpdateCompanionBuilder
    = InventoryMovementsCompanion Function({
  Value<String> id,
  Value<String> productId,
  Value<String> salonId,
  Value<String> movementType,
  Value<int> quantity,
  Value<int> stockBefore,
  Value<int> stockAfter,
  Value<double?> unitCost,
  Value<double?> totalValue,
  Value<String?> appointmentId,
  Value<String?> transactionId,
  Value<String> staffId,
  Value<String?> reason,
  Value<String?> notes,
  Value<String?> batchNumber,
  Value<String?> supplier,
  Value<String?> invoiceNumber,
  Value<DateTime> createdAt,
  Value<int> rowid,
});

final class $$InventoryMovementsTableReferences extends BaseReferences<
    _$AppDatabase, $InventoryMovementsTable, InventoryMovement> {
  $$InventoryMovementsTableReferences(
      super.$_db, super.$_table, super.$_typedResult);

  static $InventoryTable _productIdTable(_$AppDatabase db) =>
      db.inventory.createAlias($_aliasNameGenerator(
          db.inventoryMovements.productId, db.inventory.id));

  $$InventoryTableProcessedTableManager get productId {
    final $_column = $_itemColumn<String>('product_id')!;

    final manager = $$InventoryTableTableManager($_db, $_db.inventory)
        .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_productIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }
}

class $$InventoryMovementsTableFilterComposer
    extends Composer<_$AppDatabase, $InventoryMovementsTable> {
  $$InventoryMovementsTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get movementType => $composableBuilder(
      column: $table.movementType, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get quantity => $composableBuilder(
      column: $table.quantity, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get stockBefore => $composableBuilder(
      column: $table.stockBefore, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get stockAfter => $composableBuilder(
      column: $table.stockAfter, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get unitCost => $composableBuilder(
      column: $table.unitCost, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get totalValue => $composableBuilder(
      column: $table.totalValue, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get transactionId => $composableBuilder(
      column: $table.transactionId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get reason => $composableBuilder(
      column: $table.reason, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get batchNumber => $composableBuilder(
      column: $table.batchNumber, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get supplier => $composableBuilder(
      column: $table.supplier, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get invoiceNumber => $composableBuilder(
      column: $table.invoiceNumber, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  $$InventoryTableFilterComposer get productId {
    final $$InventoryTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.productId,
        referencedTable: $db.inventory,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$InventoryTableFilterComposer(
              $db: $db,
              $table: $db.inventory,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$InventoryMovementsTableOrderingComposer
    extends Composer<_$AppDatabase, $InventoryMovementsTable> {
  $$InventoryMovementsTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get movementType => $composableBuilder(
      column: $table.movementType,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get quantity => $composableBuilder(
      column: $table.quantity, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get stockBefore => $composableBuilder(
      column: $table.stockBefore, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get stockAfter => $composableBuilder(
      column: $table.stockAfter, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get unitCost => $composableBuilder(
      column: $table.unitCost, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get totalValue => $composableBuilder(
      column: $table.totalValue, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get transactionId => $composableBuilder(
      column: $table.transactionId,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get reason => $composableBuilder(
      column: $table.reason, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get batchNumber => $composableBuilder(
      column: $table.batchNumber, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get supplier => $composableBuilder(
      column: $table.supplier, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get invoiceNumber => $composableBuilder(
      column: $table.invoiceNumber,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  $$InventoryTableOrderingComposer get productId {
    final $$InventoryTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.productId,
        referencedTable: $db.inventory,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$InventoryTableOrderingComposer(
              $db: $db,
              $table: $db.inventory,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$InventoryMovementsTableAnnotationComposer
    extends Composer<_$AppDatabase, $InventoryMovementsTable> {
  $$InventoryMovementsTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get movementType => $composableBuilder(
      column: $table.movementType, builder: (column) => column);

  GeneratedColumn<int> get quantity =>
      $composableBuilder(column: $table.quantity, builder: (column) => column);

  GeneratedColumn<int> get stockBefore => $composableBuilder(
      column: $table.stockBefore, builder: (column) => column);

  GeneratedColumn<int> get stockAfter => $composableBuilder(
      column: $table.stockAfter, builder: (column) => column);

  GeneratedColumn<double> get unitCost =>
      $composableBuilder(column: $table.unitCost, builder: (column) => column);

  GeneratedColumn<double> get totalValue => $composableBuilder(
      column: $table.totalValue, builder: (column) => column);

  GeneratedColumn<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId, builder: (column) => column);

  GeneratedColumn<String> get transactionId => $composableBuilder(
      column: $table.transactionId, builder: (column) => column);

  GeneratedColumn<String> get staffId =>
      $composableBuilder(column: $table.staffId, builder: (column) => column);

  GeneratedColumn<String> get reason =>
      $composableBuilder(column: $table.reason, builder: (column) => column);

  GeneratedColumn<String> get notes =>
      $composableBuilder(column: $table.notes, builder: (column) => column);

  GeneratedColumn<String> get batchNumber => $composableBuilder(
      column: $table.batchNumber, builder: (column) => column);

  GeneratedColumn<String> get supplier =>
      $composableBuilder(column: $table.supplier, builder: (column) => column);

  GeneratedColumn<String> get invoiceNumber => $composableBuilder(
      column: $table.invoiceNumber, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  $$InventoryTableAnnotationComposer get productId {
    final $$InventoryTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.productId,
        referencedTable: $db.inventory,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$InventoryTableAnnotationComposer(
              $db: $db,
              $table: $db.inventory,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$InventoryMovementsTableTableManager extends RootTableManager<
    _$AppDatabase,
    $InventoryMovementsTable,
    InventoryMovement,
    $$InventoryMovementsTableFilterComposer,
    $$InventoryMovementsTableOrderingComposer,
    $$InventoryMovementsTableAnnotationComposer,
    $$InventoryMovementsTableCreateCompanionBuilder,
    $$InventoryMovementsTableUpdateCompanionBuilder,
    (InventoryMovement, $$InventoryMovementsTableReferences),
    InventoryMovement,
    PrefetchHooks Function({bool productId})> {
  $$InventoryMovementsTableTableManager(
      _$AppDatabase db, $InventoryMovementsTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$InventoryMovementsTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$InventoryMovementsTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$InventoryMovementsTableAnnotationComposer(
                  $db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> productId = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> movementType = const Value.absent(),
            Value<int> quantity = const Value.absent(),
            Value<int> stockBefore = const Value.absent(),
            Value<int> stockAfter = const Value.absent(),
            Value<double?> unitCost = const Value.absent(),
            Value<double?> totalValue = const Value.absent(),
            Value<String?> appointmentId = const Value.absent(),
            Value<String?> transactionId = const Value.absent(),
            Value<String> staffId = const Value.absent(),
            Value<String?> reason = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<String?> batchNumber = const Value.absent(),
            Value<String?> supplier = const Value.absent(),
            Value<String?> invoiceNumber = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              InventoryMovementsCompanion(
            id: id,
            productId: productId,
            salonId: salonId,
            movementType: movementType,
            quantity: quantity,
            stockBefore: stockBefore,
            stockAfter: stockAfter,
            unitCost: unitCost,
            totalValue: totalValue,
            appointmentId: appointmentId,
            transactionId: transactionId,
            staffId: staffId,
            reason: reason,
            notes: notes,
            batchNumber: batchNumber,
            supplier: supplier,
            invoiceNumber: invoiceNumber,
            createdAt: createdAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String productId,
            required String salonId,
            required String movementType,
            required int quantity,
            required int stockBefore,
            required int stockAfter,
            Value<double?> unitCost = const Value.absent(),
            Value<double?> totalValue = const Value.absent(),
            Value<String?> appointmentId = const Value.absent(),
            Value<String?> transactionId = const Value.absent(),
            required String staffId,
            Value<String?> reason = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<String?> batchNumber = const Value.absent(),
            Value<String?> supplier = const Value.absent(),
            Value<String?> invoiceNumber = const Value.absent(),
            required DateTime createdAt,
            Value<int> rowid = const Value.absent(),
          }) =>
              InventoryMovementsCompanion.insert(
            id: id,
            productId: productId,
            salonId: salonId,
            movementType: movementType,
            quantity: quantity,
            stockBefore: stockBefore,
            stockAfter: stockAfter,
            unitCost: unitCost,
            totalValue: totalValue,
            appointmentId: appointmentId,
            transactionId: transactionId,
            staffId: staffId,
            reason: reason,
            notes: notes,
            batchNumber: batchNumber,
            supplier: supplier,
            invoiceNumber: invoiceNumber,
            createdAt: createdAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$InventoryMovementsTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({productId = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [],
              addJoins: <
                  T extends TableManagerState<
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic>>(state) {
                if (productId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.productId,
                    referencedTable:
                        $$InventoryMovementsTableReferences._productIdTable(db),
                    referencedColumn: $$InventoryMovementsTableReferences
                        ._productIdTable(db)
                        .id,
                  ) as T;
                }

                return state;
              },
              getPrefetchedDataCallback: (items) async {
                return [];
              },
            );
          },
        ));
}

typedef $$InventoryMovementsTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $InventoryMovementsTable,
    InventoryMovement,
    $$InventoryMovementsTableFilterComposer,
    $$InventoryMovementsTableOrderingComposer,
    $$InventoryMovementsTableAnnotationComposer,
    $$InventoryMovementsTableCreateCompanionBuilder,
    $$InventoryMovementsTableUpdateCompanionBuilder,
    (InventoryMovement, $$InventoryMovementsTableReferences),
    InventoryMovement,
    PrefetchHooks Function({bool productId})>;
typedef $$PosTransactionsTableCreateCompanionBuilder = PosTransactionsCompanion
    Function({
  required String id,
  required String salonId,
  required String transactionNumber,
  Value<String?> clientId,
  Value<String?> appointmentId,
  required String staffId,
  Value<String> transactionType,
  Value<String> status,
  Value<double> subtotal,
  Value<double> discountAmount,
  Value<double> taxAmount,
  Value<double> totalAmount,
  Value<double?> tenderedAmount,
  Value<double> changeAmount,
  required String paymentMethod,
  Value<String> paymentStatus,
  Value<String?> receiptNumber,
  Value<String?> customerNotes,
  Value<String?> internalNotes,
  Value<String?> refundReason,
  Value<String?> originalTransactionId,
  Value<double> tipsAmount,
  Value<int> pointsEarned,
  Value<int> pointsRedeemed,
  required DateTime createdAt,
  Value<DateTime?> completedAt,
  required DateTime updatedAt,
  required DateTime transactionDate,
  Value<int> rowid,
});
typedef $$PosTransactionsTableUpdateCompanionBuilder = PosTransactionsCompanion
    Function({
  Value<String> id,
  Value<String> salonId,
  Value<String> transactionNumber,
  Value<String?> clientId,
  Value<String?> appointmentId,
  Value<String> staffId,
  Value<String> transactionType,
  Value<String> status,
  Value<double> subtotal,
  Value<double> discountAmount,
  Value<double> taxAmount,
  Value<double> totalAmount,
  Value<double?> tenderedAmount,
  Value<double> changeAmount,
  Value<String> paymentMethod,
  Value<String> paymentStatus,
  Value<String?> receiptNumber,
  Value<String?> customerNotes,
  Value<String?> internalNotes,
  Value<String?> refundReason,
  Value<String?> originalTransactionId,
  Value<double> tipsAmount,
  Value<int> pointsEarned,
  Value<int> pointsRedeemed,
  Value<DateTime> createdAt,
  Value<DateTime?> completedAt,
  Value<DateTime> updatedAt,
  Value<DateTime> transactionDate,
  Value<int> rowid,
});

final class $$PosTransactionsTableReferences extends BaseReferences<
    _$AppDatabase, $PosTransactionsTable, PosTransaction> {
  $$PosTransactionsTableReferences(
      super.$_db, super.$_table, super.$_typedResult);

  static MultiTypedResultKey<$PosTransactionItemsTable,
      List<PosTransactionItem>> _posTransactionItemsRefsTable(
          _$AppDatabase db) =>
      MultiTypedResultKey.fromTable(db.posTransactionItems,
          aliasName: $_aliasNameGenerator(
              db.posTransactions.id, db.posTransactionItems.transactionId));

  $$PosTransactionItemsTableProcessedTableManager get posTransactionItemsRefs {
    final manager = $$PosTransactionItemsTableTableManager(
            $_db, $_db.posTransactionItems)
        .filter(
            (f) => f.transactionId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache =
        $_typedResult.readTableOrNull(_posTransactionItemsRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }
}

class $$PosTransactionsTableFilterComposer
    extends Composer<_$AppDatabase, $PosTransactionsTable> {
  $$PosTransactionsTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get transactionNumber => $composableBuilder(
      column: $table.transactionNumber,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get clientId => $composableBuilder(
      column: $table.clientId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get transactionType => $composableBuilder(
      column: $table.transactionType,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get subtotal => $composableBuilder(
      column: $table.subtotal, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get discountAmount => $composableBuilder(
      column: $table.discountAmount,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get taxAmount => $composableBuilder(
      column: $table.taxAmount, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get totalAmount => $composableBuilder(
      column: $table.totalAmount, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get tenderedAmount => $composableBuilder(
      column: $table.tenderedAmount,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get changeAmount => $composableBuilder(
      column: $table.changeAmount, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get paymentMethod => $composableBuilder(
      column: $table.paymentMethod, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get paymentStatus => $composableBuilder(
      column: $table.paymentStatus, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get receiptNumber => $composableBuilder(
      column: $table.receiptNumber, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get customerNotes => $composableBuilder(
      column: $table.customerNotes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get internalNotes => $composableBuilder(
      column: $table.internalNotes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get refundReason => $composableBuilder(
      column: $table.refundReason, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get originalTransactionId => $composableBuilder(
      column: $table.originalTransactionId,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get tipsAmount => $composableBuilder(
      column: $table.tipsAmount, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get pointsEarned => $composableBuilder(
      column: $table.pointsEarned, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get pointsRedeemed => $composableBuilder(
      column: $table.pointsRedeemed,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get completedAt => $composableBuilder(
      column: $table.completedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get transactionDate => $composableBuilder(
      column: $table.transactionDate,
      builder: (column) => ColumnFilters(column));

  Expression<bool> posTransactionItemsRefs(
      Expression<bool> Function($$PosTransactionItemsTableFilterComposer f) f) {
    final $$PosTransactionItemsTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.posTransactionItems,
        getReferencedColumn: (t) => t.transactionId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$PosTransactionItemsTableFilterComposer(
              $db: $db,
              $table: $db.posTransactionItems,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$PosTransactionsTableOrderingComposer
    extends Composer<_$AppDatabase, $PosTransactionsTable> {
  $$PosTransactionsTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get transactionNumber => $composableBuilder(
      column: $table.transactionNumber,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get clientId => $composableBuilder(
      column: $table.clientId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get transactionType => $composableBuilder(
      column: $table.transactionType,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get subtotal => $composableBuilder(
      column: $table.subtotal, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get discountAmount => $composableBuilder(
      column: $table.discountAmount,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get taxAmount => $composableBuilder(
      column: $table.taxAmount, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get totalAmount => $composableBuilder(
      column: $table.totalAmount, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get tenderedAmount => $composableBuilder(
      column: $table.tenderedAmount,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get changeAmount => $composableBuilder(
      column: $table.changeAmount,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get paymentMethod => $composableBuilder(
      column: $table.paymentMethod,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get paymentStatus => $composableBuilder(
      column: $table.paymentStatus,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get receiptNumber => $composableBuilder(
      column: $table.receiptNumber,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get customerNotes => $composableBuilder(
      column: $table.customerNotes,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get internalNotes => $composableBuilder(
      column: $table.internalNotes,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get refundReason => $composableBuilder(
      column: $table.refundReason,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get originalTransactionId => $composableBuilder(
      column: $table.originalTransactionId,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get tipsAmount => $composableBuilder(
      column: $table.tipsAmount, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get pointsEarned => $composableBuilder(
      column: $table.pointsEarned,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get pointsRedeemed => $composableBuilder(
      column: $table.pointsRedeemed,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get completedAt => $composableBuilder(
      column: $table.completedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get transactionDate => $composableBuilder(
      column: $table.transactionDate,
      builder: (column) => ColumnOrderings(column));
}

class $$PosTransactionsTableAnnotationComposer
    extends Composer<_$AppDatabase, $PosTransactionsTable> {
  $$PosTransactionsTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get transactionNumber => $composableBuilder(
      column: $table.transactionNumber, builder: (column) => column);

  GeneratedColumn<String> get clientId =>
      $composableBuilder(column: $table.clientId, builder: (column) => column);

  GeneratedColumn<String> get appointmentId => $composableBuilder(
      column: $table.appointmentId, builder: (column) => column);

  GeneratedColumn<String> get staffId =>
      $composableBuilder(column: $table.staffId, builder: (column) => column);

  GeneratedColumn<String> get transactionType => $composableBuilder(
      column: $table.transactionType, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<double> get subtotal =>
      $composableBuilder(column: $table.subtotal, builder: (column) => column);

  GeneratedColumn<double> get discountAmount => $composableBuilder(
      column: $table.discountAmount, builder: (column) => column);

  GeneratedColumn<double> get taxAmount =>
      $composableBuilder(column: $table.taxAmount, builder: (column) => column);

  GeneratedColumn<double> get totalAmount => $composableBuilder(
      column: $table.totalAmount, builder: (column) => column);

  GeneratedColumn<double> get tenderedAmount => $composableBuilder(
      column: $table.tenderedAmount, builder: (column) => column);

  GeneratedColumn<double> get changeAmount => $composableBuilder(
      column: $table.changeAmount, builder: (column) => column);

  GeneratedColumn<String> get paymentMethod => $composableBuilder(
      column: $table.paymentMethod, builder: (column) => column);

  GeneratedColumn<String> get paymentStatus => $composableBuilder(
      column: $table.paymentStatus, builder: (column) => column);

  GeneratedColumn<String> get receiptNumber => $composableBuilder(
      column: $table.receiptNumber, builder: (column) => column);

  GeneratedColumn<String> get customerNotes => $composableBuilder(
      column: $table.customerNotes, builder: (column) => column);

  GeneratedColumn<String> get internalNotes => $composableBuilder(
      column: $table.internalNotes, builder: (column) => column);

  GeneratedColumn<String> get refundReason => $composableBuilder(
      column: $table.refundReason, builder: (column) => column);

  GeneratedColumn<String> get originalTransactionId => $composableBuilder(
      column: $table.originalTransactionId, builder: (column) => column);

  GeneratedColumn<double> get tipsAmount => $composableBuilder(
      column: $table.tipsAmount, builder: (column) => column);

  GeneratedColumn<int> get pointsEarned => $composableBuilder(
      column: $table.pointsEarned, builder: (column) => column);

  GeneratedColumn<int> get pointsRedeemed => $composableBuilder(
      column: $table.pointsRedeemed, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get completedAt => $composableBuilder(
      column: $table.completedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get transactionDate => $composableBuilder(
      column: $table.transactionDate, builder: (column) => column);

  Expression<T> posTransactionItemsRefs<T extends Object>(
      Expression<T> Function($$PosTransactionItemsTableAnnotationComposer a)
          f) {
    final $$PosTransactionItemsTableAnnotationComposer composer =
        $composerBuilder(
            composer: this,
            getCurrentColumn: (t) => t.id,
            referencedTable: $db.posTransactionItems,
            getReferencedColumn: (t) => t.transactionId,
            builder: (joinBuilder,
                    {$addJoinBuilderToRootComposer,
                    $removeJoinBuilderFromRootComposer}) =>
                $$PosTransactionItemsTableAnnotationComposer(
                  $db: $db,
                  $table: $db.posTransactionItems,
                  $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
                  joinBuilder: joinBuilder,
                  $removeJoinBuilderFromRootComposer:
                      $removeJoinBuilderFromRootComposer,
                ));
    return f(composer);
  }
}

class $$PosTransactionsTableTableManager extends RootTableManager<
    _$AppDatabase,
    $PosTransactionsTable,
    PosTransaction,
    $$PosTransactionsTableFilterComposer,
    $$PosTransactionsTableOrderingComposer,
    $$PosTransactionsTableAnnotationComposer,
    $$PosTransactionsTableCreateCompanionBuilder,
    $$PosTransactionsTableUpdateCompanionBuilder,
    (PosTransaction, $$PosTransactionsTableReferences),
    PosTransaction,
    PrefetchHooks Function({bool posTransactionItemsRefs})> {
  $$PosTransactionsTableTableManager(
      _$AppDatabase db, $PosTransactionsTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$PosTransactionsTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$PosTransactionsTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$PosTransactionsTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> transactionNumber = const Value.absent(),
            Value<String?> clientId = const Value.absent(),
            Value<String?> appointmentId = const Value.absent(),
            Value<String> staffId = const Value.absent(),
            Value<String> transactionType = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<double> subtotal = const Value.absent(),
            Value<double> discountAmount = const Value.absent(),
            Value<double> taxAmount = const Value.absent(),
            Value<double> totalAmount = const Value.absent(),
            Value<double?> tenderedAmount = const Value.absent(),
            Value<double> changeAmount = const Value.absent(),
            Value<String> paymentMethod = const Value.absent(),
            Value<String> paymentStatus = const Value.absent(),
            Value<String?> receiptNumber = const Value.absent(),
            Value<String?> customerNotes = const Value.absent(),
            Value<String?> internalNotes = const Value.absent(),
            Value<String?> refundReason = const Value.absent(),
            Value<String?> originalTransactionId = const Value.absent(),
            Value<double> tipsAmount = const Value.absent(),
            Value<int> pointsEarned = const Value.absent(),
            Value<int> pointsRedeemed = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime?> completedAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<DateTime> transactionDate = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              PosTransactionsCompanion(
            id: id,
            salonId: salonId,
            transactionNumber: transactionNumber,
            clientId: clientId,
            appointmentId: appointmentId,
            staffId: staffId,
            transactionType: transactionType,
            status: status,
            subtotal: subtotal,
            discountAmount: discountAmount,
            taxAmount: taxAmount,
            totalAmount: totalAmount,
            tenderedAmount: tenderedAmount,
            changeAmount: changeAmount,
            paymentMethod: paymentMethod,
            paymentStatus: paymentStatus,
            receiptNumber: receiptNumber,
            customerNotes: customerNotes,
            internalNotes: internalNotes,
            refundReason: refundReason,
            originalTransactionId: originalTransactionId,
            tipsAmount: tipsAmount,
            pointsEarned: pointsEarned,
            pointsRedeemed: pointsRedeemed,
            createdAt: createdAt,
            completedAt: completedAt,
            updatedAt: updatedAt,
            transactionDate: transactionDate,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String salonId,
            required String transactionNumber,
            Value<String?> clientId = const Value.absent(),
            Value<String?> appointmentId = const Value.absent(),
            required String staffId,
            Value<String> transactionType = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<double> subtotal = const Value.absent(),
            Value<double> discountAmount = const Value.absent(),
            Value<double> taxAmount = const Value.absent(),
            Value<double> totalAmount = const Value.absent(),
            Value<double?> tenderedAmount = const Value.absent(),
            Value<double> changeAmount = const Value.absent(),
            required String paymentMethod,
            Value<String> paymentStatus = const Value.absent(),
            Value<String?> receiptNumber = const Value.absent(),
            Value<String?> customerNotes = const Value.absent(),
            Value<String?> internalNotes = const Value.absent(),
            Value<String?> refundReason = const Value.absent(),
            Value<String?> originalTransactionId = const Value.absent(),
            Value<double> tipsAmount = const Value.absent(),
            Value<int> pointsEarned = const Value.absent(),
            Value<int> pointsRedeemed = const Value.absent(),
            required DateTime createdAt,
            Value<DateTime?> completedAt = const Value.absent(),
            required DateTime updatedAt,
            required DateTime transactionDate,
            Value<int> rowid = const Value.absent(),
          }) =>
              PosTransactionsCompanion.insert(
            id: id,
            salonId: salonId,
            transactionNumber: transactionNumber,
            clientId: clientId,
            appointmentId: appointmentId,
            staffId: staffId,
            transactionType: transactionType,
            status: status,
            subtotal: subtotal,
            discountAmount: discountAmount,
            taxAmount: taxAmount,
            totalAmount: totalAmount,
            tenderedAmount: tenderedAmount,
            changeAmount: changeAmount,
            paymentMethod: paymentMethod,
            paymentStatus: paymentStatus,
            receiptNumber: receiptNumber,
            customerNotes: customerNotes,
            internalNotes: internalNotes,
            refundReason: refundReason,
            originalTransactionId: originalTransactionId,
            tipsAmount: tipsAmount,
            pointsEarned: pointsEarned,
            pointsRedeemed: pointsRedeemed,
            createdAt: createdAt,
            completedAt: completedAt,
            updatedAt: updatedAt,
            transactionDate: transactionDate,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$PosTransactionsTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({posTransactionItemsRefs = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [
                if (posTransactionItemsRefs) db.posTransactionItems
              ],
              addJoins: null,
              getPrefetchedDataCallback: (items) async {
                return [
                  if (posTransactionItemsRefs)
                    await $_getPrefetchedData<PosTransaction,
                            $PosTransactionsTable, PosTransactionItem>(
                        currentTable: table,
                        referencedTable: $$PosTransactionsTableReferences
                            ._posTransactionItemsRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$PosTransactionsTableReferences(db, table, p0)
                                .posTransactionItemsRefs,
                        referencedItemsForCurrentItem:
                            (item, referencedItems) => referencedItems
                                .where((e) => e.transactionId == item.id),
                        typedResults: items)
                ];
              },
            );
          },
        ));
}

typedef $$PosTransactionsTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $PosTransactionsTable,
    PosTransaction,
    $$PosTransactionsTableFilterComposer,
    $$PosTransactionsTableOrderingComposer,
    $$PosTransactionsTableAnnotationComposer,
    $$PosTransactionsTableCreateCompanionBuilder,
    $$PosTransactionsTableUpdateCompanionBuilder,
    (PosTransaction, $$PosTransactionsTableReferences),
    PosTransaction,
    PrefetchHooks Function({bool posTransactionItemsRefs})>;
typedef $$PosTransactionItemsTableCreateCompanionBuilder
    = PosTransactionItemsCompanion Function({
  required String id,
  required String transactionId,
  required String itemType,
  Value<String?> serviceId,
  Value<String?> productId,
  Value<String?> staffId,
  required String itemName,
  Value<String?> category,
  Value<int> quantity,
  required double unitPrice,
  Value<double> unitDiscount,
  required double lineSubtotal,
  Value<double> taxRate,
  required double lineTax,
  required double lineTotal,
  Value<double> commissionRate,
  Value<double> commissionAmount,
  Value<int?> serviceDuration,
  Value<String?> notes,
  required DateTime createdAt,
  Value<int> rowid,
});
typedef $$PosTransactionItemsTableUpdateCompanionBuilder
    = PosTransactionItemsCompanion Function({
  Value<String> id,
  Value<String> transactionId,
  Value<String> itemType,
  Value<String?> serviceId,
  Value<String?> productId,
  Value<String?> staffId,
  Value<String> itemName,
  Value<String?> category,
  Value<int> quantity,
  Value<double> unitPrice,
  Value<double> unitDiscount,
  Value<double> lineSubtotal,
  Value<double> taxRate,
  Value<double> lineTax,
  Value<double> lineTotal,
  Value<double> commissionRate,
  Value<double> commissionAmount,
  Value<int?> serviceDuration,
  Value<String?> notes,
  Value<DateTime> createdAt,
  Value<int> rowid,
});

final class $$PosTransactionItemsTableReferences extends BaseReferences<
    _$AppDatabase, $PosTransactionItemsTable, PosTransactionItem> {
  $$PosTransactionItemsTableReferences(
      super.$_db, super.$_table, super.$_typedResult);

  static $PosTransactionsTable _transactionIdTable(_$AppDatabase db) =>
      db.posTransactions.createAlias($_aliasNameGenerator(
          db.posTransactionItems.transactionId, db.posTransactions.id));

  $$PosTransactionsTableProcessedTableManager get transactionId {
    final $_column = $_itemColumn<String>('transaction_id')!;

    final manager =
        $$PosTransactionsTableTableManager($_db, $_db.posTransactions)
            .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_transactionIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }
}

class $$PosTransactionItemsTableFilterComposer
    extends Composer<_$AppDatabase, $PosTransactionItemsTable> {
  $$PosTransactionItemsTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get itemType => $composableBuilder(
      column: $table.itemType, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get serviceId => $composableBuilder(
      column: $table.serviceId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get productId => $composableBuilder(
      column: $table.productId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get itemName => $composableBuilder(
      column: $table.itemName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get category => $composableBuilder(
      column: $table.category, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get quantity => $composableBuilder(
      column: $table.quantity, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get unitPrice => $composableBuilder(
      column: $table.unitPrice, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get unitDiscount => $composableBuilder(
      column: $table.unitDiscount, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get lineSubtotal => $composableBuilder(
      column: $table.lineSubtotal, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get taxRate => $composableBuilder(
      column: $table.taxRate, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get lineTax => $composableBuilder(
      column: $table.lineTax, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get lineTotal => $composableBuilder(
      column: $table.lineTotal, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get commissionRate => $composableBuilder(
      column: $table.commissionRate,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get commissionAmount => $composableBuilder(
      column: $table.commissionAmount,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get serviceDuration => $composableBuilder(
      column: $table.serviceDuration,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  $$PosTransactionsTableFilterComposer get transactionId {
    final $$PosTransactionsTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.transactionId,
        referencedTable: $db.posTransactions,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$PosTransactionsTableFilterComposer(
              $db: $db,
              $table: $db.posTransactions,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$PosTransactionItemsTableOrderingComposer
    extends Composer<_$AppDatabase, $PosTransactionItemsTable> {
  $$PosTransactionItemsTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get itemType => $composableBuilder(
      column: $table.itemType, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get serviceId => $composableBuilder(
      column: $table.serviceId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get productId => $composableBuilder(
      column: $table.productId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffId => $composableBuilder(
      column: $table.staffId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get itemName => $composableBuilder(
      column: $table.itemName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get category => $composableBuilder(
      column: $table.category, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get quantity => $composableBuilder(
      column: $table.quantity, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get unitPrice => $composableBuilder(
      column: $table.unitPrice, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get unitDiscount => $composableBuilder(
      column: $table.unitDiscount,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get lineSubtotal => $composableBuilder(
      column: $table.lineSubtotal,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get taxRate => $composableBuilder(
      column: $table.taxRate, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get lineTax => $composableBuilder(
      column: $table.lineTax, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get lineTotal => $composableBuilder(
      column: $table.lineTotal, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get commissionRate => $composableBuilder(
      column: $table.commissionRate,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get commissionAmount => $composableBuilder(
      column: $table.commissionAmount,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get serviceDuration => $composableBuilder(
      column: $table.serviceDuration,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  $$PosTransactionsTableOrderingComposer get transactionId {
    final $$PosTransactionsTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.transactionId,
        referencedTable: $db.posTransactions,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$PosTransactionsTableOrderingComposer(
              $db: $db,
              $table: $db.posTransactions,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$PosTransactionItemsTableAnnotationComposer
    extends Composer<_$AppDatabase, $PosTransactionItemsTable> {
  $$PosTransactionItemsTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get itemType =>
      $composableBuilder(column: $table.itemType, builder: (column) => column);

  GeneratedColumn<String> get serviceId =>
      $composableBuilder(column: $table.serviceId, builder: (column) => column);

  GeneratedColumn<String> get productId =>
      $composableBuilder(column: $table.productId, builder: (column) => column);

  GeneratedColumn<String> get staffId =>
      $composableBuilder(column: $table.staffId, builder: (column) => column);

  GeneratedColumn<String> get itemName =>
      $composableBuilder(column: $table.itemName, builder: (column) => column);

  GeneratedColumn<String> get category =>
      $composableBuilder(column: $table.category, builder: (column) => column);

  GeneratedColumn<int> get quantity =>
      $composableBuilder(column: $table.quantity, builder: (column) => column);

  GeneratedColumn<double> get unitPrice =>
      $composableBuilder(column: $table.unitPrice, builder: (column) => column);

  GeneratedColumn<double> get unitDiscount => $composableBuilder(
      column: $table.unitDiscount, builder: (column) => column);

  GeneratedColumn<double> get lineSubtotal => $composableBuilder(
      column: $table.lineSubtotal, builder: (column) => column);

  GeneratedColumn<double> get taxRate =>
      $composableBuilder(column: $table.taxRate, builder: (column) => column);

  GeneratedColumn<double> get lineTax =>
      $composableBuilder(column: $table.lineTax, builder: (column) => column);

  GeneratedColumn<double> get lineTotal =>
      $composableBuilder(column: $table.lineTotal, builder: (column) => column);

  GeneratedColumn<double> get commissionRate => $composableBuilder(
      column: $table.commissionRate, builder: (column) => column);

  GeneratedColumn<double> get commissionAmount => $composableBuilder(
      column: $table.commissionAmount, builder: (column) => column);

  GeneratedColumn<int> get serviceDuration => $composableBuilder(
      column: $table.serviceDuration, builder: (column) => column);

  GeneratedColumn<String> get notes =>
      $composableBuilder(column: $table.notes, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  $$PosTransactionsTableAnnotationComposer get transactionId {
    final $$PosTransactionsTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.transactionId,
        referencedTable: $db.posTransactions,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$PosTransactionsTableAnnotationComposer(
              $db: $db,
              $table: $db.posTransactions,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$PosTransactionItemsTableTableManager extends RootTableManager<
    _$AppDatabase,
    $PosTransactionItemsTable,
    PosTransactionItem,
    $$PosTransactionItemsTableFilterComposer,
    $$PosTransactionItemsTableOrderingComposer,
    $$PosTransactionItemsTableAnnotationComposer,
    $$PosTransactionItemsTableCreateCompanionBuilder,
    $$PosTransactionItemsTableUpdateCompanionBuilder,
    (PosTransactionItem, $$PosTransactionItemsTableReferences),
    PosTransactionItem,
    PrefetchHooks Function({bool transactionId})> {
  $$PosTransactionItemsTableTableManager(
      _$AppDatabase db, $PosTransactionItemsTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$PosTransactionItemsTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$PosTransactionItemsTableOrderingComposer(
                  $db: db, $table: table),
          createComputedFieldComposer: () =>
              $$PosTransactionItemsTableAnnotationComposer(
                  $db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> transactionId = const Value.absent(),
            Value<String> itemType = const Value.absent(),
            Value<String?> serviceId = const Value.absent(),
            Value<String?> productId = const Value.absent(),
            Value<String?> staffId = const Value.absent(),
            Value<String> itemName = const Value.absent(),
            Value<String?> category = const Value.absent(),
            Value<int> quantity = const Value.absent(),
            Value<double> unitPrice = const Value.absent(),
            Value<double> unitDiscount = const Value.absent(),
            Value<double> lineSubtotal = const Value.absent(),
            Value<double> taxRate = const Value.absent(),
            Value<double> lineTax = const Value.absent(),
            Value<double> lineTotal = const Value.absent(),
            Value<double> commissionRate = const Value.absent(),
            Value<double> commissionAmount = const Value.absent(),
            Value<int?> serviceDuration = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              PosTransactionItemsCompanion(
            id: id,
            transactionId: transactionId,
            itemType: itemType,
            serviceId: serviceId,
            productId: productId,
            staffId: staffId,
            itemName: itemName,
            category: category,
            quantity: quantity,
            unitPrice: unitPrice,
            unitDiscount: unitDiscount,
            lineSubtotal: lineSubtotal,
            taxRate: taxRate,
            lineTax: lineTax,
            lineTotal: lineTotal,
            commissionRate: commissionRate,
            commissionAmount: commissionAmount,
            serviceDuration: serviceDuration,
            notes: notes,
            createdAt: createdAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String transactionId,
            required String itemType,
            Value<String?> serviceId = const Value.absent(),
            Value<String?> productId = const Value.absent(),
            Value<String?> staffId = const Value.absent(),
            required String itemName,
            Value<String?> category = const Value.absent(),
            Value<int> quantity = const Value.absent(),
            required double unitPrice,
            Value<double> unitDiscount = const Value.absent(),
            required double lineSubtotal,
            Value<double> taxRate = const Value.absent(),
            required double lineTax,
            required double lineTotal,
            Value<double> commissionRate = const Value.absent(),
            Value<double> commissionAmount = const Value.absent(),
            Value<int?> serviceDuration = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            required DateTime createdAt,
            Value<int> rowid = const Value.absent(),
          }) =>
              PosTransactionItemsCompanion.insert(
            id: id,
            transactionId: transactionId,
            itemType: itemType,
            serviceId: serviceId,
            productId: productId,
            staffId: staffId,
            itemName: itemName,
            category: category,
            quantity: quantity,
            unitPrice: unitPrice,
            unitDiscount: unitDiscount,
            lineSubtotal: lineSubtotal,
            taxRate: taxRate,
            lineTax: lineTax,
            lineTotal: lineTotal,
            commissionRate: commissionRate,
            commissionAmount: commissionAmount,
            serviceDuration: serviceDuration,
            notes: notes,
            createdAt: createdAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$PosTransactionItemsTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({transactionId = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [],
              addJoins: <
                  T extends TableManagerState<
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic>>(state) {
                if (transactionId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.transactionId,
                    referencedTable: $$PosTransactionItemsTableReferences
                        ._transactionIdTable(db),
                    referencedColumn: $$PosTransactionItemsTableReferences
                        ._transactionIdTable(db)
                        .id,
                  ) as T;
                }

                return state;
              },
              getPrefetchedDataCallback: (items) async {
                return [];
              },
            );
          },
        ));
}

typedef $$PosTransactionItemsTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $PosTransactionItemsTable,
    PosTransactionItem,
    $$PosTransactionItemsTableFilterComposer,
    $$PosTransactionItemsTableOrderingComposer,
    $$PosTransactionItemsTableAnnotationComposer,
    $$PosTransactionItemsTableCreateCompanionBuilder,
    $$PosTransactionItemsTableUpdateCompanionBuilder,
    (PosTransactionItem, $$PosTransactionItemsTableReferences),
    PosTransactionItem,
    PrefetchHooks Function({bool transactionId})>;
typedef $$StaffTableCreateCompanionBuilder = StaffCompanion Function({
  required String id,
  required String salonId,
  required String employeeId,
  required String familyName,
  required String givenName,
  required String familyNameFurigana,
  required String givenNameFurigana,
  required String displayName,
  Value<String?> phoneNumber,
  Value<String?> email,
  Value<DateTime?> birthDate,
  Value<String?> gender,
  Value<String?> address,
  Value<String?> postalCode,
  Value<String?> emergencyContactName,
  Value<String?> emergencyContactPhone,
  required String position,
  required String department,
  required String employmentStatus,
  Value<String> staffLevel,
  required DateTime hireDate,
  Value<double?> hourlyRate,
  Value<double?> monthlySalary,
  Value<double> commissionRate,
  Value<String?> skills,
  Value<String?> availableServices,
  Value<String?> photoUrl,
  Value<String?> bio,
  Value<String> workStatus,
  Value<String?> loginPin,
  Value<String?> permissions,
  Value<String> preferredLanguage,
  Value<String?> notificationSettings,
  Value<String?> performanceNotes,
  Value<DateTime?> lastLoginAt,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});
typedef $$StaffTableUpdateCompanionBuilder = StaffCompanion Function({
  Value<String> id,
  Value<String> salonId,
  Value<String> employeeId,
  Value<String> familyName,
  Value<String> givenName,
  Value<String> familyNameFurigana,
  Value<String> givenNameFurigana,
  Value<String> displayName,
  Value<String?> phoneNumber,
  Value<String?> email,
  Value<DateTime?> birthDate,
  Value<String?> gender,
  Value<String?> address,
  Value<String?> postalCode,
  Value<String?> emergencyContactName,
  Value<String?> emergencyContactPhone,
  Value<String> position,
  Value<String> department,
  Value<String> employmentStatus,
  Value<String> staffLevel,
  Value<DateTime> hireDate,
  Value<double?> hourlyRate,
  Value<double?> monthlySalary,
  Value<double> commissionRate,
  Value<String?> skills,
  Value<String?> availableServices,
  Value<String?> photoUrl,
  Value<String?> bio,
  Value<String> workStatus,
  Value<String?> loginPin,
  Value<String?> permissions,
  Value<String> preferredLanguage,
  Value<String?> notificationSettings,
  Value<String?> performanceNotes,
  Value<DateTime?> lastLoginAt,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<DateTime?> deletedAt,
  Value<int> rowid,
});

final class $$StaffTableReferences
    extends BaseReferences<_$AppDatabase, $StaffTable, StaffMember> {
  $$StaffTableReferences(super.$_db, super.$_table, super.$_typedResult);

  static MultiTypedResultKey<$StaffSchedulesTable, List<StaffSchedule>>
      _staffSchedulesRefsTable(_$AppDatabase db) =>
          MultiTypedResultKey.fromTable(db.staffSchedules,
              aliasName:
                  $_aliasNameGenerator(db.staff.id, db.staffSchedules.staffId));

  $$StaffSchedulesTableProcessedTableManager get staffSchedulesRefs {
    final manager = $$StaffSchedulesTableTableManager($_db, $_db.staffSchedules)
        .filter((f) => f.staffId.id.sqlEquals($_itemColumn<String>('id')!));

    final cache = $_typedResult.readTableOrNull(_staffSchedulesRefsTable($_db));
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: cache));
  }
}

class $$StaffTableFilterComposer extends Composer<_$AppDatabase, $StaffTable> {
  $$StaffTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get employeeId => $composableBuilder(
      column: $table.employeeId, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get familyName => $composableBuilder(
      column: $table.familyName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get givenName => $composableBuilder(
      column: $table.givenName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get familyNameFurigana => $composableBuilder(
      column: $table.familyNameFurigana,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get givenNameFurigana => $composableBuilder(
      column: $table.givenNameFurigana,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get displayName => $composableBuilder(
      column: $table.displayName, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get phoneNumber => $composableBuilder(
      column: $table.phoneNumber, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get email => $composableBuilder(
      column: $table.email, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get birthDate => $composableBuilder(
      column: $table.birthDate, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get gender => $composableBuilder(
      column: $table.gender, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get address => $composableBuilder(
      column: $table.address, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get postalCode => $composableBuilder(
      column: $table.postalCode, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get emergencyContactName => $composableBuilder(
      column: $table.emergencyContactName,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get emergencyContactPhone => $composableBuilder(
      column: $table.emergencyContactPhone,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get position => $composableBuilder(
      column: $table.position, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get department => $composableBuilder(
      column: $table.department, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get employmentStatus => $composableBuilder(
      column: $table.employmentStatus,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get staffLevel => $composableBuilder(
      column: $table.staffLevel, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get hireDate => $composableBuilder(
      column: $table.hireDate, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get hourlyRate => $composableBuilder(
      column: $table.hourlyRate, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get monthlySalary => $composableBuilder(
      column: $table.monthlySalary, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get commissionRate => $composableBuilder(
      column: $table.commissionRate,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get skills => $composableBuilder(
      column: $table.skills, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get availableServices => $composableBuilder(
      column: $table.availableServices,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get photoUrl => $composableBuilder(
      column: $table.photoUrl, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get bio => $composableBuilder(
      column: $table.bio, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get workStatus => $composableBuilder(
      column: $table.workStatus, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get loginPin => $composableBuilder(
      column: $table.loginPin, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get permissions => $composableBuilder(
      column: $table.permissions, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get preferredLanguage => $composableBuilder(
      column: $table.preferredLanguage,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get notificationSettings => $composableBuilder(
      column: $table.notificationSettings,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get performanceNotes => $composableBuilder(
      column: $table.performanceNotes,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get lastLoginAt => $composableBuilder(
      column: $table.lastLoginAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnFilters(column));

  Expression<bool> staffSchedulesRefs(
      Expression<bool> Function($$StaffSchedulesTableFilterComposer f) f) {
    final $$StaffSchedulesTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.staffSchedules,
        getReferencedColumn: (t) => t.staffId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$StaffSchedulesTableFilterComposer(
              $db: $db,
              $table: $db.staffSchedules,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$StaffTableOrderingComposer
    extends Composer<_$AppDatabase, $StaffTable> {
  $$StaffTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get employeeId => $composableBuilder(
      column: $table.employeeId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get familyName => $composableBuilder(
      column: $table.familyName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get givenName => $composableBuilder(
      column: $table.givenName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get familyNameFurigana => $composableBuilder(
      column: $table.familyNameFurigana,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get givenNameFurigana => $composableBuilder(
      column: $table.givenNameFurigana,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get displayName => $composableBuilder(
      column: $table.displayName, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get phoneNumber => $composableBuilder(
      column: $table.phoneNumber, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get email => $composableBuilder(
      column: $table.email, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get birthDate => $composableBuilder(
      column: $table.birthDate, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get gender => $composableBuilder(
      column: $table.gender, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get address => $composableBuilder(
      column: $table.address, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get postalCode => $composableBuilder(
      column: $table.postalCode, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get emergencyContactName => $composableBuilder(
      column: $table.emergencyContactName,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get emergencyContactPhone => $composableBuilder(
      column: $table.emergencyContactPhone,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get position => $composableBuilder(
      column: $table.position, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get department => $composableBuilder(
      column: $table.department, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get employmentStatus => $composableBuilder(
      column: $table.employmentStatus,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get staffLevel => $composableBuilder(
      column: $table.staffLevel, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get hireDate => $composableBuilder(
      column: $table.hireDate, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get hourlyRate => $composableBuilder(
      column: $table.hourlyRate, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get monthlySalary => $composableBuilder(
      column: $table.monthlySalary,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get commissionRate => $composableBuilder(
      column: $table.commissionRate,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get skills => $composableBuilder(
      column: $table.skills, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get availableServices => $composableBuilder(
      column: $table.availableServices,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get photoUrl => $composableBuilder(
      column: $table.photoUrl, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get bio => $composableBuilder(
      column: $table.bio, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get workStatus => $composableBuilder(
      column: $table.workStatus, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get loginPin => $composableBuilder(
      column: $table.loginPin, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get permissions => $composableBuilder(
      column: $table.permissions, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get preferredLanguage => $composableBuilder(
      column: $table.preferredLanguage,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get notificationSettings => $composableBuilder(
      column: $table.notificationSettings,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get performanceNotes => $composableBuilder(
      column: $table.performanceNotes,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get lastLoginAt => $composableBuilder(
      column: $table.lastLoginAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get deletedAt => $composableBuilder(
      column: $table.deletedAt, builder: (column) => ColumnOrderings(column));
}

class $$StaffTableAnnotationComposer
    extends Composer<_$AppDatabase, $StaffTable> {
  $$StaffTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<String> get employeeId => $composableBuilder(
      column: $table.employeeId, builder: (column) => column);

  GeneratedColumn<String> get familyName => $composableBuilder(
      column: $table.familyName, builder: (column) => column);

  GeneratedColumn<String> get givenName =>
      $composableBuilder(column: $table.givenName, builder: (column) => column);

  GeneratedColumn<String> get familyNameFurigana => $composableBuilder(
      column: $table.familyNameFurigana, builder: (column) => column);

  GeneratedColumn<String> get givenNameFurigana => $composableBuilder(
      column: $table.givenNameFurigana, builder: (column) => column);

  GeneratedColumn<String> get displayName => $composableBuilder(
      column: $table.displayName, builder: (column) => column);

  GeneratedColumn<String> get phoneNumber => $composableBuilder(
      column: $table.phoneNumber, builder: (column) => column);

  GeneratedColumn<String> get email =>
      $composableBuilder(column: $table.email, builder: (column) => column);

  GeneratedColumn<DateTime> get birthDate =>
      $composableBuilder(column: $table.birthDate, builder: (column) => column);

  GeneratedColumn<String> get gender =>
      $composableBuilder(column: $table.gender, builder: (column) => column);

  GeneratedColumn<String> get address =>
      $composableBuilder(column: $table.address, builder: (column) => column);

  GeneratedColumn<String> get postalCode => $composableBuilder(
      column: $table.postalCode, builder: (column) => column);

  GeneratedColumn<String> get emergencyContactName => $composableBuilder(
      column: $table.emergencyContactName, builder: (column) => column);

  GeneratedColumn<String> get emergencyContactPhone => $composableBuilder(
      column: $table.emergencyContactPhone, builder: (column) => column);

  GeneratedColumn<String> get position =>
      $composableBuilder(column: $table.position, builder: (column) => column);

  GeneratedColumn<String> get department => $composableBuilder(
      column: $table.department, builder: (column) => column);

  GeneratedColumn<String> get employmentStatus => $composableBuilder(
      column: $table.employmentStatus, builder: (column) => column);

  GeneratedColumn<String> get staffLevel => $composableBuilder(
      column: $table.staffLevel, builder: (column) => column);

  GeneratedColumn<DateTime> get hireDate =>
      $composableBuilder(column: $table.hireDate, builder: (column) => column);

  GeneratedColumn<double> get hourlyRate => $composableBuilder(
      column: $table.hourlyRate, builder: (column) => column);

  GeneratedColumn<double> get monthlySalary => $composableBuilder(
      column: $table.monthlySalary, builder: (column) => column);

  GeneratedColumn<double> get commissionRate => $composableBuilder(
      column: $table.commissionRate, builder: (column) => column);

  GeneratedColumn<String> get skills =>
      $composableBuilder(column: $table.skills, builder: (column) => column);

  GeneratedColumn<String> get availableServices => $composableBuilder(
      column: $table.availableServices, builder: (column) => column);

  GeneratedColumn<String> get photoUrl =>
      $composableBuilder(column: $table.photoUrl, builder: (column) => column);

  GeneratedColumn<String> get bio =>
      $composableBuilder(column: $table.bio, builder: (column) => column);

  GeneratedColumn<String> get workStatus => $composableBuilder(
      column: $table.workStatus, builder: (column) => column);

  GeneratedColumn<String> get loginPin =>
      $composableBuilder(column: $table.loginPin, builder: (column) => column);

  GeneratedColumn<String> get permissions => $composableBuilder(
      column: $table.permissions, builder: (column) => column);

  GeneratedColumn<String> get preferredLanguage => $composableBuilder(
      column: $table.preferredLanguage, builder: (column) => column);

  GeneratedColumn<String> get notificationSettings => $composableBuilder(
      column: $table.notificationSettings, builder: (column) => column);

  GeneratedColumn<String> get performanceNotes => $composableBuilder(
      column: $table.performanceNotes, builder: (column) => column);

  GeneratedColumn<DateTime> get lastLoginAt => $composableBuilder(
      column: $table.lastLoginAt, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  GeneratedColumn<DateTime> get deletedAt =>
      $composableBuilder(column: $table.deletedAt, builder: (column) => column);

  Expression<T> staffSchedulesRefs<T extends Object>(
      Expression<T> Function($$StaffSchedulesTableAnnotationComposer a) f) {
    final $$StaffSchedulesTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.id,
        referencedTable: $db.staffSchedules,
        getReferencedColumn: (t) => t.staffId,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$StaffSchedulesTableAnnotationComposer(
              $db: $db,
              $table: $db.staffSchedules,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return f(composer);
  }
}

class $$StaffTableTableManager extends RootTableManager<
    _$AppDatabase,
    $StaffTable,
    StaffMember,
    $$StaffTableFilterComposer,
    $$StaffTableOrderingComposer,
    $$StaffTableAnnotationComposer,
    $$StaffTableCreateCompanionBuilder,
    $$StaffTableUpdateCompanionBuilder,
    (StaffMember, $$StaffTableReferences),
    StaffMember,
    PrefetchHooks Function({bool staffSchedulesRefs})> {
  $$StaffTableTableManager(_$AppDatabase db, $StaffTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$StaffTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$StaffTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$StaffTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<String> employeeId = const Value.absent(),
            Value<String> familyName = const Value.absent(),
            Value<String> givenName = const Value.absent(),
            Value<String> familyNameFurigana = const Value.absent(),
            Value<String> givenNameFurigana = const Value.absent(),
            Value<String> displayName = const Value.absent(),
            Value<String?> phoneNumber = const Value.absent(),
            Value<String?> email = const Value.absent(),
            Value<DateTime?> birthDate = const Value.absent(),
            Value<String?> gender = const Value.absent(),
            Value<String?> address = const Value.absent(),
            Value<String?> postalCode = const Value.absent(),
            Value<String?> emergencyContactName = const Value.absent(),
            Value<String?> emergencyContactPhone = const Value.absent(),
            Value<String> position = const Value.absent(),
            Value<String> department = const Value.absent(),
            Value<String> employmentStatus = const Value.absent(),
            Value<String> staffLevel = const Value.absent(),
            Value<DateTime> hireDate = const Value.absent(),
            Value<double?> hourlyRate = const Value.absent(),
            Value<double?> monthlySalary = const Value.absent(),
            Value<double> commissionRate = const Value.absent(),
            Value<String?> skills = const Value.absent(),
            Value<String?> availableServices = const Value.absent(),
            Value<String?> photoUrl = const Value.absent(),
            Value<String?> bio = const Value.absent(),
            Value<String> workStatus = const Value.absent(),
            Value<String?> loginPin = const Value.absent(),
            Value<String?> permissions = const Value.absent(),
            Value<String> preferredLanguage = const Value.absent(),
            Value<String?> notificationSettings = const Value.absent(),
            Value<String?> performanceNotes = const Value.absent(),
            Value<DateTime?> lastLoginAt = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              StaffCompanion(
            id: id,
            salonId: salonId,
            employeeId: employeeId,
            familyName: familyName,
            givenName: givenName,
            familyNameFurigana: familyNameFurigana,
            givenNameFurigana: givenNameFurigana,
            displayName: displayName,
            phoneNumber: phoneNumber,
            email: email,
            birthDate: birthDate,
            gender: gender,
            address: address,
            postalCode: postalCode,
            emergencyContactName: emergencyContactName,
            emergencyContactPhone: emergencyContactPhone,
            position: position,
            department: department,
            employmentStatus: employmentStatus,
            staffLevel: staffLevel,
            hireDate: hireDate,
            hourlyRate: hourlyRate,
            monthlySalary: monthlySalary,
            commissionRate: commissionRate,
            skills: skills,
            availableServices: availableServices,
            photoUrl: photoUrl,
            bio: bio,
            workStatus: workStatus,
            loginPin: loginPin,
            permissions: permissions,
            preferredLanguage: preferredLanguage,
            notificationSettings: notificationSettings,
            performanceNotes: performanceNotes,
            lastLoginAt: lastLoginAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String salonId,
            required String employeeId,
            required String familyName,
            required String givenName,
            required String familyNameFurigana,
            required String givenNameFurigana,
            required String displayName,
            Value<String?> phoneNumber = const Value.absent(),
            Value<String?> email = const Value.absent(),
            Value<DateTime?> birthDate = const Value.absent(),
            Value<String?> gender = const Value.absent(),
            Value<String?> address = const Value.absent(),
            Value<String?> postalCode = const Value.absent(),
            Value<String?> emergencyContactName = const Value.absent(),
            Value<String?> emergencyContactPhone = const Value.absent(),
            required String position,
            required String department,
            required String employmentStatus,
            Value<String> staffLevel = const Value.absent(),
            required DateTime hireDate,
            Value<double?> hourlyRate = const Value.absent(),
            Value<double?> monthlySalary = const Value.absent(),
            Value<double> commissionRate = const Value.absent(),
            Value<String?> skills = const Value.absent(),
            Value<String?> availableServices = const Value.absent(),
            Value<String?> photoUrl = const Value.absent(),
            Value<String?> bio = const Value.absent(),
            Value<String> workStatus = const Value.absent(),
            Value<String?> loginPin = const Value.absent(),
            Value<String?> permissions = const Value.absent(),
            Value<String> preferredLanguage = const Value.absent(),
            Value<String?> notificationSettings = const Value.absent(),
            Value<String?> performanceNotes = const Value.absent(),
            Value<DateTime?> lastLoginAt = const Value.absent(),
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<DateTime?> deletedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              StaffCompanion.insert(
            id: id,
            salonId: salonId,
            employeeId: employeeId,
            familyName: familyName,
            givenName: givenName,
            familyNameFurigana: familyNameFurigana,
            givenNameFurigana: givenNameFurigana,
            displayName: displayName,
            phoneNumber: phoneNumber,
            email: email,
            birthDate: birthDate,
            gender: gender,
            address: address,
            postalCode: postalCode,
            emergencyContactName: emergencyContactName,
            emergencyContactPhone: emergencyContactPhone,
            position: position,
            department: department,
            employmentStatus: employmentStatus,
            staffLevel: staffLevel,
            hireDate: hireDate,
            hourlyRate: hourlyRate,
            monthlySalary: monthlySalary,
            commissionRate: commissionRate,
            skills: skills,
            availableServices: availableServices,
            photoUrl: photoUrl,
            bio: bio,
            workStatus: workStatus,
            loginPin: loginPin,
            permissions: permissions,
            preferredLanguage: preferredLanguage,
            notificationSettings: notificationSettings,
            performanceNotes: performanceNotes,
            lastLoginAt: lastLoginAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
            deletedAt: deletedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) =>
                  (e.readTable(table), $$StaffTableReferences(db, table, e)))
              .toList(),
          prefetchHooksCallback: ({staffSchedulesRefs = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [
                if (staffSchedulesRefs) db.staffSchedules
              ],
              addJoins: null,
              getPrefetchedDataCallback: (items) async {
                return [
                  if (staffSchedulesRefs)
                    await $_getPrefetchedData<StaffMember, $StaffTable,
                            StaffSchedule>(
                        currentTable: table,
                        referencedTable:
                            $$StaffTableReferences._staffSchedulesRefsTable(db),
                        managerFromTypedResult: (p0) =>
                            $$StaffTableReferences(db, table, p0)
                                .staffSchedulesRefs,
                        referencedItemsForCurrentItem: (item,
                                referencedItems) =>
                            referencedItems.where((e) => e.staffId == item.id),
                        typedResults: items)
                ];
              },
            );
          },
        ));
}

typedef $$StaffTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $StaffTable,
    StaffMember,
    $$StaffTableFilterComposer,
    $$StaffTableOrderingComposer,
    $$StaffTableAnnotationComposer,
    $$StaffTableCreateCompanionBuilder,
    $$StaffTableUpdateCompanionBuilder,
    (StaffMember, $$StaffTableReferences),
    StaffMember,
    PrefetchHooks Function({bool staffSchedulesRefs})>;
typedef $$StaffSchedulesTableCreateCompanionBuilder = StaffSchedulesCompanion
    Function({
  required String id,
  required String staffId,
  required String salonId,
  required DateTime scheduleDate,
  required int dayOfWeek,
  required DateTime startTime,
  required DateTime endTime,
  Value<DateTime?> breakStartTime,
  Value<DateTime?> breakEndTime,
  Value<bool> isAvailable,
  Value<String> status,
  Value<String> scheduleType,
  Value<String?> location,
  Value<String?> notes,
  Value<double> overtimeHours,
  Value<DateTime?> actualStartTime,
  Value<DateTime?> actualEndTime,
  Value<int> lateMinutes,
  required String createdBy,
  required DateTime createdAt,
  required DateTime updatedAt,
  Value<int> rowid,
});
typedef $$StaffSchedulesTableUpdateCompanionBuilder = StaffSchedulesCompanion
    Function({
  Value<String> id,
  Value<String> staffId,
  Value<String> salonId,
  Value<DateTime> scheduleDate,
  Value<int> dayOfWeek,
  Value<DateTime> startTime,
  Value<DateTime> endTime,
  Value<DateTime?> breakStartTime,
  Value<DateTime?> breakEndTime,
  Value<bool> isAvailable,
  Value<String> status,
  Value<String> scheduleType,
  Value<String?> location,
  Value<String?> notes,
  Value<double> overtimeHours,
  Value<DateTime?> actualStartTime,
  Value<DateTime?> actualEndTime,
  Value<int> lateMinutes,
  Value<String> createdBy,
  Value<DateTime> createdAt,
  Value<DateTime> updatedAt,
  Value<int> rowid,
});

final class $$StaffSchedulesTableReferences
    extends BaseReferences<_$AppDatabase, $StaffSchedulesTable, StaffSchedule> {
  $$StaffSchedulesTableReferences(
      super.$_db, super.$_table, super.$_typedResult);

  static $StaffTable _staffIdTable(_$AppDatabase db) => db.staff.createAlias(
      $_aliasNameGenerator(db.staffSchedules.staffId, db.staff.id));

  $$StaffTableProcessedTableManager get staffId {
    final $_column = $_itemColumn<String>('staff_id')!;

    final manager = $$StaffTableTableManager($_db, $_db.staff)
        .filter((f) => f.id.sqlEquals($_column));
    final item = $_typedResult.readTableOrNull(_staffIdTable($_db));
    if (item == null) return manager;
    return ProcessedTableManager(
        manager.$state.copyWith(prefetchedData: [item]));
  }
}

class $$StaffSchedulesTableFilterComposer
    extends Composer<_$AppDatabase, $StaffSchedulesTable> {
  $$StaffSchedulesTableFilterComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnFilters<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get scheduleDate => $composableBuilder(
      column: $table.scheduleDate, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get dayOfWeek => $composableBuilder(
      column: $table.dayOfWeek, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get startTime => $composableBuilder(
      column: $table.startTime, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get endTime => $composableBuilder(
      column: $table.endTime, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get breakStartTime => $composableBuilder(
      column: $table.breakStartTime,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get breakEndTime => $composableBuilder(
      column: $table.breakEndTime, builder: (column) => ColumnFilters(column));

  ColumnFilters<bool> get isAvailable => $composableBuilder(
      column: $table.isAvailable, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get scheduleType => $composableBuilder(
      column: $table.scheduleType, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get location => $composableBuilder(
      column: $table.location, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnFilters(column));

  ColumnFilters<double> get overtimeHours => $composableBuilder(
      column: $table.overtimeHours, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get actualStartTime => $composableBuilder(
      column: $table.actualStartTime,
      builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get actualEndTime => $composableBuilder(
      column: $table.actualEndTime, builder: (column) => ColumnFilters(column));

  ColumnFilters<int> get lateMinutes => $composableBuilder(
      column: $table.lateMinutes, builder: (column) => ColumnFilters(column));

  ColumnFilters<String> get createdBy => $composableBuilder(
      column: $table.createdBy, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnFilters(column));

  ColumnFilters<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnFilters(column));

  $$StaffTableFilterComposer get staffId {
    final $$StaffTableFilterComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.staffId,
        referencedTable: $db.staff,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$StaffTableFilterComposer(
              $db: $db,
              $table: $db.staff,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$StaffSchedulesTableOrderingComposer
    extends Composer<_$AppDatabase, $StaffSchedulesTable> {
  $$StaffSchedulesTableOrderingComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  ColumnOrderings<String> get id => $composableBuilder(
      column: $table.id, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get salonId => $composableBuilder(
      column: $table.salonId, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get scheduleDate => $composableBuilder(
      column: $table.scheduleDate,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get dayOfWeek => $composableBuilder(
      column: $table.dayOfWeek, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get startTime => $composableBuilder(
      column: $table.startTime, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get endTime => $composableBuilder(
      column: $table.endTime, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get breakStartTime => $composableBuilder(
      column: $table.breakStartTime,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get breakEndTime => $composableBuilder(
      column: $table.breakEndTime,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<bool> get isAvailable => $composableBuilder(
      column: $table.isAvailable, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get status => $composableBuilder(
      column: $table.status, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get scheduleType => $composableBuilder(
      column: $table.scheduleType,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get location => $composableBuilder(
      column: $table.location, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get notes => $composableBuilder(
      column: $table.notes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<double> get overtimeHours => $composableBuilder(
      column: $table.overtimeHours,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get actualStartTime => $composableBuilder(
      column: $table.actualStartTime,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get actualEndTime => $composableBuilder(
      column: $table.actualEndTime,
      builder: (column) => ColumnOrderings(column));

  ColumnOrderings<int> get lateMinutes => $composableBuilder(
      column: $table.lateMinutes, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<String> get createdBy => $composableBuilder(
      column: $table.createdBy, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get createdAt => $composableBuilder(
      column: $table.createdAt, builder: (column) => ColumnOrderings(column));

  ColumnOrderings<DateTime> get updatedAt => $composableBuilder(
      column: $table.updatedAt, builder: (column) => ColumnOrderings(column));

  $$StaffTableOrderingComposer get staffId {
    final $$StaffTableOrderingComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.staffId,
        referencedTable: $db.staff,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$StaffTableOrderingComposer(
              $db: $db,
              $table: $db.staff,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$StaffSchedulesTableAnnotationComposer
    extends Composer<_$AppDatabase, $StaffSchedulesTable> {
  $$StaffSchedulesTableAnnotationComposer({
    required super.$db,
    required super.$table,
    super.joinBuilder,
    super.$addJoinBuilderToRootComposer,
    super.$removeJoinBuilderFromRootComposer,
  });
  GeneratedColumn<String> get id =>
      $composableBuilder(column: $table.id, builder: (column) => column);

  GeneratedColumn<String> get salonId =>
      $composableBuilder(column: $table.salonId, builder: (column) => column);

  GeneratedColumn<DateTime> get scheduleDate => $composableBuilder(
      column: $table.scheduleDate, builder: (column) => column);

  GeneratedColumn<int> get dayOfWeek =>
      $composableBuilder(column: $table.dayOfWeek, builder: (column) => column);

  GeneratedColumn<DateTime> get startTime =>
      $composableBuilder(column: $table.startTime, builder: (column) => column);

  GeneratedColumn<DateTime> get endTime =>
      $composableBuilder(column: $table.endTime, builder: (column) => column);

  GeneratedColumn<DateTime> get breakStartTime => $composableBuilder(
      column: $table.breakStartTime, builder: (column) => column);

  GeneratedColumn<DateTime> get breakEndTime => $composableBuilder(
      column: $table.breakEndTime, builder: (column) => column);

  GeneratedColumn<bool> get isAvailable => $composableBuilder(
      column: $table.isAvailable, builder: (column) => column);

  GeneratedColumn<String> get status =>
      $composableBuilder(column: $table.status, builder: (column) => column);

  GeneratedColumn<String> get scheduleType => $composableBuilder(
      column: $table.scheduleType, builder: (column) => column);

  GeneratedColumn<String> get location =>
      $composableBuilder(column: $table.location, builder: (column) => column);

  GeneratedColumn<String> get notes =>
      $composableBuilder(column: $table.notes, builder: (column) => column);

  GeneratedColumn<double> get overtimeHours => $composableBuilder(
      column: $table.overtimeHours, builder: (column) => column);

  GeneratedColumn<DateTime> get actualStartTime => $composableBuilder(
      column: $table.actualStartTime, builder: (column) => column);

  GeneratedColumn<DateTime> get actualEndTime => $composableBuilder(
      column: $table.actualEndTime, builder: (column) => column);

  GeneratedColumn<int> get lateMinutes => $composableBuilder(
      column: $table.lateMinutes, builder: (column) => column);

  GeneratedColumn<String> get createdBy =>
      $composableBuilder(column: $table.createdBy, builder: (column) => column);

  GeneratedColumn<DateTime> get createdAt =>
      $composableBuilder(column: $table.createdAt, builder: (column) => column);

  GeneratedColumn<DateTime> get updatedAt =>
      $composableBuilder(column: $table.updatedAt, builder: (column) => column);

  $$StaffTableAnnotationComposer get staffId {
    final $$StaffTableAnnotationComposer composer = $composerBuilder(
        composer: this,
        getCurrentColumn: (t) => t.staffId,
        referencedTable: $db.staff,
        getReferencedColumn: (t) => t.id,
        builder: (joinBuilder,
                {$addJoinBuilderToRootComposer,
                $removeJoinBuilderFromRootComposer}) =>
            $$StaffTableAnnotationComposer(
              $db: $db,
              $table: $db.staff,
              $addJoinBuilderToRootComposer: $addJoinBuilderToRootComposer,
              joinBuilder: joinBuilder,
              $removeJoinBuilderFromRootComposer:
                  $removeJoinBuilderFromRootComposer,
            ));
    return composer;
  }
}

class $$StaffSchedulesTableTableManager extends RootTableManager<
    _$AppDatabase,
    $StaffSchedulesTable,
    StaffSchedule,
    $$StaffSchedulesTableFilterComposer,
    $$StaffSchedulesTableOrderingComposer,
    $$StaffSchedulesTableAnnotationComposer,
    $$StaffSchedulesTableCreateCompanionBuilder,
    $$StaffSchedulesTableUpdateCompanionBuilder,
    (StaffSchedule, $$StaffSchedulesTableReferences),
    StaffSchedule,
    PrefetchHooks Function({bool staffId})> {
  $$StaffSchedulesTableTableManager(
      _$AppDatabase db, $StaffSchedulesTable table)
      : super(TableManagerState(
          db: db,
          table: table,
          createFilteringComposer: () =>
              $$StaffSchedulesTableFilterComposer($db: db, $table: table),
          createOrderingComposer: () =>
              $$StaffSchedulesTableOrderingComposer($db: db, $table: table),
          createComputedFieldComposer: () =>
              $$StaffSchedulesTableAnnotationComposer($db: db, $table: table),
          updateCompanionCallback: ({
            Value<String> id = const Value.absent(),
            Value<String> staffId = const Value.absent(),
            Value<String> salonId = const Value.absent(),
            Value<DateTime> scheduleDate = const Value.absent(),
            Value<int> dayOfWeek = const Value.absent(),
            Value<DateTime> startTime = const Value.absent(),
            Value<DateTime> endTime = const Value.absent(),
            Value<DateTime?> breakStartTime = const Value.absent(),
            Value<DateTime?> breakEndTime = const Value.absent(),
            Value<bool> isAvailable = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<String> scheduleType = const Value.absent(),
            Value<String?> location = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<double> overtimeHours = const Value.absent(),
            Value<DateTime?> actualStartTime = const Value.absent(),
            Value<DateTime?> actualEndTime = const Value.absent(),
            Value<int> lateMinutes = const Value.absent(),
            Value<String> createdBy = const Value.absent(),
            Value<DateTime> createdAt = const Value.absent(),
            Value<DateTime> updatedAt = const Value.absent(),
            Value<int> rowid = const Value.absent(),
          }) =>
              StaffSchedulesCompanion(
            id: id,
            staffId: staffId,
            salonId: salonId,
            scheduleDate: scheduleDate,
            dayOfWeek: dayOfWeek,
            startTime: startTime,
            endTime: endTime,
            breakStartTime: breakStartTime,
            breakEndTime: breakEndTime,
            isAvailable: isAvailable,
            status: status,
            scheduleType: scheduleType,
            location: location,
            notes: notes,
            overtimeHours: overtimeHours,
            actualStartTime: actualStartTime,
            actualEndTime: actualEndTime,
            lateMinutes: lateMinutes,
            createdBy: createdBy,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          createCompanionCallback: ({
            required String id,
            required String staffId,
            required String salonId,
            required DateTime scheduleDate,
            required int dayOfWeek,
            required DateTime startTime,
            required DateTime endTime,
            Value<DateTime?> breakStartTime = const Value.absent(),
            Value<DateTime?> breakEndTime = const Value.absent(),
            Value<bool> isAvailable = const Value.absent(),
            Value<String> status = const Value.absent(),
            Value<String> scheduleType = const Value.absent(),
            Value<String?> location = const Value.absent(),
            Value<String?> notes = const Value.absent(),
            Value<double> overtimeHours = const Value.absent(),
            Value<DateTime?> actualStartTime = const Value.absent(),
            Value<DateTime?> actualEndTime = const Value.absent(),
            Value<int> lateMinutes = const Value.absent(),
            required String createdBy,
            required DateTime createdAt,
            required DateTime updatedAt,
            Value<int> rowid = const Value.absent(),
          }) =>
              StaffSchedulesCompanion.insert(
            id: id,
            staffId: staffId,
            salonId: salonId,
            scheduleDate: scheduleDate,
            dayOfWeek: dayOfWeek,
            startTime: startTime,
            endTime: endTime,
            breakStartTime: breakStartTime,
            breakEndTime: breakEndTime,
            isAvailable: isAvailable,
            status: status,
            scheduleType: scheduleType,
            location: location,
            notes: notes,
            overtimeHours: overtimeHours,
            actualStartTime: actualStartTime,
            actualEndTime: actualEndTime,
            lateMinutes: lateMinutes,
            createdBy: createdBy,
            createdAt: createdAt,
            updatedAt: updatedAt,
            rowid: rowid,
          ),
          withReferenceMapper: (p0) => p0
              .map((e) => (
                    e.readTable(table),
                    $$StaffSchedulesTableReferences(db, table, e)
                  ))
              .toList(),
          prefetchHooksCallback: ({staffId = false}) {
            return PrefetchHooks(
              db: db,
              explicitlyWatchedTables: [],
              addJoins: <
                  T extends TableManagerState<
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic,
                      dynamic>>(state) {
                if (staffId) {
                  state = state.withJoin(
                    currentTable: table,
                    currentColumn: table.staffId,
                    referencedTable:
                        $$StaffSchedulesTableReferences._staffIdTable(db),
                    referencedColumn:
                        $$StaffSchedulesTableReferences._staffIdTable(db).id,
                  ) as T;
                }

                return state;
              },
              getPrefetchedDataCallback: (items) async {
                return [];
              },
            );
          },
        ));
}

typedef $$StaffSchedulesTableProcessedTableManager = ProcessedTableManager<
    _$AppDatabase,
    $StaffSchedulesTable,
    StaffSchedule,
    $$StaffSchedulesTableFilterComposer,
    $$StaffSchedulesTableOrderingComposer,
    $$StaffSchedulesTableAnnotationComposer,
    $$StaffSchedulesTableCreateCompanionBuilder,
    $$StaffSchedulesTableUpdateCompanionBuilder,
    (StaffSchedule, $$StaffSchedulesTableReferences),
    StaffSchedule,
    PrefetchHooks Function({bool staffId})>;

class $AppDatabaseManager {
  final _$AppDatabase _db;
  $AppDatabaseManager(this._db);
  $$SyncOperationsTableTableManager get syncOperations =>
      $$SyncOperationsTableTableManager(_db, _db.syncOperations);
  $$SyncConflictsTableTableManager get syncConflicts =>
      $$SyncConflictsTableTableManager(_db, _db.syncConflicts);
  $$SyncMetadataTableTableManager get syncMetadata =>
      $$SyncMetadataTableTableManager(_db, _db.syncMetadata);
  $$ClientsTableTableManager get clients =>
      $$ClientsTableTableManager(_db, _db.clients);
  $$ClientNotesTableTableManager get clientNotes =>
      $$ClientNotesTableTableManager(_db, _db.clientNotes);
  $$ClientPhotosTableTableManager get clientPhotos =>
      $$ClientPhotosTableTableManager(_db, _db.clientPhotos);
  $$AppointmentsTableTableManager get appointments =>
      $$AppointmentsTableTableManager(_db, _db.appointments);
  $$ServiceCategoriesTableTableManager get serviceCategories =>
      $$ServiceCategoriesTableTableManager(_db, _db.serviceCategories);
  $$ServicesTableTableManager get services =>
      $$ServicesTableTableManager(_db, _db.services);
  $$AppointmentServicesTableTableManager get appointmentServices =>
      $$AppointmentServicesTableTableManager(_db, _db.appointmentServices);
  $$InventoryTableTableManager get inventory =>
      $$InventoryTableTableManager(_db, _db.inventory);
  $$InventoryMovementsTableTableManager get inventoryMovements =>
      $$InventoryMovementsTableTableManager(_db, _db.inventoryMovements);
  $$PosTransactionsTableTableManager get posTransactions =>
      $$PosTransactionsTableTableManager(_db, _db.posTransactions);
  $$PosTransactionItemsTableTableManager get posTransactionItems =>
      $$PosTransactionItemsTableTableManager(_db, _db.posTransactionItems);
  $$StaffTableTableManager get staff =>
      $$StaffTableTableManager(_db, _db.staff);
  $$StaffSchedulesTableTableManager get staffSchedules =>
      $$StaffSchedulesTableTableManager(_db, _db.staffSchedules);
}
