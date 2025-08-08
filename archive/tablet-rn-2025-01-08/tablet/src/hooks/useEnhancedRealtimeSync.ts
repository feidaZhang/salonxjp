/**
 * Enhanced Real-time Sync Hooks for SalonX Tablet
 * ===============================================
 *
 * React Native hooks that integrate with the enhanced real-time service to provide:
 * - Seamless appointment and client synchronization across devices
 * - Connection state monitoring with Japanese UI feedback
 * - Offline queue management with automatic sync
 * - Conflict resolution with user-friendly Japanese dialogs
 * - Performance optimization for 60fps tablet UI
 * - Japanese cultural compliance in all notifications
 */

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { Alert, Platform } from "react-native";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import {
  enhancedRealtimeService,
  ConnectionState,
  RealtimeCallbacks,
  SyncStatus,
  ConflictData,
  SyncMetadata,
} from "@salonx/supabase-client/src/realtime-enhanced";
import {
  BusinessAppointment,
  BusinessClient,
  AppointmentFormData,
  ClientFormData,
} from "@salonx/shared-types";
import { JAPANESE_TERMS } from "../utils/culturalCompliance";
import { LoggingService } from "../services/LoggingService";
import { performanceMonitor } from "../utils/performanceMonitor";
import NetInfo from "@react-native-community/netinfo";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

/**
 * Enhanced sync configuration
 */
export interface EnhancedSyncConfig {
  enableOfflineSync?: boolean;
  enableConflictResolution?: boolean;
  autoReconnect?: boolean;
  performanceOptimization?: boolean;
  conflictNotifications?: boolean;
  debugMode?: boolean;
}

/**
 * Sync status for UI feedback
 */
export interface UISyncStatus {
  isOnline: boolean;
  isReconnecting: boolean;
  isSyncing: boolean;
  queueLength: number;
  lastSync?: Date;
  syncQuality: "excellent" | "good" | "fair" | "poor" | "offline";
  errorMessage?: string;
}

/**
 * Conflict resolution UI data
 */
export interface UIConflictData {
  conflictId: string;
  title: string;
  description: string;
  localData: any;
  remoteData: any;
  suggestedAction: string;
  onResolve: (strategy: "local" | "remote" | "manual") => void;
}

// ============================================================================
// ENHANCED APPOINTMENT SYNC HOOK
// ============================================================================

/**
 * Enhanced real-time appointment synchronization with conflict resolution
 */
export function useEnhancedAppointmentSync(
  dateRange: { startDate: Date; endDate: Date },
  staffIds?: string[],
  config: EnhancedSyncConfig = {},
) {
  const queryClient = useQueryClient();
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const conflictsRef = useRef<Map<string, UIConflictData>>(new Map());
  const lastSyncRef = useRef<Date | null>(null);

  const [syncStatus, setSyncStatus] = useState<UISyncStatus>({
    isOnline: true,
    isReconnecting: false,
    isSyncing: false,
    queueLength: 0,
    syncQuality: "good",
  });

  const [conflicts, setConflicts] = useState<UIConflictData[]>([]);
  const [syncMetrics, setSyncMetrics] = useState({
    totalUpdates: 0,
    averageLatency: 0,
    conflictCount: 0,
    lastUpdateTime: null as Date | null,
  });

  /**
   * Performance-optimized appointment query
   */
  const appointmentsQuery = useQuery({
    queryKey: ["appointments", "enhanced", dateRange, staffIds],
    queryFn: async () => {
      const startTime = performance.now();

      // Implementation would fetch appointments from AppointmentService
      // This is a placeholder for the actual implementation
      const appointments: BusinessAppointment[] = [];

      const endTime = performance.now();
      performanceMonitor.recordMetric(
        "appointment_query_time",
        endTime - startTime,
      );

      return appointments;
    },
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!dateRange.startDate && !!dateRange.endDate,
    meta: {
      errorMessage: JAPANESE_TERMS.networkError,
    },
  });

  /**
   * Handle appointment insertions with performance tracking
   */
  const handleAppointmentInsert = useCallback(
    async (appointment: BusinessAppointment, metadata: SyncMetadata) => {
      const startTime = performance.now();

      try {
        // Update query cache optimistically
        queryClient.setQueryData(
          ["appointments", "enhanced", dateRange, staffIds],
          (oldData: BusinessAppointment[] | undefined) => {
            if (!oldData) return [appointment];

            // Check for duplicates
            if (oldData.find((apt) => apt.id === appointment.id)) {
              return oldData;
            }

            // Insert and sort by start time
            const newData = [...oldData, appointment];
            return newData.sort(
              (a, b) => a.startTime.getTime() - b.startTime.getTime(),
            );
          },
        );

        // Update metrics
        setSyncMetrics((prev) => ({
          ...prev,
          totalUpdates: prev.totalUpdates + 1,
          averageLatency: (prev.averageLatency + metadata.propagationTime) / 2,
          lastUpdateTime: new Date(),
        }));

        lastSyncRef.current = new Date();

        const endTime = performance.now();
        performanceMonitor.recordMetric(
          "appointment_insert_time",
          endTime - startTime,
        );

        await LoggingService.logInfo("enhanced_appointment_insert", {
          appointmentId: appointment.id,
          propagationTime: metadata.propagationTime,
          syncId: metadata.syncId,
        });
      } catch (error) {
        await LoggingService.logError(
          "enhanced_appointment_insert_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            appointmentId: appointment.id,
            metadata,
          },
        );
      }
    },
    [queryClient, dateRange, staffIds],
  );

  /**
   * Handle appointment updates with conflict detection
   */
  const handleAppointmentUpdate = useCallback(
    async (
      appointment: BusinessAppointment,
      previousAppointment: BusinessAppointment,
      metadata: SyncMetadata,
    ) => {
      const startTime = performance.now();

      try {
        // Update query cache
        queryClient.setQueryData(
          ["appointments", "enhanced", dateRange, staffIds],
          (oldData: BusinessAppointment[] | undefined) => {
            if (!oldData) return [appointment];

            return oldData.map((apt) =>
              apt.id === appointment.id ? appointment : apt,
            );
          },
        );

        // Update metrics
        setSyncMetrics((prev) => ({
          ...prev,
          totalUpdates: prev.totalUpdates + 1,
          averageLatency: (prev.averageLatency + metadata.propagationTime) / 2,
          lastUpdateTime: new Date(),
        }));

        lastSyncRef.current = new Date();

        const endTime = performance.now();
        performanceMonitor.recordMetric(
          "appointment_update_time",
          endTime - startTime,
        );

        await LoggingService.logInfo("enhanced_appointment_update", {
          appointmentId: appointment.id,
          changes: Object.keys(appointment).filter(
            (key) =>
              JSON.stringify((appointment as any)[key]) !==
              JSON.stringify((previousAppointment as any)[key]),
          ),
          propagationTime: metadata.propagationTime,
        });
      } catch (error) {
        await LoggingService.logError(
          "enhanced_appointment_update_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            appointmentId: appointment.id,
            metadata,
          },
        );
      }
    },
    [queryClient, dateRange, staffIds],
  );

  /**
   * Handle appointment deletions
   */
  const handleAppointmentDelete = useCallback(
    async (appointmentId: string, metadata: SyncMetadata) => {
      try {
        // Update query cache
        queryClient.setQueryData(
          ["appointments", "enhanced", dateRange, staffIds],
          (oldData: BusinessAppointment[] | undefined) => {
            if (!oldData) return [];
            return oldData.filter((apt) => apt.id !== appointmentId);
          },
        );

        lastSyncRef.current = new Date();

        await LoggingService.logInfo("enhanced_appointment_delete", {
          appointmentId,
          propagationTime: metadata.propagationTime,
        });
      } catch (error) {
        await LoggingService.logError(
          "enhanced_appointment_delete_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            appointmentId,
            metadata,
          },
        );
      }
    },
    [queryClient, dateRange, staffIds],
  );

  /**
   * Handle appointment conflicts with Japanese UI
   */
  const handleAppointmentConflict = useCallback(
    async (conflict: ConflictData<BusinessAppointment>) => {
      const appointment = conflict.localData;
      const conflictingAppointment = conflict.remoteData;

      const uiConflict: UIConflictData = {
        conflictId: conflict.conflictId,
        title: "予約の競合が発生しました",
        description: `${appointment.client?.formalName || "お客様"}の予約が他の予約と時間が重複しています。`,
        localData: appointment,
        remoteData: conflictingAppointment,
        suggestedAction: "手動で調整してください",
        onResolve: (strategy) => {
          if (strategy === "manual") {
            Alert.alert(
              "予約の調整",
              "予約スケジュールを手動で調整してください。\n重複する時間:\n" +
                `• ${appointment.formattedTimeRange}\n` +
                `• ${conflictingAppointment.formattedTimeRange}`,
              [
                { text: "キャンセル", style: "cancel" },
                {
                  text: "調整する",
                  onPress: () => {
                    // Navigate to appointment edit screen
                    // This would be handled by the parent component
                  },
                },
              ],
            );
          }

          // Remove conflict from UI
          setConflicts((prev) =>
            prev.filter((c) => c.conflictId !== conflict.conflictId),
          );
          conflictsRef.current.delete(conflict.conflictId);
        },
      };

      // Add to conflicts list
      conflictsRef.current.set(conflict.conflictId, uiConflict);
      setConflicts(Array.from(conflictsRef.current.values()));

      // Update metrics
      setSyncMetrics((prev) => ({
        ...prev,
        conflictCount: prev.conflictCount + 1,
      }));

      await LoggingService.logInfo("enhanced_appointment_conflict", {
        conflictId: conflict.conflictId,
        appointmentId: appointment.id,
        conflictingAppointmentId: conflictingAppointment.id,
      });
    },
    [],
  );

  /**
   * Handle sync completion
   */
  const handleSyncComplete = useCallback(async (operations: SyncStatus[]) => {
    setSyncStatus((prev) => ({
      ...prev,
      isSyncing: false,
      queueLength: 0,
      lastSync: new Date(),
    }));

    const completedCount = operations.filter(
      (op) => op.status === "completed",
    ).length;
    const failedCount = operations.filter(
      (op) => op.status === "failed",
    ).length;

    if (failedCount > 0) {
      Alert.alert(
        "同期エラー",
        `${failedCount}件の操作が失敗しました。\n${completedCount}件は正常に同期されました。`,
        [{ text: "OK" }],
      );
    }

    await LoggingService.logInfo("enhanced_sync_complete", {
      totalOperations: operations.length,
      completed: completedCount,
      failed: failedCount,
    });
  }, []);

  /**
   * Handle sync errors with Japanese messages
   */
  const handleSyncError = useCallback(
    async (error: string, operation?: any) => {
      setSyncStatus((prev) => ({
        ...prev,
        errorMessage: error,
      }));

      if (config.debugMode) {
        Alert.alert("同期エラー", error, [{ text: "OK" }]);
      }

      await LoggingService.logError("enhanced_sync_error", new Error(error), {
        operation: operation?.id,
      });
    },
    [config.debugMode],
  );

  /**
   * Appointment callbacks for enhanced service
   */
  const appointmentCallbacks: RealtimeCallbacks<BusinessAppointment> = useMemo(
    () => ({
      onInsert: handleAppointmentInsert,
      onUpdate: handleAppointmentUpdate,
      onDelete: handleAppointmentDelete,
      onConflict: handleAppointmentConflict,
      onSyncComplete: handleSyncComplete,
      onError: handleSyncError,
    }),
    [
      handleAppointmentInsert,
      handleAppointmentUpdate,
      handleAppointmentDelete,
      handleAppointmentConflict,
      handleSyncComplete,
      handleSyncError,
    ],
  );

  /**
   * Setup real-time subscription
   */
  useEffect(() => {
    if (!config.enableOfflineSync) return;

    const unsubscribe = enhancedRealtimeService.subscribeToAppointments(
      dateRange,
      staffIds,
      appointmentCallbacks,
    );

    unsubscribeRef.current = unsubscribe;

    return () => {
      unsubscribe();
      unsubscribeRef.current = null;
    };
  }, [dateRange, staffIds, appointmentCallbacks, config.enableOfflineSync]);

  /**
   * Monitor connection state
   */
  useEffect(() => {
    const unsubscribe = enhancedRealtimeService.subscribeToConnectionState(
      (connectionState: ConnectionState) => {
        setSyncStatus((prev) => ({
          ...prev,
          isOnline: connectionState.isOnline,
          isReconnecting: connectionState.isReconnecting,
          syncQuality:
            connectionState.quality === "disconnected"
              ? "offline"
              : connectionState.quality,
        }));
      },
    );

    return unsubscribe;
  }, []);

  /**
   * Monitor offline queue
   */
  useEffect(() => {
    const interval = setInterval(() => {
      const queueStatus = enhancedRealtimeService.getOfflineQueueStatus();
      setSyncStatus((prev) => ({
        ...prev,
        queueLength: queueStatus.queueLength,
        isSyncing: queueStatus.queueLength > 0 && prev.isOnline,
      }));
    }, 2000); // Check every 2 seconds

    return () => clearInterval(interval);
  }, []);

  /**
   * Force sync all pending operations
   */
  const forceSyncAll = useCallback(async () => {
    if (!syncStatus.isOnline) {
      Alert.alert(
        "オフライン状態",
        "ネットワーク接続がありません。接続を確認してから再試行してください。",
        [{ text: "OK" }],
      );
      return;
    }

    try {
      setSyncStatus((prev) => ({ ...prev, isSyncing: true }));
      const results = await enhancedRealtimeService.forceSyncAll();

      const successCount = results.filter(
        (r) => r.status === "completed",
      ).length;
      Alert.alert("同期完了", `${successCount}件の操作を同期しました。`, [
        { text: "OK" },
      ]);
    } catch (error) {
      Alert.alert(
        "同期エラー",
        error instanceof Error
          ? error.message
          : "同期中にエラーが発生しました。",
        [{ text: "OK" }],
      );
    } finally {
      setSyncStatus((prev) => ({ ...prev, isSyncing: false }));
    }
  }, [syncStatus.isOnline]);

  return {
    // Data
    appointments: appointmentsQuery.data || [],

    // Loading states
    isLoading: appointmentsQuery.isLoading,
    isRefreshing: appointmentsQuery.isFetching,

    // Sync status
    syncStatus,
    conflicts,
    syncMetrics,

    // Actions
    forceSyncAll,

    // Query controls
    refetch: appointmentsQuery.refetch,

    // Performance metrics
    lastSyncTime: lastSyncRef.current,
  };
}

// ============================================================================
// ENHANCED CLIENT SYNC HOOK
// ============================================================================

/**
 * Enhanced client data synchronization
 */
export function useEnhancedClientSync(config: EnhancedSyncConfig = {}) {
  const queryClient = useQueryClient();
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const [syncStatus, setSyncStatus] = useState<UISyncStatus>({
    isOnline: true,
    isReconnecting: false,
    isSyncing: false,
    queueLength: 0,
    syncQuality: "good",
  });

  /**
   * Handle client data changes
   */
  const handleClientInsert = useCallback(
    async (client: BusinessClient, metadata: SyncMetadata) => {
      try {
        // Update all relevant client queries
        queryClient.invalidateQueries({ queryKey: ["clients"] });

        await LoggingService.logInfo("enhanced_client_insert", {
          clientId: client.id,
          propagationTime: metadata.propagationTime,
        });
      } catch (error) {
        await LoggingService.logError(
          "enhanced_client_insert_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            clientId: client.id,
          },
        );
      }
    },
    [queryClient],
  );

  const handleClientUpdate = useCallback(
    async (
      client: BusinessClient,
      previousClient: BusinessClient,
      metadata: SyncMetadata,
    ) => {
      try {
        // Update specific client queries
        queryClient.setQueryData(["client", client.id], client);
        queryClient.invalidateQueries({ queryKey: ["clients"] });

        await LoggingService.logInfo("enhanced_client_update", {
          clientId: client.id,
          propagationTime: metadata.propagationTime,
        });
      } catch (error) {
        await LoggingService.logError(
          "enhanced_client_update_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            clientId: client.id,
          },
        );
      }
    },
    [queryClient],
  );

  const handleClientDelete = useCallback(
    async (clientId: string, metadata: SyncMetadata) => {
      try {
        // Remove from all client queries
        queryClient.removeQueries({ queryKey: ["client", clientId] });
        queryClient.invalidateQueries({ queryKey: ["clients"] });

        await LoggingService.logInfo("enhanced_client_delete", {
          clientId,
          propagationTime: metadata.propagationTime,
        });
      } catch (error) {
        await LoggingService.logError(
          "enhanced_client_delete_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            clientId,
          },
        );
      }
    },
    [queryClient],
  );

  const handleSyncError = useCallback(
    async (error: string) => {
      setSyncStatus((prev) => ({
        ...prev,
        errorMessage: error,
      }));

      if (config.debugMode) {
        Alert.alert("お客様データ同期エラー", error, [{ text: "OK" }]);
      }
    },
    [config.debugMode],
  );

  /**
   * Client callbacks for enhanced service
   */
  const clientCallbacks: RealtimeCallbacks<BusinessClient> = useMemo(
    () => ({
      onInsert: handleClientInsert,
      onUpdate: handleClientUpdate,
      onDelete: handleClientDelete,
      onError: handleSyncError,
    }),
    [
      handleClientInsert,
      handleClientUpdate,
      handleClientDelete,
      handleSyncError,
    ],
  );

  /**
   * Setup client synchronization
   */
  useEffect(() => {
    if (!config.enableOfflineSync) return;

    const unsubscribe =
      enhancedRealtimeService.subscribeToClients(clientCallbacks);
    unsubscribeRef.current = unsubscribe;

    return () => {
      unsubscribe();
      unsubscribeRef.current = null;
    };
  }, [clientCallbacks, config.enableOfflineSync]);

  return {
    syncStatus,
  };
}

// ============================================================================
// CONNECTION MONITOR HOOK
// ============================================================================

/**
 * Monitor connection state with Japanese UI feedback
 */
export function useConnectionMonitor() {
  const [connectionState, setConnectionState] = useState<ConnectionState>(
    enhancedRealtimeService.getConnectionState(),
  );
  const [networkState, setNetworkState] = useState<any>(null);

  /**
   * Monitor connection state changes
   */
  useEffect(() => {
    const unsubscribe = enhancedRealtimeService.subscribeToConnectionState(
      (state: ConnectionState) => {
        setConnectionState(state);
      },
    );

    return unsubscribe;
  }, []);

  /**
   * Monitor device network state
   */
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setNetworkState(state);
    });

    // Get initial state
    NetInfo.fetch().then(setNetworkState);

    return unsubscribe;
  }, []);

  /**
   * Get connection quality message in Japanese
   */
  const getConnectionMessage = useCallback(() => {
    if (!connectionState.isOnline) {
      return "オフライン - 接続を確認してください";
    }

    if (connectionState.isReconnecting) {
      return "再接続中...";
    }

    switch (connectionState.quality) {
      case "excellent":
        return "接続状態：優秀";
      case "good":
        return "接続状態：良好";
      case "fair":
        return "接続状態：普通";
      case "poor":
        return "接続状態：不安定";
      default:
        return "接続状態：不明";
    }
  }, [connectionState]);

  /**
   * Get connection indicator color
   */
  const getConnectionColor = useCallback(() => {
    if (!connectionState.isOnline) return "#ef4444";

    switch (connectionState.quality) {
      case "excellent":
        return "#10b981";
      case "good":
        return "#22c55e";
      case "fair":
        return "#f59e0b";
      case "poor":
        return "#f97316";
      default:
        return "#6b7280";
    }
  }, [connectionState]);

  return {
    connectionState,
    networkState,
    isOnline: connectionState.isOnline,
    isReconnecting: connectionState.isReconnecting,
    latency: connectionState.latency,
    quality: connectionState.quality,
    connectionMessage: getConnectionMessage(),
    connectionColor: getConnectionColor(),

    // Actions
    getOfflineQueueStatus: enhancedRealtimeService.getOfflineQueueStatus.bind(
      enhancedRealtimeService,
    ),
    forceSyncAll: enhancedRealtimeService.forceSyncAll.bind(
      enhancedRealtimeService,
    ),
  };
}

// ============================================================================
// OFFLINE SYNC HOOK
// ============================================================================

/**
 * Manage offline operations and sync queue
 */
export function useOfflineSync() {
  const [queueStatus, setQueueStatus] = useState({
    queueLength: 0,
    pendingOperations: [],
    failedOperations: [],
  });

  /**
   * Update queue status periodically
   */
  useEffect(() => {
    const updateStatus = () => {
      const status = enhancedRealtimeService.getOfflineQueueStatus();
      setQueueStatus(status);
    };

    updateStatus(); // Initial update
    const interval = setInterval(updateStatus, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  /**
   * Queue appointment operation
   */
  const queueAppointmentOperation = useCallback(
    async (
      operation: "create" | "update" | "delete",
      data: AppointmentFormData | Partial<BusinessAppointment>,
      priority: "high" | "medium" | "low" = "medium",
    ) => {
      try {
        const operationId = await enhancedRealtimeService.queueOperation(
          operation,
          "appointments",
          data,
          priority,
        );

        return operationId;
      } catch (error) {
        throw new Error(
          error instanceof Error
            ? error.message
            : "操作をキューに追加できませんでした",
        );
      }
    },
    [],
  );

  /**
   * Queue client operation
   */
  const queueClientOperation = useCallback(
    async (
      operation: "create" | "update" | "delete",
      data: ClientFormData | Partial<BusinessClient>,
      priority: "high" | "medium" | "low" = "medium",
    ) => {
      try {
        const operationId = await enhancedRealtimeService.queueOperation(
          operation,
          "clients",
          data,
          priority,
        );

        return operationId;
      } catch (error) {
        throw new Error(
          error instanceof Error
            ? error.message
            : "操作をキューに追加できませんでした",
        );
      }
    },
    [],
  );

  /**
   * Clear failed operations
   */
  const clearFailedOperations = useCallback(() => {
    enhancedRealtimeService.clearOfflineQueue();
    setQueueStatus((prev) => ({
      ...prev,
      failedOperations: [],
      queueLength: 0,
    }));
  }, []);

  return {
    queueStatus,
    hasPendingOperations: queueStatus.queueLength > 0,
    hasFailedOperations: queueStatus.failedOperations.length > 0,

    // Actions
    queueAppointmentOperation,
    queueClientOperation,
    clearFailedOperations,
    forceSyncAll: enhancedRealtimeService.forceSyncAll.bind(
      enhancedRealtimeService,
    ),
    getSyncStatus: enhancedRealtimeService.getSyncStatus.bind(
      enhancedRealtimeService,
    ),
  };
}
