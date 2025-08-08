/**
 * Appointment Details Modal Component for SalonX Tablet
 * 
 * Professional appointment management modal with complete workflow support:
 * - View appointment details with Japanese cultural compliance
 * - Edit appointment information inline
 * - Cancel appointments (managers only)
 * - Integration with POS for completed appointments
 * - Audit trail display for managers
 * - Status management with Japanese terminology
 * 
 * Cultural Compliance:
 * - All customer references use お客様
 * - Prices show 税込 (tax included)
 * - Date formatting follows Japanese standards (YYYY年MM月DD日)
 * - Polite keigo for all UI text
 * - Professional naming conventions throughout
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react'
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
  Chip,
  Button,
  Snackbar,
  ActivityIndicator,
  Divider,
  IconButton,
  Menu,
  Portal,
  List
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
  getErrorMessage,
  getSuccessMessage,
  APPOINTMENT_TERMS
} from '../../utils/culturalCompliance'

// Authentication and permissions
import { useAuth } from '../../contexts/AuthContext'

// Services
import { AppointmentService } from '../../services/AppointmentService'

// Types
import type {
  BusinessAppointment,
  BusinessClient,
  BusinessService,
  BusinessUser,
  BusinessAuditEntry,
  AppointmentStatus,
  AppointmentFormData,
  ServiceSelectionData,
  TimeSlot
} from '@salonx/shared-types'

// Navigation
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'

// ============================================
// INTERFACES & TYPES
// ============================================

export interface AppointmentDetailsModalProps {
  visible: boolean
  onDismiss: () => void
  appointment: BusinessAppointment | null
  onAppointmentUpdated?: (appointment: BusinessAppointment) => void
  onAppointmentCancelled?: (appointmentId: string) => void
  onViewCart?: (appointment: BusinessAppointment) => void
  onCheckout?: (appointment: BusinessAppointment) => void
  availableStaff?: BusinessUser[]
  availableServices?: BusinessService[]
}

interface EditFormData {
  clientId: string
  staffId: string
  serviceIds: string[]
  date: string
  startTime: string
  notes: string
}

type ModalMode = 'view' | 'edit' | 'cancelling'

// ============================================
// MAIN COMPONENT
// ============================================

const AppointmentDetailsModal: React.FC<AppointmentDetailsModalProps> = ({
  visible,
  onDismiss,
  appointment,
  onAppointmentUpdated,
  onAppointmentCancelled,
  onViewCart,
  onCheckout,
  availableStaff = [],
  availableServices = []
}) => {
  // ============================================
  // AUTHENTICATION & PERMISSIONS
  // ============================================
  
  const { isOwnerOrManager, hasRole } = useAuth()

  // ============================================
  // NAVIGATION
  // ============================================

  const navigation = useNavigation<StackNavigationProp<any>>()

  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [mode, _setMode] = useState<ModalMode>('view')
  const [loading, _setLoading] = useState(false)
  const [editFormData, _setEditFormData] = useState<EditFormData | null>(null)
  const [auditTrail, _setAuditTrail] = useState<BusinessAuditEntry[]>([])
  
  // UI state
  const [showDatePicker, _setShowDatePicker] = useState(false)
  const [showStaffMenu, _setShowStaffMenu] = useState(false)
  const [showServiceMenu, _setShowServiceMenu] = useState(false)
  const [showTimeSlotMenu, _setShowTimeSlotMenu] = useState(false)
  const [availableTimeSlots, _setAvailableTimeSlots] = useState<TimeSlot[]>([])
  
  // Feedback state
  const [showError, _setShowError] = useState(false)
  const [errorMessage, _setErrorMessage] = useState('')
  const [showSuccess, _setShowSuccess] = useState(false)
  const [successMessage, _setSuccessMessage] = useState('')

  // ============================================
  // COMPUTED VALUES
  // ============================================

  const canEdit = useMemo(() => {
    if (!appointment) return false
    return appointment.status === 'confirmed' && 
           appointment.hoursUntilAppointment > 1 // At least 1 hour notice
  }, [appointment])

  const canCancel = useMemo(() => {
    if (!appointment) return false
    return isOwnerOrManager() && 
           appointment.status === 'confirmed' && 
           appointment.hoursUntilAppointment > 24 // At least 24 hours notice
  }, [appointment, isOwnerOrManager])

  const canCheckout = useMemo(() => {
    if (!appointment) return false
    return appointment.status === 'completed' && 
           appointment.isToday
  }, [appointment])

  const statusDisplay = useMemo(() => {
    if (!appointment) return ''
    
    const statusMap: Record<AppointmentStatus, string> = {
      confirmed: APPOINTMENT_TERMS.confirmed,
      completed: APPOINTMENT_TERMS.completed,
      cancelled: APPOINTMENT_TERMS.cancelled,
      no_show: APPOINTMENT_TERMS.noShow
    }
    
    return statusMap[appointment.status] || appointment.status
  }, [appointment])

  const bookingSourceDisplay = useMemo(() => {
    if (!appointment) return ''
    return appointment.isWalkIn ? APPOINTMENT_TERMS.walkIn : '直接予約'
  }, [appointment])

  // ============================================
  // EFFECTS
  // ============================================

  // Initialize edit form when switching to edit mode
  useEffect(() => {
    if (mode === 'edit' && appointment && !editFormData) {
      const formData = {
        clientId: appointment.clientId,
        staffId: appointment.staffId,
        serviceIds: appointment.services?.map(s => s.serviceId) || [],
        date: appointment.startTime.toISOString().split('T')[0],
        startTime: appointment.startTime.toTimeString().substr(0, 5),
        notes: appointment.notes || ''
      }
      setEditFormData(formData)
      
      // Load time slots for current staff and date
      if (formData.serviceIds.length > 0) {
        loadAvailableTimeSlotsForEdit(formData.staffId, formData.date)
      }
    }
  }, [mode, appointment, editFormData, loadAvailableTimeSlotsForEdit])

  // Load audit trail for managers
  useEffect(() => {
    if (visible && appointment && isOwnerOrManager()) {
      loadAuditTrail()
    }
  }, [visible, appointment, isOwnerOrManager])

  // Reset state when modal closes
  useEffect(() => {
    if (!visible) {
      setMode('view')
      setEditFormData(null)
      setAuditTrail([])
      setShowError(false)
      setShowSuccess(false)
      setLoading(false)
    }
  }, [visible])

  // ============================================
  // HANDLERS
  // ============================================

  const loadAuditTrail = useCallback(async () => {
    if (!appointment) return
    
    try {
      // Mock audit trail - replace with actual API call
      const mockAuditTrail: BusinessAuditEntry[] = [
        {
          id: '1',
          salonId: appointment.salonId,
          appointmentId: appointment.id,
          action: 'created',
          createdAt: appointment.createdAt,
          createdBy: appointment.createdBy || 'system',
          actionDisplay: '予約作成',
          formattedTimestamp: formatJapaneseDate(appointment.createdAt),
          summary: '予約が作成されました'
        }
      ]
      
      setAuditTrail(mockAuditTrail)
    } catch (error) {
      console.error('Failed to load audit trail:', error)
    }
  }, [appointment])

  const handleEdit = useCallback(() => {
    setMode('edit')
  }, [])

  const handleCancelEdit = useCallback(() => {
    setMode('view')
    setEditFormData(null)
  }, [])

  const handleSaveEdit = useCallback(async () => {
    if (!appointment || !editFormData) return

    try {
      setLoading(true)
      
      const updateData: Partial<AppointmentFormData> = {
        staffId: editFormData.staffId,
        serviceIds: editFormData.serviceIds,
        date: editFormData.date,
        startTime: editFormData.startTime,
        notes: editFormData.notes
      }

      const result = await AppointmentService.updateAppointment(appointment.id, updateData)
      
      if (result.success && result.appointment) {
        setSuccessMessage(getSuccessMessage('update'))
        setShowSuccess(true)
        onAppointmentUpdated?.(result.appointment)
        setMode('view')
        setEditFormData(null)
      } else {
        throw new Error(result.error || 'Update failed')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : getErrorMessage('generic')
      setErrorMessage(message)
      setShowError(true)
    } finally {
      setLoading(false)
    }
  }, [appointment, editFormData, onAppointmentUpdated])

  const handleCancelAppointment = useCallback(() => {
    if (!appointment) return

    Alert.alert(
      '予約のキャンセル',
      `${appointment.client?.formalName || 'お客様'}の予約をキャンセルしますか？\n\n日時: ${appointment.formattedDate} ${appointment.formattedTimeRange}\n\nこの操作は取り消せません。`,
      [
        { text: 'いいえ', style: 'cancel' },
        {
          text: 'キャンセルする',
          style: 'destructive',
          onPress: () => confirmCancelAppointment()
        }
      ]
    )
  }, [appointment])

  const confirmCancelAppointment = useCallback(async () => {
    if (!appointment) return

    try {
      setMode('cancelling')
      setLoading(true)

      const result = await AppointmentService.cancelAppointment(
        appointment.id,
        'キャンセル - 管理者により取り消し'
      )

      if (result.success) {
        setSuccessMessage('予約をキャンセルしました')
        setShowSuccess(true)
        onAppointmentCancelled?.(appointment.id)
        setTimeout(() => onDismiss(), 1500)
      } else {
        throw new Error(result.error || 'Cancellation failed')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : getErrorMessage('generic')
      setErrorMessage(message)
      setShowError(true)
      setMode('view')
    } finally {
      setLoading(false)
    }
  }, [appointment, onAppointmentCancelled, onDismiss])

  const handleViewCart = useCallback(() => {
    if (appointment && onViewCart) {
      onViewCart(appointment)
    }
  }, [appointment, onViewCart])

  const handleCheckout = useCallback(() => {
    if (appointment && onCheckout) {
      onCheckout(appointment)
    }
  }, [appointment, onCheckout])

  const handleViewClient = useCallback(() => {
    if (!appointment?.client) return
    
    // Close current modal first
    onDismiss()
    
    // Navigate to clients screen with client details modal open
    navigation.navigate('Clients', {
      screen: 'ClientManagement',
      params: {
        openClientDetails: appointment.client.id,
        appointmentContext: appointment.id
      }
    })
  }, [appointment, onDismiss, navigation])

  // ============================================
  // EDIT MODE HANDLERS
  // ============================================

  const handleEditFieldChange = useCallback((field: keyof EditFormData, value: string | string[]) => {
    if (!editFormData) return
    
    setEditFormData(prev => prev ? {
      ...prev,
      [field]: value
    } : null)
  }, [editFormData])

  const handleDateSelect = useCallback((event: any, date?: Date) => {
    setShowDatePicker(false)
    if (date && editFormData) {
      const dateString = date.toISOString().split('T')[0]
      handleEditFieldChange('date', dateString)
    }
  }, [editFormData, handleEditFieldChange])

  const handleStaffSelect = useCallback((staff: BusinessUser) => {
    if (editFormData) {
      handleEditFieldChange('staffId', staff.id)
      setShowStaffMenu(false)
      // Load available time slots for new staff
      loadAvailableTimeSlotsForEdit(staff.id, editFormData.date)
    }
  }, [editFormData, handleEditFieldChange])

  const handleServiceToggle = useCallback((service: BusinessService) => {
    if (!editFormData) return
    
    const currentServices = editFormData.serviceIds
    const isSelected = currentServices.includes(service.id)
    
    let newServices: string[]
    if (isSelected) {
      newServices = currentServices.filter(id => id !== service.id)
    } else {
      newServices = [...currentServices, service.id]
    }
    
    handleEditFieldChange('serviceIds', newServices)
  }, [editFormData, handleEditFieldChange])

  const handleTimeSlotSelect = useCallback((timeSlot: TimeSlot) => {
    if (editFormData) {
      handleEditFieldChange('startTime', timeSlot.startTime)
      setShowTimeSlotMenu(false)
    }
  }, [editFormData, handleEditFieldChange])

  const loadAvailableTimeSlotsForEdit = useCallback(async (staffId: string, date: string) => {
    try {
      const selectedDate = new Date(date)
      const services = editFormData?.serviceIds.map(id => 
        availableServices.find(s => s.id === id)
      ).filter(Boolean) as BusinessService[]
      
      if (services.length === 0) return
      
      const totalDuration = services.reduce((sum, service) => sum + service.durationMinutes, 0)
      
      const slots = await AppointmentService.generateAvailableSlots(
        staffId,
        selectedDate,
        totalDuration,
        {
          intervalMinutes: 10,
          excludeBookedSlots: true,
          excludeBreaks: true,
          excludeCurrentAppointment: appointment?.id
        }
      )
      
      setAvailableTimeSlots(slots.filter(slot => slot.isAvailable))
    } catch (error) {
      console.error('Error loading time slots for edit:', error)
      setAvailableTimeSlots([])
    }
  }, [editFormData, availableServices, appointment])

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <Text style={styles.title}>予約詳細</Text>
        {appointment && (
          <Chip
            mode="outlined"
            style={[
              styles.statusChip,
              appointment.status === 'confirmed' && styles.confirmedChip,
              appointment.status === 'completed' && styles.completedChip,
              appointment.status === 'cancelled' && styles.cancelledChip
            ]}
            textStyle={styles.statusChipText}
          >
            {bookingSourceDisplay}
          </Chip>
        )}
      </View>
      <IconButton
        icon="close"
        size={moderateScale(24)}
        onPress={onDismiss}
        disabled={loading}
        style={styles.closeButton}
      />
    </View>
  )

  const renderCustomerInfo = () => {
    if (!appointment?.client) return null

    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>お客様</Text>
        <Card style={styles.infoCard} mode="outlined">
          <Card.Content>
            <View style={styles.customerRow}>
              <IconButton icon="account" size={moderateScale(32)} style={styles.customerIcon} />
              <View style={styles.customerInfo}>
                <JapaneseText style={styles.customerName} weight="bold">
                  {appointment.client.formalName}
                </JapaneseText>
                {appointment.client.phone && (
                  <Text style={styles.customerDetail}>
                    {appointment.client.phone}
                  </Text>
                )}
                {appointment.client.email && (
                  <Text style={styles.customerDetail}>
                    {appointment.client.email}
                  </Text>
                )}
              </View>
              <IconButton
                icon="account-details"
                size={moderateScale(24)}
                onPress={handleViewClient}
                disabled={loading}
                style={styles.viewClientButton}
                iconColor={SalonXTabletTheme.colors.primary}
              />
            </View>
          </Card.Content>
        </Card>
      </View>
    )
  }

  const renderServiceDetails = () => {
    if (!appointment?.services || appointment.services.length === 0) return null

    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>サービス</Text>
        <Card style={styles.infoCard} mode="outlined">
          <Card.Content>
            {appointment.services.map((service, index) => (
              <View key={service.id} style={styles.serviceRow}>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>
                    {service.service?.name || 'サービス'}
                  </Text>
                  <Text style={styles.serviceDetails}>
                    {service.durationMinutes}分 • {service.formattedPrice}
                  </Text>
                </View>
                {index < appointment.services!.length - 1 && (
                  <Divider style={styles.serviceDivider} />
                )}
              </View>
            ))}
            <Divider style={styles.totalDivider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>合計</Text>
              <View style={styles.totalInfo}>
                <Text style={styles.totalDuration}>
                  {appointment.duration}分
                </Text>
                <Text style={styles.totalPrice}>
                  {appointment.formattedTotalPrice}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </View>
    )
  }

  const renderAppointmentInfo = () => {
    if (!appointment) return null

    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>予約情報</Text>
        <Card style={styles.infoCard} mode="outlined">
          <Card.Content>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>担当スタッフ:</Text>
              <Text style={styles.infoValue}>
                {appointment.staff?.name || 'スタッフ'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>日付:</Text>
              <Text style={styles.infoValue}>
                {appointment.formattedDate}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>時間:</Text>
              <Text style={styles.infoValue}>
                {appointment.formattedTimeRange}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>ステータス:</Text>
              <Text style={[
                styles.infoValue,
                appointment.status === 'confirmed' && styles.confirmedStatus,
                appointment.status === 'completed' && styles.completedStatus,
                appointment.status === 'cancelled' && styles.cancelledStatus
              ]}>
                {statusDisplay}
              </Text>
            </View>
            {appointment.notes && (
              <View style={styles.notesSection}>
                <Text style={styles.infoLabel}>メモ:</Text>
                <Text style={styles.notesText}>
                  {appointment.notes}
                </Text>
              </View>
            )}
          </Card.Content>
        </Card>
      </View>
    )
  }

  const renderEditForm = () => {
    if (mode !== 'edit' || !editFormData) return null

    const selectedStaff = availableStaff.find(s => s.id === editFormData.staffId)
    const selectedServices = editFormData.serviceIds.map(id => 
      availableServices.find(s => s.id === id)
    ).filter(Boolean) as BusinessService[]

    return (
      <View style={styles.editFormContainer}>
        {/* Staff Selection */}
        <View style={styles.editSection}>
          <Text style={styles.sectionLabel}>担当スタッフ</Text>
          <Menu
            visible={showStaffMenu}
            onDismiss={() => setShowStaffMenu(false)}
            anchor={
              <TextInput
                label="スタッフを選択"
                value={selectedStaff?.name || ''}
                mode="outlined"
                style={styles.editInput}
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
        </View>

        {/* Service Selection */}
        <View style={styles.editSection}>
          <Text style={styles.sectionLabel}>サービス</Text>
          <View style={styles.serviceEditChips}>
            {availableServices.map((service) => {
              const isSelected = editFormData.serviceIds.includes(service.id)
              return (
                <Chip
                  key={service.id}
                  selected={isSelected}
                  onPress={() => handleServiceToggle(service)}
                  style={[
                    styles.serviceEditChip,
                    isSelected && styles.selectedServiceChip
                  ]}
                  disabled={loading}
                >
                  {service.name} ({service.durationMinutes}分・{formatPrice(service.price, true)})
                </Chip>
              )
            })}
          </View>
          {selectedServices.length > 0 && (
            <Card style={styles.serviceEditSummary} mode="outlined">
              <Card.Content>
                <Text style={styles.serviceEditSummaryText}>
                  合計: {selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0)}分 • 
                  {formatPrice(selectedServices.reduce((sum, s) => sum + s.price, 0), true)}
                </Text>
              </Card.Content>
            </Card>
          )}
        </View>

        {/* Date Selection */}
        <View style={styles.editSection}>
          <Text style={styles.sectionLabel}>日付</Text>
          <TextInput
            label="日付"
            value={formatJapaneseDate(new Date(editFormData.date))}
            mode="outlined"
            style={styles.editInput}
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
        </View>

        {/* Time Selection */}
        {selectedStaff && selectedServices.length > 0 && (
          <View style={styles.editSection}>
            <Text style={styles.sectionLabel}>開始時間</Text>
            <Menu
              visible={showTimeSlotMenu}
              onDismiss={() => setShowTimeSlotMenu(false)}
              anchor={
                <TextInput
                  label="時間を選択"
                  value={editFormData.startTime || ''}
                  mode="outlined"
                  style={styles.editInput}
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
            {availableTimeSlots.length === 0 && selectedStaff && selectedServices.length > 0 && (
              <Text style={styles.noSlotsText}>
                選択した日時に空きがありません
              </Text>
            )}
          </View>
        )}

        {/* Notes */}
        <View style={styles.editSection}>
          <Text style={styles.sectionLabel}>メモ</Text>
          <TextInput
            label="予約に関するメモ（任意）"
            value={editFormData.notes}
            onChangeText={(text) => handleEditFieldChange('notes', text)}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.editNotesInput}
            disabled={loading}
          />
        </View>
      </View>
    )
  }

  const renderAuditTrail = () => {
    if (!isOwnerOrManager() || auditTrail.length === 0) return null

    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>変更履歴</Text>
        <Card style={styles.infoCard} mode="outlined">
          <Card.Content>
            {auditTrail.map((entry, index) => (
              <View key={entry.id}>
                <List.Item
                  title={entry.actionDisplay}
                  description={entry.formattedTimestamp}
                  descriptionStyle={styles.auditDescription}
                  left={(props) => (
                    <List.Icon 
                      {...props} 
                      icon="history" 
                      color={SalonXTabletTheme.colors.onSurfaceVariant}
                    />
                  )}
                />
                {index < auditTrail.length - 1 && (
                  <Divider style={styles.auditDivider} />
                )}
              </View>
            ))}
          </Card.Content>
        </Card>
      </View>
    )
  }

  const renderActionButtons = () => {
    if (mode === 'edit') {
      return (
        <View style={styles.actions}>
          <TabletButton
            variant="secondary"
            onPress={handleCancelEdit}
            disabled={loading}
            style={styles.actionButton}
          >
            キャンセル
          </TabletButton>
          <TabletButton
            variant="primary"
            onPress={handleSaveEdit}
            loading={loading}
            disabled={loading}
            style={styles.actionButton}
          >
            保存
          </TabletButton>
        </View>
      )
    }

    return (
      <View style={styles.actions}>
        {canCancel && (
          <TabletButton
            variant="error"
            onPress={handleCancelAppointment}
            disabled={loading || mode === 'cancelling'}
            style={styles.actionButton}
            icon="cancel"
          >
            キャンセル
          </TabletButton>
        )}
        
        {canCheckout && (
          <TabletButton
            variant="success"
            onPress={handleCheckout}
            disabled={loading}
            style={styles.actionButton}
            icon="credit-card"
          >
            会計
          </TabletButton>
        )}
        
        <TabletButton
          variant="secondary"
          onPress={handleViewCart}
          disabled={loading}
          style={styles.actionButton}
          icon="cart"
        >
          カート確認
        </TabletButton>
        
        {canEdit && (
          <TabletButton
            variant="primary"
            onPress={handleEdit}
            disabled={loading}
            style={styles.actionButton}
            icon="pencil"
          >
            編集
          </TabletButton>
        )}
      </View>
    )
  }

  // ============================================
  // RENDER
  // ============================================

  if (!appointment) {
    return null
  }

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
            {renderHeader()}
            
            <Divider />

            <ScrollView 
              style={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.content}>
                {mode === 'edit' ? (
                  renderEditForm()
                ) : (
                  <>
                    {renderCustomerInfo()}
                    {renderServiceDetails()}
                    {renderAppointmentInfo()}
                    {renderAuditTrail()}
                  </>
                )}
              </View>
            </ScrollView>

            {renderActionButtons()}
          </Card>
        </KeyboardAvoidingView>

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
          duration={2000}
          style={styles.successSnackbar}
        >
          <JapaneseText style={styles.snackbarText}>
            {successMessage}
          </JapaneseText>
        </Snackbar>

        {/* Date Picker Modal */}
        {showDatePicker && editFormData && (
          <DateTimePicker
            value={new Date(editFormData.date)}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateSelect}
            minimumDate={new Date()}
            maximumDate={new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)} // 90 days from now
          />
        )}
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
    maxWidth: moderateScale(700)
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
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12)
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary
  },
  statusChip: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  confirmedChip: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  completedChip: {
    backgroundColor: SalonXTabletTheme.colors.tertiaryContainer
  },
  cancelledChip: {
    backgroundColor: SalonXTabletTheme.colors.errorContainer
  },
  statusChipText: {
    fontSize: moderateScale(12),
    fontWeight: '600'
  },
  closeButton: {
    margin: 0
  },
  scrollContent: {
    flex: 1
  },
  content: {
    padding: moderateScale(24),
    paddingTop: moderateScale(16)
  },
  section: {
    marginBottom: moderateScale(24)
  },
  sectionLabel: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8)
  },
  infoCard: {
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  customerIcon: {
    margin: 0,
    marginRight: moderateScale(12)
  },
  customerInfo: {
    flex: 1
  },
  customerName: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  customerDetail: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(2)
  },
  viewClientButton: {
    margin: 0,
    marginLeft: moderateScale(8)
  },
  serviceRow: {
    paddingVertical: moderateScale(8)
  },
  serviceInfo: {
    gap: moderateScale(4)
  },
  serviceName: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  serviceDetails: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  serviceDivider: {
    marginVertical: moderateScale(8)
  },
  totalDivider: {
    marginVertical: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.outline
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  totalLabel: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  totalInfo: {
    alignItems: 'flex-end'
  },
  totalDuration: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  totalPrice: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(8)
  },
  infoLabel: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    flex: 1
  },
  infoValue: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    flex: 1,
    textAlign: 'right'
  },
  confirmedStatus: {
    color: SalonXTabletTheme.colors.primary
  },
  completedStatus: {
    color: SalonXTabletTheme.colors.tertiary
  },
  cancelledStatus: {
    color: SalonXTabletTheme.colors.error
  },
  notesSection: {
    marginTop: moderateScale(12),
    paddingTop: moderateScale(12),
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outlineVariant
  },
  notesText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface,
    marginTop: moderateScale(4),
    lineHeight: moderateScale(20)
  },
  auditDescription: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  auditDivider: {
    marginLeft: moderateScale(56)
  },
  editFormContainer: {
    gap: moderateScale(24)
  },
  editSection: {
    gap: moderateScale(8)
  },
  editInput: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16)
  },
  editNotesInput: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16),
    minHeight: moderateScale(100)
  },
  serviceEditChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8),
    marginBottom: moderateScale(12)
  },
  serviceEditChip: {
    marginRight: moderateScale(4),
    marginBottom: moderateScale(4)
  },
  selectedServiceChip: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  serviceEditSummary: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  serviceEditSummaryText: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  noSlotsText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    fontStyle: 'italic',
    marginTop: moderateScale(8)
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(12),
    padding: moderateScale(24),
    paddingTop: moderateScale(16)
  },
  actionButton: {
    flex: 1,
    minWidth: moderateScale(120)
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

export default AppointmentDetailsModal