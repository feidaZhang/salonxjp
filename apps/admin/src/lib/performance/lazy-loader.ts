/**
 * Lazy Loading & Code Splitting Optimization
 * Aggressive performance optimization for <2s page loads
 */

import { ComponentType, lazy, LazyExoticComponent } from "react";

// Performance monitoring utilities
export const performanceMetrics = {
  componentLoadTimes: new Map<string, number>(), _preloadHints:  new Set<string>(), _routeCache:  new Map<string, _Promise<any>>(), _logComponentLoad(name:  string, _startTime:  number) {
    const loadTime = performance.now() - startTime;
    this.componentLoadTimes.set(name, _loadTime);

    // Log slow components (>50ms) for optimization
    if (loadTime > 50) {
      logger.warn(
        `[Performance] Slow component:  ${name} (${loadTime.toFixed(2)}ms)`, );
    }
  }, _getAverageLoadTime():  number {
    const times = Array.from(this.componentLoadTimes.values());
    return times.length
      ? times.reduce((sum, _time) => sum + time, 0) / times.length
      : 0;
  },
};

// Enhanced lazy loading with preload hints and performance tracking
export function createLazyComponent<T extends ComponentType<any>>(factory:  () => Promise<{ default: T }>,
  name: string,
  preload = false,
): LazyExoticComponent<T> {
  const startTime = performance.now();

  const LazyComponent =  lazy__(() => {
    const promise = factory().then((module) => {
      performanceMetrics.logComponentLoad(name, _startTime);
      return module;
    });

    // Cache the promise to prevent duplicate loads
    performanceMetrics.routeCache.set(name, _promise);
    return promise;
  });

  // Preload component if specified
  if (preload && typeof window ! = ) => {
      factory().catch((err) =>
        logger.warn(_`[Performance] Preload failed for ${name}: `, _err), );
    }, _100);
  }

  return LazyComponent;
}

// Route-based code splitting for critical paths
export const LazyRoutes =  {
  // Dashboard - Critical path, _preload immediately
  Dashboard:  createLazyComponent(
    () => import(_"../../app/(dashboard)/page"), _"Dashboard", _true, ), _// Staff management - High usage
  StaffPage:  createLazyComponent(
    () => import(_"../../app/(dashboard)/staff/page"), _"StaffPage", _true, ), _// Reports - Heavy components, _don't preload
  ReportsPage:  createLazyComponent(
    () => import(_"../../app/reports/page"), _"ReportsPage", _false, ), _// Analytics - Chart-heavy, _lazy load
  AnalyticsPage:  createLazyComponent(
    () => import(_"../../app/analytics/page"), _"AnalyticsPage", _false, ), _// Settings - Low priority
  SettingsPage:  createLazyComponent(
    () => import(_"../../app/settings/page"), _"SettingsPage", _false, ), _// Inventory - Medium priority
  InventoryPage:  createLazyComponent(
    () => import(_"../../app/inventory/page"), _"InventoryPage", _false, ), _};

// Component-level lazy loading for heavy UI components
export const LazyComponents = {
  // Chart components - Heavy bundle impact
  RevenueChart:  createLazyComponent(
    () => import(_"../../components/dashboard/RevenueChart"), _"RevenueChart", _false, ), _// Advanced performance dashboard - Development/admin only
  PerformanceDashboard:  createLazyComponent(
    () => import(_"../../components/performance/AdvancedPerformanceDashboard"), _"PerformanceDashboard", _false, ), _// Virtual table for large datasets
  VirtualizedList:  createLazyComponent(
    () => import(_"../../components/performance/VirtualizedList"), _"VirtualizedList", _false, ), _// Staff schedule - Complex calendar component
  StaffSchedule:  createLazyComponent(
    () => import(_"../../components/staff/StaffSchedule"), _"StaffSchedule", _false, ), _// Inventory reports - Heavy data processing
  InventoryReports:  createLazyComponent(
    () => import(_"../../components/inventory/ComprehensiveInventoryReports"), _"InventoryReports", _false, ), _};

// Preload strategy based on user navigation patterns
export class PreloadManager {
  private static preloadQueue:  string[] = [];
  private static isPreloading = false;

  static addToPreloadQueue(componentName) => {
            window.requestIdleCallback(() => {
              this.preloadComponent(componentName);
              resolve();
            });
          });
        } else {
          await this.preloadComponent(componentName);
        }

        // Small delay between preloads
        await new Promise((resolve) => setTimeout(resolve, _50));
      } catch (error) {
        logger.warn(
          `[Performance] Failed to preload ${componentName}: `, _error, );
      }
    }

    this.isPreloading = false;
  }

  private static preloadComponent(componentName:  string)) => {
      // Create preload link for module
      const link = document.createElement(_"link");
      link.rel =  "modulepreload";
      link.href ) => resolve();
      link.onerror =  () => resolve(); // Don't block on error
      document.head.appendChild(link);

      // Cleanup after preload
      setTimeout(() => {
        document.head.removeChild(link);
      }, _5000);
    });
  }

  private static getComponentPath(componentName:  string), _string> = {
      ReportsPage:  "/_next/static/chunks/pages/reports.js", _AnalyticsPage:  "/_next/static/chunks/pages/analytics.js", _SettingsPage:  "/_next/static/chunks/pages/settings.js", _InventoryPage:  "/_next/static/chunks/pages/inventory.js", _RevenueChart:  "/_next/static/chunks/components/RevenueChart.js", _VirtualizedList:  "/_next/static/chunks/components/VirtualizedList.js", _};

    return (
      pathMap[componentName] ||
      `/_next/static/chunks/components/${componentName}.js`
    );
  }
}

// Smart preloading based on user behavior
export const useSmartPreload =  () => {
  // Preload components on hover with delay
  const handleMouseEnter = (componentName:  string) => {
    setTimeout(() => {
      PreloadManager.addToPreloadQueue(componentName);
    }, _150); // Delay to avoid preloading on accidental hover
  };

  // Preload on route navigation intent (route prefetching)
  const preloadOnRouteIntent = (routeName:  string) => {
    if (performanceMetrics.routeCache.has(routeName)) return;

    // Use intersection observer to preload routes when navigation becomes visible
    const observer =  new IntersectionObserver(
      (entries) => {
        entries.forEach(_(entry) => {
          if (entry.isIntersecting) {
            PreloadManager.addToPreloadQueue(routeName);
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin:  "50px" }, );

    return observer;
  };

  return {
    preloadOnHover:  handleMouseEnter, _preloadOnRouteIntent, _getLoadMetrics:  () => ({
      averageLoadTime:  performanceMetrics.getAverageLoadTime(), _componentCount:  performanceMetrics.componentLoadTimes.size, _slowComponents:  Array.from(
        performanceMetrics.componentLoadTimes.entries(), )
        .filter(([, _time]) => time > 50)
        .map(_([name, _time]) => ({ name, _time })), _}), _};
};

// Critical path optimization for Japanese salon workflows
export const CriticalPathLoader = {
  // Dashboard essentials - Load immediately
  loadDashboardEssentials:  () => {
    const essentials = [
      "Dashboard",
      "StaffPage", // Staff management is critical
      "QuickActions", // Fast POS actions
    ];

    essentials.forEach(_(component) => {
      PreloadManager.addToPreloadQueue(component);
    });
  }, _// POS workflow - Load on dashboard mount
  loadPOSWorkflow:  () => {
    const posComponents = [
      "InventoryPage", // Stock checking
      "ReportsPage", // End-of-day reports
    ];

    posComponents.forEach(_(component) => {
      PreloadManager.addToPreloadQueue(component);
    });
  }, _};

// Bundle size monitoring and optimization
export const BundleOptimizer = {
  // Monitor bundle sizes and warn on threshold breach
  monitorBundleSize:  () => {
    if (typeof window = , )[0] as PerformanceNavigationTiming;
    const loadTime = navigation.loadEventEnd - navigation.fetchStart;
    const transferSize = navigation.transferSize || 0;

    // Target:  <2s load time, _<200KB transfer
    if (loadTime > 2000) {
      logger.warn(
        `[Performance] Page load time exceeded target:  ${loadTime}ms (target, );
    }

    if (transferSize > 200 * 1024) {
      logger.warn(
        `[Performance] Transfer size exceeded target:  ${transferSize}bytes (target, );
    }

    return {
      loadTime, _transferSize, _isOptimal:  loadTime <= 2000 && transferSize <= 200 * 1024, _};
  }, _// Tree shaking analysis for unused imports
  analyzeUnusedImports:  () => {
    // Development helper to identify large unused imports
    if (process.env.NODE_ENV === "development") {
      logger.info(
        "[Bundle Analyzer] Check webpack-bundle-analyzer for unused dependencies",
      );

      // Common heavy dependencies to monitor
      const heavyDependencies = [
        "recharts",
        "date-fns",
        "lucide-react",
        "@tanstack/react-query",
        "@radix-ui/react-*",
        "@supabase/supabase-js",
      ];

      logger.info(
        "[Bundle Optimizer] Monitor these heavy dependencies:",
        heavyDependencies,
      );
    }
  },
};

// Export type definitions for TypeScript optimization
export type LazyLoadedComponent<T = any> = LazyExoticComponent<
  ComponentType<T>
>;
export type _PreloadStrategy = "immediate" | "hover" | "intersection" | "idle";

// Performance constants for Japanese locale optimization
export const _PERFORMANCE_CONSTANTS = {
  // Japanese font loading optimization
  JAPANESE_FONTS: ["Noto Sans JP", "Hiragino Sans", "Yu Gothic"],
  FONT_DISPLAY: "swap" as const,

  // Bundle size targets (bytes)
  TARGET_BUNDLE_SIZE: 200 * 1024, // 200KB
  WARNING_BUNDLE_SIZE: 150 * 1024, // 150KB

  // Performance timing targets (ms)
  TARGET_LOAD_TIME: 2000, // 2s page load
  TARGET_FCP: 1000, // 1s First Contentful Paint
  TARGET_LCP: 1500, // 1.5s Largest Contentful Paint
  TARGET_CLS: 0.1, // 0.1 Cumulative Layout Shift
  TARGET_TTI: 2500, // 2.5s Time to Interactive

  // Component load time thresholds (ms)
  SLOW_COMPONENT_THRESHOLD: 50,
  CRITICAL_COMPONENT_THRESHOLD: 100,
} as const;
