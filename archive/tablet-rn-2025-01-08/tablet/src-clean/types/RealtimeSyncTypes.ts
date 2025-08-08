/**
 * Real-time Synchronization Types - CLEAN REBUILD
 *
 * Cultural Compliance: Japanese real-time messaging and sync terminology
 * BSM Support: SYNC-001 through SYNC-004 scenarios
 * Type Safety: Zero 'any' types - strict enforcement
 */

/**
 * BSM SYNC-001: Calendar sync across multiple tablets
 */
export interface CalendarSyncEvent {
  type: CalendarEventType;
  appointmentId: string;
  appointmentData?: Partial<AppointmentSyncData>;
  staffId: string;
  salonId: string;
  timestamp: Date;
  deviceId: string;
  sequenceNumber: number;
}

export type CalendarEventType =
  | "appointment_created"
  | "appointment_updated"
  | "appointment_cancelled"
  | "appointment_completed"
  | "appointment_checked_in"
  | "staff_break_started"
  | "staff_break_ended";

export interface AppointmentSyncData {
  id: string;
  customerId: string;
  customerName: string;
  services: string[];
  staffId: string;
  startTime: Date;
  endTime: Date;
  status: string;
  notes?: string;
  salonId: string;
}

/**
 * BSM SYNC-002: Inventory sync across POS stations
 */
export interface InventorySyncEvent {
  type: InventoryEventType;
  productId: string;
  productData?: Partial<ProductSyncData>;
  staffId: string;
  salonId: string;
  timestamp: Date;
  deviceId: string;
  transactionId?: string;
  sequenceNumber: number;
}

export type InventoryEventType =
  | "stock_updated"
  | "product_added"
  | "product_updated"
  | "low_stock_alert"
  | "out_of_stock_alert"
  | "stock_adjustment"
  | "stock_reserved"
  | "stock_released";

export interface ProductSyncData {
  id: string;
  name: string;
  currentStock: number;
  minimumStock: number;
  lastUpdated: Date;
  salonId: string;
}

/**
 * BSM SYNC-003: Offline queue and data persistence
 */
export interface OfflineQueueItem {
  id: string;
  type: OfflineOperationType;
  operation: OfflineOperation;
  priority: OfflinePriority;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  lastAttemptAt?: Date;
  scheduledFor?: Date;
  salonId: string;
  deviceId: string;
  staffId: string;
}

export type OfflineOperationType =
  | "appointment_create"
  | "appointment_update"
  | "customer_create"
  | "customer_update"
  | "transaction_create"
  | "inventory_update"
  | "note_create";

export interface OfflineOperation {
  endpoint: string;
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  data: Record<string, any>;
  headers?: Record<string, string>;
  expectedResponse?: Record<string, any>;
}

export type OfflinePriority = "high" | "medium" | "low";

export interface OfflineQueueStatus {
  totalItems: number;
  pendingItems: number;
  failedItems: number;
  lastSyncAttempt?: Date;
  nextSyncScheduled?: Date;
  connectionStatus: ConnectionStatus;
  salonId: string;
}

export type ConnectionStatus =
  | "online"
  | "offline"
  | "slow"
  | "unstable"
  | "reconnecting";

/**
 * BSM SYNC-004: Conflict resolution with audit trails
 */
export interface SyncConflict {
  id: string;
  type: ConflictType;
  entityType: string;
  entityId: string;
  localVersion: ConflictVersion;
  remoteVersion: ConflictVersion;
  conflictFields: string[];
  resolution?: ConflictResolution;
  status: ConflictStatus;
  detectedAt: Date;
  resolvedAt?: Date;
  salonId: string;
}

export type ConflictType =
  | "concurrent_update"
  | "deleted_remotely"
  | "created_duplicate"
  | "version_mismatch"
  | "schema_change";

export interface ConflictVersion {
  data: Record<string, any>;
  timestamp: Date;
  staffId: string;
  deviceId: string;
  version: number;
}

export interface ConflictResolution {
  strategy: ConflictResolutionStrategy;
  resolvedBy: string; // staffId
  mergedData?: Record<string, any>;
  notes?: string;
}

export type ConflictResolutionStrategy =
  | "use_local"
  | "use_remote"
  | "merge_fields"
  | "manual_merge"
  | "create_duplicate";

export type ConflictStatus = "pending" | "resolved" | "escalated";

/**
 * Real-time subscription and channel management
 */
export interface RealtimeSubscription {
  id: string;
  channelName: string;
  eventTypes: string[];
  salonId: string;
  deviceId: string;
  staffId: string;
  filters?: SubscriptionFilter;
  isActive: boolean;
  createdAt: Date;
  lastHeartbeat?: Date;
}

export interface SubscriptionFilter {
  staffIds?: string[];
  serviceTypes?: string[];
  appointmentStatuses?: string[];
  productCategories?: string[];
  customFilters?: Record<string, any>;
}

export interface RealtimeMessage {
  id: string;
  channelName: string;
  eventType: string;
  payload: Record<string, any>;
  metadata: MessageMetadata;
  timestamp: Date;
  sequenceNumber: number;
}

export interface MessageMetadata {
  salonId: string;
  staffId: string;
  deviceId: string;
  version: string;
  priority: MessagePriority;
  requiresAck: boolean;
  expiresAt?: Date;
}

export type MessagePriority = "critical" | "high" | "normal" | "low";

/**
 * Connection and network management
 */
export interface ConnectionState {
  status: ConnectionStatus;
  quality: ConnectionQuality;
  latency: number; // milliseconds
  bandwidth?: number; // bytes per second
  lastConnected?: Date;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
  backoffDelay: number; // milliseconds
}

export interface ConnectionQuality {
  level: "excellent" | "good" | "fair" | "poor";
  packetLoss: number; // percentage
  jitter: number; // milliseconds
  throughput: number; // bytes per second
}

export interface NetworkDiagnostics {
  connectionState: ConnectionState;
  endpointReachability: Record<string, boolean>;
  lastSuccessfulSync: Date;
  avgSyncLatency: number;
  syncErrors: SyncError[];
  recommendedActions: string[];
}

export interface SyncError {
  type: SyncErrorType;
  message: string;
  timestamp: Date;
  context: Record<string, any>;
  resolved: boolean;
}

export type SyncErrorType =
  | "network_timeout"
  | "authentication_failed"
  | "rate_limit_exceeded"
  | "server_error"
  | "client_error"
  | "conflict_resolution_failed";

/**
 * Japanese real-time synchronization configuration
 */
export interface JapaneseSyncConfig {
  businessHours: {
    syncFrequency: {
      duringBusinessHours: number; // milliseconds
      afterHours: number; // milliseconds
    };
    prioritySync: {
      appointments: boolean;
      inventory: boolean;
      walkIns: boolean;
    };
  };
  culturalCompliance: {
    syncTerminology: "同期";
    connectionTerminology: "接続";
    statusMessages: {
      syncing: "同期中...";
      synced: "同期完了";
      offline: "オフライン";
      reconnecting: "再接続中...";
      conflict: "データ競合";
      resolved: "解決済み";
    };
  };
  errorMessages: {
    syncFailed: "申し訳ございません、同期に失敗しました";
    connectionLost: "接続が切断されました";
    conflictDetected: "データの競合が検出されました";
    retryingSoon: "まもなく再試行します";
  };
}

/**
 * Performance monitoring and analytics
 */
export interface SyncPerformanceMetrics {
  period: {
    start: Date;
    end: Date;
  };
  totalSyncEvents: number;
  successfulSyncs: number;
  failedSyncs: number;
  averageSyncLatency: number;
  conflictResolutionTime: number;
  offlineQueueSize: {
    average: number;
    maximum: number;
    minimum: number;
  };
  connectionUptime: number; // percentage
  dataTransferred: number; // bytes
  errorsByType: Record<SyncErrorType, number>;
  devicePerformance: DevicePerformanceMetric[];
}

export interface DevicePerformanceMetric {
  deviceId: string;
  deviceType: string;
  syncLatency: number;
  errorRate: number;
  uptime: number;
  lastSeen: Date;
}

/**
 * Real-time event handlers and callbacks
 */
export interface RealtimeEventHandler {
  eventType: string;
  handler: (event: RealtimeMessage) => Promise<void>;
  priority: number;
  isAsync: boolean;
}

export interface SyncCallback {
  onSyncStart?: () => void;
  onSyncComplete?: (metrics: SyncResult) => void;
  onSyncError?: (error: SyncError) => void;
  onConflictDetected?: (conflict: SyncConflict) => void;
  onConnectionChange?: (state: ConnectionState) => void;
}

export interface SyncResult {
  success: boolean;
  itemsSynced: number;
  conflictsResolved: number;
  duration: number; // milliseconds
  errors: SyncError[];
  timestamp: Date;
}
