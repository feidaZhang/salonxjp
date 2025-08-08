/**
 * Dashboard Quick Actions Component
 * iPad-optimized touch targets with Japanese salon workflows
 */

import React, { useMemo } from 'react'
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { Text, Avatar, Badge } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import { useTabletLayout } from '../../hooks/useTabletLayout'
import { TabletCard } from '../ui/TabletCard'

interface QuickActionItem {
  id: string
  title: string
  icon: string
  color: keyof typeof SalonXTabletTheme.colors
  description?: string
  badge?: number
  onPress: () => void
  disabled?: boolean
}

interface QuickActionsProps {
  onNavigate: (screenName: string) => void
  pendingCounts?: {
    appointments: number
    checkIns: number
    inventory: number
    payments: number
  }
}

/**
 * Individual quick action button component
 */
const QuickActionButton: React.FC<{
  action: QuickActionItem
  isCompact: boolean
  style?: any
}> = ({ action, isCompact, style }) => {
  const buttonSize = useMemo(() => {
    return isCompact ? moderateScale(72) : moderateScale(88)
  }, [isCompact])

  const iconSize = useMemo(() => {
    return isCompact ? moderateScale(28) : moderateScale(32)
  }, [isCompact])

  return (
    <TouchableOpacity
      style={[styles.actionButton, { width: buttonSize, height: buttonSize }, style]}
      onPress={action.onPress}
      disabled={action.disabled}
      activeOpacity={0.7}
    >
      <View style={[
        styles.actionIconContainer,
        {
          backgroundColor: SalonXTabletTheme.colors[action.color],
          opacity: action.disabled ? 0.5 : 1
        }
      ]}>
        <Avatar.Icon
          size={iconSize}
          icon={action.icon}
          style={{
            backgroundColor: 'transparent'
          }}
          color={SalonXTabletTheme.colors.onPrimary}
        />
        {action.badge && action.badge > 0 && (
          <Badge style={styles.actionBadge}>
            {action.badge > 99 ? '99+' : action.badge}
          </Badge>
        )}
      </View>
      <JapaneseText style={[
        styles.actionTitle,
        { fontSize: isCompact ? moderateScale(11) : moderateScale(12) }
      ]}>
        {action.title}
      </JapaneseText>
      {!isCompact && action.description && (
        <JapaneseText style={styles.actionDescription}>
          {action.description}
        </JapaneseText>
      )}
    </TouchableOpacity>
  )
}

/**
 * Main quick actions component
 */
export const QuickActions: React.FC<QuickActionsProps> = ({
  onNavigate,
  pendingCounts = {
    appointments: 0,
    checkIns: 0,
    inventory: 0,
    payments: 0
  }
}) => {
  const { orientation, breakpoints } = useTabletLayout()
  const isCompact = breakpoints.isCompact

  // Quick actions configuration
  const quickActions: QuickActionItem[] = useMemo(() => [
    {
      id: 'new-appointment',
      title: '新規予約',
      icon: 'calendar-plus',
      color: 'primary',
      description: '予約を追加',
      onPress: () => {
        Alert.alert(
          '新規予約',
          '予約画面に移動しますか？',
          [
            { text: 'キャンセル', style: 'cancel' },
            { text: '移動', onPress: () => onNavigate('Appointments') }
          ]
        )
      }
    },
    {
      id: 'check-in',
      title: 'チェックイン',
      icon: 'account-check',
      color: 'secondary',
      description: `${JAPANESE_TERMS.customer}到着`,
      badge: pendingCounts.checkIns,
      onPress: () => {
        // In real app: handle check-in flow
        Alert.alert(
          'チェックイン',
          `${JAPANESE_TERMS.customer}のチェックインを処理します`,
          [
            { text: 'キャンセル', style: 'cancel' },
            { text: '処理', onPress: () => console.log('Check-in processed') }
          ]
        )
      }
    },
    {
      id: 'pos-register',
      title: 'POS レジ',
      icon: 'cash-register',
      color: 'tertiary',
      description: 'お会計処理',
      badge: pendingCounts.payments,
      onPress: () => onNavigate('POS')
    },
    {
      id: 'client-search',
      title: `${JAPANESE_TERMS.customer}検索`,
      icon: 'account-search',
      color: 'success',
      description: '情報検索',
      onPress: () => onNavigate('Clients')
    },
    {
      id: 'inventory-check',
      title: '在庫確認',
      icon: 'package-variant',
      color: 'warning',
      description: '在庫状況',
      badge: pendingCounts.inventory,
      onPress: () => onNavigate('Inventory')
    },
    {
      id: 'staff-break',
      title: '休憩開始',
      icon: 'coffee',
      color: 'outline',
      description: 'ステータス変更',
      onPress: () => {
        Alert.alert(
          '休憩開始',
          '休憩モードに切り替えますか？',
          [
            { text: 'キャンセル', style: 'cancel' },
            {
              text: '開始',
              onPress: () => {
                // In real app: update staff status
                console.log('Break started')
                Alert.alert('休憩モード', '休憩を開始しました')
              }
            }
          ]
        )
      }
    }
  ], [onNavigate, pendingCounts])

  // Group actions based on orientation and screen size
  const actionGroups = useMemo(() => {
    if (orientation === 'landscape' && !isCompact) {
      // Landscape: 3 columns, 2 rows
      const primaryActions = quickActions.slice(0, 3)
      const secondaryActions = quickActions.slice(3, 6)
      return { primaryActions, secondaryActions }
    } else {
      // Portrait: 2 columns, 3 rows
      const primaryActions = quickActions.slice(0, 4)
      const secondaryActions = quickActions.slice(4, 6)
      return { primaryActions, secondaryActions }
    }
  }, [quickActions, orientation, isCompact])

  const gridStyle = useMemo(() => ({
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'space-between',
    gap: moderateScale(12)
  }), [])

  return (
    <TabletCard size="expanded" elevationLevel="low" style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>クイックアクション</Text>
        <JapaneseText style={styles.headerSubtitle}>
          よく使う機能への素早いアクセス
        </JapaneseText>
      </View>

      {/* Primary Actions Grid */}
      <View style={[gridStyle, styles.primaryActions]}>
        {actionGroups.primaryActions.map((action, index) => (
          <QuickActionButton
            key={action.id}
            action={action}
            isCompact={isCompact}
            style={{
              flex: orientation === 'landscape' && !isCompact
                ? index < 3 ? 0.32 : 0.48  // 3 per row in landscape, 2 per row in portrait sections
                : 0.48  // 2 per row in portrait
            }}
          />
        ))}
      </View>

      {/* Secondary Actions Grid */}
      {actionGroups.secondaryActions.length > 0 && (
        <View style={[gridStyle, styles.secondaryActions]}>
          {actionGroups.secondaryActions.map((action) => (
            <QuickActionButton
              key={action.id}
              action={action}
              isCompact={isCompact}
              style={{
                flex: 0.48
              }}
            />
          ))}
        </View>
      )}

      {/* Emergency/Priority Actions */}
      <View style={styles.emergencyActions}>
        <TouchableOpacity
          style={styles.emergencyButton}
          onPress={() => {
            Alert.alert(
              '緊急連絡',
              '緊急時の連絡先に電話をかけますか？',
              [
                { text: 'キャンセル', style: 'cancel' },
                { text: '電話', onPress: () => console.log('Emergency call') }
              ]
            )
          }}
        >
          <Avatar.Icon
            size={moderateScale(24)}
            icon="phone"
            style={{ backgroundColor: SalonXTabletTheme.colors.error }}
            color={SalonXTabletTheme.colors.onError}
          />
          <JapaneseText style={styles.emergencyText}>緊急連絡</JapaneseText>
        </TouchableOpacity>
      </View>
    </TabletCard>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: moderateScale(16)
  },
  header: {
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(20),
    paddingBottom: moderateScale(16)
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  headerSubtitle: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  primaryActions: {
    paddingHorizontal: moderateScale(20),
    marginBottom: moderateScale(16)
  },
  secondaryActions: {
    paddingHorizontal: moderateScale(20),
    marginBottom: moderateScale(16)
  },
  actionButton: {
    alignItems: 'center',
    paddingVertical: moderateScale(8)
  },
  actionIconContainer: {
    position: 'relative',
    borderRadius: moderateScale(24),
    marginBottom: moderateScale(8),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  actionBadge: {
    position: 'absolute',
    top: moderateScale(-4),
    right: moderateScale(-4),
    backgroundColor: SalonXTabletTheme.colors.error,
    minWidth: moderateScale(18),
    height: moderateScale(18)
  },
  actionTitle: {
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface,
    textAlign: 'center',
    marginBottom: moderateScale(2)
  },
  actionDescription: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  emergencyActions: {
    paddingHorizontal: moderateScale(20),
    paddingBottom: moderateScale(20),
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outlineVariant,
    paddingTop: moderateScale(16)
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.errorContainer
  },
  emergencyText: {
    marginLeft: moderateScale(8),
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onErrorContainer
  }
})

export default QuickActions