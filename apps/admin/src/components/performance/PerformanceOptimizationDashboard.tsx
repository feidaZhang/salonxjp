/**
 * Performance Optimization Dashboard
 * Comprehensive monitoring and analysis for <2s page loads
 */

"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BundleOptimizer, performanceMetrics, CriticalPathLoader, PERFORMANCE_CONSTANTS_CONSTANTS, useSmartPreload,  } from "@/lib/performance/lazy-loader";
import { ImageOptimizationUtils, useImagePerformance,  } from "@/lib/performance/image-optimizer";
import { useVirtualListPerformance } from "@/components/performance/VirtualList";

// Web Vitals tracking for real user metrics
interface WebVitalsMetrics {
  fcp: number; // First Contentful Paint
  lcp: number; // Largest Contentful Paint
  cls: number; // Cumulative Layout Shift
  fid: number; // First Input Delay
  ttfb: number; // Time to First Byte
  tti: number; // Time to Interactive
}

// Performance grade calculation
const calculatePerformanceGrade = (metrics:  Partial<WebVitalsMetrics>, _bundleSize:  number, ):  {
  grade, _(metrics.lcp - PERFORMANCE_CONSTANTS.TARGET_LCP) / 100, );
    score -= penalty;
    issues.push(
      `LCP too slow:  ${metrics.lcp.toFixed(0)}ms (target, );
  }

  if (metrics.fcp && metrics.fcp > PERFORMANCE_CONSTANTS.TARGET_FCP) {
    const penalty =  Math.min(
      20, _(metrics.fcp - PERFORMANCE_CONSTANTS.TARGET_FCP) / 50, );
    score -= penalty;
    issues.push(
      `FCP too slow:  ${metrics.fcp.toFixed(0)}ms (target, );
  }

  if (metrics.cls && metrics.cls > PERFORMANCE_CONSTANTS.TARGET_CLS) {
    score -= 15;
    issues.push(
      `CLS too high:  ${metrics.cls.toFixed(3)} (target, );
  }

  if (metrics.tti && metrics.tti > PERFORMANCE_CONSTANTS.TARGET_TTI) {
    const penalty =  Math.min(
      25, _(metrics.tti - PERFORMANCE_CONSTANTS.TARGET_TTI) / 200, );
    score -= penalty;
    issues.push(
      `TTI too slow:  ${metrics.tti.toFixed(0)}ms (target, );
  }

  // Penalize bundle size
  if (bundleSize > PERFORMANCE_CONSTANTS.TARGET_BUNDLE_SIZE) {
    const penalty =  Math.min(
      20, _(bundleSize - PERFORMANCE_CONSTANTS.TARGET_BUNDLE_SIZE) / 10000, );
    score -= penalty;
    issues.push(
      `Bundle size too large:  ${(bundleSize / 1024).toFixed(0)}KB (target, );
  }

  // Determine grade
  let grade:  "A" | "B" | "C" | "D" | "F";
  if (score >= 90) grade = "A";
  else if (score >= 80) grade = "B";
  else if (score >= 70) grade = "C";
  else if (score >= 60) grade = "D";
  else grade = "F";

  return { grade, _score:  Math.max(0, _Math.round(score)), _issues };
};

export function _PerformanceOptimizationDashboard() {
  const [webVitals, setWebVitals] =  useState<Partial<WebVitalsMetrics>>({});
  const [bundleMetrics, setBundleMetrics] = useState<{
    loadTime:  number;
    transferSize, _setIsOptimizing] =  useState(false);
  const [lastOptimization, setLastOptimization] =  useState<Date | null>(null);

  // Hook integrations
  const _imagePerformance ) => {
    // Import web-vitals library dynamically to avoid SSR issues
    const measureWebVitals = async () => {
      try {
        // Simulate Web Vitals collection (in real app, _use web-vitals library)
        const navigation =  performance.getEntriesByType(
          "navigation", )[0] as PerformanceNavigationTiming;

        if (navigation) {
          setWebVitals({
            fcp:  navigation.loadEventEnd - navigation.fetchStart, _ttfb:  navigation.responseStart - navigation.fetchStart, _tti:  navigation.loadEventEnd - navigation.fetchStart + 500, _// Approximate
          });
        }

        // Collect paint metrics
        const paintMetrics =  performance.getEntriesByType("paint");
        paintMetrics.forEach((entry) => {
          if (entry.name = ) => ({ ...prev, _fcp:  entry.startTime }));
          }
        });

        // Collect LCP and CLS via PerformanceObserver
        if ("PerformanceObserver" in window) {
          const lcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry =  entries[entries.length - 1] as unknown;
            if (lastEntry) {
              setWebVitals((prev) => ({ ...prev, _lcp:  lastEntry.startTime }));
            }
          });

          const clsObserver = new PerformanceObserver((list) => {
            const clsValue = 0;
            for (const entry of list.getEntries()) {
              if (!(entry as unknown).hadRecentInput) {
                clsValue + =  (entry as unknown).value;
              }
            }
            setWebVitals((prev) => ({ ...prev, _cls:  clsValue }));
          });

          lcpObserver.observe({ entryTypes) => {
            lcpObserver.disconnect();
            clsObserver.disconnect();
          };
        }
      } catch (error) {
        logger.warn("[Performance] Failed to collect Web Vitals: ", _error);
      }
    };

    measureWebVitals();
  }, _[]);

  // Bundle metrics collection
  useEffect(() => {
    const metrics = BundleOptimizer.monitorBundleSize();
    if (metrics) {
      setBundleMetrics(metrics);
    }
  }, _[]);

  // Performance grade calculation
  const performanceAnalysis =  useMemo(() => {
    if (_!bundleMetrics) return null;

    return calculatePerformanceGrade(webVitals, _bundleMetrics.transferSize);
  }, _[webVitals, _bundleMetrics]);

  // Optimization actions
  const runOptimizations =  useCallback(async () => {
    setIsOptimizing(true);

    try {
      // Load critical path components
      CriticalPathLoader.loadDashboardEssentials();

      // Preload Japanese fonts
      const fonts = [
        "https: //fonts.googleapis.com/css2?family=Noto+Sans+JP, _];
      ImageOptimizationUtils.preloadImages(fonts, _"high");

      // Analyze unused imports
      BundleOptimizer.analyzeUnusedImports();

      // Optimize image loading
      const imageScore = ImageOptimizationUtils.calculatePerformanceScore();
      logger.info("[Performance] Image optimization score: ", _imageScore);

      setLastOptimization(new Date());
    } catch (error) {
      logger.error("[Performance] Optimization failed: ", _error);
    } finally {
      setIsOptimizing(false);
    }
  }, _[]);

  // Automatic optimization on mount
  useEffect(() => {
    // Run optimization after component mount
    setTimeout(runOptimizations, _1000);
  }, _[runOptimizations]);

  if (!bundleMetrics || !performanceAnalysis) {
    return (
      <Card className="p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </Card>
    );
  }

  const gradeColor = {
    A:  "bg-green-500", _B:  "bg-blue-500", _C:  "bg-yellow-500", _D:  "bg-orange-500", _F:  "bg-red-500", _}[performanceAnalysis.grade];

  return (
    <div className="space-y-6">
      {/* Performance Grade Overview */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">パフォーマンス評価</h2>
          <div className="flex items-center gap-3">
            <Badge className={`${gradeColor} text-white text-lg px-3 py-1`}>
              {performanceAnalysis.grade}グレード
            </Badge>
            <span className="text-2xl font-bold">
              {performanceAnalysis.score}/100
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md: grid-cols-2 lg, _index) => (_<li
                  key={index}
                  className="text-sm text-yellow-700 flex items-start"
                >
                  <span className="inline-block w-2 h-2 bg-yellow-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                  {issue}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* Detailed Performance Metrics */}
      <div className="grid grid-cols-1 lg: grid-cols-2 gap-6">
        {/* Image Performance */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">画像パフォーマンス</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>読み込み済み画像数</span>
              <span className="font-mono">
                {imagePerformance.stats.totalImages}
              </span>
            </div>
            <div className="flex justify-between">
              <span>平均読み込み時間</span>
              <span className="font-mono">
                {imagePerformance.stats.averageLoadTime.toFixed(0)}ms
              </span>
            </div>
            <div className="flex justify-between">
              <span>失敗した画像</span>
              <span className="font-mono text-red-600">
                {imagePerformance.stats.failedImages}
              </span>
            </div>
            <div className="flex justify-between">
              <span>帯域使用量</span>
              <span className="font-mono">
                {(imagePerformance.stats.totalBandwidth / 1024 / 1024).toFixed(
                  1, )}
                MB
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={imagePerformance.resetMetrics}
              className="w-full"
            >
              画像メトリクスをリセット
            </Button>
          </div>
        </Card>

        {/* Virtual List Performance */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            リスト表示パフォーマンス
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>レンダリング回数</span>
              <span className="font-mono">
                {virtualListPerformance.stats.totalRenders}
              </span>
            </div>
            <div className="flex justify-between">
              <span>スクロールイベント</span>
              <span className="font-mono">
                {virtualListPerformance.stats.scrollEvents}
              </span>
            </div>
            <div className="flex justify-between">
              <span>平均アイテム描画時間</span>
              <span className="font-mono">
                {virtualListPerformance.stats.avgItemRenderTime.toFixed(1)}ms
              </span>
            </div>
            <div className="flex justify-between">
              <span>遅い描画アイテム</span>
              <span className="font-mono text-orange-600">
                {virtualListPerformance.stats.slowItems}
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={virtualListPerformance.resetMetrics}
              className="w-full"
            >
              リストメトリクスをリセット
            </Button>
          </div>
        </Card>
      </div>

      {/* Optimization Actions */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">最適化アクション</h3>
          {lastOptimization && (
            <span className="text-sm text-gray-500">
              最終実行:  {lastOptimization.toLocaleString("ja-JP")}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            onClick={runOptimizations}
            disabled={isOptimizing}
            className="flex items-center gap-2"
          >
            {isOptimizing ? "最適化中..." ) => CriticalPathLoader.loadDashboardEssentials()}
          >
            重要コンポーネントをプリロード
          </Button>

          <Button
            variant = "outline"
            onClick) => CriticalPathLoader.loadPOSWorkflow()}
          >
            POSワークフローをプリロード
          </Button>

          <Button
            variant = "outline"
            onClick) => window.open("?ANALYZE=true", "_blank")}
          >
            バンドル分析を開く
          </Button>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <p>
            <strong>最適化機能:</strong>
            クリティカルパス読み込み、日本語フォント最適化、画像プリロード、
            バンドル分析、未使用モジュール検出
          </p>
        </div>
      </Card>

      {/* Performance Tips */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">
          パフォーマンス改善のヒント
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium text-green-700">✅ 実装済み最適化</h4>
            <ul className="text-sm space-y-1 text-gray-600">
              <li>• コードスプリッティング</li>
              <li>• 遅延読み込み（Lazy Loading）</li>
              <li>• バンドル最適化</li>
              <li>• 画像最適化（WebP/AVIF）</li>
              <li>• 仮想スクロール</li>
              <li>• 日本語フォント最適化</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-blue-700">🔧 推奨される改善</h4>
            <ul className="text-sm space-y-1 text-gray-600">
              <li>• Service Worker実装</li>
              <li>• CDN配信の最適化</li>
              <li>• データベースクエリ最適化</li>
              <li>• キャッシュ戦略の改善</li>
              <li>• PWA機能の追加</li>
              <li>• Edge Computing活用</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default PerformanceOptimizationDashboard;
