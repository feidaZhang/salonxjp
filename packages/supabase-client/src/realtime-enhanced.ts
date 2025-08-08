/**
 * Enhanced Real-time Synchronization Service for SalonX
 * ===================================================
 *
 * Comprehensive real-time sync system with:
 * - Multi-device appointment and client synchronization
 * - Robust WebSocket connection management with auto-reconnect
 * - Conflict detection and resolution strategies
 * - Offline queue with automatic sync on connection restore
 * - Performance-optimized updates <1s propagation
 * - Japanese cultural compliance and error messages
 * - Connection state monitoring and graceful degradation
 *
 * Performance Targets:
 * - Update propagation: <1s across all devices
 * - WebSocket latency: <100ms for local network
 * - Reconnection time: <3s after network restore
 * - Sync queue processing: <5s for pending operations
 */

import { supabase, authService } from "./client";
import { RealtimeChannel } from "@supabase/supabase-js";
import {
  BusinessAppointment,
  BusinessClient,
  BusinessTransaction,
  toBusinessAppointment,
  toBusinessClient,
  toBusinessTransaction,
  formatJapaneseDateTime,
} from "@salonx/shared-types";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

/**
 * Connection state for monitoring WebSocket health
 */
export interface ConnectionState {
  isOnline: boolean;
  isReconnecting: boolean;
  lastConnected: Date | null;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
  connectionId: string;
  latency: number;
  quality: "excellent" | "good" | "fair" | "poor" | "disconnected";
}

/**
 * Real-time operation for offline queue
 */
export interface RealtimeOperation {
  id: string;
  operation: "create" | "update" | "delete" | "conflict_resolve";
  table: "appointments" | "clients" | "transactions";
  data: any;
  originalData?: any;
  timestamp: Date;
  priority: "high" | "medium" | "low";
  retryCount: number;
  maxRetries: number;
  deviceId: string;
  salonId: string;
}

/**
 * Conflict resolution strategy
 */
export interface ConflictResolution {
  strategy:
    | "last_write_wins"
    | "manual_resolution"
    | "merge_fields"
    | "rollback";
  resolvedData?: any;
  rejectedData?: any;
  conflictFields?: string[];
  resolutionNotes?: string;
}

/**
 * Sync status for real-time operations
 */
export interface SyncStatus {
  operation: RealtimeOperation;
  status: "pending" | "syncing" | "completed" | "failed" | "conflict";
  error?: string;
  conflictResolution?: ConflictResolution;
  timestamp: Date;
}

/**
 * Real-time subscription callbacks
 */
export interface RealtimeCallbacks<T> {
  onInsert?: (data: T, metadata: SyncMetadata) => void | Promise<void>;
  onUpdate?: (
    data: T,
    previousData: T,
    metadata: SyncMetadata,
  ) => void | Promise<void>;
  onDelete?: (id: string, metadata: SyncMetadata) => void | Promise<void>;
  onConflict?: (conflict: ConflictData<T>) => void | Promise<void>;
  onSyncComplete?: (operations: SyncStatus[]) => void | Promise<void>;
  onError?: (
    error: string,
    operation?: RealtimeOperation,
  ) => void | Promise<void>;
}

/**
 * Sync metadata for tracking changes
 */
export interface SyncMetadata {
  timestamp: Date;
  deviceId: string;
  userId: string;
  salonId: string;
  syncId: string;
  propagationTime: number;
}

/**
 * Conflict data for resolution
 */
export interface ConflictData<T> {
  conflictId: string;
  table: string;
  recordId: string;
  localData: T;
  remoteData: T;
  conflictFields: string[];
  lastSyncTime: Date;
  suggestions: ConflictResolution[];
}

// ============================================================================
// ENHANCED REALTIME SERVICE
// ============================================================================

/**
 * Enhanced real-time service with comprehensive sync capabilities
 */
export class EnhancedRealtimeService {
  private static instance: EnhancedRealtimeService;
  private channels: Map<string, RealtimeChannel> = new Map();
  private subscriptions: Map<string, RealtimeCallbacks<any>> = new Map();
  private offlineQueue: RealtimeOperation[] = [];
  private syncStatuses: Map<string, SyncStatus> = new Map();
  private deviceId: string;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private connectionStartTime: Date | null = null;

  private connectionState: ConnectionState = {
    isOnline: false,
    isReconnecting: false,
    lastConnected: null,
    reconnectAttempts: 0,
    maxReconnectAttempts: 10,
    connectionId: "",
    latency: 0,
    quality: "disconnected",
  };

  static getInstance(): EnhancedRealtimeService {
    if (!EnhancedRealtimeService.instance) {
      EnhancedRealtimeService.instance = new EnhancedRealtimeService();
    }
    return EnhancedRealtimeService.instance;
  }

  private constructor() {
    this.deviceId = this.generateDeviceId();
    this.initializeConnection();
    this.setupAuthListener();
    this.startHeartbeat();
    this.setupOfflineDetection();
  }

  /**
   * Generate unique device identifier
   */
  private generateDeviceId(): string {
    return `device_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }

  /**
   * Initialize WebSocket connection with monitoring
   */
  private initializeConnection() {
    supabase.realtime.onOpen(() => {
      this.connectionStartTime = new Date();
      this.updateConnectionState({
        isOnline: true,
        isReconnecting: false,
        lastConnected: new Date(),
        reconnectAttempts: 0,
        connectionId: `conn_${Date.now()}`,
        quality: "good",
      });

      console.log("[SalonX Enhanced] Real-time connection established");
      this.notifyConnectionChange(true);
      this.processOfflineQueue();
    });

    supabase.realtime.onClose(() => {
      this.updateConnectionState({
        isOnline: false,
        quality: "disconnected",
      });

      console.log("[SalonX Enhanced] Real-time connection closed");
      this.notifyConnectionChange(false);
      this.scheduleReconnection();
    });

    supabase.realtime.onError((error) => {
      console.error("[SalonX Enhanced] Real-time connection error:", error);
      this.updateConnectionState({
        isOnline: false,
        quality: "poor",
      });
      this.notifyConnectionChange(false);
      this.scheduleReconnection();
    });
  }

  /**
   * Update connection state and notify subscribers
   */
  private updateConnectionState(updates: Partial<ConnectionState>) {
    this.connectionState = { ...this.connectionState, ...updates };

    // Calculate latency if we have connection start time
    if (updates.isOnline && this.connectionStartTime) {
      const latency = Date.now() - this.connectionStartTime.getTime();
      this.connectionState.latency = latency;

      // Update quality based on latency
      if (latency < 50) this.connectionState.quality = "excellent";
      else if (latency < 100) this.connectionState.quality = "good";
      else if (latency < 300) this.connectionState.quality = "fair";
      else this.connectionState.quality = "poor";
    }
  }

  /**
   * Start heartbeat monitoring for connection quality
   */
  private startHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    this.heartbeatInterval = setInterval(() => {
      if (this.connectionState.isOnline) {
        const heartbeatStart = Date.now();

        // Send ping and measure response time
        const pingChannel = supabase.channel(`heartbeat-${this.deviceId}`);
        pingChannel.subscribe((status) => {
          if (status === "SUBSCRIBED") {
            const latency = Date.now() - heartbeatStart;
            this.updateConnectionState({ latency });

            // Unsubscribe immediately
            supabase.removeChannel(pingChannel);
          }
        });
      }
    }, 10000); // Every 10 seconds
  }

  /**
   * Setup offline/online detection
   */
  private setupOfflineDetection() {
    if (typeof window !== "undefined") {
      window.addEventListener("online", () => {
        this.updateConnectionState({ isOnline: true });
        this.processOfflineQueue();
      });

      window.addEventListener("offline", () => {
        this.updateConnectionState({
          isOnline: false,
          quality: "disconnected",
        });
      });
    }
  }

  /**
   * Setup authentication state listener
   */
  private setupAuthListener() {
    authService.onAuthStateChange((authState) => {
      if (authState.isAuthenticated && authState.salonId) {
        this.reestablishSubscriptions();
      } else {
        this.cleanupAllSubscriptions();
      }
    });
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  private scheduleReconnection() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    if (
      this.connectionState.reconnectAttempts >=
      this.connectionState.maxReconnectAttempts
    ) {
      console.error("[SalonX Enhanced] Max reconnection attempts reached");
      this.notifyError(
        "接続の最大試行回数に達しました。ページを更新してください。",
      );
      return;
    }

    const delay = Math.min(
      1000 * Math.pow(2, this.connectionState.reconnectAttempts),
      30000,
    );

    this.updateConnectionState({
      isReconnecting: true,
      reconnectAttempts: this.connectionState.reconnectAttempts + 1,
    });

    this.reconnectTimeout = setTimeout(() => {
      console.log(
        `[SalonX Enhanced] Attempting reconnection (${this.connectionState.reconnectAttempts})`,
      );
      this.reestablishSubscriptions();
    }, delay);
  }

  // ============================================================================
  // SUBSCRIPTION MANAGEMENT
  // ============================================================================

  /**
   * Subscribe to appointment changes with conflict detection
   */
  subscribeToAppointments(
    dateRange: { startDate: Date; endDate: Date },
    staffIds?: string[],
    callbacks?: RealtimeCallbacks<BusinessAppointment>,
  ): () => void {
    const authState = authService.getAuthState();
    if (!authState.salonId) {
      console.warn(
        "[SalonX Enhanced] Cannot subscribe to appointments - no salon context",
      );
      return () => {};
    }

    const channelName = `appointments-enhanced-${authState.salonId}-${this.deviceId}`;
    const subscriptionKey = `appointments-${JSON.stringify(dateRange)}-${JSON.stringify(staffIds)}`;

    this.subscriptions.set(subscriptionKey, callbacks || {});

    // Remove existing channel if it exists
    if (this.channels.has(channelName)) {
      this.channels.get(channelName)?.unsubscribe();
    }

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "appointments",
        },
        (payload) => this.handleAppointmentInsert(payload, callbacks),
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "appointments",
        },
        (payload) => this.handleAppointmentUpdate(payload, callbacks),
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "appointments",
        },
        (payload) => this.handleAppointmentDelete(payload, callbacks),
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log(`[SalonX Enhanced] Subscribed to ${channelName}`);
        } else if (status === "CHANNEL_ERROR") {
          console.error(
            `[SalonX Enhanced] Error subscribing to ${channelName}`,
          );
          callbacks?.onError?.("予約のリアルタイム更新に失敗しました");
        }
      });

    this.channels.set(channelName, channel);

    // Return unsubscribe function
    return () => {
      channel.unsubscribe();
      this.channels.delete(channelName);
      this.subscriptions.delete(subscriptionKey);
      console.log(`[SalonX Enhanced] Unsubscribed from ${channelName}`);
    };
  }

  /**
   * Subscribe to client changes with photo and note sync
   */
  subscribeToClients(
    callbacks?: RealtimeCallbacks<BusinessClient>,
  ): () => void {
    const authState = authService.getAuthState();
    if (!authState.salonId) {
      console.warn(
        "[SalonX Enhanced] Cannot subscribe to clients - no salon context",
      );
      return () => {};
    }

    const channelName = `clients-enhanced-${authState.salonId}-${this.deviceId}`;
    const subscriptionKey = "clients-all";

    this.subscriptions.set(subscriptionKey, callbacks || {});

    if (this.channels.has(channelName)) {
      this.channels.get(channelName)?.unsubscribe();
    }

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "clients",
        },
        (payload) => this.handleClientChange(payload, callbacks),
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "client_notes",
        },
        (payload) => this.handleClientNoteChange(payload, callbacks),
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "client_photos",
        },
        (payload) => this.handleClientPhotoChange(payload, callbacks),
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log(`[SalonX Enhanced] Subscribed to ${channelName}`);
        }
      });

    this.channels.set(channelName, channel);

    return () => {
      channel.unsubscribe();
      this.channels.delete(channelName);
      this.subscriptions.delete(subscriptionKey);
    };
  }

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  /**
   * Handle appointment insert with conflict detection
   */
  private async handleAppointmentInsert(
    payload: any,
    callbacks?: RealtimeCallbacks<BusinessAppointment>,
  ) {
    try {
      const appointment = toBusinessAppointment(payload.new);
      const metadata: SyncMetadata = {
        timestamp: new Date(),
        deviceId: payload.new.device_id || "unknown",
        userId: payload.new.updated_by || payload.new.created_by,
        salonId: payload.new.salon_id,
        syncId: `sync_${Date.now()}`,
        propagationTime:
          Date.now() -
          new Date(payload.new.updated_at || payload.new.created_at).getTime(),
      };

      // Check for conflicts (overlapping appointments)
      const conflict = await this.detectAppointmentConflict(appointment);
      if (conflict) {
        await this.handleConflict(
          "appointments",
          appointment.id,
          conflict,
          callbacks?.onConflict,
        );
        return;
      }

      await callbacks?.onInsert?.(appointment, metadata);
      console.log(`[SalonX Enhanced] Appointment inserted: ${appointment.id}`);
    } catch (error) {
      console.error(
        "[SalonX Enhanced] Error processing appointment insert:",
        error,
      );
      callbacks?.onError?.("新しい予約の処理中にエラーが発生しました");
    }
  }

  /**
   * Handle appointment update with conflict resolution
   */
  private async handleAppointmentUpdate(
    payload: any,
    callbacks?: RealtimeCallbacks<BusinessAppointment>,
  ) {
    try {
      const appointment = toBusinessAppointment(payload.new);
      const previousAppointment = toBusinessAppointment(payload.old);

      const metadata: SyncMetadata = {
        timestamp: new Date(),
        deviceId: payload.new.device_id || "unknown",
        userId: payload.new.updated_by,
        salonId: payload.new.salon_id,
        syncId: `sync_${Date.now()}`,
        propagationTime:
          Date.now() - new Date(payload.new.updated_at).getTime(),
      };

      // Skip if this update came from our device (avoid echo)
      if (metadata.deviceId === this.deviceId) {
        return;
      }

      await callbacks?.onUpdate?.(appointment, previousAppointment, metadata);
      console.log(`[SalonX Enhanced] Appointment updated: ${appointment.id}`);
    } catch (error) {
      console.error(
        "[SalonX Enhanced] Error processing appointment update:",
        error,
      );
      callbacks?.onError?.("予約更新の処理中にエラーが発生しました");
    }
  }

  /**
   * Handle appointment deletion
   */
  private async handleAppointmentDelete(
    payload: any,
    callbacks?: RealtimeCallbacks<BusinessAppointment>,
  ) {
    try {
      const appointmentId = payload.old.id;
      const metadata: SyncMetadata = {
        timestamp: new Date(),
        deviceId: payload.old.device_id || "unknown",
        userId: payload.old.updated_by,
        salonId: payload.old.salon_id,
        syncId: `sync_${Date.now()}`,
        propagationTime: 0,
      };

      await callbacks?.onDelete?.(appointmentId, metadata);
      console.log(`[SalonX Enhanced] Appointment deleted: ${appointmentId}`);
    } catch (error) {
      console.error(
        "[SalonX Enhanced] Error processing appointment delete:",
        error,
      );
      callbacks?.onError?.("予約削除の処理中にエラーが発生しました");
    }
  }

  /**
   * Handle client data changes
   */
  private async handleClientChange(
    payload: any,
    callbacks?: RealtimeCallbacks<BusinessClient>,
  ) {
    try {
      const metadata: SyncMetadata = {
        timestamp: new Date(),
        deviceId: payload.new?.device_id || payload.old?.device_id || "unknown",
        userId: payload.new?.updated_by || payload.old?.updated_by,
        salonId: payload.new?.salon_id || payload.old?.salon_id,
        syncId: `sync_${Date.now()}`,
        propagationTime: payload.new
          ? Date.now() - new Date(payload.new.updated_at).getTime()
          : 0,
      };

      if (payload.eventType === "INSERT") {
        const client = toBusinessClient(payload.new);
        await callbacks?.onInsert?.(client, metadata);
      } else if (payload.eventType === "UPDATE") {
        const client = toBusinessClient(payload.new);
        const previousClient = toBusinessClient(payload.old);
        await callbacks?.onUpdate?.(client, previousClient, metadata);
      } else if (payload.eventType === "DELETE") {
        await callbacks?.onDelete?.(payload.old.id, metadata);
      }
    } catch (error) {
      console.error("[SalonX Enhanced] Error processing client change:", error);
      callbacks?.onError?.("お客様情報の処理中にエラーが発生しました");
    }
  }

  /**
   * Handle client note changes
   */
  private async handleClientNoteChange(
    payload: any,
    callbacks?: RealtimeCallbacks<BusinessClient>,
  ) {
    // Trigger client data refresh when notes change
    if (callbacks?.onUpdate) {
      try {
        const clientId = payload.new?.client_id || payload.old?.client_id;
        if (clientId) {
          // Fetch updated client data and trigger update
          const { data: clientData } = await supabase
            .from("clients")
            .select("*")
            .eq("id", clientId)
            .single();

          if (clientData) {
            const client = toBusinessClient(clientData);
            const metadata: SyncMetadata = {
              timestamp: new Date(),
              deviceId: this.deviceId,
              userId: payload.new?.created_by || "",
              salonId: clientData.salon_id,
              syncId: `note_sync_${Date.now()}`,
              propagationTime: 0,
            };

            await callbacks.onUpdate(client, client, metadata);
          }
        }
      } catch (error) {
        console.error(
          "[SalonX Enhanced] Error processing client note change:",
          error,
        );
      }
    }
  }

  /**
   * Handle client photo changes
   */
  private async handleClientPhotoChange(
    payload: any,
    callbacks?: RealtimeCallbacks<BusinessClient>,
  ) {
    // Similar to note changes, trigger client refresh
    await this.handleClientNoteChange(payload, callbacks);
  }

  // ============================================================================
  // CONFLICT DETECTION AND RESOLUTION
  // ============================================================================

  /**
   * Detect appointment scheduling conflicts
   */
  private async detectAppointmentConflict(
    appointment: BusinessAppointment,
  ): Promise<ConflictData<BusinessAppointment> | null> {
    try {
      // Check for overlapping appointments for the same staff
      const { data: conflictingAppointments, error } = await supabase
        .from("appointments")
        .select("*")
        .eq("staff_id", appointment.staffId)
        .neq("id", appointment.id)
        .gte("end_time", appointment.startTime.toISOString())
        .lte("start_time", appointment.endTime.toISOString())
        .in("status", ["confirmed", "scheduled"]);

      if (error) {
        console.error("Error checking appointment conflicts:", error);
        return null;
      }

      if (conflictingAppointments && conflictingAppointments.length > 0) {
        const conflictingAppointment = toBusinessAppointment(
          conflictingAppointments[0],
        );

        return {
          conflictId: `conflict_${Date.now()}`,
          table: "appointments",
          recordId: appointment.id,
          localData: appointment,
          remoteData: conflictingAppointment,
          conflictFields: ["start_time", "end_time", "staff_id"],
          lastSyncTime: new Date(),
          suggestions: [
            {
              strategy: "manual_resolution",
              resolutionNotes:
                "スタッフの予約時間が重複しています。手動で調整が必要です。",
            },
          ],
        };
      }

      return null;
    } catch (error) {
      console.error("Error detecting appointment conflict:", error);
      return null;
    }
  }

  /**
   * Handle conflicts with resolution strategies
   */
  private async handleConflict<T>(
    table: string,
    recordId: string,
    conflict: ConflictData<T>,
    onConflict?: (conflict: ConflictData<T>) => void | Promise<void>,
  ) {
    console.warn(
      `[SalonX Enhanced] Conflict detected in ${table}:${recordId}`,
      conflict,
    );

    // Add conflict to sync status tracking
    const operation: RealtimeOperation = {
      id: conflict.conflictId,
      operation: "conflict_resolve",
      table: table as any,
      data: conflict.remoteData,
      originalData: conflict.localData,
      timestamp: new Date(),
      priority: "high",
      retryCount: 0,
      maxRetries: 1,
      deviceId: this.deviceId,
      salonId: authService.getAuthState().salonId || "",
    };

    this.syncStatuses.set(conflict.conflictId, {
      operation,
      status: "conflict",
      timestamp: new Date(),
    });

    // Notify callback about conflict
    if (onConflict) {
      await onConflict(conflict);
    } else {
      // Default conflict resolution: show Japanese error message
      this.notifyError(
        `データの競合が発生しました。${conflict.resolutionNotes || "手動で解決してください。"}`,
      );
    }
  }

  // ============================================================================
  // OFFLINE QUEUE MANAGEMENT
  // ============================================================================

  /**
   * Queue operation for offline sync
   */
  async queueOperation(
    operation: "create" | "update" | "delete",
    table: "appointments" | "clients" | "transactions",
    data: any,
    priority: "high" | "medium" | "low" = "medium",
  ): Promise<string> {
    const authState = authService.getAuthState();

    const operationId = `op_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const realtimeOperation: RealtimeOperation = {
      id: operationId,
      operation,
      table,
      data,
      timestamp: new Date(),
      priority,
      retryCount: 0,
      maxRetries: 3,
      deviceId: this.deviceId,
      salonId: authState.salonId || "",
    };

    this.offlineQueue.push(realtimeOperation);
    this.syncStatuses.set(operationId, {
      operation: realtimeOperation,
      status: "pending",
      timestamp: new Date(),
    });

    // Store in local storage for persistence
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(
        "salonx_offline_queue",
        JSON.stringify(this.offlineQueue),
      );
    }

    console.log(`[SalonX Enhanced] Operation queued: ${operationId}`);
    return operationId;
  }

  /**
   * Process offline queue when connection is restored
   */
  private async processOfflineQueue(): Promise<void> {
    if (!this.connectionState.isOnline || this.offlineQueue.length === 0) {
      return;
    }

    console.log(
      `[SalonX Enhanced] Processing ${this.offlineQueue.length} offline operations`,
    );

    // Sort by priority and timestamp
    const sortedQueue = [...this.offlineQueue].sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority];
      const bPriority = priorityOrder[b.priority];

      if (aPriority !== bPriority) {
        return bPriority - aPriority;
      }

      return a.timestamp.getTime() - b.timestamp.getTime();
    });

    const processedOperations: SyncStatus[] = [];

    for (const operation of sortedQueue) {
      try {
        this.syncStatuses.set(operation.id, {
          operation,
          status: "syncing",
          timestamp: new Date(),
        });

        const success = await this.executeOperation(operation);

        if (success) {
          this.syncStatuses.set(operation.id, {
            operation,
            status: "completed",
            timestamp: new Date(),
          });

          // Remove from queue
          this.offlineQueue = this.offlineQueue.filter(
            (op) => op.id !== operation.id,
          );
          processedOperations.push(this.syncStatuses.get(operation.id)!);
        } else {
          throw new Error("Operation execution failed");
        }
      } catch (error) {
        operation.retryCount++;

        if (operation.retryCount >= operation.maxRetries) {
          this.syncStatuses.set(operation.id, {
            operation,
            status: "failed",
            error: error instanceof Error ? error.message : String(error),
            timestamp: new Date(),
          });

          // Remove failed operation from queue
          this.offlineQueue = this.offlineQueue.filter(
            (op) => op.id !== operation.id,
          );
          processedOperations.push(this.syncStatuses.get(operation.id)!);

          console.error(
            `[SalonX Enhanced] Operation failed after max retries: ${operation.id}`,
            error,
          );
        } else {
          console.warn(
            `[SalonX Enhanced] Operation retry ${operation.retryCount}/${operation.maxRetries}: ${operation.id}`,
          );
        }
      }
    }

    // Update local storage
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(
        "salonx_offline_queue",
        JSON.stringify(this.offlineQueue),
      );
    }

    // Notify all subscriptions of sync completion
    for (const callbacks of this.subscriptions.values()) {
      await callbacks.onSyncComplete?.(processedOperations);
    }

    console.log(
      `[SalonX Enhanced] Offline queue processed: ${processedOperations.length} operations`,
    );
  }

  /**
   * Execute queued operation
   */
  private async executeOperation(
    operation: RealtimeOperation,
  ): Promise<boolean> {
    try {
      const { table, operation: op, data } = operation;

      // Add device_id and updated timestamp
      const operationData = {
        ...data,
        device_id: this.deviceId,
        updated_at: new Date().toISOString(),
      };

      switch (op) {
        case "create":
          const { error: createError } = await supabase
            .from(table)
            .insert(operationData);
          return !createError;

        case "update":
          const { error: updateError } = await supabase
            .from(table)
            .update(operationData)
            .eq("id", data.id);
          return !updateError;

        case "delete":
          const { error: deleteError } = await supabase
            .from(table)
            .delete()
            .eq("id", data.id);
          return !deleteError;

        default:
          return false;
      }
    } catch (error) {
      console.error("[SalonX Enhanced] Error executing operation:", error);
      return false;
    }
  }

  // ============================================================================
  // CONNECTION MONITORING
  // ============================================================================

  /**
   * Get current connection state
   */
  getConnectionState(): ConnectionState {
    return { ...this.connectionState };
  }

  /**
   * Subscribe to connection state changes
   */
  subscribeToConnectionState(
    callback: (state: ConnectionState) => void,
  ): () => void {
    const callbacks = this.subscriptions.get("connection") || {};
    const connectionCallbacks = { ...callbacks, onConnectionChange: callback };
    this.subscriptions.set("connection", connectionCallbacks);

    // Send current state immediately
    callback(this.connectionState);

    return () => {
      this.subscriptions.delete("connection");
    };
  }

  /**
   * Get sync status for operations
   */
  getSyncStatus(operationId?: string): SyncStatus | SyncStatus[] {
    if (operationId) {
      return (
        this.syncStatuses.get(operationId) || {
          operation: {} as RealtimeOperation,
          status: "failed",
          error: "Operation not found",
          timestamp: new Date(),
        }
      );
    }

    return Array.from(this.syncStatuses.values());
  }

  /**
   * Get offline queue status
   */
  getOfflineQueueStatus(): {
    queueLength: number;
    pendingOperations: RealtimeOperation[];
    failedOperations: SyncStatus[];
  } {
    const failedOperations = Array.from(this.syncStatuses.values()).filter(
      (status) => status.status === "failed",
    );

    return {
      queueLength: this.offlineQueue.length,
      pendingOperations: [...this.offlineQueue],
      failedOperations,
    };
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Notify connection state change
   */
  private notifyConnectionChange(connected: boolean) {
    const connectionCallbacks = this.subscriptions.get("connection");
    if (connectionCallbacks && "onConnectionChange" in connectionCallbacks) {
      (connectionCallbacks as any).onConnectionChange(this.connectionState);
    }
  }

  /**
   * Notify error to all subscriptions
   */
  private notifyError(error: string, operation?: RealtimeOperation) {
    for (const callbacks of this.subscriptions.values()) {
      callbacks.onError?.(error, operation);
    }
  }

  /**
   * Re-establish all subscriptions
   */
  private reestablishSubscriptions() {
    console.log("[SalonX Enhanced] Re-establishing subscriptions");
    // Subscriptions will be re-created by components when they detect connection restore
    this.updateConnectionState({
      isReconnecting: false,
      reconnectAttempts: 0,
    });
  }

  /**
   * Clean up all subscriptions
   */
  private cleanupAllSubscriptions() {
    console.log("[SalonX Enhanced] Cleaning up all subscriptions");

    this.channels.forEach((channel, channelName) => {
      channel.unsubscribe();
      console.log(`[SalonX Enhanced] Unsubscribed from ${channelName}`);
    });

    this.channels.clear();
    this.subscriptions.clear();
  }

  /**
   * Load offline queue from storage
   */
  loadOfflineQueue(): void {
    if (typeof localStorage !== "undefined") {
      try {
        const stored = localStorage.getItem("salonx_offline_queue");
        if (stored) {
          this.offlineQueue = JSON.parse(stored);
          console.log(
            `[SalonX Enhanced] Loaded ${this.offlineQueue.length} operations from storage`,
          );
        }
      } catch (error) {
        console.error("[SalonX Enhanced] Error loading offline queue:", error);
      }
    }
  }

  /**
   * Clear all offline operations
   */
  clearOfflineQueue(): void {
    this.offlineQueue = [];
    this.syncStatuses.clear();

    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("salonx_offline_queue");
    }

    console.log("[SalonX Enhanced] Offline queue cleared");
  }

  /**
   * Force sync all pending operations
   */
  async forceSyncAll(): Promise<SyncStatus[]> {
    if (!this.connectionState.isOnline) {
      throw new Error("ネットワーク接続がありません");
    }

    await this.processOfflineQueue();
    return Array.from(this.syncStatuses.values());
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    console.log("[SalonX Enhanced] Cleaning up enhanced realtime service");

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    this.cleanupAllSubscriptions();
    this.syncStatuses.clear();
  }
}

// Export singleton instance
export const enhancedRealtimeService = EnhancedRealtimeService.getInstance();

// ============================================================================
// REACT HOOKS FOR ENHANCED REAL-TIME SYNC
// ============================================================================

/**
 * Hook for enhanced appointment synchronization
 */
export function useEnhancedAppointmentSync(
  dateRange: { startDate: Date; endDate: Date },
  staffIds?: string[],
  callbacks?: RealtimeCallbacks<BusinessAppointment>,
) {
  return enhancedRealtimeService.subscribeToAppointments(
    dateRange,
    staffIds,
    callbacks,
  );
}

/**
 * Hook for enhanced client synchronization
 */
export function useEnhancedClientSync(
  callbacks?: RealtimeCallbacks<BusinessClient>,
) {
  return enhancedRealtimeService.subscribeToClients(callbacks);
}

/**
 * Hook for connection monitoring
 */
export function useConnectionMonitor() {
  return {
    connectionState: enhancedRealtimeService.getConnectionState(),
    subscribeToConnection:
      enhancedRealtimeService.subscribeToConnectionState.bind(
        enhancedRealtimeService,
      ),
    getOfflineStatus: enhancedRealtimeService.getOfflineQueueStatus.bind(
      enhancedRealtimeService,
    ),
    forceSyncAll: enhancedRealtimeService.forceSyncAll.bind(
      enhancedRealtimeService,
    ),
  };
}

/**
 * Hook for offline queue management
 */
export function useOfflineQueue() {
  return {
    queueOperation: enhancedRealtimeService.queueOperation.bind(
      enhancedRealtimeService,
    ),
    getSyncStatus: enhancedRealtimeService.getSyncStatus.bind(
      enhancedRealtimeService,
    ),
    getQueueStatus: enhancedRealtimeService.getOfflineQueueStatus.bind(
      enhancedRealtimeService,
    ),
    clearQueue: enhancedRealtimeService.clearOfflineQueue.bind(
      enhancedRealtimeService,
    ),
  };
}
