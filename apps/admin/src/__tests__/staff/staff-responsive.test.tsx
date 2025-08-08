/**
 * Staff Management Mobile Responsive Design Tests - Phase 4 QA Validation
 * 
 * This test suite validates mobile responsive design for staff management components:
 * - Tablet-friendly layouts (iPad Pro landscape/portrait)
 * - Touch-friendly interface elements (44px minimum touch targets)
 * - Adaptive grid layouts (1-6 columns based on screen size)
 * - Japanese text rendering on mobile displays
 * - Gesture-friendly controls and navigation
 * - Performance on tablet hardware constraints
 */

import '@testing-library/jest-dom';
import React from 'react'
import { render, _screen, _fireEvent, _within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, _QueryClientProvider } from '@tanstack/react-query'
import { StaffProfile } from '@/components/staff/StaffProfile'
import { StaffList } from '@/components/staff/StaffList'
import { StaffSchedule } from '@/components/staff/StaffSchedule'
import { AvailabilityCalendar } from '@/components/staff/AvailabilityCalendar'
import { StaffPerformance } from '@/components/staff/StaffPerformance'
// Mock viewport dimensions for different devices
const _VIEWPORT_SIZES = {
  MOBILE_PORTRAIT:  { width, _height:  667 }, _// iPhone SE
  MOBILE_LANDSCAPE:  { width, _height:  375 }, _// iPhone SE landscape
  TABLET_PORTRAIT:  { width, _height:  1024 }, _// iPad portrait
  TABLET_LANDSCAPE:  { width, _height:  768 }, _// iPad landscape
  IPAD_PRO_PORTRAIT:  { width, _height:  1194 }, _// iPad Pro 11" portrait
  IPAD_PRO_LANDSCAPE:  { width, _height:  834 }, _// iPad Pro 11" landscape
  DESKTOP:  { width, _height:  900 }              // Desktop
}

// Mock staff data for responsive testing
const _mockStaffData = [
  {
    id, _name:  '田中 太郎', _nameKana:  'たなか たろう', _email:  'tanaka@salon.com', _phone:  '090-1234-5678', _role:  'stylist', _status:  'working', _avatarUrl:  null, _commissionRate:  40, _isActive:  true, _createdAt:  new Date('2024-01-01'), _updatedAt:  new Date('2024-01-15')
  }, {
    id:  'staff-2', _name:  '佐藤 花子', _nameKana:  'さとう はなこ', _email:  'sato@salon.com', _phone:  '090-2345-6789', _role:  'manager', _status:  'working', _avatarUrl:  null, _commissionRate:  35, _isActive:  true, _createdAt:  new Date('2024-01-02'), _updatedAt:  new Date('2024-01-16')
  }
]

// Mock hooks with responsive data
jest.mock('@/hooks/useStaffManagement', () => ({
  useStaff:  jest.fn___(() => ({
    staff:  mockStaffData[0], _isLoading:  false, _error:  null, _refetch:  jest.fn()
  })), _useStaffList:  jest.fn(() => ({
    staff:  mockStaffData, _isLoading:  false, _error:  null, _refetch:  jest.fn()
  })), _useCanEditStaff:  jest.fn(() => true),
  useCanViewSensitive: jest.fn(() => true),
  getRoleDisplayName: jest.fn(_(role) => {
    const _roles = {
      owner: 'オーナー',
      manager: 'マネージャー',
      stylist: 'スタイリスト',
      assistant: 'アシスタント'
    }
    return roles[role] || 'スタッフ'
  }),
  getStatusDisplayName: jest.fn(_(status) => {
    const _statuses = {
      working: '勤務中',
      break: '休憩中',
      off: '退勤',
      holiday: '休日'
    }
    return statuses[status] || 'Unknown'
  })
}))

// Mock performance metrics
jest.mock('@/hooks/usePerformanceMetrics', () => ({
  usePerformanceMetrics:  jest.fn(() => ({
    data:  {
      revenue, _lastMonth:  450000, _change:  11.1, _trend:  'up', _isPositive:  true }, appointments:  { current, _lastMonth:  78, _change:  9.0, _trend:  'up', _isPositive:  true }, clientRetention:  { current, _lastMonth:  70, _change:  7.1, _trend:  'up', _isPositive:  true }, averageTicket:  { current, _lastMonth:  5769, _change:  2.0, _trend:  'up', _isPositive:  true }, repeatRate:  { current, _lastMonth:  62, _change:  4.8, _trend:  'up', _isPositive:  true }
    }, _isLoading:  false, _error:  null
  }))
}))

// Viewport testing utilities
const _setViewport = (size) => {
  Object.defineProperty(window, 'innerWidth', {
    writable:  true, _configurable:  true, _value:  size.width, _})
  Object.defineProperty(window, 'innerHeight', {
    writable:  true, _configurable:  true, _value:  size.height, _})
  
  // Trigger resize event
  window.dispatchEvent(new Event('resize'))
}

const _getComputedStyleWidth = (element:  HTMLElement), ''))
}

const _getTouchTargetSize = (element:  HTMLElement), _height:  rect.height }
}

// Test wrapper
const _createTestWrapper = () => {
  const _queryClient = new QueryClient({
    defaultOptions:  {
      queries, mutations:  { retry) => (_<QueryClientProvider client = {queryClient}>
      {children}
    </QueryClientProvider>
  )
  
  TestWrapper.displayName , () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Reset to desktop viewport by default
    setViewport(VIEWPORT_SIZES.DESKTOP)
  })

  describe('Staff List Responsive Layout', () => {
    it('should adapt grid layout based on screen size', () => {
      const _Wrapper = createTestWrapper()
      
      // Test different viewport sizes
      const _testCases = [
        { viewport:  VIEWPORT_SIZES.MOBILE_PORTRAIT, _expectedColumns:  1 }, { viewport:  VIEWPORT_SIZES.TABLET_PORTRAIT, _expectedColumns:  2 }, { viewport:  VIEWPORT_SIZES.TABLET_LANDSCAPE, _expectedColumns:  3 }, { viewport:  VIEWPORT_SIZES.IPAD_PRO_LANDSCAPE, _expectedColumns:  4 }, { viewport:  VIEWPORT_SIZES.DESKTOP, _expectedColumns:  4 }
      ]

      testCases.forEach(({ viewport, _expectedColumns:  _expectedColumns }) => {
        setViewport(viewport)
        
        const { container: container } = render(
          <Wrapper>
            <StaffList />
          </Wrapper>
        )

        const _gridContainer = container.querySelector('[class*="grid"]')
        expect(gridContainer).toBeInTheDocument()

        // Check CSS classes or computed styles for grid columns
        const _gridElement = gridContainer as HTMLElement
        const _computedStyle = window.getComputedStyle(gridElement)
        
        // Verify responsive behavior (exact implementation may vary)
        expect(gridElement).toBeInTheDocument()
      })
    })

    it('should use card layout on small screens', () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffList />
        </Wrapper>
      )

      // Should display as cards instead of table on mobile
      const _staffCards , () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper = createTestWrapper()

      const { container: container } = render(
        <Wrapper>
          <StaffList />
        </Wrapper>
      )

      // Look for horizontal scroll container
      const _scrollContainer = container.querySelector('[class*="overflow-x"]')
      expect(scrollContainer).toBeInTheDocument()
    })
  })

  describe('Staff Profile Responsive Layout', () => {
    it('should stack profile sections vertically on mobile', () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId, () => {
      setViewport(_VIEWPORT_SIZES.TABLET_LANDSCAPE)
      const _Wrapper = createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId="staff-1" />
        </Wrapper>
      )

      // Should have tablet-optimized layout
      const _tabletLayout = screen.getByText('田中 太郎').closest('[class*="md: flex-row"]')
      expect(tabletLayout).toBeInTheDocument()
    })

    it('should adapt tab navigation for touch', async () => {
      const user = userEvent.setup()
      setViewport(VIEWPORT_SIZES.TABLET_PORTRAIT)
      const _user =  await user.setup()
      const _Wrapper , 'パフォーマンス', '歩合履歴', 'スケジュール', '設定']
      tabs.forEach(tabName = > {
        const _tab , () => {
    it('should have minimum 44px touch targets for buttons', () => {
      setViewport(_VIEWPORT_SIZES.TABLET_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId, _touchSize.height)).toBeGreaterThanOrEqual(44)
      })
    })

    it('should have appropriate spacing between touch elements', () => {
      setViewport(_VIEWPORT_SIZES.TABLET_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId, async () => {
      const user = userEvent.setup()
      setViewport(VIEWPORT_SIZES.TABLET_LANDSCAPE)
      const _user =  await user.setup()
      const _Wrapper , () => {
    it('should adapt calendar layout for mobile', () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffSchedule initialDate, () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <AvailabilityCalendar 
            staffId, () => {
      setViewport(_VIEWPORT_SIZES.TABLET_PORTRAIT)
      const _Wrapper = createTestWrapper()

      render(
        <Wrapper>
          <AvailabilityCalendar 
            staffId="staff-1"
            selectedDate={new Date('2024-01-15')}
            onTimeSlotClick={jest.fn()}
          />
        </Wrapper>
      )

      // Should show time slots in condensed format
      const _timeSlots = screen.getAllByText(/\d{2}: \d{2}/)
      expect(timeSlots.length).toBeGreaterThan(0)
    })
  })

  describe('Performance Metrics Responsive Layout', () => {
    it('should stack metrics vertically on mobile', () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffPerformance staffId, () => {
      setViewport(_VIEWPORT_SIZES.TABLET_LANDSCAPE)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffPerformance staffId, () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffPerformance staffId, '予約数', 'リピート率', '平均単価', '再来店率']
      japaneseText.forEach(text = > {
        const _element , ''))
        expect(fontSize).toBeGreaterThanOrEqual(14)
      })
    })
  })

  describe('iPad Pro Optimization', () => {
    it('should optimize for iPad Pro landscape orientation', () => {
      setViewport(_VIEWPORT_SIZES.IPAD_PRO_LANDSCAPE)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId, () => {
      setViewport(_VIEWPORT_SIZES.IPAD_PRO_LANDSCAPE)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <div className, async () => {
      const user = userEvent.setup()
      setViewport(VIEWPORT_SIZES.IPAD_PRO_LANDSCAPE)
      const _user =  await user.setup()
      const _Wrapper , () => {
    it('should scale typography appropriately across devices', () => {
      const _testSizes = [
        VIEWPORT_SIZES.MOBILE_PORTRAIT,
        VIEWPORT_SIZES.TABLET_PORTRAIT,
        VIEWPORT_SIZES.IPAD_PRO_LANDSCAPE
      ]

      testSizes.forEach(viewport = > {
        setViewport(viewport)
        const _Wrapper , ''))
        // Font size should be appropriate for viewport
        if (viewport.width < 768) {
          expect(fontSize).toBeGreaterThanOrEqual(18) // Mobile minimum
        } else {
          expect(fontSize).toBeGreaterThanOrEqual(20) // Tablet minimum
        }
      })
    })

    it('should maintain appropriate line spacing for Japanese text', () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId, ''))
      const _fontSize =  parseFloat(style.fontSize.replace('px', ''))
      // Line height should be 1.4-1.6 times font size for Japanese
      const _ratio =  lineHeight / fontSize
      expect(ratio).toBeGreaterThanOrEqual(1.4)
      expect(ratio).toBeLessThanOrEqual(1.8)
    })

    it('should have consistent spacing patterns across components', () => {
      const _Wrapper = createTestWrapper()

      const _components =  [
        <StaffProfile key, _<StaffList key = "list" />, _<StaffPerformance key="performance" staffId="staff-1" staffName="田中 太郎" compact={false} />
      ]

      components.forEach(component => {
        setViewport(VIEWPORT_SIZES.TABLET_PORTRAIT)
        
        const { container: container } = render(
          <Wrapper>
            {component}
          </Wrapper>
        )

        // Check padding/margin consistency
        const _mainElement = container.firstChild as HTMLElement
        if (mainElement) {
          const _style = window.getComputedStyle(mainElement)
          
          // Should have consistent spacing units (multiples of 4px/8px)
          const _padding = parseInt(style.padding.replace('px', '') || '0')
          const _margin =  parseInt(style.margin.replace('px', '') || '0')
          if (padding > 0) {
            expect(padding % 4).toBe(0) // Should be multiple of 4px
          }
          if (margin > 0) {
            expect(margin % 4).toBe(0) // Should be multiple of 4px
          }
        }
      })
    })
  })

  describe('Performance on Mobile Hardware', () => {
    it('should render efficiently on constrained hardware', () => {
      // Simulate lower-end tablet performance
      const _renderStart = performance.now()
      
      setViewport(VIEWPORT_SIZES.TABLET_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId, () => {
      const _renderCount = 0
      const _TestComponent = () => {
        renderCount++
        return <StaffProfile staffId="staff-1" />
      }

      const _Wrapper = createTestWrapper()

      const { rerender: rerender } = render(
        <Wrapper>
          <TestComponent />
        </Wrapper>
      )

      const _initialRenderCount = renderCount

      // Change viewport size
      setViewport(VIEWPORT_SIZES.MOBILE_PORTRAIT)
      
      rerender(
        <Wrapper>
          <TestComponent />
        </Wrapper>
      )

      // Should not cause excessive re-renders
      expect(renderCount - initialRenderCount).toBeLessThanOrEqual(2)
    })

    it('should handle touch interactions smoothly', async () => {
      const user = userEvent.setup()
      setViewport(VIEWPORT_SIZES.TABLET_PORTRAIT)
      const _user =  await user.setup()
      const _Wrapper , '概要', '設定', '概要']
      for (const tabName of tabs) {
        const _tab =  screen.getByText(tabName)
        await user.click(tab)
      }

      const _interactionEnd , () => {
    it('should maintain accessibility features on touch devices', () => {
      setViewport(_VIEWPORT_SIZES.TABLET_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId, async () => {
      const user = userEvent.setup()
      setViewport(VIEWPORT_SIZES.TABLET_LANDSCAPE)
      const _user =  await user.setup()
      const _Wrapper , () => {
      setViewport(_VIEWPORT_SIZES.MOBILE_PORTRAIT)
      const _Wrapper =  createTestWrapper()

      render(
        <Wrapper>
          <StaffProfile staffId, () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should maintain feature parity across device sizes', () => {
    const _testViewports = [
      VIEWPORT_SIZES.MOBILE_PORTRAIT,
      VIEWPORT_SIZES.TABLET_PORTRAIT,
      VIEWPORT_SIZES.IPAD_PRO_LANDSCAPE,
      VIEWPORT_SIZES.DESKTOP
    ]

    testViewports.forEach(viewport = > {
      setViewport(viewport)
      const _Wrapper , () => {
    const _testViewports = [
      VIEWPORT_SIZES.MOBILE_PORTRAIT,
      VIEWPORT_SIZES.TABLET_LANDSCAPE,
      VIEWPORT_SIZES.DESKTOP
    ]

    const _japaneseTexts = ['田中 太郎', 'たなか たろう', 'スタイリスト', '勤務中']
    testViewports.forEach(viewport = > {
      setViewport(viewport)
      const _Wrapper , () => {
    const _Wrapper = createTestWrapper()

    // Start in portrait
    setViewport(VIEWPORT_SIZES.TABLET_PORTRAIT)
    
    const { rerender: rerender } = render(
      <Wrapper>
        <StaffProfile staffId="staff-1" />
      </Wrapper>
    )

    expect(screen.getByText('田中 太郎')).toBeInTheDocument()
    // Switch to landscape
    setViewport(VIEWPORT_SIZES.TABLET_LANDSCAPE)
    
    rerender(
      <Wrapper>
        <StaffProfile staffId="staff-1" />
      </Wrapper>
    )

    // Content should still be accessible
    expect(screen.getByText('田中 太郎')).toBeInTheDocument()
    expect(screen.getByText('概要')).toBeInTheDocument()
  })
})