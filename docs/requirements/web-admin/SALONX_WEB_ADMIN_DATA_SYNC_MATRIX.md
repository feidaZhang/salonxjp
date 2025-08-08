# SalonX Web Admin Data Synchronization Matrix
## Version 1.0 - January 2025

---

## Synchronization Overview

### Core Principles
1. **Web Admin as Source of Truth**: All configuration and setup flows from Web Admin
2. **Real-time Bidirectional**: Operational data syncs instantly both ways
3. **Conflict Resolution**: Last-write-wins with audit trail
4. **Offline Resilience**: Queue changes when disconnected
5. **Live Propagation**: No restart required for settings changes

### Sync Architecture

```mermaid
graph TB
    subgraph "Web Admin Portal"
        WA[Web Admin]
        CACHE[React Query Cache]
        QUEUE[Sync Queue]
    end
    
    subgraph "Supabase Backend"
        DB[(PostgreSQL)]
        RT[Realtime Server]
        EDGE[Edge Functions]
    end
    
    subgraph "Tablet POS Fleet"
        T1[Tablet 1]
        T2[Tablet 2]
        TN[Tablet N]
        LOCAL[Local Storage]
    end
    
    WA <--> RT
    RT <--> DB
    RT <--> T1
    RT <--> T2
    RT <--> TN
    T1 <--> LOCAL
    
    WA --> EDGE
    EDGE --> DB
```

---

## Data Flow Matrix

### Complete Synchronization Map

| Data Type | Web Admin → Tablet | Tablet → Web Admin | Bidirectional | Sync Method | Frequency |
|-----------|-------------------|-------------------|---------------|-------------|-----------|
| **Configuration** |
| Business Settings | ✅ Master | ❌ | ❌ | Push | Instant |
| Operating Hours | ✅ Master | ❌ | ❌ | Push | Instant |
| Tax Settings | ✅ Master | ❌ | ❌ | Push | Instant |
| Booking Policies | ✅ Master | ❌ | ❌ | Push | Instant |
| **Service & Products** |
| Service Catalog | ✅ Master | ❌ | ❌ | Push | Instant |
| Product Catalog | ✅ Master | ❌ | ❌ | Push | Instant |
| Pricing | ✅ Master | ❌ | ❌ | Push | Instant |
| Categories | ✅ Master | ❌ | ❌ | Push | Instant |
| **Staff Management** |
| Staff Profiles | ✅ Create/Edit | ✅ Status Only | ❌ | WebSocket | Real-time |
| Staff Schedules | ✅ Edit | ✅ Edit | ✅ | WebSocket | Real-time |
| Permissions | ✅ Master | ❌ | ❌ | Push | Instant |
| **Customer Data** |
| Customer Profiles | ✅ View/Edit | ✅ Create/Edit | ✅ | WebSocket | Real-time |
| Customer Photos | ✅ View/Edit | ✅ Upload | ✅ | Storage Sync | On-demand |
| Customer Notes | ✅ View/Edit | ✅ Create/Edit | ✅ | WebSocket | Real-time |
| **Appointments** |
| Bookings | ✅ Create/Edit | ✅ Create/Edit | ✅ | WebSocket | Real-time |
| Availability | ✅ Set Rules | ✅ Check | ❌ | Query | Real-time |
| Online Bookings | ✅ Manage | ✅ View | ✅ | WebSocket | Real-time |
| **Transactions** |
| Sales Records | ❌ | ✅ Create | ❌ | Push | Instant |
| Payments | ❌ | ✅ Process | ❌ | Push | Instant |
| Receipts | ❌ | ✅ Generate | ❌ | Push | Instant |
| Void/Refund | ❌ | ✅ Tablet Only | ❌ | Push | Instant |
| **Inventory** |
| Stock Levels | ✅ Adjust | ✅ Auto-deduct | ✅ | WebSocket | Real-time |
| Stock Movements | ✅ Manual | ✅ Sales | ✅ | Push | Instant |
| Low Stock Alerts | ❌ | ✅ Trigger | ❌ | Event | Instant |
| **Promotions** |
| Campaigns | ✅ Master | ❌ | ❌ | Push | Instant |
| Discount Rules | ✅ Master | ❌ | ❌ | Push | Instant |
| Usage Tracking | ❌ | ✅ Record | ❌ | Push | Instant |
| **Analytics** |
| Metrics | ❌ | ✅ Raw Data | ❌ | Batch | 1 min |
| Performance | ❌ | ✅ Raw Data | ❌ | Batch | 5 min |
| **System** |
| Health Status | ❌ | ✅ Report | ❌ | Push | 30 sec |
| Sync Status | ✅ Monitor | ✅ Report | ✅ | WebSocket | Real-time |
| Error Logs | ❌ | ✅ Send | ❌ | Push | Instant |

---

## Real-time Event Specifications

### WebSocket Channels

```typescript
// Channel Structure
interface SyncChannel {
  name: string;
  events: string[];
  filters?: Record<string, any>;
  presence?: boolean;
}

const channels: SyncChannel[] = [
  {
    name: 'config:${salonId}',
    events: ['UPDATE'],
    filters: { table: 'system_config' }
  },
  {
    name: 'appointments:${salonId}',
    events: ['INSERT', 'UPDATE', 'DELETE'],
    filters: { table: 'appointments' }
  },
  {
    name: 'customers:${salonId}',
    events: ['INSERT', 'UPDATE'],
    filters: { table: 'customers' }
  },
  {
    name: 'inventory:${salonId}',
    events: ['UPDATE'],
    filters: { table: 'inventory' }
  },
  {
    name: 'staff:${salonId}',
    events: ['UPDATE'],
    filters: { table: 'staff_schedules' },
    presence: true // Track online status
  }
];
```

### Event Payloads

```typescript
// Configuration Update Event
interface ConfigUpdateEvent {
  type: 'config_update';
  timestamp: Date;
  source: 'web_admin';
  data: {
    configType: string;
    oldValue: any;
    newValue: any;
    updatedBy: string;
  };
}

// Appointment Sync Event
interface AppointmentSyncEvent {
  type: 'appointment_sync';
  timestamp: Date;
  source: 'web_admin' | 'tablet';
  operation: 'create' | 'update' | 'delete';
  data: {
    appointmentId: string;
    changes: Partial<Appointment>;
    performedBy: string;
    deviceId?: string;
  };
}

// Inventory Update Event
interface InventoryUpdateEvent {
  type: 'inventory_update';
  timestamp: Date;
  source: 'web_admin' | 'tablet';
  data: {
    productId: string;
    previousStock: number;
    currentStock: number;
    movement: {
      type: 'sale' | 'adjustment' | 'return';
      quantity: number;
      reference: string;
    };
  };
}
```

---

## Conflict Resolution Strategies

### Conflict Types & Resolution

| Conflict Type | Scenario | Resolution Strategy | Audit Action |
|--------------|----------|-------------------|--------------|
| **Schedule Overlap** | Same time slot booked on different devices | First-write-wins + Alert second user | Log both attempts |
| **Inventory Negative** | Stock goes below 0 | Reject transaction + Alert | Log failed sale |
| **Customer Data Edit** | Same field edited simultaneously | Last-write-wins | Log all changes |
| **Appointment Reschedule** | Moved to conflicting time | Reject + Suggest alternatives | Log attempt |
| **Price Change During Transaction** | Price updated while POS open | Use price at transaction start | Log price difference |
| **Staff Schedule Change** | Schedule edited during appointment | Warn + Require confirmation | Log override |

### Conflict Resolution Implementation

```typescript
class ConflictResolver {
  async resolveScheduleConflict(
    appointment1: Appointment,
    appointment2: Appointment
  ): Promise<ConflictResolution> {
    // Check timestamps
    const winner = appointment1.createdAt < appointment2.createdAt 
      ? appointment1 
      : appointment2;
    const loser = winner === appointment1 ? appointment2 : appointment1;
    
    // Create resolution
    return {
      accepted: winner,
      rejected: loser,
      reason: 'SCHEDULE_CONFLICT',
      suggestedAlternatives: await this.findAlternativeSlots(loser),
      notification: {
        userId: loser.createdBy,
        message: '予約時間が重複しています。別の時間を選択してください。'
      }
    };
  }
  
  async resolveInventoryConflict(
    movement1: InventoryMovement,
    movement2: InventoryMovement
  ): Promise<ConflictResolution> {
    const currentStock = await this.getCurrentStock(movement1.productId);
    const totalRequested = movement1.quantity + movement2.quantity;
    
    if (totalRequested > currentStock) {
      // Partial fulfillment based on timestamp
      const firstMovement = movement1.timestamp < movement2.timestamp 
        ? movement1 
        : movement2;
      const secondMovement = firstMovement === movement1 ? movement2 : movement1;
      
      return {
        accepted: firstMovement,
        rejected: secondMovement,
        reason: 'INSUFFICIENT_STOCK',
        currentStock,
        notification: {
          userId: secondMovement.performedBy,
          message: `在庫不足: 現在の在庫は${currentStock}個です`
        }
      };
    }
    
    // Both can be fulfilled
    return {
      accepted: [movement1, movement2],
      rejected: null,
      reason: 'NO_CONFLICT'
    };
  }
}
```

---

## Offline Synchronization

### Offline Queue Management

```typescript
interface OfflineQueue {
  id: string;
  timestamp: Date;
  operation: 'create' | 'update' | 'delete';
  entity: string;
  data: any;
  retryCount: number;
  maxRetries: 3;
  status: 'pending' | 'syncing' | 'failed' | 'completed';
}

class OfflineSyncManager {
  private queue: OfflineQueue[] = [];
  private isOnline: boolean = navigator.onLine;
  
  constructor() {
    // Monitor connection status
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());
    
    // Load persisted queue
    this.loadQueue();
  }
  
  async queueOperation(operation: Omit<OfflineQueue, 'id' | 'status' | 'retryCount'>) {
    const queueItem: OfflineQueue = {
      ...operation,
      id: generateId(),
      status: 'pending',
      retryCount: 0
    };
    
    this.queue.push(queueItem);
    await this.persistQueue();
    
    if (this.isOnline) {
      this.processQueue();
    }
  }
  
  private async processQueue() {
    const pending = this.queue.filter(item => item.status === 'pending');
    
    for (const item of pending) {
      try {
        item.status = 'syncing';
        await this.syncOperation(item);
        item.status = 'completed';
        
        // Remove from queue
        this.queue = this.queue.filter(q => q.id !== item.id);
      } catch (error) {
        item.retryCount++;
        
        if (item.retryCount >= item.maxRetries) {
          item.status = 'failed';
          this.notifyFailure(item);
        } else {
          item.status = 'pending';
          // Exponential backoff
          setTimeout(() => this.processQueue(), Math.pow(2, item.retryCount) * 1000);
        }
      }
    }
    
    await this.persistQueue();
  }
  
  private async syncOperation(item: OfflineQueue) {
    const endpoint = `/api/${item.entity}`;
    const method = this.getHttpMethod(item.operation);
    
    const response = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Offline-Sync': 'true',
        'X-Original-Timestamp': item.timestamp.toISOString()
      },
      body: JSON.stringify(item.data)
    });
    
    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status}`);
    }
    
    return response.json();
  }
}
```

### Offline Data Storage

```typescript
// IndexedDB Schema for Offline Storage
const offlineSchema = {
  version: 1,
  stores: {
    config: {
      keyPath: 'id',
      indexes: ['type', 'updatedAt']
    },
    customers: {
      keyPath: 'id',
      indexes: ['name', 'phone', 'updatedAt']
    },
    appointments: {
      keyPath: 'id',
      indexes: ['date', 'staffId', 'customerId', 'status']
    },
    services: {
      keyPath: 'id',
      indexes: ['category', 'isActive']
    },
    products: {
      keyPath: 'id',
      indexes: ['category', 'isActive']
    },
    syncQueue: {
      keyPath: 'id',
      autoIncrement: true,
      indexes: ['status', 'timestamp']
    }
  }
};
```

---

## Live Configuration Propagation

### Settings Update Flow

```typescript
class ConfigurationPropagator {
  private supabase: SupabaseClient;
  private subscribers: Map<string, Function[]> = new Map();
  
  async updateConfiguration(
    configType: string,
    configData: any
  ): Promise<void> {
    // 1. Update in database
    const { data, error } = await this.supabase
      .from('system_config')
      .upsert({
        salon_id: this.salonId,
        config_type: configType,
        config_data: configData,
        updated_at: new Date().toISOString(),
        updated_by: this.userId
      });
    
    if (error) throw error;
    
    // 2. Broadcast to all tablets via Realtime
    await this.supabase
      .channel(`config:${this.salonId}`)
      .send({
        type: 'broadcast',
        event: 'config_update',
        payload: {
          configType,
          configData,
          timestamp: new Date().toISOString()
        }
      });
    
    // 3. Log the change
    await this.logConfigChange(configType, configData);
  }
  
  // Tablet-side listener
  subscribeToConfigUpdates(callback: Function) {
    const channel = this.supabase
      .channel(`config:${this.salonId}`)
      .on('broadcast', { event: 'config_update' }, (payload) => {
        // Apply configuration immediately
        this.applyConfiguration(payload.configType, payload.configData);
        
        // Notify UI
        callback(payload);
        
        // Show toast notification
        toast.info(`設定が更新されました: ${payload.configType}`);
      })
      .subscribe();
    
    return () => channel.unsubscribe();
  }
  
  private applyConfiguration(type: string, data: any) {
    switch (type) {
      case 'business_hours':
        this.updateBusinessHours(data);
        break;
      case 'tax_settings':
        this.updateTaxSettings(data);
        break;
      case 'booking_policies':
        this.updateBookingPolicies(data);
        break;
      case 'service_catalog':
        this.updateServiceCatalog(data);
        break;
      case 'campaigns':
        this.updateCampaigns(data);
        break;
      default:
        console.warn(`Unknown config type: ${type}`);
    }
  }
}
```

### No-Restart Configuration Updates

```typescript
// Configuration that updates without restart
const liveConfigurations = {
  // Business Settings
  businessHours: true,        // ✅ Live update
  holidays: true,             // ✅ Live update
  taxRate: true,              // ✅ Live update
  
  // Service & Products
  serviceCatalog: true,       // ✅ Live update
  productCatalog: true,       // ✅ Live update
  pricing: true,              // ✅ Live update
  
  // Policies
  bookingRules: true,         // ✅ Live update
  cancellationPolicy: true,   // ✅ Live update
  
  // Promotions
  campaigns: true,            // ✅ Live update
  discountRules: true,        // ✅ Live update
  
  // System (may need restart)
  apiEndpoint: false,         // ❌ Requires restart
  authConfig: false,          // ❌ Requires restart
  databaseUrl: false,         // ❌ Requires restart
};
```

---

## Performance Optimization

### Sync Batching

```typescript
class SyncBatcher {
  private batch: Map<string, any[]> = new Map();
  private batchTimer: NodeJS.Timeout | null = null;
  private batchSize = 50;
  private batchDelay = 100; // ms
  
  async addToBatch(entity: string, operation: any) {
    if (!this.batch.has(entity)) {
      this.batch.set(entity, []);
    }
    
    this.batch.get(entity)!.push(operation);
    
    // Process if batch is full
    if (this.batch.get(entity)!.length >= this.batchSize) {
      await this.processBatch(entity);
      return;
    }
    
    // Schedule batch processing
    if (!this.batchTimer) {
      this.batchTimer = setTimeout(() => {
        this.processAllBatches();
      }, this.batchDelay);
    }
  }
  
  private async processBatch(entity: string) {
    const operations = this.batch.get(entity);
    if (!operations || operations.length === 0) return;
    
    try {
      await this.supabase
        .from(entity)
        .insert(operations);
      
      this.batch.delete(entity);
    } catch (error) {
      console.error(`Batch sync failed for ${entity}:`, error);
      // Retry individual operations
      for (const op of operations) {
        await this.syncIndividual(entity, op);
      }
    }
  }
}
```

### Differential Sync

```typescript
// Only sync changed fields
class DifferentialSync {
  private lastSyncState: Map<string, any> = new Map();
  
  async syncEntity(entity: string, currentData: any) {
    const lastData = this.lastSyncState.get(entity);
    
    if (!lastData) {
      // First sync - send all data
      await this.fullSync(entity, currentData);
    } else {
      // Differential sync - only changes
      const changes = this.detectChanges(lastData, currentData);
      
      if (changes.length > 0) {
        await this.partialSync(entity, changes);
      }
    }
    
    // Update last sync state
    this.lastSyncState.set(entity, currentData);
  }
  
  private detectChanges(oldData: any, newData: any): Change[] {
    const changes: Change[] = [];
    
    // Detect additions
    for (const key in newData) {
      if (!(key in oldData)) {
        changes.push({
          type: 'add',
          key,
          value: newData[key]
        });
      } else if (JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])) {
        changes.push({
          type: 'update',
          key,
          oldValue: oldData[key],
          newValue: newData[key]
        });
      }
    }
    
    // Detect deletions
    for (const key in oldData) {
      if (!(key in newData)) {
        changes.push({
          type: 'delete',
          key
        });
      }
    }
    
    return changes;
  }
}
```

---

## Monitoring & Diagnostics

### Sync Health Monitoring

```typescript
interface SyncHealthMetrics {
  // Connection Status
  connectionStatus: 'connected' | 'disconnected' | 'degraded';
  lastConnected: Date;
  connectionLatency: number; // ms
  
  // Sync Status
  pendingSyncs: number;
  failedSyncs: number;
  lastSuccessfulSync: Date;
  syncErrors: SyncError[];
  
  // Performance
  averageSyncTime: number; // ms
  syncThroughput: number; // operations/second
  
  // Data Integrity
  dataConflicts: number;
  resolutionSuccess: number; // percentage
}

class SyncMonitor {
  private metrics: SyncHealthMetrics;
  
  async checkSyncHealth(): Promise<SyncHealthReport> {
    return {
      timestamp: new Date(),
      overall: this.calculateOverallHealth(),
      connection: await this.checkConnection(),
      syncQueue: await this.checkSyncQueue(),
      performance: await this.checkPerformance(),
      recommendations: this.generateRecommendations()
    };
  }
  
  private calculateOverallHealth(): 'healthy' | 'degraded' | 'critical' {
    if (this.metrics.connectionStatus === 'disconnected') {
      return 'critical';
    }
    
    if (this.metrics.failedSyncs > 10 || this.metrics.pendingSyncs > 100) {
      return 'degraded';
    }
    
    return 'healthy';
  }
  
  async sendHealthReport() {
    const report = await this.checkSyncHealth();
    
    // Send to Web Admin
    await this.supabase
      .from('system_health')
      .insert({
        salon_id: this.salonId,
        tablet_id: this.deviceId,
        metric_type: 'sync_health',
        status: report.overall,
        details: report,
        recorded_at: new Date()
      });
  }
}
```

### Sync Analytics Dashboard

```typescript
// Web Admin Sync Monitoring View
interface SyncDashboard {
  // Real-time Metrics
  connectedTablets: number;
  activeSyncs: number;
  syncRate: number; // syncs/minute
  
  // Historical Data
  syncHistory: {
    timestamp: Date;
    tablet: string;
    operation: string;
    status: 'success' | 'failure';
    duration: number;
  }[];
  
  // Conflict Analysis
  conflictStats: {
    total: number;
    resolved: number;
    pending: number;
    byType: Record<string, number>;
  };
  
  // Performance Trends
  performanceTrends: {
    date: Date;
    avgSyncTime: number;
    successRate: number;
    dataVolume: number;
  }[];
}
```

---

## Error Recovery

### Sync Error Handling

```typescript
enum SyncErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  CONFLICT = 'CONFLICT',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  SERVER_ERROR = 'SERVER_ERROR'
}

class SyncErrorHandler {
  async handleSyncError(error: SyncError): Promise<ErrorResolution> {
    switch (error.type) {
      case SyncErrorType.NETWORK_ERROR:
        return this.handleNetworkError(error);
        
      case SyncErrorType.CONFLICT:
        return this.handleConflict(error);
        
      case SyncErrorType.VALIDATION_ERROR:
        return this.handleValidationError(error);
        
      case SyncErrorType.PERMISSION_DENIED:
        return this.handlePermissionError(error);
        
      case SyncErrorType.QUOTA_EXCEEDED:
        return this.handleQuotaError(error);
        
      case SyncErrorType.SERVER_ERROR:
        return this.handleServerError(error);
        
      default:
        return this.handleUnknownError(error);
    }
  }
  
  private async handleNetworkError(error: SyncError): Promise<ErrorResolution> {
    // Queue for retry
    await this.queueForRetry(error.operation);
    
    return {
      action: 'QUEUED',
      message: 'ネットワークエラー: オフラインモードで継続します',
      retry: true,
      retryDelay: 5000
    };
  }
  
  private async handleConflict(error: SyncError): Promise<ErrorResolution> {
    // Attempt automatic resolution
    const resolution = await this.conflictResolver.resolve(error.conflict);
    
    if (resolution.success) {
      return {
        action: 'RESOLVED',
        message: '競合を自動的に解決しました',
        data: resolution.result
      };
    }
    
    // Manual resolution required
    return {
      action: 'MANUAL_RESOLUTION_REQUIRED',
      message: '競合の手動解決が必要です',
      conflict: error.conflict
    };
  }
}
```