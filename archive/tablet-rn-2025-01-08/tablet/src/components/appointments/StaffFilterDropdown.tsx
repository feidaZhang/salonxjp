/**
 * StaffFilterDropdown Component
 * 
 * Tablet-optimized staff filtering dropdown for calendar view.
 * Based on epic2-irms-staff-filter.png design specification.
 * 
 * Features:
 * - Dropdown button showing "全てのスタッフ" or count when filtered
 * - Modal/menu with staff selection options
 * - "全て選択" option with checkbox
 * - Individual staff checkboxes with capacity display
 * - Multi-select with visual feedback
 * - Japanese cultural compliance (お客様, professional naming)
 * - iPad-optimized touch targets and animations
 * - Integration with calendar view filtering
 */

import React, { useState, useCallback, useMemo } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
  FlatList,
  ListRenderItem
} from 'react-native'
import {
  Surface,
  Card,
  Checkbox,
  Divider,
  Badge,
  ActivityIndicator
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'
import { TabletButton } from '../ui/TabletButton'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import type { BusinessUser, BusinessStaffSchedule } from '@salonx/shared-types'

// ============================================
// TYPES & INTERFACES
// ============================================

export interface StaffFilterItem {
  staffId: string
  staffName: string
  role: string
  isAvailable: boolean
  capacity?: {
    available: number
    total: number
  }
}

export interface StaffFilterDropdownProps {
  /** List of staff members available for filtering */
  staffList: StaffFilterItem[]
  
  /** Currently selected staff IDs (empty array = all selected) */
  selectedStaffIds: string[]
  
  /** Callback when staff selection changes */
  onSelectionChange: (selectedStaffIds: string[]) => void
  
  /** Loading state */
  loading?: boolean
  
  /** Disabled state */
  disabled?: boolean
  
  /** Show capacity numbers next to staff names */
  showCapacity?: boolean
  
  /** Custom button style */
  buttonStyle?: any
  
  /** Test ID for automation */
  testID?: string
}

interface StaffFilterModalProps {
  visible: boolean
  staffList: StaffFilterItem[]
  selectedStaffIds: string[]
  showCapacity: boolean
  onClose: () => void
  onSelectionChange: (selectedStaffIds: string[]) => void
}

// ============================================
// CONSTANTS
// ============================================

const { width: screenWidth, height: screenHeight } = Dimensions.get('window')

const MODAL_WIDTH = Math.min(screenWidth * 0.6, moderateScale(400))
const MODAL_MAX_HEIGHT = screenHeight * 0.7
const ITEM_HEIGHT = moderateScale(56)
const HEADER_HEIGHT = moderateScale(60)

const FILTER_TERMS = {
  allStaff: '全てのスタッフ',
  filterByStaff: 'スタッフで絞り込み',
  selectAll: '全て選択',
  staffCount: (count: number) => `${count}名選択`,
  available: '利用可能',
  unavailable: '利用不可'
} as const

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get display text for the dropdown button
 */
function getButtonDisplayText(staffList: StaffFilterItem[], selectedStaffIds: string[]): string {
  if (selectedStaffIds.length === 0 || selectedStaffIds.length === staffList.length) {
    return FILTER_TERMS.allStaff
  }
  return FILTER_TERMS.staffCount(selectedStaffIds.length)
}

/**
 * Get capacity display text for staff member
 */
function getCapacityDisplay(capacity?: { available: number; total: number }): string {
  if (!capacity) return ''
  return `${capacity.available}/${capacity.total}`
}

// ============================================
// STAFF FILTER MODAL COMPONENT
// ============================================

const StaffFilterModal: React.FC<StaffFilterModalProps> = ({
  visible,
  staffList,
  selectedStaffIds,
  showCapacity,
  onClose,
  onSelectionChange
}) => {
  // Check if all staff are selected
  const allSelected = useMemo(() => {
    return selectedStaffIds.length === staffList.length
  }, [selectedStaffIds.length, staffList.length])

  // Handle select all toggle
  const handleSelectAll = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    
    if (allSelected) {
      // Deselect all
      onSelectionChange([])
    } else {
      // Select all
      onSelectionChange(staffList.map(staff => staff.staffId))
    }
  }, [allSelected, staffList, onSelectionChange])

  // Handle individual staff selection
  const handleStaffToggle = useCallback((staffId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    
    const isSelected = selectedStaffIds.includes(staffId)
    
    if (isSelected) {
      // Remove from selection
      onSelectionChange(selectedStaffIds.filter(id => id !== staffId))
    } else {
      // Add to selection
      onSelectionChange([...selectedStaffIds, staffId])
    }
  }, [selectedStaffIds, onSelectionChange])

  // Render individual staff item
  const renderStaffItem: ListRenderItem<StaffFilterItem> = useCallback(({ item }) => {
    const isSelected = selectedStaffIds.includes(item.staffId)
    const capacityDisplay = showCapacity ? getCapacityDisplay(item.capacity) : ''
    
    return (
      <TouchableOpacity
        style={[
          styles.staffItem,
          isSelected && styles.staffItemSelected
        ]}
        onPress={() => handleStaffToggle(item.staffId)}
        activeOpacity={0.7}
        testID={`staff-filter-item-${item.staffId}`}
      >
        <View style={styles.checkboxContainer}>
          <Checkbox
            status={isSelected ? 'checked' : 'unchecked'}
            onPress={() => handleStaffToggle(item.staffId)}
            uncheckedColor="#BDBDBD"
            color="#2E7D32"
          />
        </View>
        
        <View style={styles.staffInfo}>
          <Text style={[
            styles.staffName,
            !item.isAvailable && styles.staffNameUnavailable
          ]} numberOfLines={1}>
            {item.staffName}
          </Text>
          <Text style={styles.staffRole} numberOfLines={1}>
            {item.role}
          </Text>
        </View>
        
        {showCapacity && item.capacity && (
          <View style={styles.capacityContainer}>
            <Badge
              style={[
                styles.capacityBadge,
                {
                  backgroundColor: item.capacity.available > 0 ? '#E8F5E8' : '#FFEBEE'
                }
              ]}
            >
              <Text style={[
                styles.capacityText,
                {
                  color: item.capacity.available > 0 ? '#2E7D32' : '#D32F2F'
                }
              ]}>
                {capacityDisplay}
              </Text>
            </Badge>
          </View>
        )}
        
        {!item.isAvailable && (
          <View style={styles.unavailableBadge}>
            <Text style={styles.unavailableText}>
              {FILTER_TERMS.unavailable}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    )
  }, [selectedStaffIds, showCapacity, handleStaffToggle])

  // Handle modal close with haptic feedback
  const handleClose = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onClose()
  }, [onClose])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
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
            <Text style={styles.modalTitle}>
              {FILTER_TERMS.filterByStaff}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>
          
          <Divider />
          
          {/* Select All Option */}
          <TouchableOpacity
            style={[
              styles.selectAllItem,
              allSelected && styles.selectAllItemSelected
            ]}
            onPress={handleSelectAll}
            activeOpacity={0.7}
            testID="staff-filter-select-all"
          >
            <View style={styles.checkboxContainer}>
              <Checkbox
                status={allSelected ? 'checked' : 'unchecked'}
                onPress={handleSelectAll}
                uncheckedColor="#BDBDBD"
                color="#2E7D32"
              />
            </View>
            <Text style={styles.selectAllText}>
              {FILTER_TERMS.selectAll}
            </Text>
          </TouchableOpacity>
          
          <Divider />
          
          {/* Staff List */}
          <FlatList
            data={staffList}
            renderItem={renderStaffItem}
            keyExtractor={(item) => item.staffId}
            style={styles.staffList}
            showsVerticalScrollIndicator={true}
            getItemLayout={(_, index) => ({
              length: ITEM_HEIGHT,
              offset: ITEM_HEIGHT * index,
              index
            })}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
          />
        </Surface>
      </View>
    </Modal>
  )
}

// ============================================
// MAIN COMPONENT
// ============================================

export const StaffFilterDropdown: React.FC<StaffFilterDropdownProps> = ({
  staffList,
  selectedStaffIds,
  onSelectionChange,
  loading = false,
  disabled = false,
  showCapacity = true,
  buttonStyle,
  testID = 'staff-filter-dropdown'
}) => {
  const [modalVisible, _setModalVisible] = useState(false)

  // Get button display text
  const buttonText = useMemo(() => {
    return getButtonDisplayText(staffList, selectedStaffIds)
  }, [staffList, selectedStaffIds])

  // Handle dropdown button press
  const handleButtonPress = useCallback(() => {
    if (disabled || loading) return
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setModalVisible(true)
  }, [disabled, loading])

  // Handle modal close
  const handleModalClose = useCallback(() => {
    setModalVisible(false)
  }, [])

  // Handle selection change from modal
  const handleSelectionChange = useCallback((newSelectedStaffIds: string[]) => {
    onSelectionChange(newSelectedStaffIds)
  }, [onSelectionChange])

  return (
    <>
      {/* Dropdown Button */}
      <TouchableOpacity
        style={[
          styles.dropdownButton,
          disabled && styles.dropdownButtonDisabled,
          buttonStyle
        ]}
        onPress={handleButtonPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        testID={testID}
      >
        <View style={styles.buttonContent}>
          <View style={styles.filterIcon}>
            <Text style={styles.filterIconText}>⚙</Text>
          </View>
          
          <Text style={[
            styles.buttonText,
            disabled && styles.buttonTextDisabled
          ]} numberOfLines={1}>
            {buttonText}
          </Text>
          
          {loading ? (
            <ActivityIndicator size="small" color="#666" style={styles.buttonIndicator} />
          ) : (
            <Text style={[
              styles.dropdownArrow,
              disabled && styles.dropdownArrowDisabled
            ]}>
              ▼
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {/* Filter Modal */}
      <StaffFilterModal
        visible={modalVisible}
        staffList={staffList}
        selectedStaffIds={selectedStaffIds}
        showCapacity={showCapacity}
        onClose={handleModalClose}
        onSelectionChange={handleSelectionChange}
      />
    </>
  )
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  // Dropdown Button Styles
  dropdownButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    minHeight: moderateScale(48),
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowColor: '#000'
  },
  
  dropdownButtonDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
    opacity: 0.6
  },
  
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  
  filterIcon: {
    marginRight: moderateScale(8)
  },
  
  filterIconText: {
    fontSize: moderateScale(16),
    color: '#666'
  },
  
  buttonText: {
    flex: 1,
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: '#333',
    marginRight: moderateScale(8)
  },
  
  buttonTextDisabled: {
    color: '#999'
  },
  
  buttonIndicator: {
    marginLeft: moderateScale(8)
  },
  
  dropdownArrow: {
    fontSize: moderateScale(12),
    color: '#666'
  },
  
  dropdownArrowDisabled: {
    color: '#CCC'
  },
  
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
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(12),
    overflow: 'hidden'
  },
  
  modalHeader: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(20),
    backgroundColor: '#F8F8F8'
  },
  
  modalTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333'
  },
  
  closeButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(16)
  },
  
  closeButtonText: {
    fontSize: moderateScale(24),
    color: '#666',
    fontWeight: '300'
  },
  
  // Select All Styles
  selectAllItem: {
    height: ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    backgroundColor: '#FFFFFF'
  },
  
  selectAllItemSelected: {
    backgroundColor: '#F0F8F0'
  },
  
  selectAllText: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: moderateScale(12)
  },
  
  // Staff List Styles
  staffList: {
    maxHeight: MODAL_MAX_HEIGHT - HEADER_HEIGHT - ITEM_HEIGHT,
    backgroundColor: '#FFFFFF'
  },
  
  staffItem: {
    height: ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0'
  },
  
  staffItemSelected: {
    backgroundColor: '#F0F8F0'
  },
  
  checkboxContainer: {
    marginRight: moderateScale(12)
  },
  
  staffInfo: {
    flex: 1,
    justifyContent: 'center'
  },
  
  staffName: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: '#333',
    marginBottom: moderateScale(2)
  },
  
  staffNameUnavailable: {
    color: '#999'
  },
  
  staffRole: {
    fontSize: moderateScale(12),
    color: '#666'
  },
  
  capacityContainer: {
    marginLeft: moderateScale(8)
  },
  
  capacityBadge: {
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(2),
    borderRadius: moderateScale(12)
  },
  
  capacityText: {
    fontSize: moderateScale(10),
    fontWeight: '600'
  },
  
  unavailableBadge: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(2),
    borderRadius: moderateScale(8),
    marginLeft: moderateScale(8)
  },
  
  unavailableText: {
    fontSize: moderateScale(9),
    color: '#D32F2F',
    fontWeight: '500'
  }
})

export default StaffFilterDropdown