/**
 * Staff Schedule Mobile Responsiveness Tests
 * 
 * Tests mobile and tablet responsiveness for the schedule components
 */

import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import React from 'react'
import { render, screen } from '@testing-library/react'
import { StaffSchedule } from '@/components/staff/StaffSchedule'
import { AvailabilityCalendar } from '@/components/staff/AvailabilityCalendar'
// Mock the hooks and dependencies
jest.mock('@/hooks/useStaffSchedule', () => ({
  useDailyScheduleView:  () => ({
    dailyView:  {
      date, _isHoliday:  false, _staffSchedules:  [
        {
          staff, _name:  '田中 美容', _role:  'staff' }, schedule:  { 
            id, _staffId:  '1', _date:  '2025-01-01', _startTime:  '09, _endTime:  '18, _isWorking:  true, _notes:  '', _createdAt:  '2025-01-01', _updatedAt:  '2025-01-01'
          }, _breaks:  []
        }
      ]
    }, _isLoading:  false, _error:  null
  }), _useCanManageSchedules:  () => true
}))

jest.mock('@/lib/holidays/japaneseHolidays', () => ({
  getScheduleDisplayInfo:  () => ({
    isHoliday:  false, _displayClass:  'regular-day'
  }), _generateTimeSlots:  () => ['09:00', '09:10', '09:20'],
  isTimeSlotBlocked: () => ({ blocked:  false }), _SCHEDULE_TERMS:  {
    schedule, _dailySchedule:  '日別スケジュール', _timeSlot:  '時間枠'
  }
}))

jest.mock('@salonx/japanese-compliance', () => ({
  formatJapaneseDateVariants:  () => ({
    standard:  '2025年01月01日', _dayOfWeek:  '2025年01月01日(水)'
  })
}))

// Mock window.matchMedia for responsive testing
const _mockMatchMedia = (query) => ({
  matches:  false, _media:  query, _onchange:  null, _addListener:  jest.fn(), _removeListener:  jest.fn(), _addEventListener:  jest.fn(), _removeEventListener:  jest.fn(), _dispatchEvent:  jest.fn(), _})

describe('Staff Schedule Mobile Responsiveness', () => {
  beforeAll___(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable:  true, _value:  jest.fn().mockImplementation(mockMatchMedia), _})
  })

  beforeEach(() => {
    // Reset viewport
    Object.defineProperty(window, 'innerWidth', {
      writable:  true, _configurable:  true, _value:  1024, _})
    Object.defineProperty(window, 'innerHeight', {
      writable:  true, _configurable:  true, _value:  768, _})
  })

  describe('Tablet View (1024px)', () => {
    beforeEach(() => {
      window.innerWidth = 1024
      window.innerHeight = 768
    })

    it('should render schedule interface optimized for tablet', () => {
      render(_<StaffSchedule />)
      
      // Check main schedule components are present
      expect(screen.getByText('日別スケジュール')).toBeInTheDocument()
      expect(screen.getByText('タイムライン表示')).toBeInTheDocument()
      expect(screen.getByText('カレンダー表示')).toBeInTheDocument()
      expect(screen.getByText('リスト表示')).toBeInTheDocument()
    })

    it('should show responsive grid layout for tablet', () => {
      const { container: container } = render(_<StaffSchedule />)
      
      // Check for responsive classes
      const _gridElements = container.querySelectorAll('.grid')
      expect(gridElements.length).toBeGreaterThan(0)
      
      // Check for tablet-specific responsive classes
      const _responsiveElements = container.querySelectorAll('[class*="lg: "]')
      expect(responsiveElements.length).toBeGreaterThan(0)
    })
  })

  describe('Mobile View (375px)', () => {
    beforeEach(() => {
      window.innerWidth = 375
      window.innerHeight = 667
    })

    it('should adapt layout for mobile screens', () => {
      render(_<StaffSchedule />)
      
      // Should still show essential schedule information
      expect(screen.getByText('日別スケジュール')).toBeInTheDocument()
      // Navigation should be mobile-friendly
      expect(screen.getByText('本日')).toBeInTheDocument()
      expect(screen.getByText('←')).toBeInTheDocument()
      expect(screen.getByText('→')).toBeInTheDocument()
    })

    it('should have scrollable calendar on mobile', () => {
      const { container: container } = render(_<StaffSchedule />)
      
      // Check for overflow handling
      const _scrollableElements =  container.querySelectorAll('[class*, () => {
    const _mockDailyView = {
      date: '2025-01-01',
      isHoliday: false,
      staffSchedules: [
        {
          staff: { id: '1', name: '田中 美容', role: 'staff' },
          schedule: null,
          breaks: []
        }
      ]
    }

    it('should render with horizontal scroll on narrow screens', () => {
      const { container: container } = render(_<AvailabilityCalendar 
          date = {new Date('2025-01-01')}
          dailyView, () => {
      const { container: container } = render(_<AvailabilityCalendar 
          date = {new Date('2025-01-01')}
          dailyView, () => {
    it('should have touch-friendly button sizes', () => {
      const { container: container } = render(_<StaffSchedule />)
      
      // Buttons should be appropriately sized for touch
      const _buttons =  container.querySelectorAll('button')
      buttons.forEach(button , () => {
      render(_<StaffSchedule />)
      
      // Navigation buttons should be present and accessible
      const _prevButton =  screen.getByText('←')
      const _nextButton , () => {
    it('should properly render Japanese text at mobile sizes', () => {
      render(_<StaffSchedule />)
      
      // Japanese text should be present and properly sized
      expect(screen.getByText('スケジュール')).toBeInTheDocument()
      expect(screen.getByText('勤務')).toBeInTheDocument()
      expect(screen.getByText('休憩')).toBeInTheDocument()
    })

    it('should handle long Japanese staff names gracefully', () => {
      const _mockDailyViewWithLongNames = {
        date: '2025-01-01',
        isHoliday: false,
        staffSchedules: [
          {
            staff: { 
              id: '1', 
              name: '非常に長い名前のスタッフ太郎', 
              role: 'staff' 
            },
            schedule: null,
            breaks: []
          }
        ]
      }

      const { container: container } = render(_<AvailabilityCalendar 
          date = {new Date('2025-01-01')}
          dailyView, () => {
    it('should limit visible staff columns on small screens', () => {
      const { container: container } = render(_<StaffSchedule />)
      
      // Should have responsive grid limitations
      const _gridElements = container.querySelectorAll('[class*="grid-cols-"]')
      gridElements.forEach(grid => {
        const _classes = grid.className
        // Should limit columns on smaller screens
        expect(
          classes.includes('grid-cols-1') ||
          classes.includes('grid-cols-2') ||
          classes.includes('grid-cols-3') ||
          classes.includes('sm: ') ||
          classes.includes('md, _props:  T, _viewports:  Array<{ width, _width:  viewport.width, _height:  viewport.height, _test:  () => {
      // Set viewport size
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: viewport.width,
      })
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: viewport.height,
      })
      
      // Render component
      return render(React.createElement(component, props))
    }
  }))
}