/**
 * Real-time Appointment Notifications Component
 * iPad-optimized with Japanese cultural compliance
 */

import React, { useState, useEffect, useRef } from 'react'
import { View, StyleSheet, Animated, Alert } from 'react-native'
import { Text, Card, Badge, IconButton } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { formatAppointmentTime } from '../../utils/dashboardFormatting'
import { useTabletLayout } from '../../hooks/useTabletLayout'

interface AppointmentNotification {
  id: string
  type: 'new_booking' | 'reminder' | 'check_in' | 'cancellation' | 'running_late'
  customerName: string
  serviceName: string
  scheduledTime: Date
  staffName: string
  message: string
  priority: 'low' | 'medium' | 'high'
  timestamp: Date
  acknowledged: boolean
}

interface RealtimeNotificationsProps {
  salonId: string
  onNotificationAction?: (notificationId: string, action: 'acknowledge' | 'view_details') => void
}

/**
 * Individual notification item component
 */
const NotificationItem: React.FC<{
  notification: AppointmentNotification
  onAcknowledge: () => void
  onViewDetails: () => void
  isCompact: boolean
}> = ({ notification, onAcknowledge, onViewDetails, isCompact }) => {
  const slideAnim = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Animate notification entry
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      })
    ]).start()
  }, [])

  const getPriorityColor = (priority: AppointmentNotification['priority']) => {
    switch (priority) {
      case 'high': return SalonXTabletTheme.colors.error
      case 'medium': return SalonXTabletTheme.colors.tertiary
      case 'low': return SalonXTabletTheme.colors.primary
    }
  }

  const getTypeIcon = (type: AppointmentNotification['type']) => {
    switch (type) {
      case 'new_booking': return 'calendar-plus'
      case 'reminder': return 'bell-ring'
      case 'check_in': return 'account-check'
      case 'cancellation': return 'calendar-remove'
      case 'running_late': return 'clock-alert'
      default: return 'bell'
    }
  }

  const getTypeLabel = (type: AppointmentNotification['type']) => {
    switch (type) {
      case 'new_booking': return '新規予約'
      case 'reminder': return 'リマインダー'
      case 'check_in': return 'チェックイン'
      case 'cancellation': return 'キャンセル'
      case 'running_late': return '遅延'
      default: return '通知'
    }
  }

  const timeInfo = formatAppointmentTime(notification.scheduledTime)

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{
          translateX: slideAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [100, 0]
          })
        }]
      }}
    >
      <Card style={[
        styles.notificationCard,
        {
          borderLeftColor: getPriorityColor(notification.priority),
          borderLeftWidth: moderateScale(4)
        }
      ]}>
        <Card.Content style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <View style={styles.typeSection}>
              <IconButton
                icon={getTypeIcon(notification.type)}
                size={moderateScale(20)}
                iconColor={getPriorityColor(notification.priority)}
                style={styles.typeIcon}
              />
              <Badge 
                style={[styles.typeBadge, { backgroundColor: getPriorityColor(notification.priority) }]}
                size={moderateScale(16)}
              >
                {getTypeLabel(notification.type)}
              </Badge>
            </View>
            
            <JapaneseText style={styles.timestamp}>
              {notification.timestamp.toLocaleTimeString('ja-JP', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </JapaneseText>
          </View>

          <View style={styles.customerInfo}>
            <Text style={styles.customerName}>
              {notification.customerName}
            </Text>
            <JapaneseText style={styles.serviceName}>
              {notification.serviceName}
            </JapaneseText>
          </View>

          <View style={styles.appointmentDetails}>
            <JapaneseText style={styles.detailText}>
              予定時刻: {timeInfo.time} ({timeInfo.period})
            </JapaneseText>
            <JapaneseText style={styles.detailText}>
              担当: {notification.staffName}
            </JapaneseText>
          </View>

          <JapaneseText style={styles.notificationMessage}>
            {notification.message}
          </JapaneseText>

          {!isCompact && (
            <View style={styles.actionButtons}>
              <IconButton
                icon="check"
                size={moderateScale(20)}
                mode="contained"
                onPress={onAcknowledge}
                style={styles.actionButton}
                iconColor={SalonXTabletTheme.colors.onPrimary}
                containerColor={SalonXTabletTheme.colors.primary}
              />
              <IconButton
                icon="eye"
                size={moderateScale(20)}
                mode="outlined"
                onPress={onViewDetails}
                style={styles.actionButton}
              />
            </View>
          )}
        </Card.Content>
      </Card>
    </Animated.View>
  )
}

/**
 * Main real-time notifications component
 */
export const RealtimeNotifications: React.FC<RealtimeNotificationsProps> = ({
  salonId,
  onNotificationAction
}) => {
  const { breakpoints } = useTabletLayout()
  const [notifications, _setNotifications] = useState<AppointmentNotification[]>([])
  const [isExpanded, _setIsExpanded] = useState(false)
  const [unreadCount, _setUnreadCount] = useState(0)

  // Mock notifications for demo (in real app, this would connect to WebSocket/Supabase realtime)
  useEffect(() => {
    const mockNotifications: AppointmentNotification[] = [
      {
        id: 'notif-001',
        type: 'new_booking',
        customerName: '山田 美咲 様',
        serviceName: 'カット + カラー',
        scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        staffName: '佐藤 スタイリスト',
        message: '新しい予約が入りました。確認をお願いします。',
        priority: 'medium',
        timestamp: new Date(),
        acknowledged: false
      },
      {
        id: 'notif-002',
        type: 'reminder',
        customerName: '田中 花子 様',
        serviceName: 'パーマ + トリートメント',
        scheduledTime: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes from now
        staffName: '鈴木 スタイリスト',
        message: '間もなく予約時間です。準備をお願いします。',
        priority: 'high',
        timestamp: new Date(Date.now() - 2 * 60 * 1000),
        acknowledged: false
      },
      {
        id: 'notif-003',
        type: 'running_late',
        customerName: '高橋 太郎 様',
        serviceName: 'カット',
        scheduledTime: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
        staffName: '田中 スタイリスト',
        message: 'お客様より遅れるとの連絡がありました。',
        priority: 'medium',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        acknowledged: false
      }
    ]

    setNotifications(mockNotifications)
    setUnreadCount(mockNotifications.filter(n => !n.acknowledged).length)

    // Simulate real-time updates
    const interval = setInterval(() => {
      if (Math.random() > 0.8) { // 20% chance of new notification
        const newNotification: AppointmentNotification = {
          id: `notif-${Date.now()}`,
          type: Math.random() > 0.5 ? 'new_booking' : 'check_in',
          customerName: '新規 お客様',
          serviceName: 'カット',
          scheduledTime: new Date(Date.now() + Math.random() * 3 * 60 * 60 * 1000),
          staffName: 'スタッフ',
          message: 'リアルタイム通知のテストです。',
          priority: 'low',
          timestamp: new Date(),
          acknowledged: false
        }
        
        setNotifications(prev => [newNotification, ...prev].slice(0, 10)) // Keep only 10 most recent
        setUnreadCount(prev => prev + 1)
      }
    }, 30000) // Check every 30 seconds

    return () => clearInterval(interval)
  }, [salonId])

  const handleAcknowledge = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId 
          ? { ...n, acknowledged: true }
          : n
      )
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
    onNotificationAction?.(notificationId, 'acknowledge')
  }

  const handleViewDetails = (notificationId: string) => {
    onNotificationAction?.(notificationId, 'view_details')
  }

  const handleClearAll = () => {
    Alert.alert(
      '全通知削除',
      'すべての通知を削除してもよろしいですか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          onPress: () => {
            setNotifications([])
            setUnreadCount(0)
          }
        }
      ]
    )
  }

  const unacknowledgedNotifications = notifications.filter(n => !n.acknowledged)
  const displayNotifications = isExpanded ? notifications : unacknowledgedNotifications.slice(0, 3)

  if (notifications.length === 0) {
    return null
  }

  return (
    <View style={styles.container}>
      {/* Notification Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>リアルタイム通知</Text>
          {unreadCount > 0 && (
            <Badge style={styles.unreadBadge}>
              {unreadCount}
            </Badge>
          )}
        </View>
        
        <View style={styles.headerActions}>
          {notifications.length > 3 && (
            <IconButton
              icon={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={moderateScale(20)}
              onPress={() => setIsExpanded(!isExpanded)}
            />
          )}
          
          {notifications.length > 0 && (
            <IconButton
              icon="delete-sweep"
              size={moderateScale(20)}
              onPress={handleClearAll}
              iconColor={SalonXTabletTheme.colors.outline}
            />
          )}
        </View>
      </View>

      {/* Notifications List */}
      <View style={styles.notificationsList}>
        {displayNotifications.map(notification => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onAcknowledge={() => handleAcknowledge(notification.id)}
            onViewDetails={() => handleViewDetails(notification.id)}
            isCompact={breakpoints.isCompact}
          />
        ))}
      </View>

      {/* Show more indicator */}
      {!isExpanded && notifications.length > 3 && (
        <View style={styles.showMoreContainer}>
          <JapaneseText style={styles.showMoreText}>
            他 {notifications.length - 3} 件の通知
          </JapaneseText>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: moderateScale(16)
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(12)
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginRight: moderateScale(8)
  },
  unreadBadge: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  headerActions: {
    flexDirection: 'row'
  },
  notificationsList: {
    gap: moderateScale(8),
    paddingHorizontal: moderateScale(16)
  },
  notificationCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: 2
  },
  notificationContent: {
    paddingVertical: moderateScale(12)
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(8)
  },
  typeSection: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  typeIcon: {
    margin: 0,
    marginRight: moderateScale(8)
  },
  typeBadge: {
    height: moderateScale(20)
  },
  timestamp: {
    fontSize: moderateScale(11),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  customerInfo: {
    marginBottom: moderateScale(8)
  },
  customerName: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(2)
  },
  serviceName: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  appointmentDetails: {
    marginBottom: moderateScale(8)
  },
  detailText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(2)
  },
  notificationMessage: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface,
    lineHeight: moderateScale(20),
    marginBottom: moderateScale(12)
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: moderateScale(8)
  },
  actionButton: {
    margin: 0
  },
  showMoreContainer: {
    alignItems: 'center',
    paddingVertical: moderateScale(8)
  },
  showMoreText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.primary
  }
})

export default RealtimeNotifications