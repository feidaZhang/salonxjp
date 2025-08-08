// Conflict Resolution Engine for SalonX POS
// Handles data conflicts with table-specific strategies

import 'dart:convert';
import '../../infrastructure/database/tables/sync_conflicts.dart';

/// Result of conflict resolution
class ConflictResolutionResult {
  final bool success;
  final Map<String, dynamic> resolvedData;
  final String strategy;
  final String? reason;
  final bool requiresManualReview;
  
  const ConflictResolutionResult({
    required this.success,
    required this.resolvedData,
    required this.strategy,
    this.reason,
    this.requiresManualReview = false,
  });
  
  factory ConflictResolutionResult.useLocal(
    Map<String, dynamic> localData,
    String reason,
  ) {
    return ConflictResolutionResult(
      success: true,
      resolvedData: localData,
      strategy: 'USE_LOCAL',
      reason: reason,
    );
  }
  
  factory ConflictResolutionResult.useServer(
    Map<String, dynamic> serverData,
    String reason,
  ) {
    return ConflictResolutionResult(
      success: true,
      resolvedData: serverData,
      strategy: 'USE_SERVER',
      reason: reason,
    );
  }
  
  factory ConflictResolutionResult.merged(
    Map<String, dynamic> mergedData,
    String reason,
  ) {
    return ConflictResolutionResult(
      success: true,
      resolvedData: mergedData,
      strategy: 'MERGED',
      reason: reason,
    );
  }
  
  factory ConflictResolutionResult.manualReviewRequired(
    Map<String, dynamic> localData,
    String reason,
  ) {
    return ConflictResolutionResult(
      success: false,
      resolvedData: localData,
      strategy: 'MANUAL_REVIEW',
      reason: reason,
      requiresManualReview: true,
    );
  }
}

/// Conflict resolver with table-specific strategies
class ConflictResolver {
  /// Table-specific conflict resolution strategies
  static final Map<String, ConflictResolutionStrategy> tableStrategies = {
    // Critical business data - always manual review
    'appointments': ConflictResolutionStrategy.manual,
    'staff_schedules': ConflictResolutionStrategy.manual,
    'pos_transactions': ConflictResolutionStrategy.firstWriteWins,
    
    // Safe to merge - mostly additive data
    'clients': ConflictResolutionStrategy.merge,
    'client_notes': ConflictResolutionStrategy.merge,
    'client_photos': ConflictResolutionStrategy.merge,
    
    // Latest data wins - frequently changing
    'inventory': ConflictResolutionStrategy.lastWriteWins,
    'product_stock': ConflictResolutionStrategy.lastWriteWins,
    'staff_availability': ConflictResolutionStrategy.lastWriteWins,
    
    // Configuration data - manual review for safety
    'salon_settings': ConflictResolutionStrategy.manual,
    'service_menu': ConflictResolutionStrategy.manual,
    'staff_permissions': ConflictResolutionStrategy.manual,
  };
  
  /// Priority levels for sync queue (higher = more important)
  static final Map<String, int> syncPriorities = {
    'pos_transactions': 100,     // Highest - financial data
    'appointment_bookings': 90,  // High - customer experience
    'appointment_updates': 85,   // High - schedule changes
    'client_registration': 80,   // High - new customers
    'inventory_movements': 70,   // Medium-high - stock tracking
    'client_updates': 60,        // Medium - profile changes
    'staff_schedules': 50,       // Medium - planning
    'client_notes': 40,          // Medium-low - supplementary
    'salon_settings': 30,        // Low - configuration
    'system_logs': 10,           // Lowest - debugging
  };
  
  /// Resolve conflict based on table strategy
  Future<ConflictResolutionResult> resolveConflict({
    required String tableName,
    required Map<String, dynamic> localData,
    required Map<String, dynamic> serverData,
    required DateTime localTimestamp,
    required DateTime serverTimestamp,
    Map<String, dynamic>? metadata,
  }) async {
    final strategy = tableStrategies[tableName] ?? ConflictResolutionStrategy.lastWriteWins;
    
    switch (strategy) {
      case ConflictResolutionStrategy.lastWriteWins:
        return _resolveByTimestamp(localData, serverData, localTimestamp, serverTimestamp);
        
      case ConflictResolutionStrategy.firstWriteWins:
        return _resolveFirstWriteWins(serverData);
        
      case ConflictResolutionStrategy.merge:
        return await _mergeFields(tableName, localData, serverData, localTimestamp, serverTimestamp);
        
      case ConflictResolutionStrategy.manual:
        return _flagForManualReview(localData, serverData, tableName);
        
      case ConflictResolutionStrategy.auto:
        return await _autoResolve(tableName, localData, serverData, localTimestamp, serverTimestamp);
    }
  }
  
  /// Resolve by timestamp (most recent wins)
  ConflictResolutionResult _resolveByTimestamp(
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
    DateTime localTimestamp,
    DateTime serverTimestamp,
  ) {
    if (localTimestamp.isAfter(serverTimestamp)) {
      return ConflictResolutionResult.useLocal(
        localData,
        'Local data is more recent (${localTimestamp.toIso8601String()})',
      );
    } else {
      return ConflictResolutionResult.useServer(
        serverData,
        'Server data is more recent (${serverTimestamp.toIso8601String()})',
      );
    }
  }
  
  /// First write wins (server data always wins)
  ConflictResolutionResult _resolveFirstWriteWins(Map<String, dynamic> serverData) {
    return ConflictResolutionResult.useServer(
      serverData,
      'First write wins strategy - server data preserved',
    );
  }
  
  /// Merge fields intelligently based on table type
  Future<ConflictResolutionResult> _mergeFields(
    String tableName,
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
    DateTime localTimestamp,
    DateTime serverTimestamp,
  ) async {
    switch (tableName) {
      case 'clients':
        return _mergeClientData(localData, serverData, localTimestamp, serverTimestamp);
      case 'client_notes':
        return _mergeNotesData(localData, serverData);
      case 'client_photos':
        return _mergePhotosData(localData, serverData);
      default:
        return _mergeGenericData(localData, serverData, localTimestamp, serverTimestamp);
    }
  }
  
  /// Merge client data (safe field-level merge)
  ConflictResolutionResult _mergeClientData(
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
    DateTime localTimestamp,
    DateTime serverTimestamp,
  ) {
    final merged = Map<String, dynamic>.from(serverData);
    final mergeReasons = <String>[];
    
    // Contact info - prefer most recent
    final contactFields = ['phone', 'email', 'address'];
    for (final field in contactFields) {
      if (localData[field] != null && serverData[field] != localData[field]) {
        if (localTimestamp.isAfter(serverTimestamp)) {
          merged[field] = localData[field];
          mergeReasons.add('Used local $field (more recent)');
        }
      }
    }
    
    // Notes - concatenate if both exist and different
    if (localData['notes'] != null && 
        serverData['notes'] != null && 
        localData['notes'] != serverData['notes']) {
      merged['notes'] = '${serverData['notes']}\n\n--- Merged from tablet ---\n${localData['notes']}';
      mergeReasons.add('Merged notes from both versions');
    } else if (localData['notes'] != null && serverData['notes'] == null) {
      merged['notes'] = localData['notes'];
      mergeReasons.add('Added local notes');
    }
    
    // Visit count - use maximum
    if (localData['visit_count'] != null && serverData['visit_count'] != null) {
      merged['visit_count'] = [localData['visit_count'], serverData['visit_count']].reduce((a, b) => a > b ? a : b);
      mergeReasons.add('Used maximum visit count');
    }
    
    // Last visit - use most recent
    if (localData['last_visit'] != null && serverData['last_visit'] != null) {
      final localVisit = DateTime.parse(localData['last_visit']);
      final serverVisit = DateTime.parse(serverData['last_visit']);
      merged['last_visit'] = localVisit.isAfter(serverVisit) 
        ? localData['last_visit'] 
        : serverData['last_visit'];
      mergeReasons.add('Used most recent visit date');
    }
    
    return ConflictResolutionResult.merged(
      merged,
      'Field-level merge: ${mergeReasons.join(', ')}',
    );
  }
  
  /// Merge notes (always concatenate)
  ConflictResolutionResult _mergeNotesData(
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
  ) {
    final merged = Map<String, dynamic>.from(serverData);
    
    if (localData['content'] != null && 
        localData['content'] != serverData['content']) {
      merged['content'] = '${serverData['content']}\n\n--- Added from tablet ---\n${localData['content']}';
    }
    
    return ConflictResolutionResult.merged(
      merged,
      'Notes concatenated to preserve both versions',
    );
  }
  
  /// Merge photos (combine arrays)
  ConflictResolutionResult _mergePhotosData(
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
  ) {
    final merged = Map<String, dynamic>.from(serverData);
    
    final serverPhotos = List<String>.from(serverData['photo_urls'] ?? []);
    final localPhotos = List<String>.from(localData['photo_urls'] ?? []);
    
    // Combine and deduplicate
    final allPhotos = {...serverPhotos, ...localPhotos}.toList();
    merged['photo_urls'] = allPhotos;
    
    return ConflictResolutionResult.merged(
      merged,
      'Combined photos from both versions (${allPhotos.length} total)',
    );
  }
  
  /// Generic field merge (prefer newer data)
  ConflictResolutionResult _mergeGenericData(
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
    DateTime localTimestamp,
    DateTime serverTimestamp,
  ) {
    final merged = Map<String, dynamic>.from(serverData);
    final mergeReasons = <String>[];
    
    // For each field in local data
    for (final entry in localData.entries) {
      if (entry.value != null && 
          serverData[entry.key] != entry.value) {
        if (localTimestamp.isAfter(serverTimestamp)) {
          merged[entry.key] = entry.value;
          mergeReasons.add('${entry.key} from local (newer)');
        }
      }
    }
    
    return ConflictResolutionResult.merged(
      merged,
      mergeReasons.isEmpty 
        ? 'No conflicts to merge' 
        : 'Merged: ${mergeReasons.join(', ')}',
    );
  }
  
  /// Flag for manual review
  ConflictResolutionResult _flagForManualReview(
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
    String tableName,
  ) {
    return ConflictResolutionResult.manualReviewRequired(
      localData,
      'Manual review required for $tableName - critical business data',
    );
  }
  
  /// Automatic resolution based on data analysis
  Future<ConflictResolutionResult> _autoResolve(
    String tableName,
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
    DateTime localTimestamp,
    DateTime serverTimestamp,
  ) async {
    // Analyze the nature of changes
    final analysis = _analyzeChanges(localData, serverData);
    
    if (analysis.onlyAdditions) {
      // Safe to merge when only adding data
      return await _mergeFields(tableName, localData, serverData, localTimestamp, serverTimestamp);
    }
    
    if (analysis.hasDeletes || analysis.hasModifications) {
      // Be cautious with deletions or modifications
      return _flagForManualReview(localData, serverData, tableName);
    }
    
    // Default to timestamp resolution
    return _resolveByTimestamp(localData, serverData, localTimestamp, serverTimestamp);
  }
  
  /// Analyze the nature of changes between local and server data
  _ChangeAnalysis _analyzeChanges(
    Map<String, dynamic> localData,
    Map<String, dynamic> serverData,
  ) {
    bool hasAdditions = false;
    bool hasModifications = false;
    bool hasDeletes = false;
    
    // Check for additions in local data
    for (final key in localData.keys) {
      if (!serverData.containsKey(key)) {
        hasAdditions = true;
      } else if (localData[key] != serverData[key]) {
        hasModifications = true;
      }
    }
    
    // Check for deletions (fields in server but not local)
    for (final key in serverData.keys) {
      if (!localData.containsKey(key)) {
        hasDeletes = true;
      }
    }
    
    return _ChangeAnalysis(
      onlyAdditions: hasAdditions && !hasModifications && !hasDeletes,
      hasDeletes: hasDeletes,
      hasModifications: hasModifications,
    );
  }
  
  /// Get sync priority for a table
  static int getPriority(String tableName) {
    return syncPriorities[tableName] ?? 50; // Default medium priority
  }
  
  /// Check if a table requires manual conflict resolution
  static bool requiresManualReview(String tableName) {
    return tableStrategies[tableName] == ConflictResolutionStrategy.manual;
  }
}

/// Analysis of changes between data versions
class _ChangeAnalysis {
  final bool onlyAdditions;
  final bool hasDeletes;
  final bool hasModifications;
  
  const _ChangeAnalysis({
    required this.onlyAdditions,
    required this.hasDeletes,
    required this.hasModifications,
  });
}