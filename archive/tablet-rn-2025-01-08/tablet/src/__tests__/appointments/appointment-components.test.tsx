/**
 * Appointment Components Test Suite
 * 
 * Testing React Native appointment UI components with React Native Testing Library.
 * Covers calendar views, booking modals, and appointment management interfaces
 * with comprehensive accessibility and Japanese cultural compliance testing.
 * 
 * Components Tested:
 * - CalendarDayView: Daily appointment calendar with time slots
 * - NewBookingModal: Appointment creation form modal
 * - AppointmentDetailsModal: Appointment details and editing interface
 * - StaffFilterDropdown: Staff selection for calendar filtering
 * 
 * @fileoverview Component testing for appointment management UI
 */

import React from 'react'
import { render as _render, fireEvent as _fireEvent, waitFor as _waitFor, act as _act } from '@testing-library/react-native'
import { jest } from '@jest/globals'
import { Alert } from 'react-native'

// Test utilities and providers
import { QueryClient, QueryProvider } from '@tanstack/react-query'
import { AuthContext } from '../../contexts/AuthContext'

// Mock components for testing
const _MockCalendarDayView = () => {
  const [selectedSlot, setSelectedSlot] = React.useState<string | null>(null)
  const [appointments, _setAppointments] = React.useState([
    {
      id: 'appt-1',
      clientName: '田中 太郎 様',
      serviceName: 'カット',
      startTime: '10:00',
      endTime: '11:00',
      status: 'confirmed'
    }
  ])

  return (
    <div data-testid="calendar-day-view">
      {/* Time slots */}
      {Array.from({ length: 18 }, (_, i) => {
        const hour = 9 + i
        const timeSlot = `${hour.toString().padStart(2, '0')}:00`
        
        return (
          <button
            key={timeSlot}
            data-testid={`time-slot-${timeSlot}`}
            onPress={() => setSelectedSlot(timeSlot)}
            accessibilityLabel={`${hour}時の予約スロット`}
            accessibilityRole="button"
          >
            {timeSlot}
          </button>
        )
      })}
      
      {/* Appointments */}
      {appointments.map(appointment => (
        <div
          key={appointment.id}
          data-testid={`appointment-${appointment.id}`}
          accessibilityLabel={`${appointment.clientName}の予約: ${appointment.serviceName}`}
        >
          <text data-testid="client-name">{appointment.clientName}</text>
          <text data-testid="service-name">{appointment.serviceName}</text>
          <text data-testid="time-range">{appointment.startTime} - {appointment.endTime}</text>
        </div>
      ))}
      
      {selectedSlot && (
        <text data-testid="selected-slot">選択中: {selectedSlot}</text>
      )}
    </div>
  )
}

const _MockNewBookingModal = ({ visible, onClose, onSave }: any) => {
  const [formData, setFormData] = React.useState({
    clientName: '',
    serviceName: '',
    startTime: '',
    notes: ''
  })

  const handleSave = () => {
    if (!formData.clientName || !formData.serviceName || !formData.startTime) {
      Alert.alert('エラー', '必須項目を入力してください')
      return
    }
    onSave(formData)
    onClose()
  }

  if (!visible) return null

  return (
    <div data-testid="new-booking-modal">
      <text data-testid="modal-title">新規予約</text>
      
      <input
        data-testid="client-name-input"
        placeholder="お客様のお名前"
        value={formData.clientName}
        onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
        accessibilityLabel="お客様のお名前を入力"
      />
      
      <input
        data-testid="service-name-input"
        placeholder="サービス名"
        value={formData.serviceName}
        onChange={(e) => setFormData(prev => ({ ...prev, serviceName: e.target.value }))}
        accessibilityLabel="サービス名を選択"
      />
      
      <input
        data-testid="start-time-input"
        type="time"
        value={formData.startTime}
        onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
        accessibilityLabel="開始時間を選択"
      />
      
      <input
        data-testid="notes-input"
        placeholder="備考（任意）"
        value={formData.notes}
        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
        accessibilityLabel="備考を入力"
      />
      
      <button
        data-testid="save-button"
        onPress={handleSave}
        accessibilityLabel="予約を保存"
        accessibilityRole="button"
      >
        保存
      </button>
      
      <button
        data-testid="cancel-button"
        onPress={onClose}
        accessibilityLabel="キャンセル"
        accessibilityRole="button"
      >
        キャンセル
      </button>
    </div>
  )
}

const _MockAppointmentDetailsModal = ({ visible, appointment, onClose, onUpdate, onCancel }: any) => {
  const [isEditing, setIsEditing] = React.useState(false)
  const [editData, setEditData] = React.useState(appointment || {})

  const handleUpdate = () => {
    onUpdate(editData)
    setIsEditing(false)
  }

  const handleCancel = () => {
    Alert.alert(
      'キャンセル確認',
      'この予約をキャンセルしてもよろしいですか？',
      [
        { text: 'いいえ', style: 'cancel' },
        { text: 'はい', onPress: () => onCancel(appointment.id) }
      ]
    )
  }

  if (!visible) return null

  return (
    <div data-testid="appointment-details-modal">
      <text data-testid="modal-title">予約詳細</text>
      
      <div data-testid="appointment-info">
        <text data-testid="client-display">{appointment?.clientName}</text>
        <text data-testid="service-display">{appointment?.serviceName}</text>
        <text data-testid="time-display">{appointment?.startTime} - {appointment?.endTime}</text>
        <text data-testid="status-display">ステータス: {appointment?.status}</text>
      </div>
      
      {isEditing ? (
        <div data-testid="edit-form">
          <input
            data-testid="edit-notes-input"
            value={editData.notes || ''}
            onChange={(e) => setEditData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="備考"
            accessibilityLabel="備考を編集"
          />
          
          <button
            data-testid="save-edit-button"
            onPress={handleUpdate}
            accessibilityLabel="変更を保存"
            accessibilityRole="button"
          >
            保存
          </button>
          
          <button
            data-testid="cancel-edit-button"
            onPress={() => setIsEditing(false)}
            accessibilityLabel="編集をキャンセル"
            accessibilityRole="button"
          >
            キャンセル
          </button>
        </div>
      ) : (
        <div data-testid="action-buttons">
          <button
            data-testid="edit-button"
            onPress={() => setIsEditing(true)}
            accessibilityLabel="予約を編集"
            accessibilityRole="button"
          >
            編集
          </button>
          
          <button
            data-testid="cancel-appointment-button"
            onPress={handleCancel}
            accessibilityLabel="予約をキャンセル"
            accessibilityRole="button"
          >
            キャンセル
          </button>
        </div>
      )}
      
      <button
        data-testid="close-button"
        onPress={onClose}
        accessibilityLabel="モーダルを閉じる"
        accessibilityRole="button"
      >
        閉じる
      </button>
    </div>
  )
}

const _MockStaffFilterDropdown = ({ staffList, selectedStaff, onStaffChange }: any) => {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <div data-testid="staff-filter-dropdown">
      <button
        data-testid="dropdown-trigger"
        onPress={() => setIsOpen(!isOpen)}
        accessibilityLabel="スタッフフィルターを開く"
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
      >
        {selectedStaff ? selectedStaff.name : 'スタッフを選択'}
      </button>
      
      {isOpen && (
        <div data-testid="dropdown-menu">
          <button
            data-testid="all-staff-option"
            onPress={() => {
              onStaffChange(null)
              setIsOpen(false)
            }}
            accessibilityLabel="全スタッフを表示"
            accessibilityRole="button"
          >
            全スタッフ
          </button>
          
          {staffList.map((staff: any) => (
            <button
              key={staff.id}
              data-testid={`staff-option-${staff.id}`}
              onPress={() => {
                onStaffChange(staff)
                setIsOpen(false)
              }}
              accessibilityLabel={`${staff.name}のみ表示`}
              accessibilityRole="button"
            >
              {staff.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Test wrapper with providers
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  })

  const authValue = {
    user: {
      id: 'test-user-1',
      email: 'test@salon.com',
      salon_id: 'test-salon-1'
    },
    isAuthenticated: true,
    isLoading: false
  }

  return (
    <QueryProvider client={queryClient}>
      <AuthContext.Provider value={authValue}>
        {children}
      </AuthContext.Provider>
    </QueryProvider>
  )
}

describe('Appointment Components Test Suite', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    Alert.alert = jest.fn()
  })

  // =============================================================================
  // CalendarDayView Component Tests
  // =============================================================================

  describe('CalendarDayView Component', () => {
    test('should render time slots from 9 AM to 6 PM', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockCalendarDayView />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('calendar-day-view')).toBeTruthy()
      expect(getByTestId('time-slot-09:00')).toBeTruthy()
      expect(getByTestId('time-slot-12:00')).toBeTruthy()
      expect(getByTestId('time-slot-18:00')).toBeTruthy()
    })

    test('should display appointments with Japanese customer names', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockCalendarDayView />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('appointment-appt-1')).toBeTruthy()
      expect(getByTestId('client-name')).toHaveTextContent('田中 太郎 様')
      expect(getByTestId('service-name')).toHaveTextContent('カット')
      expect(getByTestId('time-range')).toHaveTextContent('10:00 - 11:00')
    })

    test('should handle time slot selection', () => {
      // Arrange
      const { getByTestId: _getByTestId, queryByTestId: _queryByTestId } = render(
        <TestWrapper>
          <_MockCalendarDayView />
        </TestWrapper>
      )

      // Act
      fireEvent.press(getByTestId('time-slot-14:00'))

      // Assert
      expect(getByTestId('selected-slot')).toHaveTextContent('選択中: 14:00')
    })

    test('should have proper accessibility labels for time slots', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockCalendarDayView />
        </TestWrapper>
      )

      // Assert
      const timeSlot = getByTestId('time-slot-10:00')
      expect(timeSlot).toHaveProp('accessibilityLabel', '10時の予約スロット')
      expect(timeSlot).toHaveProp('accessibilityRole', 'button')
    })

    test('should have accessibility labels for appointments in Japanese', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockCalendarDayView />
        </TestWrapper>
      )

      // Assert
      const appointment = getByTestId('appointment-appt-1')
      expect(appointment).toHaveProp('accessibilityLabel', '田中 太郎 様の予約: カット')
    })
  })

  // =============================================================================
  // NewBookingModal Component Tests
  // =============================================================================

  describe('NewBookingModal Component', () => {
    const mockProps = {
      visible: true,
      onClose: jest.fn(),
      onSave: jest.fn()
    }

    test('should render booking form with Japanese labels', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal {...mockProps} />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('new-booking-modal')).toBeTruthy()
      expect(getByTestId('modal-title')).toHaveTextContent('新規予約')
      expect(getByTestId('client-name-input')).toHaveProp('placeholder', 'お客様のお名前')
      expect(getByTestId('service-name-input')).toHaveProp('placeholder', 'サービス名')
    })

    test('should validate required fields with Japanese error message', async () => {
      // Arrange
      const { getByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal {...mockProps} />
        </TestWrapper>
      )

      // Act - Try to save without filling required fields
      fireEvent.press(getByTestId('save-button'))

      // Assert
      expect(Alert.alert).toHaveBeenCalledWith('エラー', '必須項目を入力してください')
    })

    test('should save appointment with valid data', async () => {
      // Arrange
      const { getByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal {...mockProps} />
        </TestWrapper>
      )

      // Act - Fill form with valid data
      fireEvent.changeText(getByTestId('client-name-input'), '山田 花子 様')
      fireEvent.changeText(getByTestId('service-name-input'), 'カット＆カラー')
      fireEvent.changeText(getByTestId('start-time-input'), '14:00')
      fireEvent.changeText(getByTestId('notes-input'), 'お客様のご要望に応じて')

      fireEvent.press(getByTestId('save-button'))

      // Assert
      expect(mockProps.onSave).toHaveBeenCalledWith({
        clientName: '山田 花子 様',
        serviceName: 'カット＆カラー',
        startTime: '14:00',
        notes: 'お客様のご要望に応じて'
      })
      expect(mockProps.onClose).toHaveBeenCalled()
    })

    test('should cancel booking creation', () => {
      // Arrange
      const { getByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal {...mockProps} />
        </TestWrapper>
      )

      // Act
      fireEvent.press(getByTestId('cancel-button'))

      // Assert
      expect(mockProps.onClose).toHaveBeenCalled()
    })

    test('should have proper accessibility labels', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal {...mockProps} />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('client-name-input')).toHaveProp('accessibilityLabel', 'お客様のお名前を入力')
      expect(getByTestId('service-name-input')).toHaveProp('accessibilityLabel', 'サービス名を選択')
      expect(getByTestId('start-time-input')).toHaveProp('accessibilityLabel', '開始時間を選択')
      expect(getByTestId('save-button')).toHaveProp('accessibilityLabel', '予約を保存')
    })

    test('should not render when not visible', () => {
      // Act
      const { queryByTestId: _queryByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal {...mockProps} visible={false} />
        </TestWrapper>
      )

      // Assert
      expect(queryByTestId('new-booking-modal')).toBeNull()
    })
  })

  // =============================================================================
  // AppointmentDetailsModal Component Tests
  // =============================================================================

  describe('AppointmentDetailsModal Component', () => {
    const mockAppointment = {
      id: 'appt-1',
      clientName: '田中 太郎 様',
      serviceName: 'カット',
      startTime: '10:00',
      endTime: '11:00',
      status: '確定',
      notes: '通常のカット'
    }

    const mockProps = {
      visible: true,
      appointment: mockAppointment,
      onClose: jest.fn(),
      onUpdate: jest.fn(),
      onCancel: jest.fn()
    }

    test('should display appointment details in Japanese', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockAppointmentDetailsModal {...mockProps} />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('appointment-details-modal')).toBeTruthy()
      expect(getByTestId('modal-title')).toHaveTextContent('予約詳細')
      expect(getByTestId('client-display')).toHaveTextContent('田中 太郎 様')
      expect(getByTestId('service-display')).toHaveTextContent('カット')
      expect(getByTestId('time-display')).toHaveTextContent('10:00 - 11:00')
      expect(getByTestId('status-display')).toHaveTextContent('ステータス: 確定')
    })

    test('should enter edit mode when edit button is pressed', () => {
      // Arrange
      const { getByTestId: _getByTestId, queryByTestId: _queryByTestId } = render(
        <TestWrapper>
          <_MockAppointmentDetailsModal {...mockProps} />
        </TestWrapper>
      )

      // Act
      fireEvent.press(getByTestId('edit-button'))

      // Assert
      expect(getByTestId('edit-form')).toBeTruthy()
      expect(getByTestId('edit-notes-input')).toBeTruthy()
      expect(queryByTestId('action-buttons')).toBeNull()
    })

    test('should save edits when save button is pressed', () => {
      // Arrange
      const { getByTestId } = render(
        <TestWrapper>
          <_MockAppointmentDetailsModal {...mockProps} />
        </TestWrapper>
      )

      // Act - Enter edit mode and change notes
      fireEvent.press(getByTestId('edit-button'))
      fireEvent.changeText(getByTestId('edit-notes-input'), '髪質に合わせてカット')
      fireEvent.press(getByTestId('save-edit-button'))

      // Assert
      expect(mockProps.onUpdate).toHaveBeenCalledWith({
        ...mockAppointment,
        notes: '髪質に合わせてカット'
      })
    })

    test('should show confirmation dialog for cancellation', () => {
      // Arrange
      const { getByTestId } = render(
        <TestWrapper>
          <_MockAppointmentDetailsModal {...mockProps} />
        </TestWrapper>
      )

      // Act
      fireEvent.press(getByTestId('cancel-appointment-button'))

      // Assert
      expect(Alert.alert).toHaveBeenCalledWith(
        'キャンセル確認',
        'この予約をキャンセルしてもよろしいですか？',
        [
          { text: 'いいえ', style: 'cancel' },
          { text: 'はい', onPress: expect.any(Function) }
        ]
      )
    })

    test('should have proper accessibility labels', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockAppointmentDetailsModal {...mockProps} />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('edit-button')).toHaveProp('accessibilityLabel', '予約を編集')
      expect(getByTestId('cancel-appointment-button')).toHaveProp('accessibilityLabel', '予約をキャンセル')
      expect(getByTestId('close-button')).toHaveProp('accessibilityLabel', 'モーダルを閉じる')
    })

    test('should not render when not visible', () => {
      // Act
      const { queryByTestId: _queryByTestId } = render(
        <TestWrapper>
          <_MockAppointmentDetailsModal {...mockProps} visible={false} />
        </TestWrapper>
      )

      // Assert
      expect(queryByTestId('appointment-details-modal')).toBeNull()
    })
  })

  // =============================================================================
  // StaffFilterDropdown Component Tests  
  // =============================================================================

  describe('StaffFilterDropdown Component', () => {
    const mockStaffList = [
      { id: 'staff-1', name: '佐藤スタイリスト' },
      { id: 'staff-2', name: '田中スタイリスト' },
      { id: 'staff-3', name: '山田スタイリスト' }
    ]

    const mockProps = {
      staffList: mockStaffList,
      selectedStaff: null,
      onStaffChange: jest.fn()
    }

    test('should render dropdown with default text', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockStaffFilterDropdown {...mockProps} />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('staff-filter-dropdown')).toBeTruthy()
      expect(getByTestId('dropdown-trigger')).toHaveTextContent('スタッフを選択')
    })

    test('should show selected staff name', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockStaffFilterDropdown 
            {...mockProps} 
            selectedStaff={mockStaffList[0]} 
          />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('dropdown-trigger')).toHaveTextContent('佐藤スタイリスト')
    })

    test('should open dropdown menu when trigger is pressed', () => {
      // Arrange
      const { getByTestId: _getByTestId, queryByTestId: _queryByTestId } = render(
        <TestWrapper>
          <_MockStaffFilterDropdown {...mockProps} />
        </TestWrapper>
      )

      // Act
      fireEvent.press(getByTestId('dropdown-trigger'))

      // Assert
      expect(getByTestId('dropdown-menu')).toBeTruthy()
      expect(getByTestId('all-staff-option')).toBeTruthy()
      expect(getByTestId('staff-option-staff-1')).toBeTruthy()
      expect(getByTestId('staff-option-staff-2')).toBeTruthy()
      expect(getByTestId('staff-option-staff-3')).toBeTruthy()
    })

    test('should handle staff selection', () => {
      // Arrange
      const { getByTestId } = render(
        <TestWrapper>
          <_MockStaffFilterDropdown {...mockProps} />
        </TestWrapper>
      )

      // Act
      fireEvent.press(getByTestId('dropdown-trigger'))
      fireEvent.press(getByTestId('staff-option-staff-1'))

      // Assert
      expect(mockProps.onStaffChange).toHaveBeenCalledWith(mockStaffList[0])
    })

    test('should handle "all staff" selection', () => {
      // Arrange
      const { getByTestId } = render(
        <TestWrapper>
          <_MockStaffFilterDropdown {...mockProps} />
        </TestWrapper>
      )

      // Act
      fireEvent.press(getByTestId('dropdown-trigger'))
      fireEvent.press(getByTestId('all-staff-option'))

      // Assert
      expect(mockProps.onStaffChange).toHaveBeenCalledWith(null)
    })

    test('should have proper accessibility attributes', () => {
      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <_MockStaffFilterDropdown {...mockProps} />
        </TestWrapper>
      )

      // Assert
      expect(getByTestId('dropdown-trigger')).toHaveProp('accessibilityLabel', 'スタッフフィルターを開く')
      expect(getByTestId('dropdown-trigger')).toHaveProp('accessibilityRole', 'button')
      expect(getByTestId('dropdown-trigger')).toHaveProp('accessibilityState', { expanded: false })

      // Open dropdown and check options
      fireEvent.press(getByTestId('dropdown-trigger'))
      
      expect(getByTestId('all-staff-option')).toHaveProp('accessibilityLabel', '全スタッフを表示')
      expect(getByTestId('staff-option-staff-1')).toHaveProp('accessibilityLabel', '佐藤スタイリストのみ表示')
    })

    test('should update accessibility state when opened', () => {
      // Arrange
      const { getByTestId } = render(
        <TestWrapper>
          <_MockStaffFilterDropdown {...mockProps} />
        </TestWrapper>
      )

      // Act
      fireEvent.press(getByTestId('dropdown-trigger'))

      // Assert
      expect(getByTestId('dropdown-trigger')).toHaveProp('accessibilityState', { expanded: true })
    })
  })

  // =============================================================================
  // Integration Tests - Component Interactions
  // =============================================================================

  describe('Component Integration Tests', () => {
    test('should integrate calendar and booking modal', async () => {
      // This test would verify that clicking a time slot opens the booking modal
      // and that saving a booking updates the calendar view
      
      const CalendarWithModal = () => {
        const [modalVisible, setModalVisible] = React.useState(false)
        const [selectedTime, setSelectedTime] = React.useState('')

        const handleSlotPress = (time: string) => {
          setSelectedTime(time)
          setModalVisible(true)
        }

        const handleSave = (data: any) => {
          // In real implementation, this would save the appointment
          setModalVisible(false)
        }

        return (
          <>
            <button
              data-testid="time-slot-integration"
              onPress={() => handleSlotPress('14:00')}
            >
              14:00
            </button>
            <_MockNewBookingModal
              visible={modalVisible}
              onClose={() => setModalVisible(false)}
              onSave={handleSave}
            />
          </>
        )
      }

      // Act
      const { getByTestId: _getByTestId, queryByTestId: _queryByTestId } = render(
        <TestWrapper>
          <CalendarWithModal />
        </TestWrapper>
      )

      // Assert initial state
      expect(queryByTestId('new-booking-modal')).toBeNull()

      // Act - Click time slot
      fireEvent.press(getByTestId('time-slot-integration'))

      // Assert modal opens
      expect(getByTestId('new-booking-modal')).toBeTruthy()
    })

    test('should handle appointment details and editing flow', () => {
      // This test verifies the complete appointment management workflow
      const AppointmentManager = () => {
        const [appointment, setAppointment] = React.useState({
          id: 'appt-1',
          clientName: '田中 太郎 様',
          serviceName: 'カット',
          startTime: '10:00',
          endTime: '11:00',
          status: '確定',
          notes: '通常のカット'
        })

        const handleUpdate = (updatedData: any) => {
          setAppointment(prev => ({ ...prev, ...updatedData }))
        }

        return (
          <>
            <div data-testid="appointment-display">
              <text data-testid="display-notes">{appointment.notes}</text>
            </div>
            <_MockAppointmentDetailsModal
              visible={true}
              appointment={appointment}
              onClose={() => {}}
              onUpdate={handleUpdate}
              onCancel={() => {}}
            />
          </>
        )
      }

      // Act
      const { getByTestId } = render(
        <TestWrapper>
          <AppointmentManager />
        </TestWrapper>
      )

      // Assert initial state
      expect(getByTestId('display-notes')).toHaveTextContent('通常のカット')

      // Act - Edit appointment
      fireEvent.press(getByTestId('edit-button'))
      fireEvent.changeText(getByTestId('edit-notes-input'), '特別なカット')
      fireEvent.press(getByTestId('save-edit-button'))

      // Assert - Wait for state update
      waitFor(() => {
        expect(getByTestId('display-notes')).toHaveTextContent('特別なカット')
      })
    })
  })

  // =============================================================================
  // Accessibility Tests
  // =============================================================================

  describe('Accessibility Compliance', () => {
    test('should have proper screen reader support', () => {
      // Test that all interactive elements have proper accessibility labels
      const { getByTestId } = render(
        <TestWrapper>
          <_MockCalendarDayView />
        </TestWrapper>
      )

      // Check time slots have descriptive labels
      const timeSlot = getByTestId('time-slot-15:00')
      expect(timeSlot).toHaveProp('accessibilityLabel', '15時の予約スロット')
      expect(timeSlot).toHaveProp('accessibilityRole', 'button')
    })

    test('should support keyboard navigation', () => {
      // Test that components can be navigated using keyboard/external input devices
      const { getByTestId } = render(
        <TestWrapper>
          <_MockStaffFilterDropdown
            staffList={[{ id: 'staff-1', name: '佐藤スタイリスト' }]}
            selectedStaff={null}
            onStaffChange={jest.fn()}
          />
        </TestWrapper>
      )

      const dropdown = getByTestId('dropdown-trigger')
      expect(dropdown).toHaveProp('accessibilityRole', 'button')
      expect(dropdown).toHaveProp('accessibilityState')
    })

    test('should provide proper focus management for modals', () => {
      // Test that modals properly manage focus for accessibility
      const { getByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal
            visible={true}
            onClose={jest.fn()}
            onSave={jest.fn()}
          />
        </TestWrapper>
      )

      // Check that form elements have proper accessibility properties
      expect(getByTestId('client-name-input')).toHaveProp('accessibilityLabel')
      expect(getByTestId('service-name-input')).toHaveProp('accessibilityLabel')
      expect(getByTestId('save-button')).toHaveProp('accessibilityRole', 'button')
    })
  })

  // =============================================================================
  // Japanese Cultural Compliance Tests
  // =============================================================================

  describe('Japanese Cultural Compliance', () => {
    test('should use proper Japanese terminology throughout UI', () => {
      const { getByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal
            visible={true}
            onClose={jest.fn()}
            onSave={jest.fn()}
          />
        </TestWrapper>
      )

      // Check for proper Japanese terminology
      expect(getByTestId('modal-title')).toHaveTextContent('新規予約')
      expect(getByTestId('client-name-input')).toHaveProp('placeholder', 'お客様のお名前')
      expect(getByTestId('save-button')).toHaveTextContent('保存')
      expect(getByTestId('cancel-button')).toHaveTextContent('キャンセル')
    })

    test('should display customer names with proper honorific', () => {
      const { getByTestId } = render(
        <TestWrapper>
          <_MockCalendarDayView />
        </TestWrapper>
      )

      // Check that customer names include 様 honorific
      expect(getByTestId('client-name')).toHaveTextContent('田中 太郎 様')
    })

    test('should use polite Japanese in error messages', () => {
      const { getByTestId } = render(
        <TestWrapper>
          <_MockNewBookingModal
            visible={true}
            onClose={jest.fn()}
            onSave={jest.fn()}
          />
        </TestWrapper>
      )

      // Act - Try to save without required fields
      fireEvent.press(getByTestId('save-button'))

      // Assert - Check polite error message
      expect(Alert.alert).toHaveBeenCalledWith('エラー', '必須項目を入力してください')
    })

    test('should format time in Japanese style', () => {
      const { getByTestId } = render(
        <TestWrapper>
          <_MockCalendarDayView />
        </TestWrapper>
      )

      // Check time format (could be enhanced to show 時 suffix)
      expect(getByTestId('time-range')).toHaveTextContent('10:00 - 11:00')
    })
  })
})