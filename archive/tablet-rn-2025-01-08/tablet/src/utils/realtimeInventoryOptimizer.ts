/**
 * Real-time Inventory Optimization System for Tablet POS
 * Target: <200ms inventory updates with offline-first approach
 * Optimized for 8+ hour salon sessions with minimal memory usage
 */

import { POSPerformanceOptimizer } from "./posPerformanceMonitor";
import { posCacheManager } from "./posCacheManager";

export interface InventoryItem {
  id: string;
  salonId: string;
  sku: string;
  name: string;
  currentStock: number;
  minimumStock: number;
  cost: number;
  retailPrice: number;
  category: string;
  isTrackable: boolean;
  lastUpdated: Date;
}

export interface InventoryUpdate {
  itemId: string;
  changeAmount: number;
  transactionId: string;
  reason: "sale" | "adjustment" | "receipt" | "loss" | "return";
  staffId?: string;
  timestamp: Date;
  syncStatus: "pending" | "synced" | "error";
}

export interface InventoryAlert {
  type: "low_stock" | "out_of_stock" | "high_usage" | "sync_error";
  itemId: string;
  itemName: string;
  currentStock: number;
  minimumStock?: number;
  message: string;
  severity: "info" | "warning" | "critical";
  timestamp: Date;
}

export interface InventorySyncStatus {
  isOnline: boolean;
  lastSync: Date;
  pendingUpdates: number;
  syncInProgress: boolean;
  errorCount: number;
  nextSyncAttempt?: Date;
}

/**
 * Optimized Inventory Cache with Local-First Architecture
 */
class InventoryCache {
  private cache = new Map<string, InventoryItem>();
  private lastFullSync: Date | null = null;
  private updateQueue: InventoryUpdate[] = [];
  private maxCacheSize = 1000; // Limit for tablet memory management

  /**
   * Get inventory item with optimized caching
   */
  async getItem(itemId: string): Promise<InventoryItem | null> {
    return POSPerformanceOptimizer.optimizeInventorySync(async () => {
      // Try cache first
      const cached = this.cache.get(itemId);
      if (cached) {
        // Check if cache is still fresh (5 minutes)
        const cacheAge = Date.now() - cached.lastUpdated.getTime();
        if (cacheAge < 5 * 60 * 1000) {
          return cached;
        }
      }

      // Fallback to persistent cache
      const persistedItem = await posCacheManager.get<InventoryItem>(
        `inventory_${itemId}`,
        "products",
      );

      if (persistedItem) {
        this.cache.set(itemId, persistedItem);
        return persistedItem;
      }

      return null;
    });
  }

  /**
   * Set inventory item in cache
   */
  setItem(item: InventoryItem): void {
    // Update memory cache
    this.cache.set(item.id, { ...item, lastUpdated: new Date() });

    // Update persistent cache asynchronously
    posCacheManager.set(`inventory_${item.id}`, item, "products", "high");

    // Manage cache size
    if (this.cache.size > this.maxCacheSize) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
  }

  /**
   * Get multiple items efficiently
   */
  async getMultipleItems(
    itemIds: string[],
  ): Promise<Map<string, InventoryItem>> {
    return POSPerformanceOptimizer.optimizeInventorySync(async () => {
      const result = new Map<string, InventoryItem>();
      const uncachedIds: string[] = [];

      // Check cache first
      for (const itemId of itemIds) {
        const cached = this.cache.get(itemId);
        if (cached) {
          result.set(itemId, cached);
        } else {
          uncachedIds.push(itemId);
        }
      }

      // Batch fetch uncached items
      if (uncachedIds.length > 0) {
        const batchResults = await Promise.all(
          uncachedIds.map((id) => this.getItem(id)),
        );

        batchResults.forEach((item, index) => {
          if (item) {
            result.set(uncachedIds[index], item);
          }
        });
      }

      return result;
    });
  }

  /**
   * Queue inventory update for sync
   */
  queueUpdate(update: InventoryUpdate): void {
    this.updateQueue.push(update);

    // Apply update optimistically to cache
    const cachedItem = this.cache.get(update.itemId);
    if (cachedItem) {
      cachedItem.currentStock += update.changeAmount;
      cachedItem.lastUpdated = new Date();
      this.cache.set(update.itemId, cachedItem);
    }
  }

  /**
   * Get pending updates
   */
  getPendingUpdates(): InventoryUpdate[] {
    return [...this.updateQueue];
  }

  /**
   * Mark updates as synced
   */
  markUpdatesSynced(transactionIds: string[]): void {
    this.updateQueue = this.updateQueue.filter(
      (update) => !transactionIds.includes(update.transactionId),
    );
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
    this.updateQueue = [];
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    cacheSize: number;
    pendingUpdates: number;
    lastSync: Date | null;
    memoryUsage: number;
  } {
    return {
      cacheSize: this.cache.size,
      pendingUpdates: this.updateQueue.length,
      lastSync: this.lastFullSync,
      memoryUsage: this.cache.size * 0.5, // Estimated KB per item
    };
  }
}

/**
 * Real-time Inventory Sync Manager
 * Optimized for offline-first operation with smart batching
 */
class InventorySyncManager {
  private syncInterval: NodeJS.Timeout | null = null;
  private reconnectInterval: NodeJS.Timeout | null = null;
  private isOnline = navigator.onLine;
  private syncInProgress = false;
  private errorCount = 0;
  private maxRetries = 3;
  private retryDelays = [1000, 5000, 15000]; // Progressive retry delays

  constructor(
    private cache: InventoryCache,
    private onAlert: (alert: InventoryAlert) => void,
    private supabaseClient: any, // Would be actual Supabase client
  ) {
    this.setupNetworkMonitoring();
    this.startSyncLoop();
  }

  /**
   * Setup network connection monitoring
   */
  private setupNetworkMonitoring(): void {
    window.addEventListener("online", () => {
      this.isOnline = true;
      this.errorCount = 0;
      console.log("Network connection restored - resuming inventory sync");
    });

    window.addEventListener("offline", () => {
      this.isOnline = false;
      console.log("Network connection lost - switching to offline mode");
    });
  }

  /**
   * Start periodic sync loop optimized for tablet performance
   */
  private startSyncLoop(): void {
    // Sync every 30 seconds when online, less frequently when offline
    const syncFrequency = this.isOnline ? 30000 : 120000;

    this.syncInterval = setInterval(() => {
      if (!this.syncInProgress) {
        this.syncPendingUpdates();
      }
    }, syncFrequency);
  }

  /**
   * Sync pending updates with optimized batching
   */
  async syncPendingUpdates(): Promise<void> {
    if (!this.isOnline || this.syncInProgress) {
      return;
    }

    const pendingUpdates = this.cache.getPendingUpdates();
    if (pendingUpdates.length === 0) {
      return;
    }

    this.syncInProgress = true;

    try {
      await POSPerformanceOptimizer.optimizeInventorySync(async () => {
        // Batch updates by item for efficiency
        const batchedUpdates = this.batchUpdatesByItem(pendingUpdates);

        // Process each batch with error handling
        const syncedTransactionIds: string[] = [];

        for (const [itemId, updates] of batchedUpdates.entries()) {
          try {
            await this.syncItemUpdates(itemId, updates);
            syncedTransactionIds.push(...updates.map((u) => u.transactionId));
          } catch (error) {
            console.error(`Failed to sync item ${itemId}:`, error);
            this.handleSyncError(itemId, updates, error);
          }
        }

        // Mark successful updates as synced
        if (syncedTransactionIds.length > 0) {
          this.cache.markUpdatesSynced(syncedTransactionIds);
          console.log(
            `Synced ${syncedTransactionIds.length} inventory updates`,
          );
        }

        this.errorCount = 0; // Reset error count on successful sync
      });
    } catch (error) {
      this.errorCount++;
      console.error("Inventory sync failed:", error);

      if (this.errorCount >= this.maxRetries) {
        this.onAlert({
          type: "sync_error",
          itemId: "system",
          itemName: "Inventory Sync",
          currentStock: 0,
          message: `在庫同期が${this.maxRetries}回失敗しました。ネットワーク接続を確認してください。`,
          severity: "critical",
          timestamp: new Date(),
        });
      }
    } finally {
      this.syncInProgress = false;
    }
  }

  /**
   * Batch updates by item ID for efficient processing
   */
  private batchUpdatesByItem(
    updates: InventoryUpdate[],
  ): Map<string, InventoryUpdate[]> {
    const batches = new Map<string, InventoryUpdate[]>();

    for (const update of updates) {
      const existing = batches.get(update.itemId) || [];
      existing.push(update);
      batches.set(update.itemId, existing);
    }

    return batches;
  }

  /**
   * Sync updates for a specific item
   */
  private async syncItemUpdates(
    itemId: string,
    updates: InventoryUpdate[],
  ): Promise<void> {
    // Calculate net change for efficiency
    const netChange = updates.reduce(
      (sum, update) => sum + update.changeAmount,
      0,
    );

    if (netChange === 0) {
      return; // No net change needed
    }

    // Make single API call per item instead of per update
    const response = await fetch("/api/inventory/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemId,
        changeAmount: netChange,
        updates: updates.map((u) => ({
          transactionId: u.transactionId,
          reason: u.reason,
          timestamp: u.timestamp.toISOString(),
        })),
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const updatedItem = await response.json();

    // Update cache with server response
    if (updatedItem) {
      this.cache.setItem(updatedItem);
    }
  }

  /**
   * Handle sync errors with progressive retry
   */
  private handleSyncError(
    itemId: string,
    updates: InventoryUpdate[],
    error: any,
  ): void {
    const retryDelay =
      this.retryDelays[Math.min(this.errorCount, this.retryDelays.length - 1)];

    setTimeout(() => {
      if (this.isOnline && this.errorCount < this.maxRetries) {
        this.syncItemUpdates(itemId, updates).catch((err) => {
          console.error(`Retry failed for item ${itemId}:`, err);
        });
      }
    }, retryDelay);
  }

  /**
   * Get current sync status
   */
  getSyncStatus(): InventorySyncStatus {
    return {
      isOnline: this.isOnline,
      lastSync: new Date(), // Would track actual last sync
      pendingUpdates: this.cache.getPendingUpdates().length,
      syncInProgress: this.syncInProgress,
      errorCount: this.errorCount,
      nextSyncAttempt:
        this.errorCount > 0
          ? new Date(
              Date.now() +
                this.retryDelays[
                  Math.min(this.errorCount - 1, this.retryDelays.length - 1)
                ],
            )
          : undefined,
    };
  }

  /**
   * Force immediate sync
   */
  async forcSync(): Promise<void> {
    if (this.syncInProgress) {
      return;
    }

    await this.syncPendingUpdates();
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval);
      this.reconnectInterval = null;
    }
  }
}

/**
 * Stock Level Monitor for Low Stock Alerts
 */
class StockLevelMonitor {
  private alertThresholds = new Map<string, number>();
  private lastAlerts = new Map<string, Date>();
  private alertCooldown = 5 * 60 * 1000; // 5 minutes between same alerts

  constructor(
    private cache: InventoryCache,
    private onAlert: (alert: InventoryAlert) => void,
  ) {}

  /**
   * Check stock levels and generate alerts
   */
  async checkStockLevels(itemIds: string[]): Promise<void> {
    const items = await this.cache.getMultipleItems(itemIds);

    for (const [itemId, item] of items) {
      if (!item.isTrackable) continue;

      this.checkItemStockLevel(item);
    }
  }

  /**
   * Check individual item stock level
   */
  private checkItemStockLevel(item: InventoryItem): void {
    const now = new Date();
    const lastAlert = this.lastAlerts.get(item.id);

    // Skip if we recently alerted about this item
    if (lastAlert && now.getTime() - lastAlert.getTime() < this.alertCooldown) {
      return;
    }

    // Out of stock alert
    if (item.currentStock <= 0) {
      this.onAlert({
        type: "out_of_stock",
        itemId: item.id,
        itemName: item.name,
        currentStock: item.currentStock,
        minimumStock: item.minimumStock,
        message: `${item.name}の在庫がなくなりました`,
        severity: "critical",
        timestamp: now,
      });

      this.lastAlerts.set(item.id, now);
      return;
    }

    // Low stock alert
    if (item.currentStock <= item.minimumStock) {
      this.onAlert({
        type: "low_stock",
        itemId: item.id,
        itemName: item.name,
        currentStock: item.currentStock,
        minimumStock: item.minimumStock,
        message: `${item.name}の在庫が少なくなりました（残り${item.currentStock}個）`,
        severity: "warning",
        timestamp: now,
      });

      this.lastAlerts.set(item.id, now);
    }
  }

  /**
   * Set custom alert threshold for item
   */
  setAlertThreshold(itemId: string, threshold: number): void {
    this.alertThresholds.set(itemId, threshold);
  }

  /**
   * Clear alert history for item
   */
  clearAlertHistory(itemId: string): void {
    this.lastAlerts.delete(itemId);
  }
}

/**
 * Main Real-time Inventory Optimizer
 * Orchestrates all inventory operations with performance optimization
 */
export class RealtimeInventoryOptimizer {
  private cache: InventoryCache;
  private syncManager: InventorySyncManager;
  private stockMonitor: StockLevelMonitor;
  private alertCallbacks: Array<(alert: InventoryAlert) => void> = [];

  constructor(supabaseClient: any) {
    this.cache = new InventoryCache();

    // Setup alert handling
    const onAlert = (alert: InventoryAlert) => {
      this.alertCallbacks.forEach((callback) => {
        try {
          callback(alert);
        } catch (error) {
          console.error("Alert callback failed:", error);
        }
      });
    };

    this.syncManager = new InventorySyncManager(
      this.cache,
      onAlert,
      supabaseClient,
    );
    this.stockMonitor = new StockLevelMonitor(this.cache, onAlert);
  }

  /**
   * Update inventory with optimistic UI updates
   */
  async updateInventory(
    itemId: string,
    changeAmount: number,
    transactionId: string,
    reason: InventoryUpdate["reason"],
    staffId?: string,
  ): Promise<void> {
    return POSPerformanceOptimizer.optimizeInventorySync(async () => {
      const update: InventoryUpdate = {
        itemId,
        changeAmount,
        transactionId,
        reason,
        staffId,
        timestamp: new Date(),
        syncStatus: "pending",
      };

      // Queue for sync and apply optimistically
      this.cache.queueUpdate(update);

      // Check stock levels after update
      await this.stockMonitor.checkStockLevels([itemId]);

      console.log(
        `Inventory updated: ${itemId} ${changeAmount > 0 ? "+" : ""}${changeAmount}`,
      );
    });
  }

  /**
   * Get current inventory item
   */
  async getInventoryItem(itemId: string): Promise<InventoryItem | null> {
    return this.cache.getItem(itemId);
  }

  /**
   * Get multiple inventory items efficiently
   */
  async getInventoryItems(
    itemIds: string[],
  ): Promise<Map<string, InventoryItem>> {
    return this.cache.getMultipleItems(itemIds);
  }

  /**
   * Check if item has sufficient stock
   */
  async checkStock(
    itemId: string,
    requiredQuantity: number,
  ): Promise<{
    hasStock: boolean;
    availableStock: number;
    shortfall: number;
  }> {
    const item = await this.getInventoryItem(itemId);

    if (!item || !item.isTrackable) {
      return {
        hasStock: true, // Non-trackable items always have stock
        availableStock: Number.MAX_SAFE_INTEGER,
        shortfall: 0,
      };
    }

    const availableStock = item.currentStock;
    const hasStock = availableStock >= requiredQuantity;
    const shortfall = hasStock ? 0 : requiredQuantity - availableStock;

    return {
      hasStock,
      availableStock,
      shortfall,
    };
  }

  /**
   * Batch stock check for multiple items
   */
  async batchCheckStock(
    items: Array<{ itemId: string; quantity: number }>,
  ): Promise<
    Map<
      string,
      {
        hasStock: boolean;
        availableStock: number;
        shortfall: number;
      }
    >
  > {
    const itemIds = items.map((item) => item.itemId);
    const inventoryItems = await this.getInventoryItems(itemIds);

    const results = new Map();

    for (const { itemId, quantity } of items) {
      const inventoryItem = inventoryItems.get(itemId);

      if (!inventoryItem || !inventoryItem.isTrackable) {
        results.set(itemId, {
          hasStock: true,
          availableStock: Number.MAX_SAFE_INTEGER,
          shortfall: 0,
        });
        continue;
      }

      const availableStock = inventoryItem.currentStock;
      const hasStock = availableStock >= quantity;
      const shortfall = hasStock ? 0 : quantity - availableStock;

      results.set(itemId, {
        hasStock,
        availableStock,
        shortfall,
      });
    }

    return results;
  }

  /**
   * Get current sync status
   */
  getSyncStatus(): InventorySyncStatus {
    return this.syncManager.getSyncStatus();
  }

  /**
   * Force immediate sync of pending updates
   */
  async forceSync(): Promise<void> {
    await this.syncManager.forcSync();
  }

  /**
   * Register alert callback
   */
  onAlert(callback: (alert: InventoryAlert) => void): void {
    this.alertCallbacks.push(callback);
  }

  /**
   * Remove alert callback
   */
  removeAlertCallback(callback: (alert: InventoryAlert) => void): void {
    const index = this.alertCallbacks.indexOf(callback);
    if (index > -1) {
      this.alertCallbacks.splice(index, 1);
    }
  }

  /**
   * Set custom stock alert threshold for item
   */
  setStockAlertThreshold(itemId: string, threshold: number): void {
    this.stockMonitor.setAlertThreshold(itemId, threshold);
  }

  /**
   * Get performance and cache statistics
   */
  getPerformanceStats(): {
    cache: ReturnType<InventoryCache["getStats"]>;
    sync: InventorySyncStatus;
    memory: {
      estimatedUsage: number; // KB
      cacheEfficiency: number; // %
    };
  } {
    const cacheStats = this.cache.getStats();
    const syncStats = this.getSyncStatus();

    return {
      cache: cacheStats,
      sync: syncStats,
      memory: {
        estimatedUsage: cacheStats.memoryUsage,
        cacheEfficiency:
          cacheStats.cacheSize > 0
            ? ((cacheStats.cacheSize - cacheStats.pendingUpdates) /
                cacheStats.cacheSize) *
              100
            : 100,
      },
    };
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    this.syncManager.cleanup();
    this.cache.clear();
    this.alertCallbacks = [];
  }
}

// Export types and main class
export type {
  InventoryItem,
  InventoryUpdate,
  InventoryAlert,
  InventorySyncStatus,
};

export { RealtimeInventoryOptimizer };
