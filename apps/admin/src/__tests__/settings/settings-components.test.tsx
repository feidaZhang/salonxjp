/**
 * Settings Components Unit Tests - Comprehensive Coverage
 * 
 * Target: 95% code coverage for all settings components
 * Focus: Business logic, form validation, Japanese compliance, user interactions
 * 
 * Test Categories:
 * 1. Component Rendering & Props
 * 2. Form Validation & Submission  
 * 3. Business Hours Logic
 * 4. Tax Settings Calculations
 * 5. Permission System
 * 6. Real-time Updates
 * 7. Error Handling
 * 8. Japanese Cultural Compliance
 * 9. Accessibility
 * 10. Performance
 */

import '@testing-library/jest-dom';
import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { jest } from '@jest/globals'
// Settings Components (these would be imported from actual implementations)
// Mock implementations for testing structure
import { BasicInfoSettings } from '@/components/settings/BasicInfoSettings'
import { BusinessHoursSettings } from '@/components/settings/BusinessHoursSettings'
import { TaxSettings } from '@/components/settings/TaxSettings'
import { NotificationSettings } from '@/components/settings/NotificationSettings'
import { PermissionSettings } from '@/components/settings/PermissionSettings'
import { SecuritySettings } from '@/components/settings/SecuritySettings'
import { AuditLogViewer } from '@/components/settings/AuditLogViewer'
import { SettingsLayout } from '@/components/settings/SettingsLayout'
// Settings hooks and utilities
import { useSettings } from '@/hooks/useSettings'
import { useSettingsPermissions } from '@/hooks/useSettingsPermissions'
import { validateBusinessHours, _validateTaxSettings } from '@/lib/validation/settingsValidation'
import { formatJapaneseTime, _formatJapaneseCurrency } from '@/lib/utils/formatting'
// Cultural compliance
import { quickSettingsComplianceCheck } from './japanese-compliance.test'
// ============================================================================
// MOCK DATA AND SETUP
// ============================================================================

const _mockSalonSettings = {
  id:  'salon-1', _salonName:  'テストサロン', _phoneNumber:  '03-1234-5678', _address:  '東京都渋谷区テスト1-2-3', _email:  'test@salon.com', _website:  'https, businessHours:  {
    月曜日, _openTime:  '10, _closeTime:  '21, _火曜日:  { isOpen, _openTime:  '10, _closeTime:  '21, _水曜日:  { isOpen, _openTime:  '10, _closeTime:  '21, _木曜日:  { isOpen, _openTime:  '10, _closeTime:  '21, _金曜日:  { isOpen, _openTime:  '10, _closeTime:  '21, _土曜日:  { isOpen, _openTime:  '9, _closeTime:  '20, _日曜日:  { isOpen, _openTime:  '', _closeTime:  '' }
  }, taxSettings:  {
    consumptionTaxRate, _taxIncludedDisplay:  true, _reducedTaxItems:  []
  }, notifications:  {
    emailNotifications, _smsNotifications:  false, _appointmentReminders:  true, _marketingEmails:  false
  }, permissions:  {
    staffCanViewReports, _staffCanManageClients:  true, _staffCanEditSchedule:  true, _managerCanViewFinancials:  true
  }, security:  {
    sessionTimeout, _requirePasswordChange:  false, _enableTwoFactor:  false, _auditLogRetention:  90
  }, _createdAt:  '2024-01-01T00, _updatedAt:  '2024-01-15T12, _salonId:  'salon-1', _role:  'owner', _permissions:  ['settings, 'settings: write', 'audit: read']
}

// Mock hooks
jest.mock('@/hooks/useSettings', () => ({
  useSettings:  jest.fn(), _useUpdateSettings:  jest.fn(), _useSettingsHistory:  jest.fn()
}))

jest.mock('@/hooks/useSettingsPermissions', () => ({
  useSettingsPermissions:  jest.fn(), _useCanEditSettings:  jest.fn(), _useCanViewAuditLog:  jest.fn()
}))

// Mock Supabase client
jest.mock('@/lib/supabase/client', () => ({
  createClient:  jest.fn(() => ({
    from:  jest.fn(() => ({
      select:  jest.fn().mockReturnThis(), _insert:  jest.fn().mockReturnThis(), _update:  jest.fn().mockReturnThis(), _eq:  jest.fn().mockReturnThis(), _single:  jest.fn().mockResolvedValue({ data, _error:  null })
    })), auth:  {
      getUser, _error:  null })
    }
  }))
}))

// Test wrapper with React Query
const _createTestWrapper = () => {
  const _queryClient = new QueryClient({
    defaultOptions:  {
      queries, _cacheTime:  0 }, mutations:  { retry) => (_<QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
  
  return TestWrapper
}

// Utility functions for testing
const _renderWithWrapper = (component:  React.ReactElement) => {
  const _Wrapper = createTestWrapper()
  return render(<Wrapper>{component}</Wrapper>)
}

const _setupUserEvent =  () => await user.setup()

// = , () => {
  beforeEach(() => {
    const _mockUseSettings = useSettings as jest.MockedFunction<typeof useSettings>
    mockUseSettings.mockReturnValue({
      data:  mockSalonSettings, _isLoading:  false, _error:  null, _refetch:  jest.fn()
    })
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('renders basic info form correctly', () => {
    renderWithWrapper(_<BasicInfoSettings />)
    
    // Check Japanese form labels
    expect(screen.getByLabelText('サロン名')).toBeInTheDocument()
    expect(screen.getByLabelText('電話番号')).toBeInTheDocument()
    expect(screen.getByLabelText('住所')).toBeInTheDocument()
    expect(screen.getByLabelText('メールアドレス')).toBeInTheDocument()
    expect(screen.getByLabelText('ウェブサイト')).toBeInTheDocument()
  })

  it('displays current salon information', () => {
    renderWithWrapper(_<BasicInfoSettings />)
    
    expect(screen.getByDisplayValue('テストサロン')).toBeInTheDocument()
    expect(screen.getByDisplayValue('03-1234-5678')).toBeInTheDocument()
    expect(screen.getByDisplayValue('東京都渋谷区テスト1-2-3')).toBeInTheDocument()
  })

  it('validates phone number format', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<BasicInfoSettings />)
    
    const _phoneInput , '123-456-789')
    fireEvent.blur(phoneInput)
    
    await waitFor(() => {
      expect(screen.getByText('正しい電話番号形式で入力してください (例:  03-1234-5678)')).toBeInTheDocument()
    })
  })

  it('validates required fields', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<BasicInfoSettings />)
    
    const _salonNameInput ) => {
      expect(screen.getByText('サロン名は必須です')).toBeInTheDocument()
    })
  })

  it('submits form with valid data', async () => {
      const user = userEvent.setup()
    const _mockUpdateSettings = jest.fn().mockResolvedValue({ success:  true })
    const _mockUseUpdateSettings = jest.requireMock('@/hooks/useSettings').useUpdateSettings
    mockUseUpdateSettings.mockReturnValue({
      mutate, _isLoading:  false, _error:  null
    })

    const _user = setupUserEvent()
    renderWithWrapper(<BasicInfoSettings />)
    
    const _saveButton = screen.getByText('保存')
    await user.click(saveButton)
    
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          salonName:  'テストサロン', _phoneNumber:  '03-1234-5678'
        })
      )
    })
  })

  it('shows success message after save', async () => {
      const user = userEvent.setup()
    const _mockUpdateSettings = jest.fn().mockResolvedValue({ success:  true })
    const _mockUseUpdateSettings = jest.requireMock('@/hooks/useSettings').useUpdateSettings
    mockUseUpdateSettings.mockReturnValue({
      mutate, _isLoading:  false, _error:  null
    })

    const _user = setupUserEvent()
    renderWithWrapper(<BasicInfoSettings />)
    
    const _saveButton = screen.getByText('保存')
    await user.click(saveButton)
    
    await waitFor(() => {
      expect(screen.getByText('設定を保存しました')).toBeInTheDocument()
    })
  })

  it('maintains Japanese cultural compliance', () => {
    renderWithWrapper(_<BasicInfoSettings />)
    
    const _container =  screen.getByTestId('basic-info-settings')
    const _content , () => {
  beforeEach(() => {
    const _mockUseSettings = useSettings as jest.MockedFunction<typeof useSettings>
    mockUseSettings.mockReturnValue({
      data:  mockSalonSettings, _isLoading:  false, _error:  null, _refetch:  jest.fn()
    })
  })

  it('renders business hours for all days', () => {
    renderWithWrapper(_<BusinessHoursSettings />)
    
    const _japaneseWeekdays =  ['月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日', '日曜日']
    japaneseWeekdays.forEach(day = > {
      expect(screen.getByText(day)).toBeInTheDocument()
    })
  })

  it('shows correct time format (24-hour)', () => {
    renderWithWrapper(_<BusinessHoursSettings />)
    
    // Should show 24-hour format
    expect(screen.getByDisplayValue('10:00')).toBeInTheDocument()
    expect(screen.getByDisplayValue('21, async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<BusinessHoursSettings />)
    
    const _sundayToggle , { name:  /日曜日.*営業/ })
    expect(sundayToggle).not.toBeChecked()
    
    await user.click(sundayToggle)
    
    await waitFor(() => {
      expect(sundayToggle).toBeChecked()
      // Time inputs should appear
      expect(screen.getByRole('textbox', { name:  /日曜日.*開店時間/ })).toBeInTheDocument()
    })
  })

  it('validates time format', async () => {
      const user = userEvent.setup()
    const _user = setupUserEvent()
    renderWithWrapper(<BusinessHoursSettings />)
    
    const _openTimeInput = screen.getByDisplayValue('10:00')
    await user.clear(openTimeInput)
    await user.type(openTimeInput, '25:00') // Invalid time
    fireEvent.blur(openTimeInput)
    
    await waitFor(() => {
      expect(screen.getByText('正しい時間形式で入力してください (00: 00-23, async () => {
      const user = userEvent.setup()
    const _user = setupUserEvent()
    renderWithWrapper(<BusinessHoursSettings />)
    
    const _openTimeInput = screen.getByDisplayValue('10:00')
    const _closeTimeInput = screen.getByDisplayValue('21, '09:00') // Before open time
    fireEvent.blur(closeTimeInput)
    
    await waitFor(() => {
      expect(screen.getByText('閉店時間は開店時間より後にしてください')).toBeInTheDocument()
    })
  })

  it('handles break time settings', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<BusinessHoursSettings />)
    
    const _enableBreakToggle , { name:  /昼休み設定/ })
    await user.click(enableBreakToggle)
    
    await waitFor(() => {
      expect(screen.getByLabelText('昼休み開始時間')).toBeInTheDocument()
      expect(screen.getByLabelText('昼休み終了時間')).toBeInTheDocument()
    })
  })

  it('validates business hours business logic', () => {
    const _validHours = mockSalonSettings.businessHours
    const _validationResult = validateBusinessHours(validHours)
    
    expect(validationResult.isValid).toBe(true)
    expect(validationResult.violations).toHaveLength(0)
  })

  it('maintains cultural compliance with Japanese day names', () => {
    renderWithWrapper(_<BusinessHoursSettings />)
    
    const _container =  screen.getByTestId('business-hours-settings')
    const _content , 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    englishDays.forEach(day = > {
      expect(content.toLowerCase()).not.toContain(day)
    })
    
    const _complianceResult , () => {
  beforeEach(() => {
    const _mockUseSettings = useSettings as jest.MockedFunction<typeof useSettings>
    mockUseSettings.mockReturnValue({
      data:  mockSalonSettings, _isLoading:  false, _error:  null, _refetch:  jest.fn()
    })
  })

  it('renders tax settings form', () => {
    renderWithWrapper(_<TaxSettings />)
    
    expect(screen.getByLabelText('消費税率')).toBeInTheDocument()
    expect(screen.getByLabelText('税込表示')).toBeInTheDocument()
    expect(screen.getByText('軽減税率対象品目')).toBeInTheDocument()
  })

  it('displays current tax rate with percentage', () => {
    renderWithWrapper(_<TaxSettings />)
    
    expect(screen.getByDisplayValue('10')).toBeInTheDocument()
    expect(screen.getByText('%')).toBeInTheDocument()
  })

  it('validates tax rate range', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<TaxSettings />)
    
    const _taxRateInput , '150') // Over 100%
    fireEvent.blur(taxRateInput)
    
    await waitFor(() => {
      expect(screen.getByText('税率は0%から100%の間で入力してください')).toBeInTheDocument()
    })
  })

  it('calculates tax-included prices correctly', () => {
    renderWithWrapper(_<TaxSettings />)
    
    // Example calculation display
    const _examplePrice = screen.getByText(/例:  ¥1, _000 → ¥1, _100 \(税込\)/)
    expect(examplePrice).toBeInTheDocument()
  })

  it('handles reduced tax rate items', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<TaxSettings />)
    
    const _addReducedTaxButton ) => {
      expect(screen.getByLabelText('品目名')).toBeInTheDocument()
      expect(screen.getByLabelText('軽減税率')).toBeInTheDocument()
    })
  })

  it('validates tax settings business logic', () => {
    const _validTaxSettings = mockSalonSettings.taxSettings
    const _validationResult = validateTaxSettings(validTaxSettings)
    
    expect(validationResult.isValid).toBe(true)
    expect(validationResult.violations).toHaveLength(0)
  })

  it('formats currency correctly in Japanese style', () => {
    renderWithWrapper(_<TaxSettings />)
    
    const _currencyElements =  screen.getAllByText(/¥[\d, _]+/)
    expect(currencyElements.length).toBeGreaterThan(0)
    
    currencyElements.forEach(element = > {
      expect(element.textContent).toMatch(/¥[\d, _]+/)
    })
  })

  it('maintains tax terminology compliance', () => {
    renderWithWrapper(_<TaxSettings />)
    
    const _container =  screen.getByTestId('tax-settings')
    const _content , () => {
  beforeEach(() => {
    const _mockUseSettingsPermissions = useSettingsPermissions as jest.MockedFunction<typeof useSettingsPermissions>
    mockUseSettingsPermissions.mockReturnValue({
      canEditSettings:  true, _canViewAuditLog:  true, _canManagePermissions:  true, _userRole:  'owner'
    })
  })

  it('renders permission categories', () => {
    renderWithWrapper(_<PermissionSettings />)
    
    expect(screen.getByText('スタッフ権限')).toBeInTheDocument()
    expect(screen.getByText('マネージャー権限')).toBeInTheDocument()
    expect(screen.getByText('レポート閲覧権限')).toBeInTheDocument()
  })

  it('shows current permission states', () => {
    renderWithWrapper(_<PermissionSettings />)
    
    const _reportViewToggle =  screen.getByRole('checkbox', { name:  /レポート閲覧/ })
    expect(reportViewToggle).not.toBeChecked() // Based on mock data
    
    const _clientManageToggle = screen.getByRole('checkbox', { name:  /お客様管理/ })
    expect(clientManageToggle).toBeChecked()
  })

  it('prevents permission escalation', async () => {
      const user = userEvent.setup()
    // Mock user as manager (not owner)
    const _mockUseSettingsPermissions = useSettingsPermissions as jest.MockedFunction<typeof useSettingsPermissions>
    mockUseSettingsPermissions.mockReturnValue({
      canEditSettings:  false, _canViewAuditLog:  false, _canManagePermissions:  false, _userRole:  'manager'
    })

    renderWithWrapper(<PermissionSettings />)
    
    // Manager should not be able to edit owner-level permissions
    expect(screen.getByText('権限を変更する権限がありません')).toBeInTheDocument()
  })

  it('validates permission changes', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<PermissionSettings />)
    
    const _dangerousPermissionToggle , { name:  /財務データ閲覧/ })
    await user.click(dangerousPermissionToggle)
    
    // Should show confirmation dialog
    await waitFor(() => {
      expect(screen.getByText('権限変更の確認')).toBeInTheDocument()
      expect(screen.getByText('この権限変更は重要なデータへのアクセスを許可します')).toBeInTheDocument()
    })
  })

  it('maintains Japanese permission terminology', () => {
    renderWithWrapper(_<PermissionSettings />)
    
    const _container =  screen.getByTestId('permission-settings')
    const _content , _not customer
    
    const _complianceResult =  quickSettingsComplianceCheck(content)
    expect(complianceResult.isCompliant).toBe(true)
  })
})

// , () => {
  const _mockAuditLogs = [
    {
      id: 'log-1',
      timestamp: '2024-01-15T10:30:00Z',
      userId: 'user-1',
      userName: '田中 太郎',
      action: 'settings_updated',
      description: 'サロン基本情報を更新',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0...'
    },
    {
      id: 'log-2',
      timestamp: '2024-01-15T09:15:00Z',
      userId: 'user-2',
      userName: '佐藤 花子',
      action: 'business_hours_changed',
      description: '営業時間を変更 (_月曜日:  10, _ipAddress:  '192.168.1.101', _userAgent:  'Mozilla/5.0...'
    }
  ]

  beforeEach(() => {
    const _mockUseSettingsHistory = jest.requireMock('@/hooks/useSettings').useSettingsHistory
    mockUseSettingsHistory.mockReturnValue({
      data:  mockAuditLogs, _isLoading:  false, _error:  null
    })
  })

  it('renders audit log entries', () => {
    renderWithWrapper(_<AuditLogViewer />)
    
    expect(screen.getByText('監査ログ')).toBeInTheDocument()
    expect(screen.getByText('田中 太郎')).toBeInTheDocument()
    expect(screen.getByText('サロン基本情報を更新')).toBeInTheDocument()
    expect(screen.getByText('佐藤 花子')).toBeInTheDocument()
  })

  it('formats timestamps in Japanese', () => {
    renderWithWrapper(_<AuditLogViewer />)
    
    // Should show Japanese date format
    expect(screen.getByText(/2024年1月15日/)).toBeInTheDocument()
    expect(screen.getByText(/10: 30/)).toBeInTheDocument()
  })

  it('filters logs by date range', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<AuditLogViewer />)
    
    const _dateFromInput , '2024-01-15')
    await user.type(dateToInput, '2024-01-15')
    const _filterButton =  screen.getByText('フィルター適用')
    await user.click(filterButton)
    
    // Should show filtered results
    await waitFor(() => {
      expect(screen.getAllByRole('row')).toHaveLength(3) // Header + 2 data rows
    })
  })

  it('filters logs by action type', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<AuditLogViewer />)
    
    const _actionFilter , 'settings_updated')
    const _filterButton =  screen.getByText('フィルター適用')
    await user.click(filterButton)
    
    await waitFor(() => {
      expect(screen.getByText('サロン基本情報を更新')).toBeInTheDocument()
      expect(screen.queryByText('営業時間を変更')).not.toBeInTheDocument()
    })
  })

  it('exports audit logs', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    renderWithWrapper(<AuditLogViewer />)
    
    const _exportButton , () => {
    renderWithWrapper(_<AuditLogViewer />)
    
    const _container =  screen.getByTestId('audit-log-viewer')
    const _content , () => {
  it('renders navigation sidebar', () => {
    renderWithWrapper(_<SettingsLayout>
        <div>Settings Content</div>
      </SettingsLayout>
    )
    
    expect(screen.getByText('基本情報')).toBeInTheDocument()
    expect(screen.getByText('営業時間')).toBeInTheDocument()
    expect(screen.getByText('税設定')).toBeInTheDocument()
    expect(screen.getByText('通知設定')).toBeInTheDocument()
    expect(screen.getByText('権限設定')).toBeInTheDocument()
    expect(screen.getByText('セキュリティ')).toBeInTheDocument()
    expect(screen.getByText('監査ログ')).toBeInTheDocument()
  })

  it('highlights active navigation item', () => {
    renderWithWrapper(_<SettingsLayout activeSection = "basic-info">
        <div>Settings Content</div>
      </SettingsLayout>
    )
    
    const _activeNavItem , () => {
    const _mockUseSettingsPermissions = useSettingsPermissions as jest.MockedFunction<typeof useSettingsPermissions>
    mockUseSettingsPermissions.mockReturnValue({
      canEditSettings:  false, _canViewAuditLog:  false, _canManagePermissions:  false, _userRole:  'staff'
    })

    renderWithWrapper(
      <SettingsLayout>
        <div>Settings Content</div>
      </SettingsLayout>
    )
    
    // Staff should not see sensitive settings
    expect(screen.queryByText('権限設定')).not.toBeInTheDocument()
    expect(screen.queryByText('監査ログ')).not.toBeInTheDocument()
  })

  it('shows unsaved changes warning', () => {
    renderWithWrapper(_<SettingsLayout hasUnsavedChanges = {true}>
        <div>Settings Content</div>
      </SettingsLayout>
    )
    
    expect(screen.getByText('未保存の変更があります')).toBeInTheDocument()
    expect(screen.getByText('変更を保存してから移動してください')).toBeInTheDocument()
  })

  it('maintains layout terminology compliance', () => {
    renderWithWrapper(_<SettingsLayout>
        <div>Settings Content</div>
      </SettingsLayout>
    )
    
    const _container =  screen.getByTestId('settings-layout')
    const _content , () => {
  it('updates settings and refreshes UI', async () => {
      const user = userEvent.setup()
    const _mockUpdateSettings = jest.fn().mockResolvedValue({ success:  true })
    const _mockRefetch = jest.fn()
    
    const _mockUseSettings = useSettings as jest.MockedFunction<typeof useSettings>
    mockUseSettings.mockReturnValue({
      data, _isLoading:  false, _error:  null, _refetch:  mockRefetch
    })

    const _mockUseUpdateSettings = jest.requireMock('@/hooks/useSettings').useUpdateSettings
    mockUseUpdateSettings.mockReturnValue({
      mutate, _isLoading:  false, _error:  null
    })

    const _user = setupUserEvent()
    renderWithWrapper(<BasicInfoSettings />)
    
    // Change salon name
    const _salonNameInput = screen.getByLabelText('サロン名')
    await user.clear(salonNameInput)
    await user.type(salonNameInput, '新しいサロン名')
    // Save changes
    const _saveButton =  screen.getByText('保存')
    await user.click(saveButton)
    
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          salonName:  '新しいサロン名'
        })
      )
      expect(mockRefetch).toHaveBeenCalled()
    })
  })

  it('handles concurrent setting updates', async () => {
      const user = userEvent.setup()
    const _user =  setupUserEvent()
    
    // Render multiple settings components
    renderWithWrapper(
      <div>
        <BasicInfoSettings />
        <BusinessHoursSettings />
      </div>
    )
    
    // Try to update both simultaneously
    const _salonNameInput , { name:  /月曜日.*営業/ })
    
    await user.type(salonNameInput, '同時更新テスト')
    await user.click(mondayToggle)
    
    // Both save buttons
    const _saveButtons =  screen.getAllByText('保存')
    // Click both simultaneously
    await Promise.all(saveButtons.map(button ) => {
      expect(screen.getByText('設定を保存しました')).toBeInTheDocument()
    })
  })
})

// = , () => {
  it('renders settings form within performance budget', async () => {
      const user = userEvent.setup()
    const _startTime =  performance.now()
    
    renderWithWrapper(<BasicInfoSettings />)
    
    await waitFor(() => {
      expect(screen.getByLabelText('サロン名')).toBeInTheDocument()
    })
    
    const _endTime =  performance.now()
    const _renderTime , async () => {
      const user = userEvent.setup()
    const _largeLogs =  Array(1000).fill(0).map((_, _i) => ({
      id:  `log-${i}`, _timestamp:  new Date(Date.now() - i * 1000).toISOString(), _userId:  `user-${i % 10}`, _userName:  `テストユーザー${i % 10}`, _action:  'settings_updated', _description:  `設定更新 ${i}`, _ipAddress:  '192.168.1.100'
    }))

    const _mockUseSettingsHistory = jest.requireMock('@/hooks/useSettings').useSettingsHistory
    mockUseSettingsHistory.mockReturnValue({
      data, _isLoading:  false, _error:  null
    })

    const _startTime = performance.now()
    
    renderWithWrapper(<AuditLogViewer />)
    
    await waitFor(() => {
      expect(screen.getByText('監査ログ')).toBeInTheDocument()
    })
    
    const _endTime =  performance.now()
    const _renderTime , () => {
  it('displays polite error messages in Japanese', () => {
    const _mockUseSettings = useSettings as jest.MockedFunction<typeof useSettings>
    mockUseSettings.mockReturnValue({
      data:  null, _isLoading:  false, _error:  new Error('Settings load failed'), _refetch:  jest.fn()
    })

    renderWithWrapper(<BasicInfoSettings />)
    
    expect(screen.getByText('申し訳ございません、設定の読み込みに失敗しました')).toBeInTheDocument()
    expect(screen.getByText('再試行')).toBeInTheDocument()
  })

  it('handles network errors gracefully', async () => {
      const user = userEvent.setup()
    const _mockUpdateSettings = jest.fn().mockRejectedValue(new Error('Network error'))
    const _mockUseUpdateSettings = jest.requireMock('@/hooks/useSettings').useUpdateSettings
    mockUseUpdateSettings.mockReturnValue({
      mutate:  mockUpdateSettings, _isLoading:  false, _error:  new Error('Network error')
    })

    const _user = setupUserEvent()
    renderWithWrapper(<BasicInfoSettings />)
    
    const _saveButton = screen.getByText('保存')
    await user.click(saveButton)
    
    await waitFor(() => {
      expect(screen.getByText('ネットワークエラーが発生しました。再度お試しください。')).toBeInTheDocument()
    })
  })

  it('prevents data loss with unsaved changes warning', async () => {
      const user = userEvent.setup()
    const _user = setupUserEvent()
    renderWithWrapper(<BasicInfoSettings />)
    
    // Make changes without saving
    const _salonNameInput = screen.getByLabelText('サロン名')
    await user.type(salonNameInput, '変更されたサロン名')
    // Try to navigate away (simulated)
    fireEvent.beforeUnload(window)
    
    // Should prevent navigation
    expect(screen.getByText('未保存の変更があります')).toBeInTheDocument()
  })
})

// Export for use in other test files
export {
  mockSalonSettings,
  mockUser,
  createTestWrapper,
  renderWithWrapper,
  setupUserEvent
}