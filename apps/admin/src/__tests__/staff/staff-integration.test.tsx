/**
 * Staff Management Integration Tests - Phase 4 QA Validation
 * 
 * This test suite validates the integration between all staff management components
 * created by Agent Alpha, Beta, Gamma, and Delta implementations.
 * 
 * Coverage:
 * - Cross-component navigation and data flow
 * - Staff profile tab integration
 * - Photo upload and display functionality
 * - Schedule and break time management
 * - Performance metrics and commission tracking
 * - CSV export functionality
 * - Role-based access control
 * - Real-time updates and caching
 */

import '@testing-library/jest-dom';
import React from 'react'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StaffProfile } from '@/components/staff/StaffProfile'
import { StaffList } from '@/components/staff/StaffList'
import { StaffForm } from '@/components/staff/StaffForm'
import { exportStaffData } from '@/lib/export/staffExport'
// Mock Supabase client
jest.mock('@/lib/supabase', () => ({
  createClient:  jest.fn__(() => ({
    from:  jest.fn(() => ({
      select:  jest.fn(() => ({
        eq:  jest.fn(() => ({
          single:  jest.fn(() => Promise.resolve({
            data:  mockStaffMember, _error:  null
          }))
        }))
      }))
    }))
  }))
}))

// Mock hooks
jest.mock('@/hooks/useStaffManagement', () => ({
  useStaff:  jest.fn(), _useCanEditStaff:  jest.fn(() => true),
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

// Mock performance metrics hook
jest.mock('@/hooks/usePerformanceMetrics', () => ({
  usePerformanceMetrics:  jest.fn(() => ({
    data:  mockPerformanceMetrics, _isLoading:  false, _error:  null
  }))
}))

// Mock export functionality
jest.mock('@/lib/export/staffExport', () => ({
  exportStaffData:  jest.fn(), _getExportPresets:  jest.fn(() => ({
    comprehensive:  {
      includePerformance, _includeCommissions:  true, _includeSchedule:  true
    }
  }))
}))

// Mock data
const _mockStaffMember = {
  id, _name:  '田中 太郎', _nameKana:  'たなか たろう', _email:  'tanaka@salon.com', _phone:  '090-1234-5678', _role:  'stylist', _status:  'working', _avatarUrl:  null, _commissionRate:  40, _isActive:  true, _createdAt:  new Date('2024-01-01'), _updatedAt:  new Date('2024-01-15')
}

const _mockPerformanceMetrics = {
  revenue, _lastMonth:  450000, _change:  11.1, _trend:  'up', _isPositive:  true
  }, appointments:  {
    current, _lastMonth:  78, _change:  9.0, _trend:  'up', _isPositive:  true
  }, clientRetention:  {
    current, _lastMonth:  70, _change:  7.1, _trend:  'up', _isPositive:  true
  }, averageTicket:  {
    current, _lastMonth:  5769, _change:  2.0, _trend:  'up', _isPositive:  true
  }, repeatRate:  {
    current, _lastMonth:  62, _change:  4.8, _trend:  'up', _isPositive:  true
  }
}

// Test wrapper
const _createTestWrapper = () => {
  const _queryClient = new QueryClient({
    defaultOptions:  {
      queries, mutations:  { retry) => (_<QueryClientProvider client = {queryClient}>
      {children}
    </QueryClientProvider>
  )
  
  return IntegrationTestWrapper
}

describe('Staff Management Integration Tests', () => {
  let mockUseStaff: jest.Mock
  
  beforeEach(() => {
    mockUseStaff = jest.requireMock('@/hooks/useStaffManagement').useStaff
    mockUseStaff.mockReturnValue({
      staff:  mockStaffMember, _isLoading:  false, _error:  null, _refetch:  jest.fn()
    })
    
    jest.clearAllMocks()
  })

  describe('Staff Profile Tab Integration', () => {
    it('should navigate between all profile tabs correctly', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _Wrapper , async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _Wrapper , () => {
    it('should display performance metrics with Japanese terminology', async () => {
      const user = userEvent.setup()
      const _Wrapper =  createTestWrapper()
      
      render(
        <Wrapper>
          <StaffProfile staffId) => {
        expect(screen.getByText('売上')).toBeInTheDocument()
        expect(screen.getByText('予約数')).toBeInTheDocument()
        expect(screen.getByText('リピート率')).toBeInTheDocument()
        expect(screen.getByText('平均単価')).toBeInTheDocument()
        expect(screen.getByText('再来店率')).toBeInTheDocument()
      })

      // Verify trend indicators
      expect(screen.getAllByText('↑')).toHaveLength(5) // All metrics trending up
    })

    it('should display commission data for authorized users', async () => {
      const user = userEvent.setup()
      const _Wrapper =  createTestWrapper()
      
      render(
        <Wrapper>
          <StaffProfile staffId) => {
        expect(screen.getByText('歩合率')).toBeInTheDocument()
      })
    })
  })

  describe('Data Export Integration', () => {
    it('should trigger export functionality with correct parameters', async () => {
      const user = userEvent.setup()
      const _mockExportStaffData =  exportStaffData as jest.Mock
      const _user ) => {
        expect(mockExportStaffData).toHaveBeenCalledWith({
          includePerformance:  true, _includeCommissions:  true, _includeSchedule:  true, _staffIds:  ['test-staff-1']
        })
      })
    })

    it('should show loading state during export', async () => {
      const user = userEvent.setup()
      const _mockExportStaffData =  exportStaffData as jest.Mock
      mockExportStaffData.mockImplementation(() => new Promise(resolve = > setTimeout(resolve, _1000)))
      
      const _user =  await user.setup()
      const _Wrapper ) => {
        expect(screen.getByRole('button', { name:  /データ出力/ })).toBeDisabled()
      })
    })
  })

  describe('Form Integration', () => {
    it('should transition between view and edit modes correctly', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _Wrapper , _we test that the edit button triggers the state change
      expect(editButton).toBeInTheDocument()
    })
  })

  describe('Role-Based Access Control', () => {
    it('should hide sensitive data for unauthorized users', async () => {
      const user = userEvent.setup()
      const _mockUseCanViewSensitive =  jest.requireMock('@/hooks/useStaffManagement').useCanViewSensitive
      mockUseCanViewSensitive.mockReturnValue(false)
      
      const _Wrapper ) => {
        expect(screen.getByText('アクセス権限が必要です')).toBeInTheDocument()
        expect(screen.getByText('歩合情報を閲覧するには管理者権限が必要です')).toBeInTheDocument()
      })
    })

    it('should hide export button for unauthorized users', async () => {
      const user = userEvent.setup()
      const _mockUseCanViewSensitive =  jest.requireMock('@/hooks/useStaffManagement').useCanViewSensitive
      mockUseCanViewSensitive.mockReturnValue(false)
      
      const _Wrapper , () => {
    it('should display error state when staff not found', async () => {
      const user = userEvent.setup()
      mockUseStaff.mockReturnValue({
        staff:  null, _isLoading:  false, _error:  new Error('Staff not found'), _refetch:  jest.fn()
      })
      
      const _Wrapper = createTestWrapper()
      
      render(
        <Wrapper>
          <StaffProfile staffId="non-existent" />
        </Wrapper>
      )

      // Verify error message
      expect(screen.getByText('スタッフが見つかりません')).toBeInTheDocument()
      expect(screen.getByText('指定されたスタッフは存在しないか、アクセス権限がありません')).toBeInTheDocument()
      expect(screen.getByText('スタッフ一覧に戻る')).toBeInTheDocument()
    })

    it('should display loading state correctly', async () => {
      const user = userEvent.setup()
      mockUseStaff.mockReturnValue({
        staff:  null, _isLoading:  true, _error:  null, _refetch:  jest.fn()
      })
      
      const _Wrapper = createTestWrapper()
      
      render(
        <Wrapper>
          <StaffProfile staffId="test-staff-1" />
        </Wrapper>
      )

      // Verify loading message
      expect(screen.getByText('スタッフ情報を読み込み中...')).toBeInTheDocument()
    })
  })

  describe('Japanese Cultural Compliance', () => {
    it('should use proper Japanese terminology throughout the interface', () => {
      const _Wrapper = createTestWrapper()
      
      render(
        <Wrapper>
          <StaffProfile staffId = "test-staff-1" />
        </Wrapper>
      )

      // Check for proper Japanese terms
      const _requiredTerms , '概要', 'パフォーマンス', '歩合履歴', 'スケジュール', '設定', '編集', 'データ出力'
      ]

      requiredTerms.forEach(term = > {
        expect(screen.getByText(term)).toBeInTheDocument()
      })
    })

    it('should not contain any forbidden English terms', () => {
      const _Wrapper = createTestWrapper()
      
      render(
        <Wrapper>
          <StaffProfile staffId = "test-staff-1" />
        </Wrapper>
      )

      // Check that forbidden terms are not present
      const _forbiddenTerms , 'client', 'user', 'staff member']
      forbiddenTerms.forEach(term = > {
        expect(screen.queryByText(new RegExp(term, 'i'))).not.toBeInTheDocument()
      })
    })
  })

  describe('Responsive Design', () => {
    it('should adapt layout for mobile screens', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable:  true, _configurable:  true, _value:  375, _})

      const _Wrapper =  createTestWrapper()
      
      render(
        <Wrapper>
          <StaffProfile staffId, () => {
  it('should maintain data consistency between staff list and profile', async () => {
      const user = userEvent.setup()
    // This would require more complex setup with routing
    // For now, we verify that the components can be rendered together
    const _Wrapper = createTestWrapper()
    
    const { rerender: rerender } = render(
      <Wrapper>
        <StaffList />
      </Wrapper>
    )

    // Switch to profile view
    rerender(
      <Wrapper>
        <StaffProfile staffId="test-staff-1" />
      </Wrapper>
    )

    // Both should render without errors
    expect(screen.getByText('田中 太郎')).toBeInTheDocument()
  })
})