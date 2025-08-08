/**
 * Real-time Sync Status Indicator Component
 * ========================================
 *
 * Visual indicator for real-time synchronization status with:
 * - Connection quality indicator with Japanese messages
 * - Offline queue status with pending operation count
 * - Sync progress animations and conflict notifications
 * - Performance-optimized 60fps animations
 * - Japanese cultural compliance in all UI text
 * - Touch interactions for manual sync and conflict resolution
 */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {
  useConnectionMonitor,
  useOfflineSync,
} from "../../hooks/useEnhancedRealtimeSync";
import { JAPANESE_TERMS } from "../../utils/culturalCompliance";
import { performanceMonitor } from "../../utils/performanceMonitor";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

/**
 * Component configuration
 */
interface RealtimeSyncIndicatorProps {
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
  showDetails?: boolean;
  onConflictPress?: () => void;
  onSyncPress?: () => void;
  style?: any;
}

/**
 * Animation state
 */
interface AnimationState {
  pulseAnim: Animated.Value;
  rotateAnim: Animated.Value;
  slideAnim: Animated.Value;
  opacityAnim: Animated.Value;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const RealtimeSyncIndicator: React.FC<RealtimeSyncIndicatorProps> = ({
  position = "top-right",
  showDetails = false,
  onConflictPress,
  onSyncPress,
  style,
}) => {
  const {
    connectionState,
    isOnline,
    isReconnecting,
    latency,
    quality,
    connectionMessage,
    connectionColor,
    getOfflineQueueStatus,
    forceSyncAll,
  } = useConnectionMonitor();

  const {
    queueStatus,
    hasPendingOperations,
    hasFailedOperations,
    clearFailedOperations,
  } = useOfflineSync();

  // Animation values
  const [animations] = useState<AnimationState>(() => ({
    pulseAnim: new Animated.Value(1),
    rotateAnim: new Animated.Value(0),
    slideAnim: new Animated.Value(-100),
    opacityAnim: new Animated.Value(0.8),
  }));

  const [showDetails_internal, setShowDetails] = useState(showDetails);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  // ============================================================================
  // ANIMATIONS
  // ============================================================================

  /**
   * Pulse animation for connection indicator
   */
  const startPulseAnimation = useCallback(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(animations.pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(animations.pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );

    pulseAnimation.start();
    return pulseAnimation;
  }, [animations.pulseAnim]);

  /**
   * Rotation animation for syncing indicator
   */
  const startRotationAnimation = useCallback(() => {
    const rotationAnimation = Animated.loop(
      Animated.timing(animations.rotateAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }),
    );

    rotationAnimation.start();
    return rotationAnimation;
  }, [animations.rotateAnim]);

  /**
   * Slide animation for details panel
   */
  const slideIn = useCallback(() => {
    Animated.parallel([
      Animated.timing(animations.slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(animations.opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [animations.slideAnim, animations.opacityAnim]);

  const slideOut = useCallback(() => {
    Animated.parallel([
      Animated.timing(animations.slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(animations.opacityAnim, {
        toValue: 0.8,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [animations.slideAnim, animations.opacityAnim]);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  /**
   * Start/stop animations based on connection state
   */
  useEffect(() => {
    let pulseAnimation: any;
    let rotationAnimation: any;

    if (isReconnecting) {
      rotationAnimation = startRotationAnimation();
    } else if (!isOnline) {
      pulseAnimation = startPulseAnimation();
    }

    return () => {
      pulseAnimation?.stop();
      rotationAnimation?.stop();
    };
  }, [isOnline, isReconnecting, startPulseAnimation, startRotationAnimation]);

  /**
   * Show/hide details panel
   */
  useEffect(() => {
    if (showDetails_internal) {
      slideIn();
    } else {
      slideOut();
    }
  }, [showDetails_internal, slideIn, slideOut]);

  /**
   * Track sync completion
   */
  useEffect(() => {
    if (!hasPendingOperations && lastSyncTime) {
      setLastSyncTime(new Date());
    }
  }, [hasPendingOperations, lastSyncTime]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  /**
   * Handle indicator press
   */
  const handleIndicatorPress = useCallback(() => {
    performanceMonitor.recordMetric("sync_indicator_press", Date.now());

    if (hasFailedOperations) {
      Alert.alert(
        "同期エラー",
        `${queueStatus.failedOperations.length}件の操作が失敗しました。失敗した操作をクリアしますか？`,
        [
          { text: "キャンセル", style: "cancel" },
          {
            text: "クリア",
            onPress: clearFailedOperations,
            style: "destructive",
          },
        ],
      );
    } else if (hasPendingOperations) {
      Alert.alert(
        "同期待機中",
        `${queueStatus.queueLength}件の操作が同期待ちです。手動で同期しますか？`,
        [
          { text: "キャンセル", style: "cancel" },
          {
            text: "同期",
            onPress: handleManualSync,
          },
        ],
      );
    } else {
      setShowDetails((prev) => !prev);
    }

    onSyncPress?.();
  }, [
    hasFailedOperations,
    hasPendingOperations,
    queueStatus,
    clearFailedOperations,
    onSyncPress,
  ]);

  /**
   * Handle manual sync
   */
  const handleManualSync = useCallback(async () => {
    if (!isOnline) {
      Alert.alert(
        "オフライン状態",
        "ネットワーク接続がありません。接続を確認してから再試行してください。",
        [{ text: "OK" }],
      );
      return;
    }

    try {
      await forceSyncAll();
      setLastSyncTime(new Date());

      Alert.alert("同期完了", "全ての操作を同期しました。", [{ text: "OK" }]);
    } catch (error) {
      Alert.alert(
        "同期エラー",
        error instanceof Error
          ? error.message
          : "同期中にエラーが発生しました。",
        [{ text: "OK" }],
      );
    }
  }, [isOnline, forceSyncAll]);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  /**
   * Get indicator icon based on state
   */
  const getIndicatorIcon = useMemo(() => {
    if (hasFailedOperations) return "alert-circle";
    if (hasPendingOperations) return "clock-outline";
    if (isReconnecting) return "sync";
    if (!isOnline) return "wifi-off";

    switch (quality) {
      case "excellent":
        return "wifi-strength-4";
      case "good":
        return "wifi-strength-3";
      case "fair":
        return "wifi-strength-2";
      case "poor":
        return "wifi-strength-1";
      default:
        return "wifi-strength-outline";
    }
  }, [
    hasFailedOperations,
    hasPendingOperations,
    isReconnecting,
    isOnline,
    quality,
  ]);

  /**
   * Get indicator color based on state
   */
  const getIndicatorColor = useMemo(() => {
    if (hasFailedOperations) return "#ef4444";
    if (hasPendingOperations) return "#f59e0b";
    return connectionColor;
  }, [hasFailedOperations, hasPendingOperations, connectionColor]);

  /**
   * Get status text
   */
  const getStatusText = useMemo(() => {
    if (hasFailedOperations) {
      return `${queueStatus.failedOperations.length}件のエラー`;
    }
    if (hasPendingOperations) {
      return `${queueStatus.queueLength}件待機中`;
    }
    return connectionMessage;
  }, [
    hasFailedOperations,
    hasPendingOperations,
    queueStatus,
    connectionMessage,
  ]);

  /**
   * Get position styles
   */
  const getPositionStyle = useMemo(() => {
    const { width, height } = Dimensions.get("window");
    const margin = 16;

    switch (position) {
      case "top-left":
        return { top: margin + 50, left: margin };
      case "top-right":
        return { top: margin + 50, right: margin };
      case "bottom-left":
        return { bottom: margin, left: margin };
      case "bottom-right":
        return { bottom: margin, right: margin };
      default:
        return { top: margin + 50, right: margin };
    }
  }, [position]);

  /**
   * Rotation interpolation
   */
  const rotateInterpolation = animations.rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <View style={[styles.container, getPositionStyle, style]}>
      {/* Main Indicator */}
      <TouchableOpacity
        style={[
          styles.indicator,
          { backgroundColor: getIndicatorColor + "20" },
        ]}
        onPress={handleIndicatorPress}
        activeOpacity={0.7}
      >
        <Animated.View
          style={[
            styles.iconContainer,
            {
              transform: [
                { scale: animations.pulseAnim },
                { rotate: isReconnecting ? rotateInterpolation : "0deg" },
              ],
            },
          ]}
        >
          <Icon name={getIndicatorIcon} size={20} color={getIndicatorColor} />
        </Animated.View>

        {(hasPendingOperations || hasFailedOperations) && (
          <View style={[styles.badge, { backgroundColor: getIndicatorColor }]}>
            <Text style={styles.badgeText}>
              {hasFailedOperations
                ? queueStatus.failedOperations.length
                : queueStatus.queueLength}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Details Panel */}
      {showDetails_internal && (
        <Animated.View
          style={[
            styles.detailsPanel,
            {
              transform: [{ translateX: animations.slideAnim }],
              opacity: animations.opacityAnim,
            },
          ]}
        >
          {/* Connection Status */}
          <View style={styles.detailRow}>
            <Icon name="wifi" size={16} color="#666" />
            <Text style={styles.detailText}>{getStatusText}</Text>
          </View>

          {/* Latency */}
          {isOnline && (
            <View style={styles.detailRow}>
              <Icon name="speedometer" size={16} color="#666" />
              <Text style={styles.detailText}>{latency}ms</Text>
            </View>
          )}

          {/* Last Sync */}
          {lastSyncTime && (
            <View style={styles.detailRow}>
              <Icon name="clock-outline" size={16} color="#666" />
              <Text style={styles.detailText}>
                最終同期:{" "}
                {lastSyncTime.toLocaleTimeString("ja-JP", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          )}

          {/* Queue Status */}
          {hasPendingOperations && (
            <View style={styles.detailRow}>
              <Icon name="queue-music" size={16} color="#f59e0b" />
              <Text style={[styles.detailText, { color: "#f59e0b" }]}>
                {queueStatus.queueLength}件の操作待機中
              </Text>
            </View>
          )}

          {/* Failed Operations */}
          {hasFailedOperations && (
            <View style={styles.detailRow}>
              <Icon name="alert-circle" size={16} color="#ef4444" />
              <Text style={[styles.detailText, { color: "#ef4444" }]}>
                {queueStatus.failedOperations.length}件のエラー
              </Text>
            </View>
          )}

          {/* Manual Sync Button */}
          {(hasPendingOperations || hasFailedOperations) && (
            <TouchableOpacity
              style={styles.syncButton}
              onPress={
                hasFailedOperations ? clearFailedOperations : handleManualSync
              }
            >
              <Icon
                name={hasFailedOperations ? "delete" : "sync"}
                size={14}
                color="#fff"
              />
              <Text style={styles.syncButtonText}>
                {hasFailedOperations ? "クリア" : "同期"}
              </Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      )}
    </View>
  );
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    zIndex: 1000,
    alignItems: "flex-end",
  },

  indicator: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },

  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ef4444",
  },

  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
  },

  detailsPanel: {
    position: "absolute",
    top: 0,
    right: 52,
    minWidth: 200,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    paddingVertical: 2,
  },

  detailText: {
    marginLeft: 8,
    fontSize: 12,
    color: "#333",
    flex: 1,
  },

  syncButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3B82F6",
    borderRadius: 6,
    padding: 8,
    marginTop: 4,
  },

  syncButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
});

// ============================================================================
// PERFORMANCE-OPTIMIZED EXPORT
// ============================================================================

export default React.memo(RealtimeSyncIndicator);
