# SalonX Data Synchronization Specification
## Complete Multi-Application Real-time Sync Architecture
### Version 1.0 - January 2025

---

## 📋 Document Metadata

```yaml
document:
  type: "Data Synchronization Specification"
  version: "1.0.0"
  status: "COMPLETE"
  created_date: "2025-01-28"
  last_modified: "2025-01-28"
  scope:
    - "POS Tablet App ↔ Supabase"
    - "Web Admin Portal ↔ Supabase"
    - "Staff App ↔ Supabase"
    - "Cross-Application Sync"
  sync_patterns:
    - "Real-time WebSocket"
    - "Polling"
    - "Push notifications"
    - "Offline queue"
```

---

## 🎯 Synchronization Overview

### Core Principles
1. **Web Admin as Configuration Master**: All system settings flow from Web Admin
2. **Tablet as Transaction Source**: POS operations originate from tablets
3. **Staff App as Read-Heavy Consumer**: Primarily consumes data with limited writes
4. **Real-time by Default**: Changes propagate within 500ms
5. **Conflict Resolution**: Last-write-wins with role-based priority

---

## 🔄 Complete Data Flow Matrix

### Master Data Flow Table

| Data Type | Source | Targets | Sync Method | Frequency | Priority | Conflict Resolution |
|-----------|---------|---------|-------------|-----------|----------|-------------------|
| **System Configuration** |
| Business Hours | Web Admin | Tablet, Staff | Push | Instant | P0 | Admin wins |
| Tax Settings | Web Admin | Tablet | Push | Instant | P0 | Admin wins |
| Service Catalog | Web Admin | Tablet, Staff | Push | Instant | P0 | Admin wins |
| Product Catalog | Web Admin | Tablet, Staff | Push | Instant | P0 | Admin wins |
| Pricing | Web Admin | Tablet, Staff | Push | Instant | P0 | Admin wins |
| **Staff Management** |
| Staff Profiles | Web Admin | Tablet, Staff | Push | Instant | P1 | Admin wins |
| Staff Schedules | Web Admin/Tablet | All | Bidirectional | Real-time | P1 | Last-write |
| Permissions | Web Admin | Tablet, Staff | Push | Instant | P0 | Admin wins |
| Commission Rules | Web Admin | Staff | Push | Daily | P2 | Admin wins |
| **Customer Data** |
| Customer Profiles | Tablet/Admin | All | Bidirectional | Real-time | P1 | Merge |
| Customer Photos | Tablet | Admin, Staff | Push | On-demand | P2 | Tablet wins |
| Customer Notes | Tablet/Admin | All | Bidirectional | Real-time | P1 | Append |
| Visit History | Tablet | Admin, Staff | Push | Instant | P1 | Tablet wins |
| **Appointments** |
| Bookings | All | All | Bidirectional | Real-time | P0 | Complex |
| Availability | Calculated | All | Query | Real-time | P0 | Calculated |
| Check-ins | Tablet | Admin, Staff | Push | Instant | P0 | Tablet wins |
| Cancellations | All | All | Bidirectional | Real-time | P0 | First wins |
| **Transactions** |
| Sales | Tablet | Admin, Staff | Push | Instant | P0 | Tablet wins |
| Payments | Tablet | Admin | Push | Instant | P0 | Tablet wins |
| Voids/Refunds | Tablet | Admin | Push | Instant | P0 | Tablet wins |
| Receipts | Tablet | Admin | Push | Instant | P1 | Tablet wins |
| **Inventory** |
| Stock Levels | Tablet/Admin | All | Bidirectional | Real-time | P1 | Sum changes |
| Movements | All | All | Append-only | Instant | P1 | No conflict |
| Alerts | System | Admin | Push | Instant | P1 | System wins |
| Adjustments | Admin | Tablet | Push | Instant | P1 | Admin wins |
| **Analytics** |
| Metrics | Calculated | Admin, Staff | Push | 1 min | P2 | Recalculate |
| Reports | Generated | Admin | On-demand | - | P3 | Regenerate |
| Dashboard | Aggregated | All | Push | 5 min | P2 | Latest |
| **Staff App Specific** |
| Commissions | Calculated | Staff | Push | Hourly | P2 | Recalculate |
| Reviews | Clients | Staff, Admin | Push | Instant | P2 | Append |
| Training Log | Staff | Admin | Push | Daily | P3 | Staff wins |
| Notifications | System | Staff | Push | Instant | P1 | System wins |

---

## 📡 Real-time Channel Specifications

### Channel Architecture

```typescript
// Channel naming conventions and event types
interface ChannelSpecification {
  name: string
  pattern: string
  events: EventType[]
  subscribers: Application[]
  security: SecurityLevel
}

const CHANNEL_SPECIFICATIONS: ChannelSpecification[] = [
  {
    name: 'Global Salon Channel',
    pattern: 'salon:{salonId}',
    events: ['config_update', 'announcement', 'system_alert'],
    subscribers: ['tablet', 'admin', 'staff'],
    security: 'authenticated'
  },
  {
    name: 'Appointments Channel',
    pattern: 'appointments:{salonId}',
    events: ['appointment_created', 'appointment_updated', 'appointment_cancelled'],
    subscribers: ['tablet', 'admin', 'staff'],
    security: 'authenticated'
  },
  {
    name: 'Transactions Channel',
    pattern: 'transactions:{salonId}',
    events: ['sale_completed', 'payment_received', 'void_processed'],
    subscribers: ['tablet', 'admin'],
    security: 'role:staff'
  },
  {
    name: 'Inventory Channel',
    pattern: 'inventory:{salonId}',
    events: ['stock_updated', 'low_stock_alert', 'adjustment_made'],
    subscribers: ['tablet', 'admin'],
    security: 'role:staff'
  },
  {
    name: 'Staff Personal Channel',
    pattern: 'staff:{salonId}:{staffId}',
    events: ['commission_updated', 'schedule_changed', 'new_review'],
    subscribers: ['staff'],
    security: 'user:self'
  },
  {
    name: 'Presence Channel',
    pattern: 'presence:{salonId}',
    events: ['user_online', 'user_offline', 'user_active'],
    subscribers: ['tablet', 'admin', 'staff'],
    security: 'authenticated'
  }
]
```

### Event Payload Schemas

```typescript
// Base event structure
interface SyncEvent<T = any> {
  id: string
  timestamp: string
  source: 'tablet' | 'admin' | 'staff' | 'system'
  sourceDevice?: string
  userId: string
  salonId: string
  type: string
  operation: 'create' | 'update' | 'delete' | 'sync'
  data: T
  metadata?: {
    version: number
    checksum?: string
    offline?: boolean
    retryCount?: number
  }
}

// Specific event types
interface AppointmentSyncEvent extends SyncEvent<{
  appointmentId: string
  clientId: string
  staffId: string
  services: string[]
  startTime: string
  endTime: string
  status: string
  changes?: Partial<Appointment>
  previousValues?: Partial<Appointment>
}> {
  type: 'appointment_sync'
}

interface TransactionSyncEvent extends SyncEvent<{
  transactionId: string
  clientId: string
  items: TransactionItem[]
  totalAmount: number
  paymentMethod: string
  paymentStatus: string
}> {
  type: 'transaction_sync'
}

interface InventorySyncEvent extends SyncEvent<{
  productId: string
  previousStock: number
  currentStock: number
  movement: {
    type: string
    quantity: number
    reason?: string
  }
}> {
  type: 'inventory_sync'
}

interface ConfigurationSyncEvent extends SyncEvent<{
  configType: string
  configKey: string
  previousValue: any
  newValue: any
  effectiveFrom?: string
}> {
  type: 'config_sync'
}
```

---

## 🔄 Synchronization Patterns

### 1. Real-time Push Pattern

```mermaid
sequenceDiagram
    participant Source
    participant Supabase
    participant Channel
    participant Target1
    participant Target2
    
    Source->>Supabase: Update Data
    Supabase->>Supabase: Apply RLS
    Supabase->>Supabase: Trigger Function
    Supabase->>Channel: Broadcast Event
    Channel->>Target1: Push Update
    Channel->>Target2: Push Update
    Target1->>Target1: Update Local State
    Target2->>Target2: Update Local State
```

Implementation:
```typescript
class RealTimePushSync {
  private channel: RealtimeChannel
  
  async initialize(salonId: string) {
    this.channel = supabase
      .channel(`salon:${salonId}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'appointments' },
        (payload) => this.handleDatabaseChange(payload)
      )
      .on('broadcast', 
        { event: 'custom_event' },
        (payload) => this.handleCustomEvent(payload)
      )
      .subscribe()
  }
  
  async pushUpdate(event: SyncEvent) {
    await this.channel.send({
      type: 'broadcast',
      event: event.type,
      payload: event
    })
  }
  
  private handleDatabaseChange(payload: any) {
    const event: SyncEvent = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      source: 'system',
      userId: 'system',
      salonId: this.salonId,
      type: `${payload.table}_${payload.eventType}`,
      operation: payload.eventType.toLowerCase(),
      data: payload.new || payload.old
    }
    
    this.notifySubscribers(event)
  }
}
```

### 2. Bidirectional Sync Pattern

```mermaid
graph LR
    subgraph "App A"
        A1[Local State]
        A2[Sync Engine]
    end
    
    subgraph "Supabase"
        DB[(Database)]
        RT[Realtime]
    end
    
    subgraph "App B"
        B1[Local State]
        B2[Sync Engine]
    end
    
    A1 <--> A2
    A2 <--> RT
    RT <--> DB
    RT <--> B2
    B2 <--> B1
```

Implementation:
```typescript
class BidirectionalSync {
  private localVersion: number = 0
  private remoteVersion: number = 0
  private syncInProgress: boolean = false
  
  async syncData(localChanges: any[]) {
    if (this.syncInProgress) return
    this.syncInProgress = true
    
    try {
      // Pull remote changes first
      const remoteChanges = await this.pullRemoteChanges()
      
      // Resolve conflicts
      const resolved = await this.resolveConflicts(localChanges, remoteChanges)
      
      // Apply remote changes locally
      await this.applyRemoteChanges(resolved.remote)
      
      // Push local changes
      await this.pushLocalChanges(resolved.local)
      
      // Update version numbers
      this.localVersion = resolved.newLocalVersion
      this.remoteVersion = resolved.newRemoteVersion
      
    } finally {
      this.syncInProgress = false
    }
  }
  
  private async resolveConflicts(local: any[], remote: any[]) {
    const conflicts = this.detectConflicts(local, remote)
    const resolved = {
      local: [...local],
      remote: [...remote]
    }
    
    for (const conflict of conflicts) {
      const resolution = await this.resolveConflict(
        conflict.local,
        conflict.remote
      )
      
      if (resolution.winner === 'local') {
        resolved.remote = resolved.remote.filter(r => r.id !== conflict.remote.id)
      } else {
        resolved.local = resolved.local.filter(l => l.id !== conflict.local.id)
      }
    }
    
    return resolved
  }
}
```

### 3. Offline Queue Pattern

```mermaid
stateDiagram-v2
    [*] --> Online
    Online --> Offline: Connection Lost
    Offline --> QueueOperation: User Action
    QueueOperation --> StoreLocally: Save to Queue
    StoreLocally --> Offline
    Offline --> Online: Connection Restored
    Online --> ProcessQueue: Sync Queue
    ProcessQueue --> ValidateOperation: Check Validity
    ValidateOperation --> ExecuteRemote: Valid
    ValidateOperation --> DiscardOperation: Invalid
    ExecuteRemote --> UpdateLocal: Success
    ExecuteRemote --> RetryQueue: Failure
    UpdateLocal --> [*]
```

Implementation:
```typescript
class OfflineSyncQueue {
  private queue: SyncOperation[] = []
  private processing: boolean = false
  
  async addToQueue(operation: SyncOperation) {
    // Add to persistent storage
    await this.persistOperation(operation)
    
    // Add to memory queue
    this.queue.push({
      ...operation,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      retryCount: 0,
      status: 'pending'
    })
    
    // Try to process immediately if online
    if (navigator.onLine) {
      await this.processQueue()
    }
  }
  
  async processQueue() {
    if (this.processing || !navigator.onLine) return
    this.processing = true
    
    const pending = this.queue.filter(op => op.status === 'pending')
    
    for (const operation of pending) {
      try {
        // Validate operation is still valid
        const isValid = await this.validateOperation(operation)
        if (!isValid) {
          operation.status = 'invalid'
          continue
        }
        
        // Execute operation
        const result = await this.executeOperation(operation)
        
        // Handle result
        if (result.success) {
          operation.status = 'completed'
          await this.removeFromPersistence(operation.id)
        } else if (result.conflict) {
          const resolved = await this.handleConflict(operation, result.conflict)
          if (resolved) {
            operation.status = 'resolved'
          } else {
            operation.status = 'conflict'
          }
        } else {
          throw new Error(result.error)
        }
        
      } catch (error) {
        operation.retryCount++
        if (operation.retryCount >= 3) {
          operation.status = 'failed'
          await this.notifyFailure(operation, error)
        }
      }
    }
    
    // Clean up completed operations
    this.queue = this.queue.filter(op => 
      op.status === 'pending' || op.status === 'conflict'
    )
    
    this.processing = false
  }
}
```

---

## ⚔️ Conflict Resolution Strategies

### 1. Conflict Detection

```typescript
interface ConflictDetector {
  detectConflicts<T extends { id: string, updated_at: string }>(
    local: T[],
    remote: T[]
  ): Conflict<T>[]
}

class TimestampConflictDetector implements ConflictDetector {
  detectConflicts<T extends { id: string, updated_at: string }>(
    local: T[],
    remote: T[]
  ): Conflict<T>[] {
    const conflicts: Conflict<T>[] = []
    
    for (const localItem of local) {
      const remoteItem = remote.find(r => r.id === localItem.id)
      
      if (remoteItem && this.hasConflict(localItem, remoteItem)) {
        conflicts.push({
          id: localItem.id,
          local: localItem,
          remote: remoteItem,
          type: this.getConflictType(localItem, remoteItem)
        })
      }
    }
    
    return conflicts
  }
  
  private hasConflict<T extends { updated_at: string }>(
    local: T,
    remote: T
  ): boolean {
    // Both modified since last sync
    return local.updated_at !== remote.updated_at
  }
  
  private getConflictType(local: any, remote: any): ConflictType {
    if (!remote) return 'deleted_remotely'
    if (!local) return 'deleted_locally'
    return 'concurrent_update'
  }
}
```

### 2. Resolution Strategies by Data Type

```typescript
class ConflictResolver {
  async resolve(conflict: Conflict, context: ResolutionContext): Promise<Resolution> {
    switch (conflict.dataType) {
      case 'appointment':
        return this.resolveAppointmentConflict(conflict, context)
      
      case 'inventory':
        return this.resolveInventoryConflict(conflict, context)
      
      case 'customer':
        return this.resolveCustomerConflict(conflict, context)
      
      case 'transaction':
        return this.resolveTransactionConflict(conflict, context)
      
      default:
        return this.defaultResolution(conflict, context)
    }
  }
  
  private resolveAppointmentConflict(
    conflict: Conflict<Appointment>,
    context: ResolutionContext
  ): Resolution {
    // Cancellations always win
    if (conflict.remote.status === 'cancelled' || 
        conflict.local.status === 'cancelled') {
      return {
        winner: conflict.remote.status === 'cancelled' ? 'remote' : 'local',
        merged: null,
        reason: 'Cancellation takes priority'
      }
    }
    
    // Check-ins from tablet win
    if (conflict.local.checked_in_at && !conflict.remote.checked_in_at) {
      return {
        winner: 'local',
        merged: null,
        reason: 'Tablet check-in takes priority'
      }
    }
    
    // Time changes: Latest wins with notification
    if (conflict.local.start_time !== conflict.remote.start_time) {
      const winner = new Date(conflict.local.updated_at) > 
                    new Date(conflict.remote.updated_at) ? 'local' : 'remote'
      
      return {
        winner,
        merged: null,
        reason: 'Latest time change wins',
        notify: true,
        notification: 'Appointment time was changed by another user'
      }
    }
    
    // Default: Last write wins
    return this.lastWriteWins(conflict)
  }
  
  private resolveInventoryConflict(
    conflict: Conflict<Inventory>,
    context: ResolutionContext
  ): Resolution {
    // For inventory, merge the changes
    const localDiff = conflict.local.current_stock - conflict.local.previous_stock
    const remoteDiff = conflict.remote.current_stock - conflict.remote.previous_stock
    
    return {
      winner: null,
      merged: {
        ...conflict.remote,
        current_stock: conflict.remote.previous_stock + localDiff + remoteDiff,
        updated_at: new Date().toISOString(),
        sync_note: `Merged changes: local(${localDiff}) + remote(${remoteDiff})`
      },
      reason: 'Inventory changes merged'
    }
  }
  
  private resolveCustomerConflict(
    conflict: Conflict<Customer>,
    context: ResolutionContext
  ): Resolution {
    // Merge non-conflicting fields
    const merged = { ...conflict.remote }
    const conflictingFields: string[] = []
    
    for (const key in conflict.local) {
      if (conflict.local[key] !== conflict.remote[key]) {
        // Keep both values for certain fields
        if (key === 'notes') {
          merged[key] = `${conflict.remote[key]}\n---\n${conflict.local[key]}`
        } else if (key === 'tags') {
          merged[key] = [...new Set([
            ...conflict.remote[key],
            ...conflict.local[key]
          ])]
        } else {
          conflictingFields.push(key)
        }
      }
    }
    
    if (conflictingFields.length > 0) {
      // For other fields, role-based priority
      const winner = this.getRolePriority(context) === 'local' ? 'local' : 'remote'
      return {
        winner,
        merged: null,
        reason: `Role-based priority for fields: ${conflictingFields.join(', ')}`
      }
    }
    
    return {
      winner: null,
      merged,
      reason: 'Non-conflicting changes merged'
    }
  }
  
  private resolveTransactionConflict(
    conflict: Conflict<Transaction>,
    context: ResolutionContext
  ): Resolution {
    // Transactions should never conflict (append-only)
    // If they do, it's a critical error
    return {
      winner: 'remote',
      merged: null,
      reason: 'Transaction conflict - remote wins for safety',
      critical: true,
      alert: 'Transaction conflict detected - manual review required'
    }
  }
  
  private getRolePriority(context: ResolutionContext): 'local' | 'remote' {
    const rolePriority = { owner: 3, manager: 2, staff: 1 }
    const localPriority = rolePriority[context.localUser.role] || 0
    const remotePriority = rolePriority[context.remoteUser?.role] || 0
    
    return localPriority >= remotePriority ? 'local' : 'remote'
  }
  
  private lastWriteWins(conflict: Conflict): Resolution {
    const winner = new Date(conflict.local.updated_at) > 
                  new Date(conflict.remote.updated_at) ? 'local' : 'remote'
    
    return {
      winner,
      merged: null,
      reason: 'Last write wins (default strategy)'
    }
  }
}
```

### 3. Conflict Prevention

```typescript
class ConflictPrevention {
  // Optimistic locking with version numbers
  async updateWithOptimisticLock(
    table: string,
    id: string,
    updates: any,
    expectedVersion: number
  ) {
    const result = await supabase
      .from(table)
      .update({
        ...updates,
        version: expectedVersion + 1,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('version', expectedVersion)
      .select()
    
    if (!result.data || result.data.length === 0) {
      throw new OptimisticLockError('Version mismatch - data was modified')
    }
    
    return result.data[0]
  }
  
  // Field-level locking
  async acquireFieldLock(
    table: string,
    id: string,
    field: string,
    userId: string,
    duration: number = 30000
  ) {
    const lockKey = `${table}:${id}:${field}`
    const lock = {
      key: lockKey,
      userId,
      expiresAt: Date.now() + duration
    }
    
    // Try to acquire lock
    const existing = await this.getLock(lockKey)
    if (existing && existing.expiresAt > Date.now() && existing.userId !== userId) {
      throw new FieldLockError(`Field is being edited by another user`)
    }
    
    await this.setLock(lock)
    return lock
  }
  
  // Prevent double-booking
  async preventDoubleBooking(
    appointment: Appointment
  ): Promise<boolean> {
    // Check for overlapping appointments
    const { data: overlapping } = await supabase
      .from('appointments')
      .select('id')
      .eq('staff_id', appointment.staff_id)
      .eq('appointment_date', appointment.appointment_date)
      .gte('end_time', appointment.start_time)
      .lte('start_time', appointment.end_time)
      .neq('status', 'cancelled')
      .neq('id', appointment.id || '')
    
    if (overlapping && overlapping.length > 0) {
      throw new DoubleBookingError('Time slot is already booked')
    }
    
    return true
  }
}
```

---

## 📊 Sync Performance Optimization

### 1. Batch Synchronization

```typescript
class BatchSync {
  private batchSize: number = 100
  private batchInterval: number = 1000 // 1 second
  private pendingBatch: SyncOperation[] = []
  private batchTimer: NodeJS.Timeout | null = null
  
  async addToBatch(operation: SyncOperation) {
    this.pendingBatch.push(operation)
    
    if (this.pendingBatch.length >= this.batchSize) {
      await this.processBatch()
    } else if (!this.batchTimer) {
      this.batchTimer = setTimeout(() => this.processBatch(), this.batchInterval)
    }
  }
  
  private async processBatch() {
    if (this.batchTimer) {
      clearTimeout(this.batchTimer)
      this.batchTimer = null
    }
    
    if (this.pendingBatch.length === 0) return
    
    const batch = [...this.pendingBatch]
    this.pendingBatch = []
    
    // Group by operation type for efficient processing
    const grouped = this.groupByType(batch)
    
    // Process each group in parallel
    await Promise.all(
      Object.entries(grouped).map(([type, operations]) =>
        this.processBatchByType(type, operations)
      )
    )
  }
  
  private async processBatchByType(
    type: string,
    operations: SyncOperation[]
  ) {
    switch (type) {
      case 'appointment':
        return await this.batchAppointments(operations)
      case 'transaction':
        return await this.batchTransactions(operations)
      default:
        return await this.batchGeneric(operations)
    }
  }
  
  private async batchAppointments(operations: SyncOperation[]) {
    // Use Supabase upsert for efficiency
    const appointments = operations.map(op => op.data)
    
    const { error } = await supabase
      .from('appointments')
      .upsert(appointments, {
        onConflict: 'id',
        ignoreDuplicates: false
      })
    
    if (error) {
      // Handle errors for individual items
      for (const op of operations) {
        await this.handleSyncError(op, error)
      }
    }
  }
}
```

### 2. Delta Synchronization

```typescript
class DeltaSync {
  private lastSyncTimestamp: Map<string, string> = new Map()
  
  async syncDelta(table: string, since?: string) {
    const lastSync = since || this.lastSyncTimestamp.get(table) || '1970-01-01'
    
    // Get only changed records
    const { data: changes } = await supabase
      .from(table)
      .select('*')
      .gte('updated_at', lastSync)
      .order('updated_at', { ascending: true })
    
    if (changes && changes.length > 0) {
      // Process changes
      await this.processChanges(table, changes)
      
      // Update last sync timestamp
      const latestTimestamp = changes[changes.length - 1].updated_at
      this.lastSyncTimestamp.set(table, latestTimestamp)
    }
    
    return changes
  }
  
  async syncWithChecksum(table: string) {
    // Get local checksum
    const localChecksum = await this.calculateLocalChecksum(table)
    
    // Get remote checksum
    const { data: remoteChecksum } = await supabase
      .rpc('calculate_table_checksum', { table_name: table })
    
    if (localChecksum !== remoteChecksum) {
      // Checksums don't match, need full sync
      return await this.fullSync(table)
    }
    
    // Checksums match, no sync needed
    return null
  }
  
  private async calculateLocalChecksum(table: string): Promise<string> {
    const data = await this.getLocalData(table)
    const sorted = data.sort((a, b) => a.id.localeCompare(b.id))
    const json = JSON.stringify(sorted)
    
    // Simple checksum using crypto
    const encoder = new TextEncoder()
    const data = encoder.encode(json)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  }
}
```

### 3. Priority-Based Sync

```typescript
class PrioritySync {
  private queues: Map<Priority, SyncOperation[]> = new Map([
    ['P0', []],
    ['P1', []],
    ['P2', []],
    ['P3', []]
  ])
  
  async addOperation(operation: SyncOperation, priority: Priority) {
    const queue = this.queues.get(priority) || []
    queue.push(operation)
    
    // Process immediately for P0
    if (priority === 'P0') {
      await this.processOperation(operation)
    }
  }
  
  async processSyncCycle() {
    // Process in priority order
    for (const [priority, queue] of this.queues) {
      if (queue.length === 0) continue
      
      const operations = [...queue]
      queue.length = 0 // Clear queue
      
      // Different strategies based on priority
      switch (priority) {
        case 'P0':
          // Process immediately, one by one
          for (const op of operations) {
            await this.processOperation(op)
          }
          break
          
        case 'P1':
          // Process in small batches
          await this.processBatch(operations, 10)
          break
          
        case 'P2':
          // Process in larger batches
          await this.processBatch(operations, 50)
          break
          
        case 'P3':
          // Process when idle
          if (await this.isSystemIdle()) {
            await this.processBatch(operations, 100)
          } else {
            // Re-queue for later
            queue.push(...operations)
          }
          break
      }
    }
  }
  
  private async isSystemIdle(): Promise<boolean> {
    // Check various metrics
    const metrics = {
      activeRequests: this.getActiveRequestCount(),
      cpuUsage: await this.getCPUUsage(),
      networkLatency: await this.measureNetworkLatency()
    }
    
    return metrics.activeRequests < 5 && 
           metrics.cpuUsage < 50 && 
           metrics.networkLatency < 100
  }
}
```

---

## 🔍 Sync Monitoring & Health

### 1. Sync Health Dashboard

```typescript
interface SyncHealthMetrics {
  status: 'healthy' | 'degraded' | 'failing'
  lastSuccessfulSync: string
  pendingOperations: number
  failedOperations: number
  averageLatency: number
  conflictRate: number
  channels: ChannelHealth[]
}

class SyncHealthMonitor {
  async getHealthMetrics(): Promise<SyncHealthMetrics> {
    const metrics: SyncHealthMetrics = {
      status: 'healthy',
      lastSuccessfulSync: await this.getLastSuccessfulSync(),
      pendingOperations: await this.getPendingCount(),
      failedOperations: await this.getFailedCount(),
      averageLatency: await this.calculateAverageLatency(),
      conflictRate: await this.calculateConflictRate(),
      channels: await this.getChannelHealth()
    }
    
    // Determine overall status
    if (metrics.failedOperations > 10 || metrics.averageLatency > 5000) {
      metrics.status = 'failing'
    } else if (metrics.pendingOperations > 100 || metrics.averageLatency > 2000) {
      metrics.status = 'degraded'
    }
    
    return metrics
  }
  
  async getChannelHealth(): Promise<ChannelHealth[]> {
    const channels = await this.getAllChannels()
    
    return Promise.all(channels.map(async channel => ({
      name: channel.topic,
      state: channel.state,
      subscribers: channel.presenceState().length,
      lastActivity: await this.getLastActivity(channel),
      messageRate: await this.getMessageRate(channel),
      errorRate: await this.getErrorRate(channel)
    })))
  }
  
  async diagnoseSync Issues(): Promise<SyncDiagnosis> {
    const issues: SyncIssue[] = []
    
    // Check connection
    if (!navigator.onLine) {
      issues.push({
        severity: 'critical',
        type: 'connectivity',
        message: 'No internet connection',
        suggestion: 'Check network settings'
      })
    }
    
    // Check WebSocket
    const wsStatus = await this.checkWebSocketHealth()
    if (!wsStatus.connected) {
      issues.push({
        severity: 'high',
        type: 'websocket',
        message: 'WebSocket disconnected',
        suggestion: 'Reconnect to real-time updates'
      })
    }
    
    // Check sync queue
    const queueSize = await this.getQueueSize()
    if (queueSize > 1000) {
      issues.push({
        severity: 'medium',
        type: 'queue',
        message: `Large sync queue: ${queueSize} operations`,
        suggestion: 'Process queue or clear stale operations'
      })
    }
    
    // Check conflicts
    const conflictRate = await this.calculateConflictRate()
    if (conflictRate > 0.1) {
      issues.push({
        severity: 'medium',
        type: 'conflicts',
        message: `High conflict rate: ${(conflictRate * 100).toFixed(1)}%`,
        suggestion: 'Review conflict resolution strategy'
      })
    }
    
    return {
      timestamp: new Date().toISOString(),
      issues,
      recommendations: this.generateRecommendations(issues)
    }
  }
}
```

### 2. Sync Metrics Collection

```typescript
class SyncMetricsCollector {
  private metrics: SyncMetric[] = []
  private maxMetrics: number = 10000
  
  recordSync(operation: SyncOperation, result: SyncResult) {
    const metric: SyncMetric = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      operation: operation.type,
      source: operation.source,
      target: operation.target,
      dataSize: JSON.stringify(operation.data).length,
      duration: result.duration,
      success: result.success,
      error: result.error,
      retries: operation.retryCount,
      conflictResolved: result.conflictResolved
    }
    
    this.metrics.push(metric)
    
    // Keep only recent metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics)
    }
    
    // Send to monitoring service
    this.sendToMonitoring(metric)
  }
  
  getStatistics(timeRange: TimeRange): SyncStatistics {
    const relevantMetrics = this.metrics.filter(
      m => m.timestamp >= timeRange.start && m.timestamp <= timeRange.end
    )
    
    return {
      totalOperations: relevantMetrics.length,
      successRate: this.calculateSuccessRate(relevantMetrics),
      averageDuration: this.calculateAverageDuration(relevantMetrics),
      conflictRate: this.calculateConflictRate(relevantMetrics),
      dataVolume: this.calculateDataVolume(relevantMetrics),
      errorBreakdown: this.getErrorBreakdown(relevantMetrics),
      performanceByType: this.getPerformanceByType(relevantMetrics)
    }
  }
  
  private calculateSuccessRate(metrics: SyncMetric[]): number {
    if (metrics.length === 0) return 0
    const successful = metrics.filter(m => m.success).length
    return successful / metrics.length
  }
  
  private getPerformanceByType(metrics: SyncMetric[]): Map<string, Performance> {
    const byType = new Map<string, SyncMetric[]>()
    
    for (const metric of metrics) {
      const existing = byType.get(metric.operation) || []
      existing.push(metric)
      byType.set(metric.operation, existing)
    }
    
    const performance = new Map<string, Performance>()
    
    for (const [type, typeMetrics] of byType) {
      performance.set(type, {
        count: typeMetrics.length,
        averageDuration: this.calculateAverageDuration(typeMetrics),
        successRate: this.calculateSuccessRate(typeMetrics),
        p95Duration: this.calculatePercentile(typeMetrics, 95)
      })
    }
    
    return performance
  }
}
```

---

## 🚨 Error Handling & Recovery

### 1. Sync Error Recovery

```typescript
class SyncErrorRecovery {
  private maxRetries: number = 3
  private retryDelays: number[] = [1000, 5000, 15000] // Exponential backoff
  
  async handleSyncError(
    operation: SyncOperation,
    error: Error
  ): Promise<RecoveryResult> {
    // Classify error
    const errorType = this.classifyError(error)
    
    switch (errorType) {
      case 'network':
        return await this.handleNetworkError(operation, error)
      
      case 'conflict':
        return await this.handleConflictError(operation, error)
      
      case 'validation':
        return await this.handleValidationError(operation, error)
      
      case 'permission':
        return await this.handlePermissionError(operation, error)
      
      case 'quota':
        return await this.handleQuotaError(operation, error)
      
      default:
        return await this.handleUnknownError(operation, error)
    }
  }
  
  private async handleNetworkError(
    operation: SyncOperation,
    error: Error
  ): Promise<RecoveryResult> {
    // Add to offline queue
    await this.addToOfflineQueue(operation)
    
    // Notify user
    this.notifyUser('ネットワークエラー: オフラインモードで動作中', 'warning')
    
    return {
      recovered: true,
      action: 'queued',
      message: 'Operation queued for retry when online'
    }
  }
  
  private async handleConflictError(
    operation: SyncOperation,
    error: ConflictError
  ): Promise<RecoveryResult> {
    // Attempt automatic resolution
    const resolution = await this.attemptConflictResolution(
      operation,
      error.conflict
    )
    
    if (resolution.success) {
      // Retry with resolved data
      const newOperation = {
        ...operation,
        data: resolution.resolvedData,
        metadata: {
          ...operation.metadata,
          conflictResolved: true
        }
      }
      
      return await this.retryOperation(newOperation)
    }
    
    // Manual resolution required
    await this.requestManualResolution(operation, error.conflict)
    
    return {
      recovered: false,
      action: 'manual_resolution_required',
      message: 'Conflict requires manual resolution'
    }
  }
  
  private async retryOperation(
    operation: SyncOperation
  ): Promise<RecoveryResult> {
    if (operation.retryCount >= this.maxRetries) {
      return {
        recovered: false,
        action: 'max_retries_exceeded',
        message: 'Operation failed after maximum retries'
      }
    }
    
    // Wait before retry
    const delay = this.retryDelays[operation.retryCount] || 30000
    await this.delay(delay)
    
    try {
      const result = await this.executeOperation(operation)
      
      return {
        recovered: true,
        action: 'retry_successful',
        message: 'Operation succeeded on retry'
      }
    } catch (error) {
      // Increment retry count and try again
      operation.retryCount++
      return await this.handleSyncError(operation, error)
    }
  }
}
```

### 2. Data Integrity Verification

```typescript
class DataIntegrityVerifier {
  async verifyIntegrity(table: string): Promise<IntegrityReport> {
    const report: IntegrityReport = {
      table,
      timestamp: new Date().toISOString(),
      issues: [],
      statistics: {}
    }
    
    // Check for orphaned records
    const orphans = await this.checkOrphans(table)
    if (orphans.length > 0) {
      report.issues.push({
        type: 'orphaned_records',
        severity: 'medium',
        count: orphans.length,
        records: orphans
      })
    }
    
    // Check for duplicate records
    const duplicates = await this.checkDuplicates(table)
    if (duplicates.length > 0) {
      report.issues.push({
        type: 'duplicate_records',
        severity: 'high',
        count: duplicates.length,
        records: duplicates
      })
    }
    
    // Check for data consistency
    const inconsistencies = await this.checkConsistency(table)
    if (inconsistencies.length > 0) {
      report.issues.push({
        type: 'data_inconsistency',
        severity: 'high',
        count: inconsistencies.length,
        records: inconsistencies
      })
    }
    
    // Check for missing required fields
    const missing = await this.checkMissingFields(table)
    if (missing.length > 0) {
      report.issues.push({
        type: 'missing_required_fields',
        severity: 'medium',
        count: missing.length,
        records: missing
      })
    }
    
    // Generate statistics
    report.statistics = await this.generateStatistics(table)
    
    return report
  }
  
  async repairIntegrity(report: IntegrityReport): Promise<RepairResult> {
    const repairs: Repair[] = []
    
    for (const issue of report.issues) {
      switch (issue.type) {
        case 'orphaned_records':
          repairs.push(await this.repairOrphans(issue))
          break
          
        case 'duplicate_records':
          repairs.push(await this.repairDuplicates(issue))
          break
          
        case 'data_inconsistency':
          repairs.push(await this.repairInconsistencies(issue))
          break
          
        case 'missing_required_fields':
          repairs.push(await this.repairMissingFields(issue))
          break
      }
    }
    
    return {
      timestamp: new Date().toISOString(),
      repairsAttempted: repairs.length,
      repairsSuccessful: repairs.filter(r => r.success).length,
      repairs
    }
  }
}
```

---

## 🎣 Webhook Integration for Staff App

### POS → Staff App Real-time Commission Updates

The POS Tablet triggers webhooks to the Staff App for real-time commission updates after successful transactions.

```typescript
// Webhook endpoint specification
interface TransactionWebhook {
  endpoint: string // https://staff.salonx.jp/api/webhooks/commission-update
  method: 'POST'
  authentication: 'HMAC-SHA256'
  retry_policy: ExponentialBackoff
  rate_limit: '100 requests/min'
}

// Webhook payload structure
interface CommissionUpdatePayload {
  event: 'transaction.completed' | 'transaction.refunded'
  timestamp: string // ISO 8601
  salon_id: string
  staff_id: string
  transaction_id: string
  commission_data: {
    services: Array<{
      service_id: string
      service_name: string
      amount: number
      commission_rate: number
      commission_amount: number
    }>
    products: Array<{
      product_id: string
      product_name: string
      amount: number
      commission_rate: number
      commission_amount: number
    }>
    total_commission: number
  }
  signature: string // HMAC-SHA256 of payload + timestamp + secret
}
```

### Webhook Authentication & Security

```typescript
// HMAC signature validation
function validateWebhookSignature(
  payload: string,
  timestamp: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload + timestamp)
    .digest('hex')
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )
}

// Rate limiting
const rateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many requests',
      message: 'レート制限に達しました。しばらくお待ちください。'
    })
  }
})
```

### Webhook Processing on Staff App

```typescript
// pages/api/webhooks/commission-update.ts
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  
  try {
    // Validate webhook signature
    const signature = req.headers['x-webhook-signature'] as string
    const timestamp = req.headers['x-webhook-timestamp'] as string
    const payload = JSON.stringify(req.body)
    
    const isValid = validateWebhookSignature(
      payload,
      timestamp,
      signature,
      process.env.WEBHOOK_SECRET!
    )
    
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' })
    }
    
    // Check timestamp freshness (within 5 minutes)
    const webhookTime = new Date(timestamp).getTime()
    const now = Date.now()
    if (Math.abs(now - webhookTime) > 5 * 60 * 1000) {
      return res.status(401).json({ error: 'Timestamp too old' })
    }
    
    const webhookData = req.body as CommissionUpdatePayload
    
    // Process commission update
    await processCommissionUpdate(webhookData)
    
    // Send real-time update to staff client
    await broadcastCommissionUpdate(webhookData.staff_id, webhookData.commission_data)
    
    res.status(200).json({ 
      success: true,
      message: '歩合データを更新しました' 
    })
    
  } catch (error) {
    console.error('Webhook processing error:', error)
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'サーバーエラーが発生しました' 
    })
  }
}
```

---

## 📋 Implementation Checklist

### Phase 1: Foundation (Week 1)
- [ ] Set up Supabase real-time channels
- [ ] Implement base sync engine
- [ ] Create conflict detection system
- [ ] Build offline queue manager
- [ ] Set up sync health monitoring

### Phase 2: Application Integration (Week 2)
- [ ] Integrate tablet app sync
- [ ] Integrate web admin sync
- [ ] Integrate staff app sync
- [ ] Implement role-based conflict resolution
- [ ] Test cross-application sync

### Phase 3: Optimization (Week 3)
- [ ] Implement batch synchronization
- [ ] Add delta sync capabilities
- [ ] Optimize WebSocket connections
- [ ] Implement priority-based sync
- [ ] Add sync metrics collection

### Phase 4: Testing & Hardening (Week 4)
- [ ] Test conflict resolution scenarios
- [ ] Verify offline/online transitions
- [ ] Load test sync performance
- [ ] Test data integrity verification
- [ ] Document sync behaviors

---

*This specification provides a complete framework for implementing robust, scalable, and efficient data synchronization across all SalonX applications.*