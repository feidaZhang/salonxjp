/**
 * Professional Salon Navigation Drawer
 * iPad-optimized with Japanese cultural compliance and responsive design
 */

import React, { useState } from 'react'
import { View, StyleSheet, ScrollView, Alert } from 'react-native'
import { 
  Text, 
  Drawer as PaperDrawer, 
  Avatar, 
  Badge, 
  Divider,
  Switch,
  TouchableRipple
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { useTabletLayout } from '../../hooks/useTabletLayout'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'

interface CustomDrawerContentProps {
  user: {
    id: string
    user_metadata?: {
      name?: string
      role?: string
      avatar_url?: string
    }
  }
  salonId: string
  salonName?: string
  navigation: any
  state: any
  notifications?: {
    appointments: number
    inventory: number
    payments: number
  }
  onLogout: () => void
}

interface NavigationItem {
  name: string
  label: string
  icon: string
  route: string
  badge?: number | undefined
  disabled?: boolean | undefined
  description?: string | undefined
}

/**
 * Staff role badge component
 */
const StaffRoleBadge: React.FC<{ role?: string | undefined }> = ({ role }) => {
  const getRoleInfo = (role?: string) => {
    switch (role?.toLowerCase()) {
      case 'owner':
        return { label: 'オーナー', color: SalonXTabletTheme.colors.primary }
      case 'manager':
        return { label: 'マネージャー', color: SalonXTabletTheme.colors.secondary }
      case 'stylist':
        return { label: 'スタイリスト', color: SalonXTabletTheme.colors.tertiary }
      case 'assistant':
        return { label: 'アシスタント', color: SalonXTabletTheme.colors.outline }
      default:
        return { label: 'スタッフ', color: SalonXTabletTheme.colors.onSurfaceVariant }
    }
  }

  const roleInfo = getRoleInfo(role)
  
  return (
    <Badge 
      style={[styles.roleBadge, { backgroundColor: roleInfo.color }]}
      size={moderateScale(16)}
    >
      {roleInfo.label}
    </Badge>
  )
}

/**
 * Salon branding header component
 */
const SalonHeader: React.FC<{
  user: CustomDrawerContentProps['user']
  salonName?: string | undefined
  isCompact: boolean
}> = ({ user, salonName, isCompact }) => {
  const userName = user.user_metadata?.name || 'スタッフ'
  const userRole = user.user_metadata?.role

  return (
    <View style={[styles.salonHeader, { paddingVertical: isCompact ? moderateScale(16) : moderateScale(24) }]}>
      {/* Salon Logo/Branding */}
      <View style={styles.salonBranding}>
        <Avatar.Icon 
          size={isCompact ? moderateScale(48) : moderateScale(64)} 
          icon="store"
          style={[styles.salonAvatar, { backgroundColor: SalonXTabletTheme.colors.primary }]}
        />
        <View style={styles.salonInfo}>
          <Text style={[styles.salonName, { fontSize: isCompact ? moderateScale(16) : moderateScale(18) }]}>
            {salonName || 'サロン'}
          </Text>
          <JapaneseText style={styles.salonType}>
            美容室 POS システム
          </JapaneseText>
        </View>
      </View>

      <Divider style={styles.sectionDivider} />

      {/* User Info */}
      <View style={styles.userSection}>
        <Avatar.Icon 
          size={isCompact ? moderateScale(40) : moderateScale(48)} 
          icon="account"
          style={styles.userAvatar}
        />
        <View style={styles.userDetails}>
          <View style={styles.userNameRow}>
            <Text style={[styles.userName, { fontSize: isCompact ? moderateScale(14) : moderateScale(16) }]}>
              {userName}
            </Text>
            <StaffRoleBadge role={userRole} />
          </View>
          <JapaneseText style={styles.userStatus}>
            オンライン
          </JapaneseText>
        </View>
      </View>
    </View>
  )
}

/**
 * Navigation menu items configuration
 */
const getNavigationItems = (notifications?: CustomDrawerContentProps['notifications']): NavigationItem[] => [
  {
    name: 'Dashboard',
    label: 'ダッシュボード',
    icon: 'view-dashboard',
    route: 'Dashboard',
    description: '売上・予約状況の確認'
  },
  {
    name: 'Appointments',
    label: '予約管理',
    icon: 'calendar-clock',
    route: 'Appointments',
    badge: notifications?.appointments,
    description: '予約の確認・変更・追加'
  },
  {
    name: 'Clients',
    label: `${JAPANESE_TERMS.customer}管理`,
    icon: 'account-group',
    route: 'Clients',
    description: 'お客様情報の管理'
  },
  {
    name: 'POS',
    label: 'POS レジ',
    icon: 'cash-register',
    route: 'POS',
    description: 'お会計・決済処理'
  },
  {
    name: 'Inventory',
    label: '在庫管理',
    icon: 'package-variant',
    route: 'Inventory',
    badge: notifications?.inventory,
    description: '商品・材料の在庫確認'
  },
  {
    name: 'Reports',
    label: 'レポート',
    icon: 'chart-line',
    route: 'Reports',
    description: '売上分析・統計情報'
  },
  {
    name: 'Settings',
    label: '設定',
    icon: 'cog',
    route: 'Settings',
    description: 'システム設定・環境設定'
  }
]

/**
 * Enhanced drawer menu item component
 */
const DrawerMenuItem: React.FC<{
  item: NavigationItem
  isActive: boolean
  isCompact: boolean
  onPress: () => void
}> = ({ item, isActive, isCompact, onPress }) => {
  return (
    <View style={styles.menuItemContainer}>
      <PaperDrawer.Item
        label={item.label}
        icon={item.icon}
        active={isActive}
        onPress={onPress}
        disabled={item.disabled}
        style={[
          styles.drawerItem,
          isActive && styles.activeDrawerItem,
          item.disabled && styles.disabledDrawerItem
        ]}
        labelStyle={[
          styles.drawerItemLabel,
          { fontSize: isCompact ? moderateScale(12) : moderateScale(14) }
        ]}
        right={() => item.badge ? (
          <Badge 
            style={styles.notificationBadge}
            size={moderateScale(18)}
          >
            {item.badge}
          </Badge>
        ) : null}
      />
      {!isCompact && item.description && (
        <JapaneseText style={styles.itemDescription}>
          {item.description}
        </JapaneseText>
      )}
    </View>
  )
}

/**
 * Quick actions footer component
 */
const DrawerFooter: React.FC<{
  onLogout: () => void
  isCompact: boolean
}> = ({ onLogout, isCompact }) => {
  const [offlineMode, _setOfflineMode] = useState(false)

  const handleLogout = () => {
    Alert.alert(
      'ログアウト確認',
      'ログアウトしてもよろしいですか？',
      [
        {
          text: 'キャンセル',
          style: 'cancel'
        },
        {
          text: 'ログアウト',
          onPress: onLogout,
          style: 'destructive'
        }
      ],
      { cancelable: true }
    )
  }

  return (
    <View style={styles.drawerFooter}>
      <Divider style={styles.sectionDivider} />
      
      {/* Offline Mode Toggle */}
      <TouchableRipple onPress={() => setOfflineMode(!offlineMode)}>
        <View style={styles.offlineToggle}>
          <View style={styles.offlineToggleLeft}>
            <Text style={styles.offlineLabel}>オフラインモード</Text>
            {!isCompact && (
              <JapaneseText style={styles.offlineDescription}>
                ネット接続なしで動作
              </JapaneseText>
            )}
          </View>
          <Switch
            value={offlineMode}
            onValueChange={setOfflineMode}
            color={SalonXTabletTheme.colors.primary}
          />
        </View>
      </TouchableRipple>

      <Divider style={styles.sectionDivider} />

      {/* Logout Button */}
      <PaperDrawer.Item
        label="ログアウト"
        icon="logout"
        onPress={handleLogout}
        style={styles.logoutItem}
        labelStyle={styles.logoutLabel}
      />

      {/* Version Info */}
      {!isCompact && (
        <View style={styles.versionInfo}>
          <JapaneseText style={styles.versionText}>
            SalonX POS v1.0.0
          </JapaneseText>
          <JapaneseText style={styles.buildText}>
            Build 2024.1.15
          </JapaneseText>
        </View>
      )}
    </View>
  )
}

/**
 * Main custom drawer content component
 */
export const CustomDrawerContent: React.FC<CustomDrawerContentProps> = ({
  user,
  salonName,
  navigation,
  state,
  notifications,
  onLogout
}) => {
  const { breakpoints } = useTabletLayout()
  const isCompact = breakpoints.isCompact
  const navigationItems = getNavigationItems(notifications)

  return (
    <View style={styles.drawerContainer}>
      {/* Salon Header */}
      <SalonHeader 
        user={user} 
        salonName={salonName} 
        isCompact={isCompact}
      />

      {/* Navigation Menu */}
      <ScrollView 
        style={styles.menuContainer}
        showsVerticalScrollIndicator={false}
      >
        <PaperDrawer.Section style={styles.menuSection}>
          {navigationItems.map((item, index) => (
            <DrawerMenuItem
              key={item.name}
              item={item}
              isActive={state.index === index}
              isCompact={isCompact}
              onPress={() => navigation.navigate(item.route)}
            />
          ))}
        </PaperDrawer.Section>
      </ScrollView>

      {/* Footer Actions */}
      <DrawerFooter onLogout={onLogout} isCompact={isCompact} />
    </View>
  )
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  salonHeader: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    paddingHorizontal: moderateScale(16)
  },
  salonBranding: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },
  salonAvatar: {
    marginRight: moderateScale(12)
  },
  salonInfo: {
    flex: 1
  },
  salonName: {
    fontWeight: '700',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(2)
  },
  salonType: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  userAvatar: {
    backgroundColor: SalonXTabletTheme.colors.secondary,
    marginRight: moderateScale(12)
  },
  userDetails: {
    flex: 1
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(4)
  },
  userName: {
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginRight: moderateScale(8)
  },
  userStatus: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.primary
  },
  roleBadge: {
    height: moderateScale(20)
  },
  sectionDivider: {
    marginVertical: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.outline
  },
  menuContainer: {
    flex: 1
  },
  menuSection: {
    paddingVertical: moderateScale(8)
  },
  menuItemContainer: {
    marginBottom: moderateScale(4)
  },
  drawerItem: {
    marginHorizontal: moderateScale(8),
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(4)
  },
  activeDrawerItem: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  disabledDrawerItem: {
    opacity: 0.5
  },
  drawerItemLabel: {
    fontWeight: '500'
  },
  itemDescription: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginLeft: moderateScale(56),
    marginTop: moderateScale(-4),
    marginBottom: moderateScale(8)
  },
  notificationBadge: {
    backgroundColor: SalonXTabletTheme.colors.error,
    marginRight: moderateScale(8)
  },
  drawerFooter: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScale(16)
  },
  offlineToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: moderateScale(12)
  },
  offlineToggleLeft: {
    flex: 1
  },
  offlineLabel: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface
  },
  offlineDescription: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginTop: moderateScale(2)
  },
  logoutItem: {
    marginHorizontal: 0,
    borderRadius: moderateScale(8)
  },
  logoutLabel: {
    color: SalonXTabletTheme.colors.error,
    fontWeight: '500'
  },
  versionInfo: {
    alignItems: 'center',
    marginTop: moderateScale(16)
  },
  versionText: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  buildText: {
    fontSize: moderateScale(9),
    color: SalonXTabletTheme.colors.outline,
    marginTop: moderateScale(2)
  }
})

export default CustomDrawerContent