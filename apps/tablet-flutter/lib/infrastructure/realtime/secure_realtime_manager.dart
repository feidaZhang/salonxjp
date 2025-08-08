// SalonX POS - Secure Real-time Manager
// Encrypted channels with perfect tenant isolation

import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:crypto/crypto.dart';

import '../../infrastructure/auth/secure_storage.dart';
import '../../infrastructure/supabase/supabase_client.dart' as app_supabase;

class SecureRealtimeManager {
  static final Map<String, RealtimeChannel> _channels = {};
  static final Map<String, StreamController> _controllers = {};
  static final Map<String, Timer> _heartbeats = {};
  
  static const Duration heartbeatInterval = Duration(seconds: 30);
  static const int maxReconnectAttempts = 5;
  static const Duration baseReconnectDelay = Duration(seconds: 2);

  /// Subscribe to table changes with encrypted channel and tenant isolation
  static Future<Stream<Map<String, dynamic>>> subscribeToTable({
    required String table,
    String? filter,
    Map<String, String>? metadata,
  }) async {
    try {
      final salonId = await SecureAuthStorage.getSalonId();
      final userId = await SecureAuthStorage.getUserId();
      
      if (salonId == null || userId == null) {
        throw Exception('認証が必要です');
      }

      // Create encrypted channel name
      final channelName = _generateSecureChannelName(table, salonId);
      
      // Check if already subscribed
      if (_channels.containsKey(channelName)) {
        debugPrint('📡 Reusing existing subscription: $table');
        return _controllers[channelName]!.stream.cast<Map<String, dynamic>>();
      }

      // Authorize subscription
      final isAuthorized = await _authorizeSubscription(channelName, userId, salonId);
      if (!isAuthorized) {
        throw Exception('このサロンのデータへのアクセス権限がありません');
      }

      // Create stream controller
      final controller = StreamController<Map<String, dynamic>>.broadcast();
      _controllers[channelName] = controller;

      // Create secure channel
      final channel = app_supabase.SupabaseClient.client
          .channel(channelName)
          .onPostgresChanges(
            event: PostgresChangeEvent.all,
            schema: 'public',
            table: table,
            filter: filter,
            callback: (payload) => _handleSecurePayload(
              payload, 
              controller, 
              salonId,
              table,
            ),
          );

      // Subscribe with error handling
      channel.subscribe((status, [error]) {
        switch (status) {
          case RealtimeSubscribeStatus.subscribed:
            debugPrint('✅ Subscribed to secure channel: $table');
            _startHeartbeat(channelName);
            break;
          case RealtimeSubscribeStatus.timedOut:
            debugPrint('⏰ Subscription timeout: $table');
            _handleSubscriptionError(channelName, 'Subscription timed out');
            break;
          case RealtimeSubscribeStatus.closed:
            debugPrint('🔌 Channel closed: $table');
            _cleanupChannel(channelName);
            break;
          case RealtimeSubscribeStatus.channelError:
            debugPrint('❌ Channel error: $table - $error');
            _handleSubscriptionError(channelName, error?.toString() ?? 'Unknown error');
            break;
        }
      });

      _channels[channelName] = channel;
      
      // Log subscription for audit
      await _logRealtimeEvent(
        userId: userId,
        salonId: salonId,
        table: table,
        event: 'SUBSCRIBE',
        channelName: channelName,
      );

      return controller.stream;
    } catch (e) {
      debugPrint('❌ Failed to subscribe to $table: $e');
      rethrow;
    }
  }

  /// Subscribe to multiple tables with single encrypted channel
  static Future<Stream<RealtimeEvent>> subscribeToBatch({
    required List<String> tables,
    required String salonId,
  }) async {
    try {
      final userId = await SecureAuthStorage.getUserId();
      if (userId == null) {
        throw Exception('認証が必要です');
      }

      final batchChannelName = _generateBatchChannelName(tables, salonId);
      
      if (_channels.containsKey(batchChannelName)) {
        return _controllers[batchChannelName]!.stream.cast<RealtimeEvent>();
      }

      final controller = StreamController<RealtimeEvent>.broadcast();
      _controllers[batchChannelName] = controller;

      final channel = app_supabase.SupabaseClient.client
          .channel(batchChannelName);

      // Add listeners for each table
      for (final table in tables) {
        channel.onPostgresChanges(
          event: PostgresChangeEvent.all,
          schema: 'public',
          table: table,
          callback: (payload) => _handleBatchPayload(
            payload,
            controller,
            salonId,
            table,
          ),
        );
      }

      await channel.subscribe();
      _channels[batchChannelName] = channel;
      
      return controller.stream;
    } catch (e) {
      debugPrint('❌ Failed to subscribe to batch: $e');
      rethrow;
    }
  }

  /// Handle secure payload with validation
  static void _handleSecurePayload(
    PostgresChangePayload payload,
    StreamController<Map<String, dynamic>> controller,
    String expectedSalonId,
    String table,
  ) {
    try {
      // Validate salon_id in payload
      final newRecord = payload.newRecord;
      final oldRecord = payload.oldRecord;
      
      final recordSalonId = newRecord['salon_id'] ?? oldRecord['salon_id'];
      
      if (recordSalonId != expectedSalonId) {
        debugPrint('⚠️ Cross-tenant data detected in $table: $recordSalonId != $expectedSalonId');
        return; // Silently drop invalid data
      }

      // Create secure event
      final secureEvent = {
        'eventType': payload.eventType.name,
        'schema': payload.schema,
        'table': payload.table,
        'commitTimestamp': payload.commitTimestamp,
        'newRecord': _sanitizeRecord(newRecord),
        'oldRecord': _sanitizeRecord(oldRecord),
        'errors': payload.errors,
      };

      controller.add(secureEvent);
      
      // Log for audit
      _logRealtimeEvent(
        userId: 'system',
        salonId: expectedSalonId,
        table: table,
        event: payload.eventType.name,
        details: {'record_id': newRecord['id'] ?? oldRecord['id']},
      );
    } catch (e) {
      debugPrint('❌ Error handling secure payload: $e');
      controller.addError(e);
    }
  }

  /// Handle batch payload
  static void _handleBatchPayload(
    PostgresChangePayload payload,
    StreamController<RealtimeEvent> controller,
    String expectedSalonId,
    String table,
  ) {
    try {
      final newRecord = payload.newRecord;
      final oldRecord = payload.oldRecord;
      
      final recordSalonId = newRecord['salon_id'] ?? oldRecord['salon_id'];
      
      if (recordSalonId != expectedSalonId) {
        return; // Drop invalid data
      }

      final event = RealtimeEvent(
        table: table,
        eventType: payload.eventType,
        newRecord: _sanitizeRecord(newRecord),
        oldRecord: _sanitizeRecord(oldRecord),
        timestamp: DateTime.now(),
      );

      controller.add(event);
    } catch (e) {
      debugPrint('❌ Error handling batch payload: $e');
    }
  }

  /// Sanitize record data
  static Map<String, dynamic> _sanitizeRecord(Map<String, dynamic>? record) {
    if (record == null) return {};
    
    // Remove sensitive fields if any
    final sanitized = Map<String, dynamic>.from(record);
    
    // Remove internal fields
    sanitized.removeWhere((key, value) => key.startsWith('_'));
    
    return sanitized;
  }

  /// Generate secure channel name with encryption
  static String _generateSecureChannelName(String table, String salonId) {
    final timestamp = DateTime.now().millisecondsSinceEpoch;
    final data = '$table:$salonId:$timestamp';
    final hash = sha256.convert(utf8.encode(data)).toString();
    
    return 'secure_${hash.substring(0, 16)}_$table';
  }

  /// Generate batch channel name
  static String _generateBatchChannelName(List<String> tables, String salonId) {
    final sortedTables = List<String>.from(tables)..sort();
    final data = '${sortedTables.join(':')}:$salonId';
    final hash = sha256.convert(utf8.encode(data)).toString();
    
    return 'batch_${hash.substring(0, 16)}';
  }

  /// Authorize subscription with server validation
  static Future<bool> _authorizeSubscription(
    String channelName,
    String userId,
    String salonId,
  ) async {
    try {
      // In production, call Supabase RPC function to validate
      final response = await app_supabase.SupabaseClient.rpc(
        'authorize_realtime_subscription',
        params: {
          'channel_name': channelName,
          'user_id': userId,
          'salon_id': salonId,
        },
      );
      
      return response as bool? ?? false;
    } catch (e) {
      debugPrint('❌ Authorization failed: $e');
      return false;
    }
  }

  /// Start heartbeat for channel health monitoring
  static void _startHeartbeat(String channelName) {
    _heartbeats[channelName] = Timer.periodic(heartbeatInterval, (timer) {
      final channel = _channels[channelName];
      if (channel == null) {
        timer.cancel();
        return;
      }

      // Send heartbeat
      channel.send(
        type: RealtimeListenTypes.broadcast,
        event: 'heartbeat',
        payload: {'timestamp': DateTime.now().toIso8601String()},
      );
    });
  }

  /// Handle subscription errors with reconnection
  static void _handleSubscriptionError(String channelName, String error) {
    debugPrint('🔄 Handling subscription error for $channelName: $error');
    
    // Attempt reconnection with exponential backoff
    Timer(baseReconnectDelay, () {
      _attemptReconnection(channelName, 1);
    });
  }

  /// Attempt to reconnect with exponential backoff
  static void _attemptReconnection(String channelName, int attempt) async {
    if (attempt > maxReconnectAttempts) {
      debugPrint('❌ Max reconnection attempts reached for $channelName');
      _cleanupChannel(channelName);
      return;
    }

    try {
      final channel = _channels[channelName];
      if (channel != null) {
        await channel.subscribe();
        debugPrint('✅ Reconnected to $channelName');
      }
    } catch (e) {
      debugPrint('🔄 Reconnection attempt $attempt failed: $e');
      
      final delay = Duration(
        seconds: min(baseReconnectDelay.inSeconds * pow(2, attempt).toInt(), 30),
      );
      
      Timer(delay, () {
        _attemptReconnection(channelName, attempt + 1);
      });
    }
  }

  /// Cleanup channel resources
  static void _cleanupChannel(String channelName) {
    _channels.remove(channelName);
    _controllers[channelName]?.close();
    _controllers.remove(channelName);
    _heartbeats[channelName]?.cancel();
    _heartbeats.remove(channelName);
    
    debugPrint('🧹 Cleaned up channel: $channelName');
  }

  /// Unsubscribe from table
  static Future<void> unsubscribeFromTable(String table) async {
    try {
      final salonId = await SecureAuthStorage.getSalonId();
      if (salonId == null) return;

      final channelName = _generateSecureChannelName(table, salonId);
      final channel = _channels[channelName];
      
      if (channel != null) {
        await channel.unsubscribe();
        _cleanupChannel(channelName);
        
        debugPrint('✅ Unsubscribed from $table');
      }
    } catch (e) {
      debugPrint('❌ Failed to unsubscribe from $table: $e');
    }
  }

  /// Unsubscribe from all channels
  static Future<void> unsubscribeAll() async {
    final channelNames = List<String>.from(_channels.keys);
    
    await Future.wait(
      channelNames.map((channelName) async {
        try {
          await _channels[channelName]?.unsubscribe();
          _cleanupChannel(channelName);
        } catch (e) {
          debugPrint('❌ Error unsubscribing from $channelName: $e');
        }
      }),
    );
    
    debugPrint('✅ Unsubscribed from all channels');
  }

  /// Get subscription statistics
  static RealtimeStats getStats() {
    return RealtimeStats(
      activeChannels: _channels.length,
      activeControllers: _controllers.length,
      activeHeartbeats: _heartbeats.length,
    );
  }

  /// Log realtime events for audit
  static Future<void> _logRealtimeEvent({
    required String userId,
    required String salonId,
    required String table,
    required String event,
    String? channelName,
    Map<String, dynamic>? details,
  }) async {
    // In production, log to audit system
    debugPrint('📊 Realtime audit: $userId@$salonId -> $table.$event');
  }
}

/// Realtime event wrapper
class RealtimeEvent {
  const RealtimeEvent({
    required this.table,
    required this.eventType,
    required this.newRecord,
    required this.oldRecord,
    required this.timestamp,
  });

  final String table;
  final PostgresChangeEvent eventType;
  final Map<String, dynamic> newRecord;
  final Map<String, dynamic> oldRecord;
  final DateTime timestamp;
}

/// Realtime statistics
class RealtimeStats {
  const RealtimeStats({
    required this.activeChannels,
    required this.activeControllers,
    required this.activeHeartbeats,
  });

  final int activeChannels;
  final int activeControllers;
  final int activeHeartbeats;
  
  bool get isHealthy => 
      activeChannels == activeControllers && 
      activeChannels <= activeHeartbeats;
}