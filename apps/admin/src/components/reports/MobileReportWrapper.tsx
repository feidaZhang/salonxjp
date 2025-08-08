/**
 * Mobile Report Wrapper - SalonX Reports
 * 
 * Features:
 * - Mobile-responsive container for all report components
 * - Touch-friendly interactions and gestures
 * - Japanese cultural compliance
 * - Professional naming conventions
 * - Optimized performance for mobile devices
 */

'use client'
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Menu, X, ChevronLeft, ChevronRight, MoreVertical, Maximize2, Minimize2 } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface MobileReportWrapperProps {
  children: React.ReactNode
  title: string
  subtitle?: string
  showHeader?: boolean
  showNavigation?: boolean
  onNavigateBack?: () => void
  onNavigateForward?: () => void
  actions?: Array<{
    id: string
    label: string
    icon: React.ReactNode
    onClick: () => void
  }>
  fullScreen?: boolean
  onFullScreenToggle?: (fullScreen:  boolean) => void
  className?: string
}

// Hook to detect mobile device and orientation
const useDeviceInfo = () => {
  const [deviceInfo, setDeviceInfo] = useState({
    isMobile:  false, _isTablet:  false, _orientation:  'portrait' as 'portrait' | 'landscape', _screenWidth:  0, _screenHeight:  0
  })

  useEffect(() => {
    const updateDeviceInfo = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      
      setDeviceInfo({
        isMobile:  width < 768, _isTablet:  width >= 768 && width < 1024, _orientation:  width > height ? 'landscape' , _screenWidth:  width, _screenHeight:  height
      })
    }

    updateDeviceInfo()
    window.addEventListener('resize', _updateDeviceInfo)
    window.addEventListener('orientationchange', _updateDeviceInfo)
    return () => {
      window.removeEventListener('resize', _updateDeviceInfo)
      window.removeEventListener('orientationchange', _updateDeviceInfo)
    }
  }, _[])

  return deviceInfo
}

// Touch gesture handling
const useTouchGestures = (
  onSwipeLeft?:  () => void,
  onSwipeRight?: () => void,
  onPinch?: (scale:  number) => void
) => {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)
  const [touchEnd, setTouchEnd] = useState<{ x:  number; y) => {
    const touch = e.touches[0]
    setTouchStart({ x:  touch.clientX, _y:  touch.clientY })
  }

  const handleTouchMove = (e) => {
    if (_!touchStart) return
    
    const touch = e.touches[0]
    setTouchEnd({ x:  touch.clientX, _y:  touch.clientY })
  }

  const handleTouchEnd = () => {
    if (_!touchStart || !touchEnd) return

    const deltaX = touchEnd.x - touchStart.x
    const deltaY = touchEnd.y - touchStart.y
    const minSwipeDistance = 50

    // Horizontal swipes
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
      if (deltaX > 0) {
        onSwipeRight?.()
      } else {
        onSwipeLeft?.()
      }
    }

    setTouchStart(null)
    setTouchEnd(null)
  }

  return {
    onTouchStart:  handleTouchStart, _onTouchMove:  handleTouchMove, _onTouchEnd:  handleTouchEnd
  }
}

const MobileHeader) => void
  onNavigateForward?: () => void
  actions?: Array<{
    id: string
    label: string
    icon: React.ReactNode
    onClick: () => void
  }>
  fullScreen?: boolean
  onFullScreenToggle?: (fullScreen:  boolean) => void
}> = ({ 
  title, _subtitle, _onNavigateBack, _onNavigateForward, _actions =  [], _fullScreen, _onFullScreenToggle
}) => {
  const [showActions, setShowActions] = useState(false)

  return (
    <div className="bg-white dark: bg-slate-800 border-b border-slate-200 dark) => onFullScreenToggle(_!fullScreen)}
              className="p-2"
            >
              {fullScreen ? (
                <Minimize2 className="h-5 w-5" />
              ):  (
                <Maximize2 className="h-5 w-5" />
              )}
            </Button>
          )}

          {actions.length > 0 && (
            <div className="relative">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowActions(_!showActions)}
                className = "p-2"
              >
                <MoreVertical className) => setShowActions(false)}
                  />
                  
                  {/* Actions menu */}
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white dark: bg-slate-800 border border-slate-200 dark) => (_<button
                        key = {action.id}
                        onClick) => {
                          action.onClick()
                          setShowActions(false)
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover: bg-slate-50 dark, _title, _subtitle, _showHeader =  true, _showNavigation =  true, _onNavigateBack, _onNavigateForward, _actions =  [], _fullScreen =  false, _onFullScreenToggle, _className
}) => {
  const deviceInfo = useDeviceInfo()
  const touchGestures =  useTouchGestures(
    onNavigateForward, _// swipe left =  navigate forward
    onNavigateBack     // swipe right , _just render children without mobile wrapper
    return <div className={className}>{children}</div>
  }

  return (
    <div 
      className={cn(
        "min-h-screen bg-slate-50 dark: bg-slate-900", _fullScreen && "fixed inset-0 z-50", _className
      )}
      {...touchGestures}
    >
      {/* Mobile Header */}
      {showHeader && (
        <MobileHeader
          title={title}
          subtitle={subtitle}
          onNavigateBack={showNavigation ? onNavigateBack:  undefined}
          onNavigateForward={showNavigation ? onNavigateForward , _fullScreen ? "h-full overflow-auto":  "min-h-0"
      )}>
        {/* Device Info Badge (development only) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed bottom-4 left-4 z-50">
            <Badge variant="outline" className="text-xs">
              {deviceInfo.isMobile ? 'モバイル' , _options?:  {
    title?) => {
  const MobileOptimizedComponent = (props:  P) => {
    return (_<MobileReportWrapper
        title={options?.title || 'レポート'}
        subtitle={options?.subtitle}
        showHeader={options?.showHeader}
        showNavigation={options?.showNavigation}
      >
        <Component {...props} />
      </MobileReportWrapper>
    )
  }
  
  MobileOptimizedComponent.displayName = `withMobileOptimization(${Component.displayName || Component.name})`
  
  return MobileOptimizedComponent
}

// Specialized mobile wrappers for different report types
export const MobileSalesReportWrapper:  React.FC<{
  children) => void
  onRefresh?: () => void
}> = ({ children, _onExport, _onRefresh }) => {
  const actions = [
    ...(onRefresh ? [{
      id:  'refresh', _label:  '更新', _icon:  <Menu className="h-4 w-4" />, _onClick:  onRefresh
    }] , _...(onExport ? [{
      id:  'export', _label:  'エクスポート', _icon:  <Menu className="h-4 w-4" />, _onClick:  onExport
    }] ) => void
  onRefresh?: () => void
}> = ({ children, _onExport, _onRefresh }) => {
  const actions = [
    ...(onRefresh ? [{
      id:  'refresh', _label:  '更新', _icon:  <Menu className="h-4 w-4" />, _onClick:  onRefresh
    }] , _...(onExport ? [{
      id:  'export', _label:  'エクスポート', _icon:  <Menu className="h-4 w-4" />, _onClick:  onExport
    }] ) => void
  onRefresh?: () => void
}> = ({ children, _alertCount, _onExport, _onRefresh }) => {
  const actions = [
    ...(onRefresh ? [{
      id: 'refresh',
      label: '更新',
      icon: <Menu className="h-4 w-4" />,
      onClick: onRefresh
    }] : []),
    ...(onExport ? [{
      id: 'export',
      label: 'エクスポート',
      icon: <Menu className="h-4 w-4" />,
      onClick: onExport
    }] : [])
  ]

  return (
    <MobileReportWrapper
      title="在庫分析レポート"
      subtitle={
        alertCount && alertCount > 0 
          ? `${alertCount}件のアラートがあります`
          : "在庫レベルとアラート管理"
      }
      actions={actions}
    >
      {children}
    </MobileReportWrapper>
  )
}

export default MobileReportWrapper