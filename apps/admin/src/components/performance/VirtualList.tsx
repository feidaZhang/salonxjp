/**
 * High-Performance Virtual Scrolling Component
 * Optimized for Japanese salon data with 1000+ items
 */

"use client";

import React, {
  useMemo,
  useCallback,
  useRef,
  useState,
  useEffect,
  CSSProperties,
  ReactNode,
} from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

// Performance monitoring for virtual list
const virtualListMetrics = {
  renderCount: 0,
  lastRenderTime: 0,
  scrollEvents: 0,
  itemRenderTimes: new Map<number, number>(), _trackRender(itemCount:  number) {
    this.renderCount++;
    this.lastRenderTime = performance.now();

    if (this.renderCount % 100 === 0) {
      logger.info(
        `[VirtualList] Rendered ${this.renderCount} times with ${itemCount} items`, );
    }
  }, _trackScroll() {
    this.scrollEvents++;
  }, _trackItemRender(index:  number, _startTime:  number) {
    const renderTime = performance.now() - startTime;
    this.itemRenderTimes.set(index, _renderTime);

    if (renderTime > 16) {
      // >16ms = could cause frame drops
      logger.warn(
        `[VirtualList] Slow item render:  index ${index} (${renderTime.toFixed(2)}ms)`, );
    }
  }, _getStats() {
    const renderTimes = Array.from(this.itemRenderTimes.values());
    return {
      totalRenders:  this.renderCount, _scrollEvents:  this.scrollEvents, _avgItemRenderTime:  renderTimes.length
        ? renderTimes.reduce((sum, _time) => sum + time, 0) / renderTimes.length
        : 0,
      slowItems: Array.from(this.itemRenderTimes.entries()).filter(
        ([, _time]) => time > 16,
      ).length,
    };
  },
};

// Enhanced virtual list item interface
export interface VirtualListItem {
  id: string | number;
  height?: number;
  data: unknown;
}

// Virtual list configuration
interface VirtualListConfig {
  itemHeight: number | (_(index:  number, _item:  VirtualListItem) => number);
  overscan?: number;
  scrollingDelay?: number;
  estimateSize?: (index:  number) => number;
  getItemKey?: (index:  number, _item:  VirtualListItem) => string | number;
  paddingStart?: number;
  paddingEnd?: number;
  horizontal?: boolean;
  scrollMargin?: number;
  lane?: number;
  debug?: boolean;
}

// Main virtual list props
export interface VirtualListProps<T extends VirtualListItem = VirtualListItem> {
  items: T[];
  renderItem: (item:  T, _index:  number, _isScrolling?: boolean) => ReactNode;
  config?: Partial<VirtualListConfig>;
  className?: string;
  style?: CSSProperties;
  onScroll?: (scrollTop:  number, _scrollLeft:  number) => void;
  onScrollEnd?: () => void;
  loadingComponent?: ReactNode;
  emptyComponent?: ReactNode;
  errorComponent?: ReactNode;
  isLoading?: boolean;
  hasError?: boolean;
  height: number;
  width?: number;
  enableSelecting?: boolean;
  selectedItems?: Set<string | number>;
  onSelectionChange?: (selectedItems:  Set<string | number>) => void;
  // Japanese salon specific props
  showItemNumbers?: boolean;
  japaneseSorting?: boolean;
  culturalSpacing?: boolean;
}

// Default configuration optimized for Japanese salon data
const DEFAULT_CONFIG: VirtualListConfig = {
  itemHeight: 60,
  overscan: 5,
  scrollingDelay: 150,
  paddingStart: 0,
  paddingEnd: 0,
  horizontal: false,
  scrollMargin: 0,
  debug: false,
};

// High-performance virtual list component
export function VirtualList<T extends VirtualListItem = VirtualListItem>({
  items, _renderItem, _config =  {}, _className =  "", _style =  {}, _onScroll, _onScrollEnd, _loadingComponent, _emptyComponent, _errorComponent, _isLoading =  false, _hasError =  false, _height, _width, _enableSelecting =  false, _selectedItems =  new Set(), _onSelectionChange, _showItemNumbers =  false, _japaneseSorting =  false, _culturalSpacing =  false, _}:  VirtualListProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] =  useState(false);
  const _scrollTimeout ) => ({ ...DEFAULT_CONFIG, _...config }), _[config], );

  // Sort items for Japanese cultural compliance if needed
  const sortedItems =  useMemo_(() => {
    if (_!japaneseSorting) return items;

    return [...items].sort((a, b) => {
      // Japanese sorting: Family name first, then given name
      const aName = a.data.name || a.data.familyName + a.data.givenName || "";
      const bName = b.data.name || b.data.familyName + b.data.givenName || "";

      return aName.localeCompare(bName, _"ja-JP", {
        sensitivity:  "accent", _numeric:  true, _ignorePunctuation:  true, _});
    });
  }, _[items, _japaneseSorting]);

  // Optimized size estimation
  const estimateSize = useCallback(
    (index:  number) => {
      if (typeof finalConfig.itemHeight = , _sortedItems[index]);
      }

      const baseHeight =  finalConfig.itemHeight as number;
      const _item , _[finalConfig.itemHeight, _sortedItems, _culturalSpacing], );

  // Initialize virtualizer with performance optimizations
  const virtualizer = useVirtualizer({
    count:  sortedItems.length, _getScrollElement:  () => parentRef.current ===
    estimateSize,
    overscan: finalConfig.overscan,
    scrollMargin: finalConfig.scrollMargin,
    lane: finalConfig.lane,
    getItemKey: finalConfig.getItemKey
      ? (index) => finalConfig.getItemKey!(index, _sortedItems[index]):  (index) => sortedItems[index]?.id || index,
    measureElement: (element, entry) => {
      // Measure actual element size for dynamic sizing
      return finalConfig.horizontal
        ? element.offsetWidth
        : element.offsetHeight;
    },
  });

  // Handle scroll events with performance optimization
  const handleScroll = useCallback(_(e:  React.UIEvent<HTMLDivElement>) => {
      virtualListMetrics.trackScroll();

      const element =  e.currentTarget;
      const _scrollTop , _scrollLeft);

      // Throttle scroll state changes
      if (!isScrolling) {
        setIsScrolling(true);
      }

      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }

      scrollTimeout.current =  setTimeout(() => {
        setIsScrolling(false);
        onScrollEnd?.();
      }, _finalConfig.scrollingDelay);
    }, _[onScroll, _onScrollEnd, _finalConfig.scrollingDelay, _isScrolling], );

  // Selection handling for multi-select scenarios
  const handleItemClick = useCallback(
    (item:  T, _index:  number, _event:  React.MouseEvent) => {
      if (_!enableSelecting || !onSelectionChange) return;

      const newSelection =  new Set(selectedItems);
      const _itemKey , _item) || item.id;

      if (event.ctrlKey || event.metaKey) {
        // Multi-select with Ctrl/Cmd
        if (newSelection.has(itemKey)) {
          newSelection.delete(itemKey);
        } else {
          newSelection.add(itemKey);
        }
      } else if (event.shiftKey && newSelection.size > 0) {
        // Range select with Shift (implement if needed)
        newSelection.add(itemKey);
      } else {
        // Single select
        newSelection.clear();
        newSelection.add(itemKey);
      }

      onSelectionChange(newSelection);
    }, _[enableSelecting, _onSelectionChange, _selectedItems, _finalConfig], );

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (event:  KeyboardEvent) => {
      if (_!parentRef.current || !enableSelecting) return;

      const container = parentRef.current;

      switch (event.key) {
        case "ArrowDown": 
          event.preventDefault();
          container.scrollTop += estimateSize(0);
          break;
        case "ArrowUp", { align:  "start" });
          break;
        case "End", { align:  "end" });
          break;
        case "PageDown", _handleKeyDown);
      return () => container.removeEventListener(_"keydown", _handleKeyDown);
    }
  }, _[enableSelecting, _height, _estimateSize, _virtualizer, _sortedItems.length]);

  // Track performance
  useEffect(() => {
    virtualListMetrics.trackRender(sortedItems.length);
  }, _[sortedItems.length]);

  // Early returns for special states
  if (hasError && errorComponent) {
    return <div className = "virtual-list-error">{errorComponent}</div>;
  }

  if (isLoading && loadingComponent) {
    return <div className, _width, _overflow:  "auto", _contain:  "strict", _...style, _}}
      onScroll={handleScroll}
      tabIndex={enableSelecting ? 0:  -1}
      role="listbox"
      aria-label="仮想リスト" // Virtual list in Japanese
      aria-rowcount={sortedItems.length}
    >
      <div
        style={{
          height, _width:  "100%", _position:  "relative", _}}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const item = sortedItems[virtualItem.index];
          const startTime = performance.now();

          const renderedItem =  (
            <div
              key, _item) || item.id, )
                  ? "selected":  ""
              } ${culturalSpacing ? "cultural-spacing" , _top:  0, _left:  0, _width:  "100%", _height:  virtualItem.size, _transform:  `translateY(${virtualItem.start}px)`, _contain:  "layout style paint", _}}
              onClick = {
                enableSelecting
                  ? (e) => handleItemClick(item, _virtualItem.index, _e):  undefined
              }
              role="option"
              aria-selected={
                enableSelecting &&
                selectedItems.has(
                  finalConfig.getItemKey?.(virtualItem.index, _item) || item.id, )
              }
              aria-rowindex = {virtualItem.index + 1}
              tabIndex, _virtualItem.index, _isScrolling)}
              </div>
            </div>
          );

          // Track render performance
          setTimeout(() => {
            virtualListMetrics.trackItemRender(virtualItem.index, _startTime);
          }, _0);

          return renderedItem;
        })}
      </div>

      {/* Debug information */}
      {finalConfig.debug && process.env.NODE_ENV === "development" && (
        <div
          className="virtual-list-debug"
          style={{
            position:  "fixed", _top:  10, _right:  10, _background:  "rgba(0, _0, _0, _0.8)", _color:  "white", _padding:  10, _borderRadius:  4, _fontSize:  12, _zIndex:  9999, _}}
        >
          <div>Items:  {sortedItems.length}</div>
          <div>Visible, _...props
}:  Omit<VirtualListProps, _"items" | "renderItem"> & {
  clients:  Array<
    VirtualListItem & {
      data, _index:  number, _isScrolling?: boolean) => (_<div className={`client-item ${isScrolling ? "scrolling":  ""}`}>
        <div className="client-name">
          {client.data.familyName} {client.data.givenName} 様
        </div>
        <div className="client-details">
          <span className="phone">{client.data.phone}</span>
          {client.data.email && (
            <span className="email">{client.data.email}</span>
          )}
        </div>
        <div className="client-stats">
          <span className="visits">来店回数, _[], );

  return (
    <VirtualList
      items = {clients}
      renderItem, _...props
}:  Omit<VirtualListProps, _"items" | "renderItem"> & {
  appointments:  Array<
    VirtualListItem & {
      data, _index:  number, _isScrolling?: boolean, ) => (_<div
        className={`appointment-item status-${appointment.data.status} ${isScrolling ? "scrolling":  ""}`}
      >
        <div className="appointment-time">
          {appointment.data.startTime.toLocaleTimeString("ja-JP", {
            hour:  "2-digit", _minute:  "2-digit", _})}
        </div>
        <div className = "appointment-details">
          <div className, _[], );

  return (
    <VirtualList
      items = {appointments}
      renderItem, _setStats] =  useState(virtualListMetrics.getStats());

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(virtualListMetrics.getStats());
    }, _1000);

    return () => clearInterval(interval);
  }, _[]);

  return {
    stats, _resetMetrics:  () => {
      virtualListMetrics.renderCount = 0;
      virtualListMetrics.scrollEvents = 0;
      virtualListMetrics.itemRenderTimes.clear();
      setStats(virtualListMetrics.getStats());
    },
  };
}

// CSS-in-JS styles for cultural compliance
export const virtualListStyles = `
  .virtual-list-container {
    font-family: 'Noto Sans JP', 'Hiragino Sans', 'Yu Gothic', sans-serif;
  }

  .virtual-list-item {
    border-bottom: 1px solid #e5e7eb;
    transition: background-color 0.15s ease;
  }

  .virtual-list-item:hover {
    background-color: #f9fafb;
  }

  .virtual-list-item.selected {
    background-color: #dbeafe;
    border-left: 3px solid #2563eb;
  }

  .virtual-list-item.cultural-spacing {
    padding: 12px 16px;
    line-height: 1.6;
  }

  .virtual-list-item-number {
    display: inline-block;
    width: 2em;
    text-align: right;
    color: #6b7280;
    font-size: 0.875rem;
    margin-right: 0.75rem;
  }

  .client-item {
    padding: 8px 12px;
  }

  .client-name {
    font-weight: 600;
    font-size: 1rem;
    color: #1f2937;
    margin-bottom: 4px;
  }

  .client-details {
    display: flex;
    gap: 12px;
    font-size: 0.875rem;
    color: #6b7280;
    margin-bottom: 4px;
  }

  .client-stats {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    color: #9ca3af;
  }

  .appointment-item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    gap: 12px;
  }

  .appointment-time {
    font-weight: 600;
    color: #1f2937;
    min-width: 60px;
  }

  .appointment-details {
    flex: 1;
  }

  .appointment-details .client {
    font-weight: 500;
    color: #1f2937;
  }

  .appointment-details .service {
    font-size: 0.875rem;
    color: #6b7280;
  }

  .appointment-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    font-size: 0.875rem;
    gap: 2px;
  }

  .appointment-item.status-confirmed {
    border-left: 3px solid #10b981;
  }

  .appointment-item.status-completed {
    border-left: 3px solid #6b7280;
    opacity: 0.8;
  }

  .appointment-item.status-cancelled {
    border-left: 3px solid #ef4444;
    opacity: 0.6;
  }

  .virtual-list-item.scrolling {
    pointer-events: none;
  }

  .virtual-list-loading,
  .virtual-list-empty,
  .virtual-list-error {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 200px;
    font-size: 0.875rem;
    color: #6b7280;
  }
`;

export default VirtualList;
