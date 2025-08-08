/**
 * Staff Capacity Widget
 * Real-time staff status and capacity management for Japanese salon operations
 */

import React, { useState, useEffect } from 'react'
import { View, StyleSheet, FlatList } from 'react-native'
import { Text, Card, Avatar, Badge, Chip, IconButton } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import { useTabletLayout } from '../../hooks/useTabletLayout'
import { TabletCard } from '../ui/TabletCard'
import { getDashboardDataService, StaffMember } from '../../services/dashboardDataService'

interface StaffCapacityWidgetProps {
  salonId: string
  onStaffStatusChange?: (staffId: string, newStatus: StaffMember['status']) => void
}

/**
 * Individual staff member status card
 */
const StaffStatusCard: React.FC<{
  staff: StaffMember
  isCompact: boolean
  onStatusChange: (newStatus: StaffMember['status']) => void
}> = ({ staff, isCompact, onStatusChange }) => {
  const getStatusColor = (status: StaffMember['status']) => {
    switch (status) {
      case 'available': return SalonXTabletTheme.colors.primary
      case 'busy': return SalonXTabletTheme.colors.tertiary
      case 'break': return SalonXTabletTheme.colors.warning
      case 'offline': return SalonXTabletTheme.colors.outline
    }
  }

  const getStatusLabel = (status: StaffMember['status']) => {
    switch (status) {
      case 'available': return '空き'
      case 'busy': return '施術中'
      case 'break': return '休憩中'
      case 'offline': return 'オフライン'
    }
  }

  const getRoleLabel = (role: StaffMember['role']) => {
    switch (role) {
      case 'owner': return 'オーナー'
      case 'manager': return 'マネージャー'
      case 'stylist': return 'スタイリスト'
      case 'assistant': return 'アシスタント'
    }
  }

  const getNextAppointmentText = () => {
    if (!staff.nextAppointment) return null
    const now = new Date()
    const next = new Date(staff.nextAppointment)
    const diffMinutes = Math.floor((next.getTime() - now.getTime()) / (1000 * 60))
    
    if (diffMinutes <= 0) return '次の予約: 開始時刻'
    if (diffMinutes < 60) return `次の予約: ${diffMinutes}分後`
    
    const hours = Math.floor(diffMinutes / 60)
    const minutes = diffMinutes % 60
    return `次の予約: ${hours}時間${minutes}分後`
  }

  return (
    <View style={[styles.staffCard, { minHeight: isCompact ? moderateScale(100) : moderateScale(120) }]}>
      <View style={styles.staffHeader}>
        <Avatar.Icon 
          size={isCompact ? moderateScale(40) : moderateScale(48)}
          icon="account"
          style={[styles.staffAvatar, { backgroundColor: getStatusColor(staff.status) }]}
          color={SalonXTabletTheme.colors.onPrimary}
        />
        <View style={styles.staffInfo}>
          <Text style={[styles.staffName, { fontSize: isCompact ? moderateScale(14) : moderateScale(16) }]}>
            {staff.name}
          </Text>
          <View style={styles.staffDetails}>
            <Chip
              mode="outlined"
              style={[styles.roleChip, { backgroundColor: getStatusColor(staff.status) }]}
              textStyle={[styles.roleText, { fontSize: isCompact ? moderateScale(10) : moderateScale(11) }]}
            >
              {getRoleLabel(staff.role)}
            </Chip>
            <Badge 
              style={[styles.statusBadge, { backgroundColor: getStatusColor(staff.status) }]}
              size={isCompact ? moderateScale(16) : moderateScale(18)}
            >
              {getStatusLabel(staff.status)}
            </Badge>
          </View>
        </View>
      </View>

      {/* Current Customer */}
      {staff.currentCustomer && (
        <View style={styles.currentCustomerSection}>
          <JapaneseText style={styles.currentCustomerLabel}>
            現在の{JAPANESE_TERMS.customer}:
          </JapaneseText>
          <Text style={styles.currentCustomerName}>
            {staff.currentCustomer}
          </Text>
        </View>
      )}

      {/* Next Appointment */}
      {!isCompact && getNextAppointmentText() && (
        <JapaneseText style={styles.nextAppointmentText}>
          {getNextAppointmentText()}
        </JapaneseText>
      )}

      {/* Quick Status Change */}
      {!isCompact && staff.status !== 'offline' && (
        <View style={styles.quickActions}>
          {staff.status === 'available' && (
            <IconButton
              icon="coffee"
              size={moderateScale(20)}
              mode="outlined"
              onPress={() => onStatusChange('break')}
              style={styles.quickActionButton}
            />
          )}
          {staff.status === 'break' && (
            <IconButton
              icon="check"
              size={moderateScale(20)}
              mode="contained"
              onPress={() => onStatusChange('available')}
              style={styles.quickActionButton}
            />
          )}
        </View>
      )}
    </View>
  )
}

/**
 * Main staff capacity widget
 */
export const StaffCapacityWidget: React.FC<StaffCapacityWidgetProps> = ({
  salonId: _salonId,
  onStaffStatusChange
}) => {
  const { breakpoints } = useTabletLayout()
  const [staffMembers, _setStaffMembers] = useState<StaffMember[]>([])
  const [, _setIsLoading] = useState(true)
  const dataService = getDashboardDataService()

  // Load staff data
  useEffect(() => {
    const loadStaffData = async () => {
      try {
        const staff = await dataService.getStaffMembers()
        setStaffMembers(staff)
      } catch (error) {
        console.error('Failed to load staff data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadStaffData()
  }, [dataService])

  // Subscribe to staff status changes
  useEffect(() => {
    const unsubscribe = dataService.subscribe('staff_status_changed', (event: any) => {
      setStaffMembers(prev => 
        prev.map(staff => 
          staff.id === event.staffId 
            ? { ...staff, status: event.newStatus }
            : staff
        )
      )
    })

    return unsubscribe
  }, [dataService])

  const handleStatusChange = async (staffId: string, newStatus: StaffMember['status']) => {
    try {
      await dataService.updateStaffStatus(staffId, newStatus)
      onStaffStatusChange?.(staffId, newStatus)
    } catch (error) {
      console.error('Failed to update staff status:', error)
    }
  }

  // Calculate capacity statistics
  const availableStaff = staffMembers.filter(s => s.status === 'available').length
  const busyStaff = staffMembers.filter(s => s.status === 'busy').length
  const onBreakStaff = staffMembers.filter(s => s.status === 'break').length
  const totalActiveStaff = staffMembers.filter(s => s.status !== 'offline').length
  const capacityPercentage = totalActiveStaff > 0 ? (busyStaff / totalActiveStaff) * 100 : 0

  return (
    <TabletCard size="expanded" elevationLevel="medium" style={styles.container}>
      <Card.Content style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>スタッフ状況</Text>
          <View style={styles.capacityIndicator}>
            <Text style={[styles.capacityText, { color: capacityPercentage > 80 ? SalonXTabletTheme.colors.error : SalonXTabletTheme.colors.primary }]}>
              稼働率 {Math.round(capacityPercentage)}%
            </Text>
          </View>
        </View>

        {/* Summary Stats */}
        <View style={styles.summaryStats}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: SalonXTabletTheme.colors.primary }]}>
              {availableStaff}
            </Text>
            <JapaneseText style={styles.statLabel}>空き</JapaneseText>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: SalonXTabletTheme.colors.tertiary }]}>
              {busyStaff}
            </Text>
            <JapaneseText style={styles.statLabel}>施術中</JapaneseText>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: SalonXTabletTheme.colors.warning }]}>
              {onBreakStaff}
            </Text>
            <JapaneseText style={styles.statLabel}>休憩中</JapaneseText>
          </View>
        </View>

        {/* Staff List */}
        <FlatList
          data={staffMembers}
          keyExtractor={(item: StaffMember) => item.id}
          renderItem={({ item }: { item: StaffMember }) => (
            <StaffStatusCard
              staff={item}
              isCompact={breakpoints.isCompact}
              onStatusChange={(newStatus) => handleStatusChange(item.id, newStatus)}
            />
          )}
          showsVerticalScrollIndicator={false}
          scrollEnabled={staffMembers.length > 3}
          style={styles.staffList}
          contentContainerStyle={styles.staffListContent}
        />
      </Card.Content>
    </TabletCard>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: moderateScale(8)
  },
  content: {
    paddingVertical: moderateScale(16)
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  capacityIndicator: {
    alignItems: 'flex-end'
  },
  capacityText: {
    fontSize: moderateScale(14),
    fontWeight: '500'
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: moderateScale(20),
    paddingVertical: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(12)
  },
  statItem: {
    alignItems: 'center'
  },
  statNumber: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    marginBottom: moderateScale(4)
  },
  statLabel: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  staffList: {
    maxHeight: moderateScale(400)
  },
  staffListContent: {
    gap: moderateScale(12)
  },
  staffCard: {
    padding: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: SalonXTabletTheme.colors.outline
  },
  staffHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8)
  },
  staffAvatar: {
    marginRight: moderateScale(12)
  },
  staffInfo: {
    flex: 1
  },
  staffName: {
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  staffDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8)
  },
  roleChip: {
    height: moderateScale(24)
  },
  roleText: {
    color: SalonXTabletTheme.colors.onPrimary
  },
  statusBadge: {
    height: moderateScale(20)
  },
  currentCustomerSection: {
    marginVertical: moderateScale(6)
  },
  currentCustomerLabel: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(2)
  },
  currentCustomerName: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface
  },
  nextAppointmentText: {
    fontSize: moderateScale(11),
    color: SalonXTabletTheme.colors.primary,
    marginTop: moderateScale(4)
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: moderateScale(8)
  },
  quickActionButton: {
    margin: 0
  }
})

export default StaffCapacityWidget