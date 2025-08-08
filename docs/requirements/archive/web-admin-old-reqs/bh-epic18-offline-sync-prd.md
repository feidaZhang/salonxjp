# PRD: Offline Sync & Conflict Resolution

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 1.0
**Date:** June 25, 2025
**Status:** Draft for Review
**Author:** Chief Technology Officer (CTO)

---

## 0. Notes for Implementation
* **Technology Stack:** React Native with WatermelonDB for offline storage, custom sync engine with conflict resolution.
* **Styling & Design System:** All UI components must adhere to BeautyHub design system.
* **Language:** All UI text in **Japanese first**.
* **Modality:** This system operates across **iPad app** with sync to cloud.
* **Critical Requirement:** Must handle Japanese salon's need for 100% reliability during business hours.

## 1. System Overview

This PRD defines BeautyHub's offline-first architecture and conflict resolution strategies. The system ensures uninterrupted salon operations during network outages, handles data synchronization intelligently, resolves conflicts automatically where possible, and provides clear UI feedback for sync status. This is critical for Japanese salons where any system downtime directly impacts customer service and revenue.

---

## 2. Offline Architecture

### 2.1 Local Storage Strategy
* **Database:** WatermelonDB with SQLite backend
* **Storage Capacity:** Minimum 30 days of operations
* **Data Retention:** Auto-cleanup after successful sync

#### Local Data Schema:
```typescript
interface LocalDatabase {
  // Core operational data
  appointments: Appointment[];
  clients: Client[];
  transactions: Transaction[];
  inventory: InventoryItem[];
  
  // Sync metadata
  syncQueue: SyncQueueItem[];
  conflictLog: ConflictRecord[];
  lastSyncTimestamp: Date;
  
  // Cache data
  staffSchedules: StaffSchedule[];
  services: Service[];
  products: Product[];
}
```

### 2.2 Sync Queue Management

#### Queue Priority Levels:
```typescript
enum SyncPriority {
  CRITICAL = 1,    // Payments, appointments
  HIGH = 2,        // Client updates, inventory
  MEDIUM = 3,      // Notes, preferences  
  LOW = 4          // Analytics, logs
}

interface SyncQueueItem {
  id: string;
  entityType: EntityType;
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  data: any;
  priority: SyncPriority;
  attempts: number;
  createdAt: Date;
  lastAttemptAt?: Date;
  error?: string;
}
```

---

## 3. Sync Status UI/UX

### 3.1 Global Sync Indicator

#### Component Specification (`Sync Status Bar` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Location** | Top bar, right corner | Always visible |
| **Online State** | | |
| Icon | ✓ | Green checkmark |
| Text | オンライン | Small text |
| Last Sync | 1分前 | Relative time |
| **Offline State** | | |
| Icon | ⚡ | Yellow lightning |
| Text | オフライン | Prominent |
| Queue Count | 5件の保留中 | If any |
| **Syncing State** | | |
| Icon | ↻ | Rotating |
| Text | 同期中... | Animated |
| Progress | 3/8 | Items syncing |
| **Error State** | | |
| Icon | ⚠️ | Red warning |
| Text | 同期エラー | Click for details |

### 3.2 Contextual Sync Feedback

#### Inline Sync Status:
```typescript
interface EntitySyncStatus {
  // Visual indicators per record
  saved_locally: '💾',      // Gray disk
  synced: '☁️',            // Blue cloud
  syncing: '🔄',           // Rotating arrows
  conflict: '⚠️',         // Yellow warning
  error: '❌'              // Red X
}
```

---

## 4. Conflict Resolution Strategies

### 4.1 Appointment Conflicts

#### Conflict Types:
1. **Double Booking** - Same time slot booked offline/online
2. **Staff Availability** - Staff marked unavailable after booking
3. **Service Changes** - Service modified or discontinued
4. **Client Conflicts** - Client booked elsewhere simultaneously

#### Resolution Rules:
```typescript
class AppointmentConflictResolver {
  async resolve(local: Appointment, remote: Appointment): Promise<Resolution> {
    // Rule 1: Completed appointments always win
    if (local.status === 'completed' || remote.status === 'completed') {
      return this.keepCompleted(local, remote);
    }
    
    // Rule 2: Earlier booking time wins for future appointments
    if (local.bookedAt < remote.bookedAt) {
      return { winner: 'local', action: 'notify_other_device' };
    }
    
    // Rule 3: Higher priority staff wins (owner > manager > staff)
    if (local.bookedBy.role > remote.bookedBy.role) {
      return { winner: 'local', action: 'override_remote' };
    }
    
    // Rule 4: Manual resolution required
    return { winner: 'manual', action: 'flag_for_review' };
  }
}
```

#### Double Booking UI Resolution:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Alert Modal** | 予約の競合 | Blocking modal |
| **Conflict Info** | | |
| Time Slot | 14:00-15:30 | Highlighted |
| Local Booking | 山田様 (ローカル) | Gray bg |
| Remote Booking | 田中様 (クラウド) | Blue bg |
| **Options** | | |
| Keep Local | ローカルを保持 | Move remote |
| Keep Remote | クラウドを保持 | Cancel local |
| Keep Both | 両方を保持 | Find new slot |
| **Quick Actions** | | |
| Call Client | 顧客に連絡 | Phone icon |
| Find Alt Slot | 別の時間を探す | Calendar icon |

### 4.2 Payment & Transaction Conflicts

#### Conflict Types:
1. **Duplicate Payments** - Same payment recorded twice
2. **Amount Mismatch** - Different amounts for same service
3. **Refund Conflicts** - Refund processed offline after online payment
4. **Cash Discrepancy** - Different cash counts

#### Resolution Strategy:
```typescript
class PaymentConflictResolver {
  // CRITICAL: Money always requires manual verification
  
  async resolve(local: Transaction, remote: Transaction): Promise<Resolution> {
    // Rule 1: Completed Stripe payments are source of truth
    if (remote.paymentMethod === 'card' && remote.stripeConfirmed) {
      return { 
        winner: 'remote', 
        action: 'update_local',
        alert: 'manager_notification'
      };
    }
    
    // Rule 2: Higher amount wins (conservative approach)
    if (local.amount !== remote.amount) {
      return {
        winner: 'higher_amount',
        action: 'flag_for_review',
        alert: 'immediate_manager_alert'
      };
    }
    
    // Rule 3: Duplicate detection
    if (this.isDuplicate(local, remote)) {
      return {
        winner: 'merge',
        action: 'remove_duplicate',
        log: 'audit_trail'
      };
    }
  }
}
```

### 4.3 Inventory Conflicts

#### Conflict Types:
1. **Stock Count Mismatch** - Different quantities recorded
2. **Negative Stock** - Oversold while offline
3. **Price Changes** - Product price updated during offline

#### Automatic Resolution:
```typescript
class InventoryConflictResolver {
  async resolve(local: InventoryItem, remote: InventoryItem): Promise<Resolution> {
    // Rule 1: Lower stock count wins (conservative)
    if (local.quantity !== remote.quantity) {
      const winner = local.quantity < remote.quantity ? 'local' : 'remote';
      return {
        winner,
        action: 'use_lower_quantity',
        adjustment: this.createAdjustmentRecord(local, remote)
      };
    }
    
    // Rule 2: Most recent price wins
    if (local.price !== remote.price) {
      return {
        winner: local.updatedAt > remote.updatedAt ? 'local' : 'remote',
        action: 'update_price',
        notification: 'price_change_alert'
      };
    }
  }
}
```

### 4.4 Client Data Conflicts

#### Conflict Types:
1. **Profile Updates** - Different info updated offline/online
2. **Duplicate Creation** - Same client created on multiple devices
3. **Consent Changes** - Marketing preferences conflict
4. **Treatment Notes** - Conflicting service records

#### Smart Merge Strategy:
```typescript
class ClientConflictResolver {
  async resolve(local: Client, remote: Client): Promise<Resolution> {
    // Rule 1: Merge non-conflicting fields
    const merged = this.smartMerge(local, remote);
    
    // Rule 2: Newest consent wins (legal requirement)
    merged.consent = local.consentUpdatedAt > remote.consentUpdatedAt 
      ? local.consent 
      : remote.consent;
    
    // Rule 3: Combine treatment notes
    merged.treatments = this.mergeTraeatments(
      local.treatments, 
      remote.treatments
    );
    
    // Rule 4: Phone number conflicts need verification
    if (local.phone !== remote.phone) {
      return {
        winner: 'manual',
        action: 'verify_phone',
        suggestedMerge: merged
      };
    }
    
    return { winner: 'merged', data: merged };
  }
}
```

---

## 5. Sync Process & Error Handling

### 5.1 Sync Flow

```typescript
class SyncEngine {
  async performSync(): Promise<SyncResult> {
    // 1. Check network
    if (!this.isOnline()) return { status: 'offline' };
    
    // 2. Process queue by priority
    const queue = await this.getSyncQueue();
    const grouped = this.groupByPriority(queue);
    
    // 3. Sync critical items first
    for (const priority of [CRITICAL, HIGH, MEDIUM, LOW]) {
      const items = grouped[priority];
      await this.syncBatch(items);
    }
    
    // 4. Pull remote changes
    const remoteChanges = await this.fetchRemoteChanges();
    
    // 5. Detect and resolve conflicts
    const conflicts = await this.detectConflicts(remoteChanges);
    const resolutions = await this.resolveConflicts(conflicts);
    
    // 6. Apply resolutions
    await this.applyResolutions(resolutions);
    
    // 7. Update UI
    this.notifyUIUpdate();
  }
}
```

### 5.2 Error Recovery

#### Network Failure During Sync:
```typescript
interface SyncRecovery {
  // Automatic retry with exponential backoff
  retryDelays: [1000, 2000, 4000, 8000, 16000]; // ms
  maxRetries: 5;
  
  // Partial sync recovery
  resumeFromLastSuccessful(): Promise<void>;
  
  // Rollback mechanism
  rollbackFailedBatch(): Promise<void>;
  
  // Manual intervention
  flagForManualSync(): void;
}
```

### 5.3 Conflict Resolution UI

#### Manual Conflict Resolution Screen:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | 同期の競合 (3) | Count badge |
| **Conflict List** | | |
| Conflict Type | 予約 / 在庫 / 顧客 | Icons |
| Description | Brief conflict desc | Expandable |
| Auto-Action | 自動解決可能 ✓ | If available |
| **Detail View** | | |
| Local Data | ローカルデータ | Left side |
| Remote Data | クラウドデータ | Right side |
| Differences | Highlighted | Red/green |
| **Resolution** | | |
| Use Local | ローカルを使用 | |
| Use Remote | クラウドを使用 | |
| Merge | マージ | If applicable |
| Custom | カスタム解決 | Advanced |
| **Bulk Actions** | | |
| Resolve All | すべて解決 | Auto-resolve |
| Export | エクスポート | For review |

---

## 6. Monitoring & Analytics

### 6.1 Sync Health Dashboard (Web Admin)

```typescript
interface SyncMetrics {
  // Device sync status
  devices: Array<{
    deviceId: string;
    lastSync: Date;
    pendingItems: number;
    conflicts: number;
    online: boolean;
  }>;
  
  // Conflict trends
  conflictsByType: {
    appointments: number;
    payments: number;
    inventory: number;
    clients: number;
  };
  
  // Performance metrics
  avgSyncDuration: number;
  failureRate: number;
  dataVolume: number;
}
```

### 6.2 Conflict Prevention

#### Proactive Measures:
1. **Time-based Locking** - Appointment slots locked during modification
2. **Optimistic UI** - Show pending changes clearly
3. **Smart Caching** - Prefetch likely-needed data
4. **Conflict Prediction** - Warn before creating conflicts

---

## 7. Testing Strategy

### Test Scenarios:
1. **Network Interruption** - During various operations
2. **Extended Offline** - 24+ hours offline operation
3. **Concurrent Updates** - Same record on multiple devices
4. **Data Volume** - 10,000+ records sync
5. **Conflict Storms** - Many conflicts at once

### Device Testing Matrix:
- iPad Pro (various sizes)
- iOS 15, 16, 17
- Various network conditions
- Multiple simultaneous devices

---

## 8. Implementation Phases

### Phase 1: Basic Offline (Week 1-2)
- Local storage setup
- Basic queue management
- Simple conflict detection

### Phase 2: Smart Sync (Week 3-4)
- Priority-based sync
- Automatic conflict resolution
- UI feedback system

### Phase 3: Advanced Features (Week 5-6)
- Complex merge strategies
- Conflict prediction
- Analytics dashboard

---

## 9. Success Metrics

- **Sync Success Rate**: >99.5%
- **Conflict Resolution**: 80% automatic
- **Sync Duration**: <5 seconds average
- **Data Loss**: 0 incidents
- **User Satisfaction**: >4.5/5 rating