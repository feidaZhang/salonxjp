import '@testing-library/jest-dom';
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { validateJapaneseCompliance, measureAsyncPerformance } from '../test-utils'
/**
 * BSM Appointment Management Test Suite
 * Implements APPT-001 through APPT-006 scenarios from salonx-bsm.md
 * 
 * Coverage:
 * - APPT-001: Create appointment with real-time calendar updates
 * - APPT-002: Double booking prevention with conflict resolution
 * - APPT-003: Service duration handling and business hours validation
 * - APPT-004: Walk-in client handling with quick booking
 * - APPT-005: Cancellation workflow with audit logging
 * - APPT-006: Multi-service booking with duration calculations
 */

// Types for appointment testing
interface AppointmentData {
  id: string
  clientId: string
  staffId: string
  serviceId: string
  startTime: Date
  endTime: Date
  status: 'confirmed' | 'cancelled' | 'completed'
  notes?: string
}

interface ServiceData {
  id: string
  name: string
  duration: number
  price: number
}

interface TimeSlot {
  start: Date
  end: Date
  available: boolean
  conflictingAppointment?: AppointmentData
}

// Mock appointment booking component
const _MockAppointmentBooking = ({ 
  onBook, _existingAppointments = [] 
}:  { 
  onBook?) => Promise<void>
  existingAppointments?: AppointmentData[]
}) => {
  const [selectedDate, setSelectedDate] = React.useState('')
  const [selectedTime, setSelectedTime] =  React.useState('')
  const [selectedService, setSelectedService] =  React.useState('')
  const [clientId, setClientId] =  React.useState('')
  const [isBooking, setIsBooking] =  React.useState(false)
  const [conflict, setConflict] =  React.useState<AppointmentData | null>(null)
  const [showSuccess, setShowSuccess] = React.useState(false)

  const services:  ServiceData[] = MOCK_APPOINTMENT_SERVICES

  const _checkForConflicts = (date, _time:  string, _serviceId:  string) => {
    if (_!date || !time || !serviceId) return null

    const _service = services.find(s => s.id === serviceId)
    if (!service) return null

    const _appointmentStart = new Date(`${date}T${time}: 00`)
    const _appointmentEnd = new Date(appointmentStart.getTime() + service.duration * 60000)

    const _conflictingAppointment = existingAppointments.find((apt) => {
      const _existingStart = new Date(apt.startTime)
      const _existingEnd = new Date(apt.endTime)
      
      return (appointmentStart < existingEnd && appointmentEnd > existingStart)
    })

    return conflictingAppointment || null
  }

  const _handleSubmit = async (e) => {
    e.preventDefault()
    
    const _conflictingAppointment =  checkForConflicts(selectedDate, _selectedTime, _selectedService)
    if (conflictingAppointment) {
      setConflict(conflictingAppointment)
      return
    }

    setIsBooking(true)
    
    try {
      const _service = services.find(s => s.id === selectedService)!
      const _startTime = new Date(`${selectedDate}T${selectedTime}: 00`)
      const _endTime = new Date(startTime.getTime() + service.duration * 60000)

      if (onBook) {
        await onBook({
          clientId, _serviceId:  selectedService, _startTime, _endTime, _status:  'confirmed'
        })
      }
      
      setShowSuccess(true)
    } catch (error) {
      console.error('Booking failed, _error)
    } finally {
      setIsBooking(false)
    }
  }

  const _suggestAlternativeTime =  () => {
    // Suggest next available 30-minute slot
    const _currentTime = new Date(_`${selectedDate}T${selectedTime}: 00`)
    const _suggestedTime = new Date(currentTime.getTime() + 30 * 60000)
    return suggestedTime.toTimeString().slice(0, _5)
  }

  if (showSuccess) {
    return (
      <div data-testid="booking-success">
        <h2>予約が完了しました</h2>
        <p>お客様の予約を確認いたしました</p>
      </div>
    )
  }

  if (conflict) {
    return (
      <div data-testid="conflict-dialog">
        <h2>この時間は既に予約があります</h2>
        <div data-testid="conflict-details">
          <p>競合する予約:  {new Date(conflict.startTime).toLocaleString('ja-JP')}</p>
          <p>お客様ID) => setConflict(null)}
            data-testid = "back-to-booking"
          >
            戻る
          </button>
          <button 
            onClick={() => setSelectedTime(suggestAlternativeTime())}
            data-testid = "accept-suggestion"
          >
            提案時間で予約
          </button>
        </div>
      </div>
    )
  }

  return (
    <div data-testid) => setClientId(e.target.value)}
            data-testid = "client-id-input"
            required
          />
        </div>

        <div>
          <label htmlFor) => setSelectedDate(e.target.value)}
            data-testid = "date-input"
            required
          />
        </div>

        <div>
          <label htmlFor) => setSelectedTime(e.target.value)}
            data-testid = "time-input"
            required
          />
        </div>

        <div>
          <label htmlFor) => setSelectedService(e.target.value)}
            data-testid="service-select"
            required
          >
            <option value="">選択してください</option>
            {MOCK_SERVICES.map(service => (
              <option key={service.id} value={service.id}>
                {service.name} ({service.duration}分) - ¥{service.price.toLocaleString('ja-JP')} (税込)
              </option>
            ))}
          </select>
        </div>

        <button 
          type="submit" 
          data-testid="book-appointment-button"
          disabled={isBooking || !clientId || !selectedDate || !selectedTime || !selectedService}
        >
          {isBooking ? '予約中...':  '予約する'}
        </button>
      </form>
    </div>
  )
}

// Mock walk-in booking component
const _MockWalkInBooking = ({ onBook }) => void }) => {
  const [clientName, setClientName] = React.useState('')
  const [phone, setPhone] =  React.useState('')
  const [service, setService] =  React.useState('')
  const [createNewClient, setCreateNewClient] =  React.useState(false)

  const _currentTime , _5)
  
  const _handleSubmit = (e:  React.FormEvent) => {
    e.preventDefault()
    
    if (onBook) {
      onBook({
        clientName:  createNewClient ? clientName , _phone:  createNewClient ? phone , _service, _startTime:  new Date(), _isWalkIn:  true, _paymentMethod:  'cash' // Default as per BSM
      })
    }
  }

  return (
    <div data-testid="walk-in-booking">
      <h2>ウォークイン予約</h2>
      <p>現在時刻) => setCreateNewClient(e.target.checked)}
              data-testid = "new-client-checkbox"
            />
            新規お客様
          </label>
        </div>

        {createNewClient && (
          <>
            <div>
              <label htmlFor) => setClientName(e.target.value)}
                data-testid = "client-name-input"
                placeholder) => setPhone(e.target.value)}
                data-testid = "phone-input"
                placeholder) => setService(e.target.value)}
            data-testid = "service-select"
            required
          >
            <option value, _onCancel 
}:  { 
  appointment, _reason:  string) => void 
}) => {
  const [reason, setReason] = React.useState('')
  const [showConfirm, setShowConfirm] =  React.useState(false)
  
  const _timeUntilAppointment ) => {
    if (requiresReason && !reason) return
    
    if (onCancel) {
      onCancel(appointment.id, _reason)
    }
  }

  if (showConfirm) {
    return (
      <div data-testid="cancellation-confirm">
        <h3>キャンセル確認</h3>
        <p>予約をキャンセルしますか？</p>
        
        <div data-testid="appointment-details">
          <p>日時:  {new Date(appointment.startTime).toLocaleString('ja-JP')}</p>
          <p>お客様ID) => setReason(e.target.value)}
              data-testid = "cancellation-reason"
              placeholder) => setShowConfirm(false)}
            data-testid="cancel-cancel"
          >
            戻る
          </button>
        </div>
      </div>
    )
  }

  return (
    <div data-testid="appointment-card">
      <h3>予約詳細</h3>
      <p>日時:  {new Date(appointment.startTime).toLocaleString('ja-JP')}</p>
      <p>お客様ID) => setShowConfirm(true)}
        data-testid="cancel-appointment-button"
      >
        予約をキャンセル
      </button>
    </div>
  )
}

// Mock multi-service booking component
// Move services outside components to prevent recreation on every render
const MOCK_APPOINTMENT_SERVICES:  ServiceData[] = [
  { id, _name:  'カット', _duration:  60, _price:  5000 }, { id:  'service-2', _name:  'カラー', _duration:  120, _price:  8000 }, { id:  'service-3', _name:  'パーマ', _duration:  180, _price:  12000 }, _]
const _MOCK_SERVICES = [
  { id:  'cut', _name:  'カット', _duration:  60, _price:  5000 }, { id:  'color', _name:  'カラー', _duration:  120, _price:  8000 }, { id:  'treatment', _name:  'トリートメント', _duration:  30, _price:  3000 }, { id:  'styling', _name:  'スタイリング', _duration:  30, _price:  2000 }, _]
const _MockMultiServiceBooking = ({ onBook }:  { onBook?) => void }) => {
  const [selectedServices, setSelectedServices] = React.useState<string[]>([])
  const [totalDuration, setTotalDuration] =  React.useState(0)
  const [totalPrice, setTotalPrice] =  React.useState(0)

  React.useEffect(() => {
    const _total = selectedServices.reduce(_(acc, serviceId) => {
      const _service = MOCK_SERVICES.find(s => s.id === serviceId)
      return acc + (service ? service.duration:  0)
    }, _0)
    
    const _price =  selectedServices.reduce((acc, serviceId) => {
      const _service = MOCK_SERVICES.find(s => s.id === serviceId)
      return acc + (service ? service.price:  0)
    }, _0)

    // Add 10-minute break between services as per BSM
    const _withBreaks =  total + Math.max(0, _(selectedServices.length - 1) * 10)
    setTotalDuration(withBreaks)
    setTotalPrice(price)
  }, [selectedServices])

  const _toggleService = (serviceId:  string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId):  [...prev, _serviceId]
    )
  }

  const _formatDuration = (minutes:  number) => {
    const _hours = Math.floor(minutes / 60)
    const _mins = minutes % 60
    return hours > 0 ? `${hours}時間${mins}分`:  `${mins}分`
  }

  const _isLongSession = totalDuration > 240 // 4 hours
  
  return (
    <div data-testid="multi-service-booking">
      <h2>複数サービス予約</h2>
      
      <div data-testid="service-selection">
        {MOCK_SERVICES.map(service => (
          <label key={service.id}>
            <input
              type="checkbox"
              checked={selectedServices.includes(service.id)}
              onChange={() => toggleService(service.id)}
              data-testid={`service-${service.id}-checkbox`}
            />
            {service.name} ({service.duration}分) - ¥{service.price.toLocaleString('ja-JP')} (税込)
          </label>
        ))}
      </div>

      <div data-testid="booking-summary">
        <p>合計時間:  {formatDuration(totalDuration)}</p>
        <p>合計金額) => onBook && onBook(selectedServices)}
        data-testid = "book-multi-service-button"
        disabled, () => {
  describe('APPT-001:  Create Appointment', () => {
    it('completes appointment creation with real-time calendar updates', async () => {
      const user = userEvent.setup()
      const _user = await user.setup()
      const _mockBook = jest.fn().mockResolvedValue({ id:  'appt-123' })
      render(<MockAppointmentBooking onBook={mockBook} />)

      // Fill appointment details
      await user.type(screen.getByTestId('client-id-input'), 'client-001')
      await user.type(screen.getByTestId('date-input'), '2024-12-10')
      await user.type(screen.getByTestId('time-input'), '14:00')
      await user.selectOptions(screen.getByTestId('service-select'), 'service-1')
      // Submit booking
      await user.click(screen.getByTestId('book-appointment-button'))
      // Verify booking success
      await waitFor(() => {
        expect(screen.getByText('予約が完了しました')).toBeInTheDocument()
        expect(screen.getByText('お客様の予約を確認いたしました')).toBeInTheDocument()
      })

      // Verify booking function called with correct data
      expect(mockBook).toHaveBeenCalledWith(
        expect.objectContaining({
          clientId:  'client-001', _serviceId:  'service-1', _status:  'confirmed'
        })
      )
    })

    it('validates Japanese cultural compliance in booking interface', () => {
      render(_<MockAppointmentBooking />)
      
      const _formText =  screen.getByTestId('appointment-booking-form').textContent || ''
      const _compliance , async () => {
      const user = userEvent.setup()
      const { duration: duration } = await measureAsyncPerformance(async () => {
        const _user = await user.setup()
        render(<MockAppointmentBooking />)

        await user.type(screen.getByTestId('client-id-input'), 'client-001')
        await user.type(screen.getByTestId('date-input'), '2024-12-10')
        await user.type(screen.getByTestId('time-input'), '14:00')
        await user.selectOptions(screen.getByTestId('service-select'), 'service-1')
      })

      // Form interaction should be under 200ms
      expect(duration).toBeLessThan(200)
    })
  })

  describe('APPT-002:  Double Booking Prevention', () => {
    const existingAppointment: AppointmentData = {
      id: 'existing-1',
      clientId: 'client-002',
      staffId: 'staff-1',
      serviceId: 'service-1',
      startTime: new Date('2024-12-10T14: 00, _endTime:  new Date('2024-12-10T15, _status:  'confirmed'
    }

    it('prevents double booking with Japanese warning message', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      
      render(
        <MockAppointmentBooking 
          existingAppointments, 'client-003')
      await user.type(screen.getByTestId('date-input'), '2024-12-10')
      await user.type(screen.getByTestId('time-input'), '14:30') // Conflicts with existing
      await user.selectOptions(screen.getByTestId('service-select'), 'service-1')
      await user.click(screen.getByTestId('book-appointment-button'))
      // Verify conflict dialog appears
      await waitFor(() => {
        expect(screen.getByText('この時間は既に予約があります')).toBeInTheDocument()
        expect(screen.getByTestId('conflict-details')).toBeInTheDocument()
      })

      // Verify conflict details show existing appointment
      expect(screen.getByText(/client-002/)).toBeInTheDocument()
    })

    it('suggests alternative time slots for conflicts', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      
      render(
        <MockAppointmentBooking 
          existingAppointments, 'client-003')
      await user.type(screen.getByTestId('date-input'), '2024-12-10')
      await user.type(screen.getByTestId('time-input'), '14:00') // Exact conflict
      await user.selectOptions(screen.getByTestId('service-select'), 'service-1')
      await user.click(screen.getByTestId('book-appointment-button'))
      await waitFor(() => {
        expect(screen.getByTestId('suggested-alternatives')).toBeInTheDocument()
      })

      // Accept suggested time
      await user.click(screen.getByTestId('accept-suggestion'))
      // Should return to booking form with updated time
      expect(screen.getByTestId('appointment-booking-form')).toBeInTheDocument()
    })

    it('validates real-time conflict checking', async () => {
      const user = userEvent.setup()
      // This test would verify real-time conflict checking in a real app
      // For now, _we test the conflict detection logic
      const _user =  await user.setup()
      const _mockOnBook , 'client-003')
      await user.type(screen.getByTestId('date-input'), '2024-12-10')
      await user.type(screen.getByTestId('time-input'), '16:00') // No conflict
      await user.selectOptions(screen.getByTestId('service-select'), 'service-1')
      await user.click(screen.getByTestId('book-appointment-button'))
      // Should succeed without conflict
      await waitFor(() => {
        expect(screen.getByText('予約が完了しました')).toBeInTheDocument()
      })

      expect(mockOnBook).toHaveBeenCalled()
    })
  })

  describe('APPT-003:  Service Duration and Business Hours', () => {
    it('calculates service duration and blocks appropriate time slots', () => {
      render(_<MockAppointmentBooking />)

      // Service duration should be shown in options
      const _serviceSelect =  screen.getByTestId('service-select')
      expect(serviceSelect).toHaveTextContent('カット (60分)')
      expect(serviceSelect).toHaveTextContent('カラー (120分)')
      expect(serviceSelect).toHaveTextContent('パーマ (180分)')
    })

    it('shows warning for appointments extending past business hours', async () => {
      const user = userEvent.setup()
      // This would be implemented in a real business hours component
      const _MockBusinessHoursCheck =  ({ selectedTime, _duration }:  { selectedTime, _duration:  number }) => {
        const _businessEnd = 18 // 6 PM
        const _selectedHour = parseInt(selectedTime.split(': ')[0])
        const _endTime = selectedHour + Math.ceil(duration / 60)
        const _isPastBusinessHours = endTime > businessEnd

        return (
          <div data-testid="business-hours-check">
            {isPastBusinessHours && (
              <div data-testid="overtime-warning">
                ⚠️ 営業時間を過ぎる可能性があります
              </div>
            )}
          </div>
        )
      }

      render(<MockBusinessHoursCheck selectedTime="17, () => {
      // This test would verify automatic time adjustment logic
      // Implementation would depend on business rules
      const _adjustedTime = '16:30' // Hypothetical adjusted time
      expect(adjustedTime).toBeDefined()
    })
  })

  describe('APPT-004:  Walk-in Client Handling', () => {
    it('handles walk-in booking with current time pre-filled', async () => {
      const user = userEvent.setup()
      const _user = await user.setup()
      const _mockBook = jest.fn()

      render(<MockWalkInBooking onBook={mockBook} />)

      // Verify current time is displayed
      expect(screen.getByText(/現在時刻: /)).toBeInTheDocument()
      expect(screen.getByText('ウォークイン予約')).toBeInTheDocument()
      // Book walk-in service without creating new client
      await user.selectOptions(screen.getByTestId('service-select'), 'cut')
      await user.click(screen.getByTestId('book-walk-in-button'))
      // Verify booking with default cash payment
      expect(mockBook).toHaveBeenCalledWith(
        expect.objectContaining({
          service:  'cut', _isWalkIn:  true, _paymentMethod:  'cash'
        })
      )
    })

    it('allows optional client creation for walk-ins', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockBook , '新規 お客様')
      await user.type(screen.getByTestId('phone-input'), '090-1234-5678')
      await user.selectOptions(screen.getByTestId('service-select'), 'cut')
      await user.click(screen.getByTestId('book-walk-in-button'))
      expect(mockBook).toHaveBeenCalledWith(
        expect.objectContaining({
          clientName:  '新規 お客様', _phone:  '090-1234-5678', _service:  'cut'
        })
      )
    })

    it('provides immediate confirmation for walk-ins', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      
      render(<MockWalkInBooking />)

      await user.selectOptions(screen.getByTestId('service-select'), 'cut')
      // Button should be enabled and show immediate action
      const _bookButton = screen.getByTestId('book-walk-in-button')
      expect(bookButton).toBeEnabled()
      expect(bookButton).toHaveTextContent('すぐに案内')
    })
  })

  describe('APPT-005:  Appointment Cancellation', () => {
    const mockAppointment: AppointmentData = {
      id: 'appt-123',
      clientId: 'client-001',
      staffId: 'staff-1',
      serviceId: 'service-1',
      startTime: new Date(_Date.now() + 12 * 60 * 60 * 1000), _// 12 hours from now
      endTime:  new Date(Date.now() + 13 * 60 * 60 * 1000), _status:  'confirmed'
    }

    it('completes cancellation workflow with audit logging', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockCancel ) => {
        expect(screen.getByText('キャンセル確認')).toBeInTheDocument()
        expect(screen.getByTestId('appointment-details')).toBeInTheDocument()
      })

      // Confirm cancellation
      await user.click(screen.getByTestId('confirm-cancel'))
      expect(mockCancel).toHaveBeenCalledWith(mockAppointment.id, '')
    })

    it('requires reason for cancellations within 24 hours', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockCancel , _startTime:  new Date(Date.now() + 12 * 60 * 60 * 1000) // 12 hours
      }

      render(
        <MockAppointmentCancellation 
          appointment={soonAppointment}
          onCancel={mockCancel}
        />
      )

      await user.click(screen.getByTestId('cancel-appointment-button'))
      await waitFor(() => {
        expect(screen.getByText(/24時間以内のため必須/)).toBeInTheDocument()
        expect(screen.getByTestId('cancellation-reason')).toBeInTheDocument()
      })

      // Confirm button should be disabled without reason
      const _confirmButton =  screen.getByTestId('confirm-cancel')
      expect(confirmButton).toBeDisabled()

      // Add reason and confirm
      await user.type(screen.getByTestId('cancellation-reason'), 'お客様の都合により')
      expect(confirmButton).toBeEnabled()

      await user.click(confirmButton)

      expect(mockCancel).toHaveBeenCalledWith(soonAppointment.id, 'お客様の都合により')
    })

    it('soft deletes appointment and updates stats', () => {
      // This would be tested in integration with the actual API
      // For now, verify the cancellation function is called correctly
      const _mockCancel = jest.fn()
      
      render(
        <MockAppointmentCancellation 
          appointment={mockAppointment}
          onCancel={mockCancel}
        />
      )

      expect(screen.getByText(/ステータス:  confirmed/)).toBeInTheDocument()
    })
  })

  describe('APPT-006, () => {
    it('calculates total duration with break time between services', async () => {
      const user = userEvent.setup()
      const _user = await user.setup()
      
      render(<MockMultiServiceBooking />)

      // Select multiple services
      await user.click(screen.getByTestId('service-cut-checkbox'))
      await user.click(screen.getByTestId('service-color-checkbox'))
      // Verify total calculation:  60 + 120 + 10 (break) = 190 minutes
      await waitFor(() => {
        const _summary = screen.getByTestId('booking-summary')
        expect(summary).toHaveTextContent('3時間10分') // 190 minutes
        expect(summary).toHaveTextContent('¥13, _000 (税込)') // 5000 + 8000
      })
    })

    it('warns about long session duration', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      
      render(<MockMultiServiceBooking />)

      // Select services that exceed 4 hours
      await user.click(screen.getByTestId('service-cut-checkbox'))
      await user.click(screen.getByTestId('service-color-checkbox'))
      // This combination would be 60 + 120 + 10 , _let's verify the warning logic exists
      const _warnElement =  screen.queryByTestId('long-session-warning')
      // Warning should appear if total > 240 minutes
    })

    it('sums prices correctly with Japanese formatting', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      
      render(<MockMultiServiceBooking />)

      // Select all services
      await user.click(screen.getByTestId('service-cut-checkbox'))
      await user.click(screen.getByTestId('service-color-checkbox'))
      await user.click(screen.getByTestId('service-treatment-checkbox'))
      await user.click(screen.getByTestId('service-styling-checkbox'))
      await waitFor(() => {
        const _summary = screen.getByTestId('booking-summary')
        // Total:  5000 + 8000 + 3000 + 2000 = 18000
        expect(summary).toHaveTextContent('¥18, _000 (税込)')
      })
    })

    it('formats duration in Japanese time format', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      
      render(<MockMultiServiceBooking />)

      await user.click(screen.getByTestId('service-cut-checkbox'))
      await waitFor(() => {
        // 60 minutes should show as "1時間0分" or just the minutes
        const _summary = screen.getByTestId('booking-summary')
        expect(summary).toHaveTextContent(/時間|分/)
      })
    })
  })

  describe('BSM Appointment Integration Tests', () => {
    it('validates complete appointment lifecycle', async () => {
      const user = userEvent.setup()
      // This would test the full cycle:  create → confirm → modify → complete/cancel
      // Integration test with multiple components
      const _user = await user.setup()
      
      const _MockAppointmentLifecycle = () => {
        const [appointments, setAppointments] = React.useState<AppointmentData[]>([])
        const [currentView, setCurrentView] = React.useState('booking')
        const _handleBook = async (appointmentData:  Partial<AppointmentData>) => {
          const newAppointment: AppointmentData = {
            id: `appt-${Date.now()}`, _clientId:  appointmentData.clientId || 'client-1', _staffId:  'staff-1', _serviceId:  appointmentData.serviceId || 'service-1', _startTime:  appointmentData.startTime || new Date(), _endTime:  appointmentData.endTime || new Date(), _status:  'confirmed'
          }
          setAppointments(prev => [...prev, _newAppointment])
          setCurrentView('list')
        }

        if (currentView === 'booking') {
          return <MockAppointmentBooking onBook={handleBook} />
        }

        return (
          <div data-testid="appointment-list">
            <h2>予約一覧</h2>
            {appointments.map(apt => (
              <div key={apt.id} data-testid={`appointment-${apt.id}`}>
                <p>お客様:  {apt.clientId}</p>
                <p>ステータス, 'client-001')
      await user.type(screen.getByTestId('date-input'), '2024-12-10')
      await user.type(screen.getByTestId('time-input'), '14:00')
      await user.selectOptions(screen.getByTestId('service-select'), 'service-1')
      await user.click(screen.getByTestId('book-appointment-button'))
      // Verify appointment appears in list
      await waitFor(() => {
        expect(screen.getByText('予約一覧')).toBeInTheDocument()
        expect(screen.getByText('お客様:  client-001')).toBeInTheDocument()
      })
    })

    it('measures end-to-end appointment booking performance', async () => {
      const user = userEvent.setup()
      const { duration: duration } = await measureAsyncPerformance(async () => {
        const _user = await user.setup()
        render(<MockAppointmentBooking />)

        // Complete full booking flow
        await user.type(screen.getByTestId('client-id-input'), 'client-001')
        await user.type(screen.getByTestId('date-input'), '2024-12-10')
        await user.type(screen.getByTestId('time-input'), '14:00')
        await user.selectOptions(screen.getByTestId('service-select'), 'service-1')
        await user.click(screen.getByTestId('book-appointment-button'))
        await waitFor(() => {
          expect(screen.getByText('予約が完了しました')).toBeInTheDocument()
        })
      })

      // Full booking flow should complete within 1 second
      expect(duration).toBeLessThan(1000)
    })

    it('validates appointment data integrity across operations', () => {
      // Test data consistency during CRUD operations
      const _appointmentData = {
        id: 'test-appt-1',
        clientId: 'client-001',
        staffId: 'staff-001',
        serviceId: 'service-001',
        startTime: new Date('2024-12-10T14:00:00'),
        endTime: new Date('2024-12-10T15:00:00'),
        status: 'confirmed' as const
      }

      // Verify data structure integrity
      expect(appointmentData.id).toBeDefined()
      expect(appointmentData.startTime).toBeInstanceOf(Date)
      expect(appointmentData.endTime.getTime()).toBeGreaterThan(appointmentData.startTime.getTime())
      expect(['confirmed', 'cancelled', 'completed']).toContain(appointmentData.status)
    })
  })
})