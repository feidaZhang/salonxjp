/**
 * StaffSelectionModal Component
 * 
 * Staff selection modal for POS with appointment integration and session persistence.
 * Designed for Japanese salon workflows with cultural compliance.
 * 
 * Features:
 * - Show all active staff with roles (シニアスタイリスト, スタイリスト, etc.)
 * - Default to staff from selected appointment
 * - Allow staff change after auto-population
 * - Session persistence - staff remains selected across transactions
 * - Clear visual indicators for staff availability
 * - Japanese cultural compliance throughout
 * - Performance optimized for tablet hardware
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
  FlatList,
  ListRenderItem,
  Alert
} from 'react-native'
import {
  Surface,
  Card,
  Badge,
  ActivityIndicator,
  Avatar
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { TabletButton } from '../ui/TabletButton'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'

// ============================================
// TYPES & INTERFACES
// ============================================

export interface StaffMember {
  id: string
  salonId: string
  name: string
  nameKana?: string | null
  role: 'owner' | 'manager' | 'staff'
  isActive: boolean
  isAvailable: boolean
  avatarUrl?: string | null
  capacity?: number | null
  currentBookings?: number
  phone?: string | null
  email?: string
  commission?: number | null
  shift?: {
    start: string
    end: string
  }
  specialties?: string[]
}

export interface StaffSelectionModalProps {
  /** Modal visibility */
  visible: boolean
  
  /** List of all staff members */
  staffList: StaffMember[]
  
  /** Currently selected staff member ID */
  selectedStaffId: string | null
  
  /** Staff member from appointment (for auto-selection) */
  appointmentStaffId?: string | null
  
  /** Callback when staff is selected */
  onStaffSelected: (staff: StaffMember) => void
  
  /** Callback when modal is dismissed */
  onDismiss: () => void
  
  /** Loading state */
  loading?: boolean
  
  /** Disabled state */
  disabled?: boolean
  
  /** Test ID for automation */
  testID?: string
}

// ============================================
// CONSTANTS
// ============================================

const { width: screenWidth, height: screenHeight } = Dimensions.get('window')

const MODAL_WIDTH = Math.min(screenWidth * 0.7, moderateScale(500))
const MODAL_MAX_HEIGHT = screenHeight * 0.8
const ITEM_HEIGHT = moderateScale(80)
const HEADER_HEIGHT = moderateScale(60)

const STAFF_TERMS = {
  selectStaff: 'スタッフ選択',
  noStaffSelected: 'スタッフ未選択',
  available: '対応可能',
  unavailable: '対応不可',
  busy: '対応中',
  owner: 'オーナー',
  manager: 'マネージャー',
  seniorStylist: 'シニアスタイリスト',
  stylist: 'スタイリスト',
  assistant: 'アシスタント',
  capacity: '処理能力',
  currentBookings: '現在の予約',
  select: '選択',
  cancel: 'キャンセル'
} as const

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get display role in Japanese
 */
function getDisplayRole(role: string): string {
  const roleMap: Record<string, string> = {
    owner: STAFF_TERMS.owner,
    manager: STAFF_TERMS.manager,
    staff: STAFF_TERMS.stylist,
    senior_stylist: STAFF_TERMS.seniorStylist,
    assistant: STAFF_TERMS.assistant
  }
  return roleMap[role] || STAFF_TERMS.stylist
}

/**
 * Get availability status display
 */
function getAvailabilityStatus(staff: StaffMember): {
  text: string
  color: string
  backgroundColor: string
} {
  if (!staff.isActive) {
    return {
      text: STAFF_TERMS.unavailable,
      color: '#D32F2F',
      backgroundColor: '#FFEBEE'
    }
  }
  
  if (!staff.isAvailable) {
    return {
      text: STAFF_TERMS.unavailable,
      color: '#D32F2F', 
      backgroundColor: '#FFEBEE'
    }
  }
  
  if (staff.currentBookings && staff.capacity && staff.currentBookings >= staff.capacity) {
    return {
      text: STAFF_TERMS.busy,
      color: '#F57C00',
      backgroundColor: '#FFF8E1'
    }
  }
  
  return {
    text: STAFF_TERMS.available,
    color: '#2E7D32',
    backgroundColor: '#E8F5E8'
  }
}

/**
 * Get capacity display text
 */
function getCapacityDisplay(staff: StaffMember): string {
  if (!staff.capacity) return ''
  const current = staff.currentBookings || 0
  return `${current}/${staff.capacity}`
}

// ============================================
// MAIN COMPONENT
// ============================================

export const StaffSelectionModal: React.FC<StaffSelectionModalProps> = ({
  visible,
  staffList,
  selectedStaffId,
  appointmentStaffId,
  onStaffSelected,
  onDismiss,
  loading = false,
  disabled = false,
  testID = 'staff-selection-modal'
}) => {
  const [tempSelectedStaffId, setTempSelectedStaffId] = useState<string | null>(null)

  // Initialize selection based on appointment staff or current selection
  useEffect(() => {
    if (visible) {
      if (appointmentStaffId && staffList.find(s => s.id === appointmentStaffId)) {
        setTempSelectedStaffId(appointmentStaffId)
      } else if (selectedStaffId) {
        setTempSelectedStaffId(selectedStaffId)
      } else {
        setTempSelectedStaffId(null)
      }
    }
  }, [visible, appointmentStaffId, selectedStaffId, staffList])

  // Filter and sort staff list
  const sortedStaffList = useMemo(() => {
    return [...staffList]
      .filter(staff => staff.isActive)
      .sort((a, b) => {
        // Sort by availability first, then by role, then by name
        if (a.isAvailable !== b.isAvailable) {
          return a.isAvailable ? -1 : 1
        }
        
        const roleOrder: Record<string, number> = {
          owner: 1,
          manager: 2,
          staff: 3
        }
        
        const aOrder = roleOrder[a.role] || 3
        const bOrder = roleOrder[b.role] || 3
        
        if (aOrder !== bOrder) {
          return aOrder - bOrder
        }
        
        return a.name.localeCompare(b.name, 'ja')
      })
  }, [staffList])

  // Handle staff selection
  const handleStaffSelection = useCallback((staff: StaffMember) => {
    if (disabled || !staff.isActive) return
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    setTempSelectedStaffId(staff.id)
  }, [disabled])

  // Handle confirm selection
  const handleConfirmSelection = useCallback(() => {
    if (!tempSelectedStaffId) {
      Alert.alert(
        'エラー',
        'スタッフを選択してください',
        [{ text: 'OK', style: 'default' }]
      )
      return
    }
    
    const selectedStaff = staffList.find(s => s.id === tempSelectedStaffId)
    if (!selectedStaff) {
      Alert.alert(
        'エラー',
        '選択されたスタッフが見つかりません',
        [{ text: 'OK', style: 'default' }]
      )
      return
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    onStaffSelected(selectedStaff)
    onDismiss()
  }, [tempSelectedStaffId, staffList, onStaffSelected, onDismiss])

  // Handle modal close
  const handleClose = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onDismiss()
  }, [onDismiss])

  // Render individual staff item
  const renderStaffItem: ListRenderItem<StaffMember> = useCallback(({ item }) => {
    const isSelected = tempSelectedStaffId === item.id
    const availabilityStatus = getAvailabilityStatus(item)
    const capacityDisplay = getCapacityDisplay(item)
    const canSelect = item.isActive && item.isAvailable
    
    return (
      <TouchableOpacity
        style={[
          styles.staffItem,
          isSelected && styles.staffItemSelected,
          !canSelect && styles.staffItemDisabled
        ]}
        onPress={() => handleStaffSelection(item)}
        disabled={!canSelect}
        activeOpacity={0.7}
        testID={`staff-item-${item.id}`}
      >
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <Avatar.Text
            size={moderateScale(50)}
            label={item.name.charAt(0)}
            style={[
              styles.avatar,
              !canSelect && styles.avatarDisabled
            ]}
            labelStyle={styles.avatarLabel}
          />
          {isSelected && (
            <View style={styles.selectedIndicator}>
              <Text style={styles.selectedIndicatorText}>✓</Text>
            </View>
          )}
        </View>

        {/* Staff Info */}
        <View style={styles.staffInfo}>
          <JapaneseText 
            style={[
              styles.staffName,
              !canSelect && styles.staffNameDisabled
            ]} 
            weight="medium"
            numberOfLines={1}
          >
            {item.name}
          </JapaneseText>
          
          {item.nameKana && (
            <Text style={[
              styles.staffNameKana,
              !canSelect && styles.staffNameDisabled
            ]} numberOfLines={1}>
              {item.nameKana}
            </Text>
          )}
          
          <Text style={[
            styles.staffRole,
            !canSelect && styles.staffRoleDisabled
          ]} numberOfLines={1}>
            {getDisplayRole(item.role)}
          </Text>
          
          {capacityDisplay && (
            <Text style={[
              styles.staffCapacity,
              !canSelect && styles.staffCapacityDisabled
            ]}>
              {STAFF_TERMS.capacity}: {capacityDisplay}
            </Text>
          )}
        </View>

        {/* Availability Badge */}
        <View style={styles.statusContainer}>
          <Badge
            style={[
              styles.statusBadge,
              { backgroundColor: availabilityStatus.backgroundColor }
            ]}
          >
            <Text style={[
              styles.statusText,
              { color: availabilityStatus.color }
            ]}>
              {availabilityStatus.text}
            </Text>
          </Badge>
        </View>
      </TouchableOpacity>
    )
  }, [tempSelectedStaffId, handleStaffSelection])

  // Get key extractor for FlatList
  const keyExtractor = useCallback((item: StaffMember) => item.id, [])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
      statusBarTranslucent
      testID={testID}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={handleClose}
        />
        
        <Surface style={styles.modalContent} elevation={8}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <JapaneseText style={styles.modalTitle} weight="bold">
              {STAFF_TERMS.selectStaff}
            </JapaneseText>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>

          {/* Staff List */}
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={SalonXTabletTheme.colors.primary} />
              <Text style={styles.loadingText}>読み込み中...</Text>
            </View>
          ) : sortedStaffList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                利用可能なスタッフがいません
              </Text>
            </View>
          ) : (
            <FlatList
              data={sortedStaffList}
              renderItem={renderStaffItem}
              keyExtractor={keyExtractor}
              style={styles.staffList}
              showsVerticalScrollIndicator={true}
              getItemLayout={(_, index) => ({
                length: ITEM_HEIGHT,
                offset: ITEM_HEIGHT * index,
                index
              })}
              maxToRenderPerBatch={8}
              windowSize={5}
              removeClippedSubviews={true}
            />
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TabletButton
              size="large"
              variant="outline"
              onPress={handleClose}
              style={styles.cancelButton}
              disabled={disabled}
              fullWidth
            >
              {STAFF_TERMS.cancel}
            </TabletButton>
            
            <TabletButton
              size="large"
              variant="primary"
              onPress={handleConfirmSelection}
              style={styles.selectButton}
              disabled={disabled || !tempSelectedStaffId}
              fullWidth
            >
              {STAFF_TERMS.select}
            </TabletButton>
          </View>
        </Surface>
      </View>
    </Modal>
  )
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0
  },
  
  modalContent: {
    width: MODAL_WIDTH,
    maxHeight: MODAL_MAX_HEIGHT,
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(16),
    overflow: 'hidden'
  },
  
  // Header Styles
  modalHeader: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(24),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline
  },
  
  modalTitle: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurface
  },
  
  closeButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(16),
    backgroundColor: 'rgba(0, 0, 0, 0.1)'
  },
  
  closeButtonText: {
    fontSize: moderateScale(24),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    fontWeight: '300'
  },
  
  // Staff List Styles
  staffList: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  
  staffItem: {
    height: ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(20),
    paddingVertical: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline
  },
  
  staffItemSelected: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  
  staffItemDisabled: {
    opacity: 0.5
  },
  
  // Avatar Styles
  avatarContainer: {
    position: 'relative',
    marginRight: moderateScale(16)
  },
  
  avatar: {
    backgroundColor: SalonXTabletTheme.colors.primary
  },
  
  avatarDisabled: {
    backgroundColor: SalonXTabletTheme.colors.outline
  },
  
  avatarLabel: {
    fontSize: moderateScale(18),
    fontWeight: 'bold'
  },
  
  selectedIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    backgroundColor: SalonXTabletTheme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  selectedIndicatorText: {
    color: SalonXTabletTheme.colors.onPrimary,
    fontSize: moderateScale(12),
    fontWeight: 'bold'
  },
  
  // Staff Info Styles
  staffInfo: {
    flex: 1,
    justifyContent: 'center'
  },
  
  staffName: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(2)
  },
  
  staffNameDisabled: {
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  
  staffNameKana: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(2)
  },
  
  staffRole: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(2)
  },
  
  staffRoleDisabled: {
    color: SalonXTabletTheme.colors.outline
  },
  
  staffCapacity: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  
  staffCapacityDisabled: {
    color: SalonXTabletTheme.colors.outline
  },
  
  // Status Styles
  statusContainer: {
    marginLeft: moderateScale(12)
  },
  
  statusBadge: {
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(12)
  },
  
  statusText: {
    fontSize: moderateScale(10),
    fontWeight: '600'
  },
  
  // Loading and Empty States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(40)
  },
  
  loadingText: {
    marginTop: moderateScale(16),
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(40)
  },
  
  emptyText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  
  // Action Button Styles
  actionButtons: {
    flexDirection: 'row',
    padding: moderateScale(20),
    gap: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  
  cancelButton: {
    flex: 1,
    marginVertical: 0
  },
  
  selectButton: {
    flex: 2,
    marginVertical: 0
  }
})

export default StaffSelectionModal