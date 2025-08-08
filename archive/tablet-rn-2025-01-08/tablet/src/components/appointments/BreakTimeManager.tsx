/**
 * BreakTimeManager Component for SalonX Tablet
 * 
 * Comprehensive break time management with quick booking patterns:
 * - Quick break buttons (15min, 30min, 60min)
 * - Custom duration selector
 * - Recurring break setup (daily lunch breaks)
 * - Break type selection (休憩, 昼休み, 私用休憩)
 * - Visual calendar integration with gray blocks
 * - Staff permission controls (own breaks vs manager permissions)
 * - Capacity calculation integration
 * 
 * Japanese Cultural Compliance:
 * - All text in Japanese with proper keigo
 * - Break types follow Japanese workplace conventions
 * - Proper formatting for time and duration
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react'
import {
  View,
  StyleSheet,
  Alert,
  Dimensions
} from 'react-native'
import {
  Card,
  Text,
  Button,
  Chip,
  Menu,
  Portal,
  Modal,
  Switch,
  TextInput,
  Divider,
  ActivityIndicator,
  Snackbar,
  IconButton
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import DateTimePicker from '@react-native-community/datetimepicker'

// Theme and utilities
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'
import { 
  JAPANESE_TERMS, 
  formatJapaneseDate,
  formatJapaneseTime,
  getErrorMessage 
} from '../../utils/culturalCompliance'

// Services
import { BreakService } from '../../services/BreakService'
import { AppointmentService } from '../../services/AppointmentService'

// Types
import type {
  BusinessUser,
  BusinessStaffSchedule,
  TimeSlot
} from '@salonx/shared-types'

// ============================================
// INTERFACES & TYPES
// ============================================

export interface BreakTimeManagerProps {
  /** Available staff members */
  availableStaff: BusinessUser[]
  
  /** Selected date for break scheduling */
  selectedDate: Date
  
  /** Pre-selected staff (for quick booking) */
  preSelectedStaffId?: string
  
  /** Pre-selected time slot (from calendar tap) */
  preSelectedTimeSlot?: TimeSlot
  
  /** Callback when break is created */
  onBreakCreated?: (breakData: StaffBreakData) => void
  
  /** Callback when break is updated */
  onBreakUpdated?: (breakData: StaffBreakData) => void
  
  /** Callback when break is deleted */
  onBreakDeleted?: (breakId: string) => void
  
  /** Current user role for permission checking */
  currentUserRole: 'manager' | 'staff' | 'admin'
  
  /** Current user ID for permission checking */
  currentUserId: string
  
  /** Visible state */
  visible: boolean
  
  /** Dismiss callback */
  onDismiss: () => void
}

export interface StaffBreakData {
  id?: string
  salonId: string
  staffId: string
  date: Date
  startTime: string // HH:MM
  duration: number // minutes
  breakType: 'lunch' | 'short' | 'personal'
  notes?: string
  isRecurring?: boolean
  recurringPattern?: RecurringPattern
  createdAt?: Date
  createdBy?: string
}

export interface RecurringPattern {
  frequency: 'daily' | 'weekly' | 'weekdays' | 'weekends'
  endDate?: Date
  daysOfWeek?: number[] // 0-6, Sunday = 0
}

interface BreakTypeOption {
  value: 'lunch' | 'short' | 'personal'
  label: string
  description: string
  defaultDuration: number
  icon: string
}

// ============================================
// CONSTANTS
// ============================================

const QUICK_DURATIONS = [
  { minutes: 15, label: '15分', type: 'short' as const },
  { minutes: 30, label: '30分', type: 'short' as const },
  { minutes: 60, label: '1時間', type: 'lunch' as const },
  { minutes: 90, label: '1時間30分', type: 'lunch' as const }
]

const BREAK_TYPES: BreakTypeOption[] = [
  {
    value: 'short',
    label: '小休憩',
    description: '短時間の休憩',
    defaultDuration: 15,
    icon: 'coffee'
  },
  {
    value: 'lunch',
    label: '昼休み',
    description: '昼食のための休憩',
    defaultDuration: 60,
    icon: 'food'
  },
  {
    value: 'personal',
    label: '私用休憩',
    description: '個人的な用事のための休憩',
    defaultDuration: 30,
    icon: 'account'
  }
]

const RECURRING_OPTIONS = [
  { value: 'none', label: '繰り返しなし' },
  { value: 'daily', label: '毎日' },
  { value: 'weekdays', label: '平日（月〜金）' },
  { value: 'weekly', label: '毎週' }
]

// ============================================
// MAIN COMPONENT
// ============================================

const BreakTimeManager: React.FC<BreakTimeManagerProps> = ({
  availableStaff,
  selectedDate,
  preSelectedStaffId,
  preSelectedTimeSlot,
  onBreakCreated,
  onBreakUpdated,
  onBreakDeleted,
  currentUserRole,
  currentUserId,
  visible,
  onDismiss
}) => {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  // Form state
  const [selectedStaff, _setSelectedStaff] = useState<BusinessUser | null>(null)
  const [selectedTime, _setSelectedTime] = useState('')
  const [selectedDuration, _setSelectedDuration] = useState(30)
  const [selectedBreakType, _setSelectedBreakType] = useState<'lunch' | 'short' | 'personal'>('short')
  const [notes, _setNotes] = useState('')
  const [isRecurring, _setIsRecurring] = useState(false)
  const [recurringFrequency, _setRecurringFrequency] = useState('none')
  const [recurringEndDate, _setRecurringEndDate] = useState<Date | null>(null)

  // UI state
  const [loading, _setLoading] = useState(false)
  const [showTimeMenu, _setShowTimeMenu] = useState(false)
  const [showStaffMenu, _setShowStaffMenu] = useState(false)
  const [showBreakTypeMenu, _setShowBreakTypeMenu] = useState(false)
  const [showRecurringMenu, _setShowRecurringMenu] = useState(false)
  const [showEndDatePicker, _setShowEndDatePicker] = useState(false)
  const [showCustomDuration, _setShowCustomDuration] = useState(false)
  const [customDurationText, _setCustomDurationText] = useState('')

  // Feedback state
  const [showSuccess, _setShowSuccess] = useState(false)
  const [showError, _setShowError] = useState(false)
  const [errorMessage, _setErrorMessage] = useState('')
  const [successMessage, _setSuccessMessage] = useState('')

  // Available time slots
  const [availableTimeSlots, _setAvailableTimeSlots] = useState<string[]>([])
  const [existingBreaks, _setExistingBreaks] = useState<StaffBreakData[]>([])

  // ============================================
  // EFFECTS & INITIALIZATION
  // ============================================

  // Initialize with pre-selected values
  useEffect(() => {
    if (visible) {
      // Reset form
      resetForm()
      
      // Set pre-selected staff
      if (preSelectedStaffId) {
        const staff = availableStaff.find(s => s.id === preSelectedStaffId)
        if (staff) {
          setSelectedStaff(staff)
        }
      }
      
      // Set pre-selected time
      if (preSelectedTimeSlot) {
        setSelectedTime(preSelectedTimeSlot.startTime)
      }
      
      // Load existing breaks for the date
      loadExistingBreaks()
    }
  }, [visible, preSelectedStaffId, preSelectedTimeSlot, availableStaff])

  // Generate available time slots when staff changes
  useEffect(() => {
    if (selectedStaff) {
      generateAvailableTimeSlots()
    }
  }, [selectedStaff, selectedDate])

  // ============================================
  // COMPUTED VALUES
  // ============================================

  const canManageAllStaff = useMemo(() => {
    return currentUserRole === 'manager' || currentUserRole === 'admin'
  }, [currentUserRole])

  const filteredStaff = useMemo(() => {
    if (canManageAllStaff) {
      return availableStaff
    }
    // Staff can only manage their own breaks
    return availableStaff.filter(staff => staff.id === currentUserId)
  }, [availableStaff, canManageAllStaff, currentUserId])

  const selectedBreakTypeData = useMemo(() => {
    return BREAK_TYPES.find(type => type.value === selectedBreakType) || BREAK_TYPES[0]
  }, [selectedBreakType])

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const resetForm = useCallback(() => {
    setSelectedStaff(null)
    setSelectedTime('')
    setSelectedDuration(30)
    setSelectedBreakType('short')
    setNotes('')
    setIsRecurring(false)
    setRecurringFrequency('none')
    setRecurringEndDate(null)
    setShowCustomDuration(false)
    setCustomDurationText('')
    setShowSuccess(false)
    setShowError(false)
    setErrorMessage('')
    setSuccessMessage('')
  }, [])

  const loadExistingBreaks = useCallback(async () => {
    try {
      const breaks = await BreakService.getBreaksForDate(selectedDate)
      setExistingBreaks(breaks)
    } catch (error) {
      console.error('Failed to load existing breaks:', error)
    }
  }, [selectedDate])

  const generateAvailableTimeSlots = useCallback(async () => {
    if (!selectedStaff) return

    try {
      // Generate 15-minute intervals from 09:00 to 18:00
      const slots: string[] = []
      for (let hour = 9; hour <= 17; hour++) {
        for (let minute = 0; minute < 60; minute += 15) {
          const timeSlot = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
          
          // Check if staff is available at this time
          const isAvailable = await AppointmentService.isStaffAvailable(
            selectedStaff.id,
            selectedDate,
            timeSlot,
            15 // Check 15-minute availability
          )
          
          if (isAvailable) {
            slots.push(timeSlot)
          }
        }
      }
      
      setAvailableTimeSlots(slots)
    } catch (error) {
      console.error('Failed to generate time slots:', error)
      setAvailableTimeSlots([])
    }
  }, [selectedStaff, selectedDate])

  // ============================================
  // EVENT HANDLERS
  // ============================================

  const handleQuickDuration = useCallback((minutes: number, type: 'lunch' | 'short' | 'personal') => {
    setSelectedDuration(minutes)
    setSelectedBreakType(type)
    setShowCustomDuration(false)
  }, [])

  const handleCustomDuration = useCallback(() => {
    const duration = parseInt(customDurationText, 10)
    if (duration > 0 && duration <= 480) { // Max 8 hours
      setSelectedDuration(duration)
      setShowCustomDuration(false)
    } else {
      setErrorMessage('休憩時間は1分から480分の間で入力してください')
      setShowError(true)
    }
  }, [customDurationText])

  const handleStaffSelect = useCallback((staff: BusinessUser) => {
    setSelectedStaff(staff)
    setShowStaffMenu(false)
    // Reset time selection when staff changes
    setSelectedTime('')
  }, [])

  const handleTimeSelect = useCallback((time: string) => {
    setSelectedTime(time)
    setShowTimeMenu(false)
  }, [])

  const handleBreakTypeSelect = useCallback((breakType: 'lunch' | 'short' | 'personal') => {
    setSelectedBreakType(breakType)
    setShowBreakTypeMenu(false)
    
    // Auto-set duration based on break type
    const typeData = BREAK_TYPES.find(t => t.value === breakType)
    if (typeData) {
      setSelectedDuration(typeData.defaultDuration)
    }
  }, [])

  const handleRecurringToggle = useCallback(() => {
    setIsRecurring(!isRecurring)
    if (!isRecurring) {
      // When enabling recurring, set default end date to 1 month from now
      const endDate = new Date(selectedDate)
      endDate.setMonth(endDate.getMonth() + 1)
      setRecurringEndDate(endDate)
    } else {
      setRecurringEndDate(null)
      setRecurringFrequency('none')
    }
  }, [isRecurring, selectedDate])

  const handleRecurringFrequencySelect = useCallback((frequency: string) => {
    setRecurringFrequency(frequency)
    setShowRecurringMenu(false)
  }, [])

  const handleEndDateSelect = useCallback((event: any, date?: Date) => {
    setShowEndDatePicker(false)
    if (date && date >= selectedDate) {
      setRecurringEndDate(date)
    }
  }, [selectedDate])

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = useCallback((): { isValid: boolean; error?: string } => {
    if (!selectedStaff) {
      return { isValid: false, error: 'スタッフを選択してください' }
    }

    if (!selectedTime) {
      return { isValid: false, error: '開始時間を選択してください' }
    }

    if (selectedDuration < 1 || selectedDuration > 480) {
      return { isValid: false, error: '休憩時間は1分から480分の間で設定してください' }
    }

    if (isRecurring && !recurringEndDate) {
      return { isValid: false, error: '繰り返し終了日を設定してください' }
    }

    // Check for conflicts with existing breaks
    const [startHour, startMinute] = selectedTime.split(':').map(Number)
    const startMinutes = startHour * 60 + startMinute
    const endMinutes = startMinutes + selectedDuration

    const hasConflict = existingBreaks.some(existingBreak => {
      if (existingBreak.staffId !== selectedStaff!.id) return false
      
      const [existingHour, existingMinute] = existingBreak.startTime.split(':').map(Number)
      const existingStartMinutes = existingHour * 60 + existingMinute
      const existingEndMinutes = existingStartMinutes + existingBreak.duration

      return (
        (startMinutes < existingEndMinutes && endMinutes > existingStartMinutes)
      )
    })

    if (hasConflict) {
      return { isValid: false, error: '他の休憩時間と重複しています' }
    }

    return { isValid: true }
  }, [selectedStaff, selectedTime, selectedDuration, isRecurring, recurringEndDate, existingBreaks])

  // ============================================
  // FORM SUBMISSION
  // ============================================

  const handleSave = useCallback(async () => {
    const validation = validateForm()
    if (!validation.isValid) {
      setErrorMessage(validation.error!)
      setShowError(true)
      return
    }

    setLoading(true)

    try {
      const breakData: StaffBreakData = {
        salonId: selectedStaff!.salonId,
        staffId: selectedStaff!.id,
        date: selectedDate,
        startTime: selectedTime,
        duration: selectedDuration,
        breakType: selectedBreakType,
        notes: notes || undefined,
        isRecurring,
        recurringPattern: isRecurring ? {
          frequency: recurringFrequency as any,
          endDate: recurringEndDate!,
          daysOfWeek: recurringFrequency === 'weekdays' ? [1, 2, 3, 4, 5] : undefined
        } : undefined,
        createdBy: currentUserId
      }

      if (isRecurring && recurringFrequency !== 'none') {
        // Create recurring breaks
        const result = await BreakService.createRecurringBreak(breakData)
        if (result.success) {
          setSuccessMessage(`繰り返し休憩を設定しました（${result.createdCount}件）`)
          setShowSuccess(true)
          onBreakCreated?.(breakData)
        } else {
          throw new Error(result.error)
        }
      } else {
        // Create single break
        const result = await BreakService.createBreak(breakData)
        if (result.success && result.break) {
          setSuccessMessage('休憩時間を設定しました')
          setShowSuccess(true)
          onBreakCreated?.(result.break)
        } else {
          throw new Error(result.error)
        }
      }

      // Close modal after short delay
      setTimeout(() => {
        onDismiss()
      }, 1500)

    } catch (error) {
      console.error('Break creation error:', error)
      const message = error instanceof Error ? error.message : JAPANESE_TERMS.genericError
      setErrorMessage(message)
      setShowError(true)
    } finally {
      setLoading(false)
    }
  }, [
    validateForm,
    selectedStaff,
    selectedDate,
    selectedTime,
    selectedDuration,
    selectedBreakType,
    notes,
    isRecurring,
    recurringFrequency,
    recurringEndDate,
    currentUserId,
    onBreakCreated,
    onDismiss
  ])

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
        <Card style={styles.card} elevation={SalonXTabletTheme.salon.elevation.modal}>
          {/* Header */}
          <View style={styles.header}>
            <JapaneseText style={styles.title}>休憩時間の設定</JapaneseText>
            <IconButton
              icon="close"
              size={moderateScale(24)}
              onPress={onDismiss}
              disabled={loading}
            />
          </View>

          <Divider />

          <View style={styles.content}>
            {/* Quick Duration Buttons */}
            <View style={styles.section}>
              <JapaneseText style={styles.sectionLabel}>クイック設定</JapaneseText>
              <View style={styles.quickDurations}>
                {QUICK_DURATIONS.map((option) => (
                  <Chip
                    key={option.minutes}
                    selected={selectedDuration === option.minutes}
                    onPress={() => handleQuickDuration(option.minutes, option.type)}
                    style={[
                      styles.durationChip,
                      selectedDuration === option.minutes && styles.selectedChip
                    ]}
                    disabled={loading}
                  >
                    {option.label}
                  </Chip>
                ))}
                <Chip
                  selected={showCustomDuration}
                  onPress={() => setShowCustomDuration(true)}
                  style={[styles.durationChip, { backgroundColor: SalonXTabletTheme.colors.surfaceVariant }]}
                  disabled={loading}
                >
                  カスタム
                </Chip>
              </View>
            </View>

            {/* Custom Duration Input */}
            {showCustomDuration && (
              <View style={styles.section}>
                <TextInput
                  label="カスタム時間（分）"
                  value={customDurationText}
                  onChangeText={setCustomDurationText}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  disabled={loading}
                  right={
                    <TextInput.Icon 
                      icon="check" 
                      onPress={handleCustomDuration}
                    />
                  }
                />
              </View>
            )}

            <Divider style={styles.sectionDivider} />

            {/* Staff Selection */}
            <View style={styles.section}>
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
                {filteredStaff.map((staff) => (
                  <Menu.Item
                    key={staff.id}
                    onPress={() => handleStaffSelect(staff)}
                    title={staff.name}
                    leadingIcon="account-tie"
                  />
                ))}
              </Menu>
            </View>

            {/* Time Selection */}
            <View style={styles.section}>
              <JapaneseText style={styles.sectionLabel}>開始時間</JapaneseText>
              <Menu
                visible={showTimeMenu}
                onDismiss={() => setShowTimeMenu(false)}
                anchor={
                  <TextInput
                    label="時間を選択"
                    value={selectedTime}
                    mode="outlined"
                    style={styles.input}
                    disabled={loading || !selectedStaff || availableTimeSlots.length === 0}
                    editable={false}
                    right={
                      availableTimeSlots.length === 0 && selectedStaff ? (
                        <ActivityIndicator animating={true} size="small" />
                      ) : (
                        <TextInput.Icon 
                          icon="clock-outline" 
                          onPress={() => setShowTimeMenu(true)}
                        />
                      )
                    }
                    onPress={() => availableTimeSlots.length > 0 && setShowTimeMenu(true)}
                  />
                }
              >
                {availableTimeSlots.map((time) => (
                  <Menu.Item
                    key={time}
                    onPress={() => handleTimeSelect(time)}
                    title={time}
                    leadingIcon="clock-outline"
                  />
                ))}
              </Menu>
            </View>

            {/* Break Type Selection */}
            <View style={styles.section}>
              <JapaneseText style={styles.sectionLabel}>休憩タイプ</JapaneseText>
              <Menu
                visible={showBreakTypeMenu}
                onDismiss={() => setShowBreakTypeMenu(false)}
                anchor={
                  <TextInput
                    label="休憩タイプを選択"
                    value={selectedBreakTypeData.label}
                    mode="outlined"
                    style={styles.input}
                    disabled={loading}
                    editable={false}
                    right={
                      <TextInput.Icon 
                        icon={selectedBreakTypeData.icon} 
                        onPress={() => setShowBreakTypeMenu(true)}
                      />
                    }
                    onPress={() => setShowBreakTypeMenu(true)}
                  />
                }
              >
                {BREAK_TYPES.map((type) => (
                  <Menu.Item
                    key={type.value}
                    onPress={() => handleBreakTypeSelect(type.value)}
                    title={type.label}
                    subtitle={type.description}
                    leadingIcon={type.icon}
                  />
                ))}
              </Menu>
            </View>

            {/* Recurring Settings */}
            <View style={styles.section}>
              <View style={styles.recurringToggle}>
                <JapaneseText style={styles.sectionLabel}>繰り返し設定</JapaneseText>
                <Switch
                  value={isRecurring}
                  onValueChange={handleRecurringToggle}
                  disabled={loading}
                />
              </View>
              
              {isRecurring && (
                <View style={styles.recurringOptions}>
                  <Menu
                    visible={showRecurringMenu}
                    onDismiss={() => setShowRecurringMenu(false)}
                    anchor={
                      <TextInput
                        label="繰り返し頻度"
                        value={RECURRING_OPTIONS.find(o => o.value === recurringFrequency)?.label || ''}
                        mode="outlined"
                        style={styles.input}
                        disabled={loading}
                        editable={false}
                        right={
                          <TextInput.Icon 
                            icon="repeat" 
                            onPress={() => setShowRecurringMenu(true)}
                          />
                        }
                        onPress={() => setShowRecurringMenu(true)}
                      />
                    }
                  >
                    {RECURRING_OPTIONS.filter(o => o.value !== 'none').map((option) => (
                      <Menu.Item
                        key={option.value}
                        onPress={() => handleRecurringFrequencySelect(option.value)}
                        title={option.label}
                        leadingIcon="repeat"
                      />
                    ))}
                  </Menu>

                  <TextInput
                    label="終了日"
                    value={recurringEndDate ? formatJapaneseDate(recurringEndDate) : ''}
                    mode="outlined"
                    style={styles.input}
                    disabled={loading}
                    editable={false}
                    right={
                      <TextInput.Icon 
                        icon="calendar" 
                        onPress={() => setShowEndDatePicker(true)}
                      />
                    }
                    onPress={() => setShowEndDatePicker(true)}
                  />
                </View>
              )}
            </View>

            {/* Notes */}
            <View style={styles.section}>
              <JapaneseText style={styles.sectionLabel}>メモ（任意）</JapaneseText>
              <TextInput
                label="休憩に関するメモを入力してください"
                value={notes}
                onChangeText={setNotes}
                mode="outlined"
                multiline
                numberOfLines={2}
                style={styles.notesInput}
                disabled={loading}
              />
            </View>
          </View>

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
              休憩を設定
            </TabletButton>
          </View>
        </Card>

        {/* End Date Picker */}
        {showEndDatePicker && (
          <DateTimePicker
            value={recurringEndDate || new Date()}
            mode="date"
            display="default"
            onChange={handleEndDateSelect}
            minimumDate={selectedDate}
          />
        )}

        {/* Success Snackbar */}
        <Snackbar
          visible={showSuccess}
          onDismiss={() => setShowSuccess(false)}
          duration={3000}
          style={styles.successSnackbar}
        >
          <JapaneseText style={styles.snackbarText}>
            {successMessage}
          </JapaneseText>
        </Snackbar>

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
  card: {
    width: '100%',
    maxWidth: moderateScale(700),
    maxHeight: '90%',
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
  content: {
    maxHeight: moderateScale(500),
    padding: moderateScale(24),
    paddingTop: moderateScale(16)
  },
  section: {
    marginBottom: moderateScale(20)
  },
  sectionLabel: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8)
  },
  sectionDivider: {
    marginVertical: moderateScale(16)
  },
  quickDurations: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8)
  },
  durationChip: {
    marginRight: moderateScale(4),
    marginBottom: moderateScale(4)
  },
  selectedChip: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  input: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16)
  },
  notesInput: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16),
    minHeight: moderateScale(80)
  },
  recurringToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },
  recurringOptions: {
    gap: moderateScale(12)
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
  successSnackbar: {
    backgroundColor: SalonXTabletTheme.colors.success
  },
  errorSnackbar: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  snackbarText: {
    color: SalonXTabletTheme.colors.onError,
    fontSize: moderateScale(14)
  }
})

export default BreakTimeManager