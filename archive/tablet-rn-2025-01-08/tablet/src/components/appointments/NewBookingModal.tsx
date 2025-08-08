/**
 * NewBookingModal Component for SalonX Tablet
 * 
 * Professional appointment booking modal with complete workflow support:
 * - Break time booking toggle (休憩時間)
 * - Customer search with ability to add new customers
 * - Multi-service selection with duration tracking
 * - Staff selection with capacity indicators
 * - Date picker with Japanese formatting (YYYY年MM月DD日)
 * - Time slot selector with 10-minute intervals
 * - Notes field for appointment details
 * - Complete validation with Japanese error messages
 * - Integration with AppointmentService for availability checking
 * 
 * Cultural Compliance:
 * - All customer references use お客様
 * - Prices show 税込 (tax included)
 * - Error messages use polite keigo
 * - Date formatting follows Japanese standards
 */

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  Alert,
  KeyboardAvoidingView,
  Platform 
} from 'react-native'
import { 
  Modal, 
  Text, 
  TextInput, 
  Card, 
  Switch,
  Chip,
  Button,
  Snackbar,
  ActivityIndicator,
  Divider,
  IconButton,
  Menu,
  Portal
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import DateTimePicker from '@react-native-community/datetimepicker'

// Theme and utilities
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'
import { 
  JAPANESE_TERMS, 
  formatCustomerName, 
  formatPrice, 
  formatJapaneseDate,
  getErrorMessage 
} from '../../utils/culturalCompliance'

// Services
import { AppointmentService } from '../../services/AppointmentService'
import { BreakService } from '../../services/BreakService'

// Hooks
import { useSearchClients } from '../../hooks/useClients'

// Components  
import { CreateClientModal } from '../pos/CreateClientModal'

// Types
import type {
  BusinessClient,
  BusinessService,
  BusinessUser,
  AppointmentFormData,
  ServiceSelectionData,
  TimeSlot,
  BusinessAppointment
} from '@salonx/shared-types'

// ============================================
// INTERFACES & TYPES
// ============================================

export interface NewBookingModalProps {
  visible: boolean
  onDismiss: () => void
  onBookingCreated?: (appointment: BusinessAppointment) => void
  prefilledData?: {
    selectedDate?: Date
    selectedStaff?: string
    selectedServices?: string[]
    clientId?: string
  }
  availableStaff: BusinessUser[]
  availableServices: BusinessService[]
}

interface ServiceSelection extends ServiceSelectionData {
  service: BusinessService
}

interface FormErrors {
  customer?: string
  services?: string
  staff?: string
  date?: string
  time?: string
  general?: string
}

// ============================================
// MAIN COMPONENT
// ============================================

const NewBookingModal: React.FC<NewBookingModalProps> = ({
  visible,
  onDismiss,
  onBookingCreated,
  prefilledData,
  availableStaff = [],
  availableServices = []
}) => {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  // Main form state
  const [isBreakTime, _setIsBreakTime] = useState(false)
  const [selectedCustomer, _setSelectedCustomer] = useState<BusinessClient | null>(null)
  const [selectedServices, _setSelectedServices] = useState<ServiceSelection[]>([])
  const [selectedStaff, _setSelectedStaff] = useState<BusinessUser | null>(null)
  const [selectedDate, _setSelectedDate] = useState(new Date())
  const [selectedTime, _setSelectedTime] = useState<string>('')
  const [notes, _setNotes] = useState('')

  // Break time specific state
  const [breakDuration, _setBreakDuration] = useState(30) // Default 30 minutes
  const [breakType, _setBreakType] = useState<'lunch' | 'short' | 'personal'>('short')

  // UI state
  const [loading, _setLoading] = useState(false)
  const [customerSearchQuery, _setCustomerSearchQuery] = useState('')
  const [customerSearchResults, _setCustomerSearchResults] = useState<BusinessClient[]>([])
  const [availableTimeSlots, _setAvailableTimeSlots] = useState<TimeSlot[]>([])
  const [showDatePicker, _setShowDatePicker] = useState(false)
  const [showCustomerMenu, _setShowCustomerMenu] = useState(false)
  const [showStaffMenu, _setShowStaffMenu] = useState(false)
  const [showTimeSlotMenu, _setShowTimeSlotMenu] = useState(false)

  // Error and feedback state
  const [errors, _setErrors] = useState<FormErrors>({})
  const [showError, _setShowError] = useState(false)
  const [errorMessage, _setErrorMessage] = useState('')
  const [showSuccess, _setShowSuccess] = useState(false)
  const [showNewClientModal, _setShowNewClientModal] = useState(false)

  // Refs for form focus management
  const customerSearchRef = useRef<any>(null)
  const notesRef = useRef<any>(null)

  // ============================================
  // DATA FETCHING - REAL CLIENT SEARCH
  // ============================================

  // Use real client search hook
  const {
    data: searchResults,
    isLoading: searchLoading,
    error: searchError
  } = useSearchClients(customerSearchQuery, customerSearchQuery.length >= 1)

  // Update search results when data changes
  useEffect(() => {
    if (searchResults?.data) {
      setCustomerSearchResults(searchResults.data.map(listItem => ({
        id: listItem.id,
        salonId: '', // Will be set by service
        familyName: listItem.displayName.split(' ')[0] || '',
        givenName: listItem.displayName.split(' ')[1] || '',
        nameRomaji: '',
        phone: listItem.phone || '',
        email: listItem.email || '',
        lineId: undefined,
        birthday: undefined,
        gender: undefined,
        postalCode: undefined,
        address: undefined,
        notes: undefined,
        photoUrl: listItem.photoUrl,
        lastVisit: listItem.lastVisit,
        totalVisits: listItem.totalVisits,
        totalSpent: listItem.totalSpent,
        preferences: undefined,
        photoConsent: false,
        marketingConsent: false,
        primaryStaffId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: undefined,
        displayName: listItem.displayName,
        formalName: listItem.formalName,
        formattedPhone: listItem.phone || '',
        age: undefined,
        loyaltyLevel: listItem.loyaltyLevel
      })))
    } else {
      setCustomerSearchResults([])
    }
  }, [searchResults])

  // ============================================
  // EFFECTS & INITIALIZATION
  // ============================================

  // Initialize form with prefilled data
  useEffect(() => {
    if (visible && prefilledData) {
      if (prefilledData.selectedDate) {
        setSelectedDate(prefilledData.selectedDate)
      }
      if (prefilledData.selectedStaff) {
        const staff = availableStaff.find(s => s.id === prefilledData.selectedStaff)
        if (staff) setSelectedStaff(staff)
      }
      if (prefilledData.selectedServices) {
        const services = prefilledData.selectedServices
          .map(serviceId => availableServices.find(s => s.id === serviceId))
          .filter(Boolean) as BusinessService[]
        
        const serviceSelections: ServiceSelection[] = services.map((service, index) => ({
          serviceId: service.id,
          staffId: selectedStaff?.id || '',
          durationMinutes: service.durationMinutes,
          price: service.price,
          displayOrder: index,
          service
        }))
        setSelectedServices(serviceSelections)
      }
    }
  }, [visible, prefilledData, availableStaff, availableServices, selectedStaff])

  // Load available time slots when staff, date, or services change
  useEffect(() => {
    if (selectedStaff && selectedDate && selectedServices.length > 0 && !isBreakTime) {
      loadAvailableTimeSlots()
    } else {
      setAvailableTimeSlots([])
      setSelectedTime('')
    }
  }, [selectedStaff, selectedDate, selectedServices, isBreakTime])

  // Reset form when modal closes
  useEffect(() => {
    if (!visible) {
      resetForm()
    }
  }, [visible])

  // ============================================
  // FORM HANDLERS
  // ============================================

  const resetForm = useCallback(() => {
    setIsBreakTime(false)
    setSelectedCustomer(null)
    setSelectedServices([])
    setSelectedStaff(null)
    setSelectedDate(new Date())
    setSelectedTime('')
    setNotes('')
    setCustomerSearchQuery('')
    setCustomerSearchResults([])
    setAvailableTimeSlots([])
    setErrors({})
    setErrorMessage('')
    setShowError(false)
    setShowSuccess(false)
    setLoading(false)
  }, [])

  const handleBreakTimeToggle = useCallback(() => {
    setIsBreakTime(!isBreakTime)
    if (!isBreakTime) {
      // When switching to break time, clear customer and services
      setSelectedCustomer(null)
      setSelectedServices([])
      setCustomerSearchQuery('')
      // Set default break time and duration
      setSelectedTime('12:00') // Default lunch time
      setBreakDuration(60) // Default 1 hour for lunch
      setBreakType('lunch')
    } else {
      // When switching back to appointment, clear break settings
      setSelectedTime('')
      setBreakDuration(30)
      setBreakType('short')
    }
    setErrors({})
  }, [isBreakTime])

  const handleCustomerSearch = useCallback((query: string) => {
    setCustomerSearchQuery(query)
    // Real search is handled by useSearchClients hook
  }, [])

  const handleCustomerSelect = useCallback((customer: BusinessClient) => {
    setSelectedCustomer(customer)
    setCustomerSearchQuery(customer.displayName)
    setShowCustomerMenu(false)
    setErrors(prev => ({ ...prev, customer: undefined }))
  }, [])

  const handleNewCustomer = useCallback(() => {
    setShowNewClientModal(true)
    setShowCustomerMenu(false)
  }, [])

  const handleNewCustomerCreated = useCallback((newClient: BusinessClient) => {
    setSelectedCustomer(newClient)
    setCustomerSearchQuery(newClient.displayName)
    setShowNewClientModal(false)
    setErrors(prev => ({ ...prev, customer: undefined }))
  }, [])

  const handleServiceToggle = useCallback((service: BusinessService) => {
    setSelectedServices(prev => {
      const exists = prev.find(s => s.serviceId === service.id)
      
      if (exists) {
        // Remove service
        return prev.filter(s => s.serviceId !== service.id)
      } else {
        // Add service
        const newService: ServiceSelection = {
          serviceId: service.id,
          staffId: selectedStaff?.id || '',
          durationMinutes: service.durationMinutes,
          price: service.price,
          displayOrder: prev.length,
          service
        }
        return [...prev, newService]
      }
    })
    
    setErrors(prev => ({ ...prev, services: undefined }))
  }, [selectedStaff])

  const handleStaffSelect = useCallback((staff: BusinessUser) => {
    setSelectedStaff(staff)
    setShowStaffMenu(false)
    setErrors(prev => ({ ...prev, staff: undefined }))
    
    // Update staff ID in selected services
    setSelectedServices(prev => 
      prev.map(service => ({ ...service, staffId: staff.id }))
    )
  }, [])

  const handleDateSelect = useCallback((event: any, date?: Date) => {
    setShowDatePicker(false)
    if (date) {
      setSelectedDate(date)
      setSelectedTime('') // Reset time when date changes
      setErrors(prev => ({ ...prev, date: undefined }))
    }
  }, [])

  const handleTimeSlotSelect = useCallback((timeSlot: TimeSlot) => {
    setSelectedTime(timeSlot.startTime)
    setShowTimeSlotMenu(false)
    setErrors(prev => ({ ...prev, time: undefined }))
  }, [])

  const loadAvailableTimeSlots = useCallback(async () => {
    if (!selectedStaff || !selectedDate || selectedServices.length === 0) return

    try {
      const totalDuration = selectedServices.reduce((sum, service) => sum + service.durationMinutes, 0)
      
      const slots = await AppointmentService.generateAvailableSlots(
        selectedStaff.id,
        selectedDate,
        totalDuration,
        {
          intervalMinutes: 10,
          excludeBookedSlots: true,
          excludeBreaks: true
        }
      )
      
      setAvailableTimeSlots(slots.filter(slot => slot.isAvailable))
    } catch (error) {
      console.error('Error loading time slots:', error)
      setAvailableTimeSlots([])
    }
  }, [selectedStaff, selectedDate, selectedServices])

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    if (!isBreakTime) {
      // Regular appointment validation
      if (!selectedCustomer) {
        newErrors.customer = 'お客様を選択してください'
      }

      if (selectedServices.length === 0) {
        newErrors.services = 'サービスを選択してください'
      }
    }

    if (!selectedStaff) {
      newErrors.staff = 'スタッフを選択してください'
    }

    if (!selectedDate) {
      newErrors.date = '日付を選択してください'
    }

    if (!selectedTime && !isBreakTime) {
      newErrors.time = '時間を選択してください'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [isBreakTime, selectedCustomer, selectedServices, selectedStaff, selectedDate, selectedTime])

  // ============================================
  // FORM SUBMISSION
  // ============================================

  const handleSave = useCallback(async () => {
    if (!validateForm()) {
      setErrorMessage('入力内容をご確認ください')
      setShowError(true)
      return
    }

    setLoading(true)

    try {
      if (isBreakTime) {
        // Handle break time booking using BreakService
        const breakData = {
          salonId: selectedStaff!.salonId,
          staffId: selectedStaff!.id,
          date: selectedDate,
          startTime: selectedTime || '12:00',
          duration: breakDuration,
          breakType: breakType,
          notes: notes || undefined
        }

        const result = await BreakService.createBreak(breakData)
        
        if (result.success && result.data) {
          setShowSuccess(true)
          // Convert break to appointment-like structure for callback compatibility
          const mockAppointment = {
            id: result.data.id!,
            salonId: result.data.salonId,
            clientId: 'break-time',
            staffId: result.data.staffId,
            startTime: new Date(`${selectedDate.toISOString().split('T')[0]}T${result.data.startTime}:00`),
            endTime: new Date(`${selectedDate.toISOString().split('T')[0]}T${result.data.endTime}:00`),
            status: 'confirmed' as any,
            notes: result.data.notes,
            isWalkIn: false,
            createdAt: result.data.createdAt!,
            updatedAt: result.data.createdAt!,
            duration: result.data.duration,
            formattedTimeRange: result.data.formattedTimeRange,
            formattedDate: result.data.formattedDate,
            statusDisplay: '休憩時間',
            canBeCancelled: result.data.canBeDeleted,
            canBeModified: result.data.canBeEdited,
            hoursUntilAppointment: 0,
            isToday: result.data.isToday,
            isTomorrow: false,
            isPast: result.data.isPast,
            totalPriceWithTax: 0,
            formattedTotalPrice: '¥0'
          }
          onBookingCreated?.(mockAppointment)
          setTimeout(onDismiss, 1500)
        } else {
          throw new Error(result.error || 'Break time booking failed')
        }
      } else {
        // Handle regular appointment booking
        const appointmentData: AppointmentFormData = {
          clientId: selectedCustomer!.id,
          staffId: selectedStaff!.id,
          serviceIds: selectedServices.map(s => s.serviceId),
          date: selectedDate.toISOString().split('T')[0],
          startTime: selectedTime,
          notes: notes,
          isWalkIn: false
        }

        const result = await AppointmentService.createAppointment(appointmentData, selectedServices)
        
        if (result.success && result.appointment) {
          setShowSuccess(true)
          onBookingCreated?.(result.appointment)
          setTimeout(onDismiss, 1500)
        } else {
          throw new Error(result.error || 'Appointment booking failed')
        }
      }
    } catch (error) {
      console.error('Booking error:', error)
      const message = error instanceof Error ? error.message : JAPANESE_TERMS.genericError
      setErrorMessage(message)
      setShowError(true)
    } finally {
      setLoading(false)
    }
  }, [
    validateForm, 
    isBreakTime, 
    selectedStaff, 
    selectedDate, 
    selectedTime, 
    notes, 
    selectedCustomer, 
    selectedServices, 
    onBookingCreated, 
    onDismiss
  ])

  // ============================================
  // COMPUTED VALUES
  // ============================================

  const totalDuration = selectedServices.reduce((sum, service) => sum + service.durationMinutes, 0)
  const totalPrice = selectedServices.reduce((sum, service) => sum + service.price, 0)
  const totalPriceWithTax = Math.floor(totalPrice * 1.1)

  // ============================================
  // RENDER
  // ============================================

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
        dismissable={!loading}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <Card style={styles.card} elevation={SalonXTabletTheme.salon.elevation.modal}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>新規予約</Text>
              <IconButton
                icon="close"
                size={moderateScale(24)}
                onPress={onDismiss}
                disabled={loading}
                style={styles.closeButton}
              />
            </View>

            <Divider />

            <ScrollView 
              style={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.formContainer}>
                {/* Break Time Toggle */}
                <View style={styles.breakTimeSection}>
                  <View style={styles.switchRow}>
                    <JapaneseText style={styles.switchLabel}>休憩時間</JapaneseText>
                    <Switch
                      value={isBreakTime}
                      onValueChange={handleBreakTimeToggle}
                      disabled={loading}
                    />
                  </View>
                  {isBreakTime && (
                    <>
                      <JapaneseText style={styles.breakTimeNote}>
                        休憩時間の予約です。お客様とサービスの選択は不要です。
                      </JapaneseText>
                      
                      {/* Break Duration Selection */}
                      <View style={styles.breakSettingsRow}>
                        <View style={styles.breakDurationSection}>
                          <JapaneseText style={styles.breakLabel}>時間</JapaneseText>
                          <View style={styles.breakDurationChips}>
                            {[15, 30, 60, 90].map((duration) => (
                              <Chip
                                key={duration}
                                selected={breakDuration === duration}
                                onPress={() => setBreakDuration(duration)}
                                style={[
                                  styles.breakChip,
                                  breakDuration === duration && styles.selectedBreakChip
                                ]}
                                disabled={loading}
                              >
                                {duration}分
                              </Chip>
                            ))}
                          </View>
                        </View>
                        
                        {/* Break Type Selection */}
                        <View style={styles.breakTypeSection}>
                          <JapaneseText style={styles.breakLabel}>種類</JapaneseText>
                          <View style={styles.breakTypeChips}>
                            <Chip
                              selected={breakType === 'short'}
                              onPress={() => setBreakType('short')}
                              icon="coffee"
                              style={[
                                styles.breakChip,
                                breakType === 'short' && styles.selectedBreakChip
                              ]}
                              disabled={loading}
                            >
                              小休憩
                            </Chip>
                            <Chip
                              selected={breakType === 'lunch'}
                              onPress={() => setBreakType('lunch')}
                              icon="food"
                              style={[
                                styles.breakChip,
                                breakType === 'lunch' && styles.selectedBreakChip
                              ]}
                              disabled={loading}
                            >
                              昼休み
                            </Chip>
                            <Chip
                              selected={breakType === 'personal'}
                              onPress={() => setBreakType('personal')}
                              icon="account"
                              style={[
                                styles.breakChip,
                                breakType === 'personal' && styles.selectedBreakChip
                              ]}
                              disabled={loading}
                            >
                              私用休憩
                            </Chip>
                          </View>
                        </View>
                      </View>
                    </>
                  )}
                </View>

                <Divider style={styles.sectionDivider} />

                {/* Customer Selection - Hidden for break time */}
                {!isBreakTime && (
                  <>
                    <View style={styles.formSection}>
                      <JapaneseText style={styles.sectionLabel}>お客様</JapaneseText>
                      <Menu
                        visible={showCustomerMenu}
                        onDismiss={() => setShowCustomerMenu(false)}
                        anchor={
                          <TextInput
                            ref={customerSearchRef}
                            label="お客様を検索または追加"
                            value={customerSearchQuery}
                            onChangeText={(text) => {
                              handleCustomerSearch(text)
                              setShowCustomerMenu(text.length >= 2)
                            }}
                            mode="outlined"
                            style={styles.input}
                            error={!!errors.customer}
                            disabled={loading}
                            right={
                              <TextInput.Icon 
                                icon="account-plus" 
                                onPress={handleNewCustomer}
                              />
                            }
                          />
                        }
                      >
                        {customerSearchResults.map((customer) => (
                          <Menu.Item
                            key={customer.id}
                            onPress={() => handleCustomerSelect(customer)}
                            title={customer.formalName}
                            leadingIcon="account"
                          />
                        ))}
                        {customerSearchQuery.length >= 2 && customerSearchResults.length === 0 && !searchLoading && (
                          <Menu.Item
                            onPress={handleNewCustomer}
                            title="新規お客様を登録"
                            leadingIcon="account-plus"
                          />
                        )}
                      </Menu>
                      {errors.customer && (
                        <Text style={styles.errorText}>{errors.customer}</Text>
                      )}
                    </View>

                    {/* Service Selection */}
                    <View style={styles.formSection}>
                      <JapaneseText style={styles.sectionLabel}>サービス</JapaneseText>
                      <View style={styles.serviceChips}>
                        {availableServices.map((service) => {
                          const isSelected = selectedServices.some(s => s.serviceId === service.id)
                          return (
                            <Chip
                              key={service.id}
                              selected={isSelected}
                              onPress={() => handleServiceToggle(service)}
                              style={[
                                styles.serviceChip,
                                isSelected && styles.selectedServiceChip
                              ]}
                              disabled={loading}
                            >
                              {service.name} ({service.durationMinutes}分・
                              {formatPrice(service.price, true)})
                            </Chip>
                          )
                        })}
                      </View>
                      {selectedServices.length > 0 && (
                        <View style={styles.servicesSummary}>
                          <JapaneseText style={styles.summaryText}>
                            合計時間: {totalDuration}分
                          </JapaneseText>
                          <JapaneseText style={styles.summaryText}>
                            合計料金: {formatPrice(totalPrice, true)}
                          </JapaneseText>
                        </View>
                      )}
                      {errors.services && (
                        <Text style={styles.errorText}>{errors.services}</Text>
                      )}
                    </View>
                  </>
                )}

                {/* Staff Selection */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.sectionLabel}>スタッフ</JapaneseText>
                  <Menu
                    visible={showStaffMenu}
                    onDismiss={() => setShowStaffMenu(false)}
                    anchor={
                      <TextInput
                        label="スタッフを選択"
                        value={selectedStaff?.name || ''}
                        mode="outlined"
                        style={styles.input}
                        error={!!errors.staff}
                        disabled={loading}
                        editable={false}
                        right={
                          <TextInput.Icon 
                            icon="chevron-down" 
                            onPress={() => setShowStaffMenu(true)}
                          />
                        }
                        onPress={() => setShowStaffMenu(true)}
                      />
                    }
                  >
                    {availableStaff.map((staff) => (
                      <Menu.Item
                        key={staff.id}
                        onPress={() => handleStaffSelect(staff)}
                        title={staff.name}
                        leadingIcon="account-tie"
                      />
                    ))}
                  </Menu>
                  {errors.staff && (
                    <Text style={styles.errorText}>{errors.staff}</Text>
                  )}
                </View>

                {/* Date Selection */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.sectionLabel}>日付</JapaneseText>
                  <TextInput
                    label="日付"
                    value={formatJapaneseDate(selectedDate)}
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.date}
                    disabled={loading}
                    editable={false}
                    right={
                      <TextInput.Icon 
                        icon="calendar" 
                        onPress={() => setShowDatePicker(true)}
                      />
                    }
                    onPress={() => setShowDatePicker(true)}
                  />
                  {errors.date && (
                    <Text style={styles.errorText}>{errors.date}</Text>
                  )}
                </View>

                {/* Time Selection - For appointments (when services selected) or break times (when break mode) */}
                {((isBreakTime && selectedStaff) || (!isBreakTime && selectedStaff && selectedServices.length > 0)) && (
                  <View style={styles.formSection}>
                    <JapaneseText style={styles.sectionLabel}>開始時間</JapaneseText>
                    <Menu
                      visible={showTimeSlotMenu}
                      onDismiss={() => setShowTimeSlotMenu(false)}
                      anchor={
                        <TextInput
                          label="時間を選択"
                          value={selectedTime || ''}
                          mode="outlined"
                          style={styles.input}
                          error={!!errors.time}
                          disabled={loading || availableTimeSlots.length === 0}
                          editable={false}
                          right={
                            availableTimeSlots.length === 0 ? (
                              <ActivityIndicator animating={true} size="small" />
                            ) : (
                              <TextInput.Icon 
                                icon="clock-outline" 
                                onPress={() => setShowTimeSlotMenu(true)}
                              />
                            )
                          }
                          onPress={() => availableTimeSlots.length > 0 && setShowTimeSlotMenu(true)}
                        />
                      }
                    >
                      {availableTimeSlots.map((slot) => (
                        <Menu.Item
                          key={`${slot.startTime}-${slot.endTime}`}
                          onPress={() => handleTimeSlotSelect(slot)}
                          title={`${slot.startTime} - ${slot.endTime}`}
                          leadingIcon="clock-outline"
                        />
                      ))}
                    </Menu>
                    {errors.time && (
                      <Text style={styles.errorText}>{errors.time}</Text>
                    )}
                    {availableTimeSlots.length === 0 && selectedStaff && selectedServices.length > 0 && (
                      <JapaneseText style={styles.noSlotsText}>
                        選択した日時に空きがありません
                      </JapaneseText>
                    )}
                  </View>
                )}

                {/* Notes */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.sectionLabel}>メモ</JapaneseText>
                  <TextInput
                    ref={notesRef}
                    label="予約に関するメモを入力してください（任意）"
                    value={notes}
                    onChangeText={setNotes}
                    mode="outlined"
                    multiline
                    numberOfLines={3}
                    style={styles.notesInput}
                    disabled={loading}
                  />
                </View>
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.actions}>
              <TabletButton
                variant="secondary"
                onPress={onDismiss}
                disabled={loading}
                style={styles.cancelButton}
              >
                キャンセル
              </TabletButton>
              
              <TabletButton
                variant="primary"
                onPress={handleSave}
                loading={loading}
                disabled={loading}
                style={styles.saveButton}
              >
                予約を保存
              </TabletButton>
            </View>
          </Card>
        </KeyboardAvoidingView>

        {/* Date Picker Modal */}
        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateSelect}
            minimumDate={new Date()}
            maximumDate={new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)} // 90 days from now
          />
        )}

        {/* Error Snackbar */}
        <Snackbar
          visible={showError}
          onDismiss={() => setShowError(false)}
          duration={4000}
          style={styles.errorSnackbar}
          action={{
            label: '閉じる',
            onPress: () => setShowError(false),
          }}
        >
          <JapaneseText style={styles.snackbarText}>
            {errorMessage}
          </JapaneseText>
        </Snackbar>

        {/* Success Snackbar */}
        <Snackbar
          visible={showSuccess}
          onDismiss={() => setShowSuccess(false)}
          duration={1500}
          style={styles.successSnackbar}
        >
          <JapaneseText style={styles.snackbarText}>
            {isBreakTime ? '休憩時間を設定しました' : '予約を作成しました'}
          </JapaneseText>
        </Snackbar>

        {/* Create New Client Modal */}
        <CreateClientModal
          visible={showNewClientModal}
          onDismiss={() => setShowNewClientModal(false)}
          onClientCreated={handleNewCustomerCreated}
        />
      </Modal>
    </Portal>
  )
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: moderateScale(16)
  },
  keyboardAvoid: {
    width: '100%',
    maxWidth: moderateScale(600)
  },
  card: {
    width: '100%',
    maxHeight: '95%',
    borderRadius: SalonXTabletTheme.salon.borderRadius.large
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(24),
    paddingBottom: moderateScale(16)
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary
  },
  closeButton: {
    margin: 0
  },
  scrollContent: {
    flex: 1
  },
  formContainer: {
    padding: moderateScale(24),
    paddingTop: moderateScale(16)
  },
  breakTimeSection: {
    marginBottom: moderateScale(16)
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(8)
  },
  switchLabel: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  breakTimeNote: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    fontStyle: 'italic',
    marginBottom: moderateScale(16)
  },
  breakSettingsRow: {
    gap: moderateScale(16)
  },
  breakDurationSection: {
    marginBottom: moderateScale(12)
  },
  breakTypeSection: {
    marginBottom: moderateScale(12)
  },
  breakLabel: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8)
  },
  breakDurationChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8)
  },
  breakTypeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8)
  },
  breakChip: {
    marginRight: moderateScale(4),
    marginBottom: moderateScale(4)
  },
  selectedBreakChip: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  sectionDivider: {
    marginVertical: moderateScale(16)
  },
  formSection: {
    marginBottom: moderateScale(24)
  },
  sectionLabel: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8)
  },
  input: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16)
  },
  notesInput: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16),
    minHeight: moderateScale(100)
  },
  serviceChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8),
    marginBottom: moderateScale(12)
  },
  serviceChip: {
    marginRight: moderateScale(4),
    marginBottom: moderateScale(4)
  },
  selectedServiceChip: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  servicesSummary: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    padding: moderateScale(12),
    borderRadius: SalonXTabletTheme.salon.borderRadius.medium
  },
  summaryText: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(4)
  },
  noSlotsText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    fontStyle: 'italic',
    marginTop: moderateScale(8)
  },
  errorText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.error,
    marginTop: moderateScale(4)
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: moderateScale(16),
    padding: moderateScale(24),
    paddingTop: moderateScale(16)
  },
  cancelButton: {
    flex: 1
  },
  saveButton: {
    flex: 1
  },
  errorSnackbar: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  successSnackbar: {
    backgroundColor: SalonXTabletTheme.colors.success
  },
  snackbarText: {
    color: SalonXTabletTheme.colors.onError,
    fontSize: moderateScale(14)
  }
})

export default NewBookingModal