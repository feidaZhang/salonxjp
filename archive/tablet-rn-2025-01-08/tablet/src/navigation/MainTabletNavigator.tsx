/**
 * Main Tablet Navigator for SalonX
 * iPad-optimized navigation with drawer layout
 */

import React from 'react'
import { createDrawerNavigator } from '@react-navigation/drawer'
import { NavigationContainer } from '@react-navigation/native'
import { View, StyleSheet } from 'react-native'
import { Avatar } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'

// Hooks and utilities
import { useTabletLayout } from '../hooks/useTabletLayout'
import { SalonXTabletTheme } from '../theme/tabletTheme'

// Components
import { CustomDrawerContent } from '../components/navigation/CustomDrawerContent'

// Screens (placeholder for now)
import DashboardScreen from '../screens/DashboardScreen'
import AppointmentsScreen from '../screens/AppointmentsScreen'
import ClientsScreen from '../screens/ClientsScreen'
import POSScreen from '../screens/POSScreen'
import InventoryScreen from '../screens/InventoryScreen'
import ReportsScreen from '../screens/ReportsScreen'
import SettingsScreen from '../screens/SettingsScreen'

const Drawer = createDrawerNavigator()

interface MainTabletNavigatorProps {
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
  onLogout: () => void
}

// Mock notifications for demo (in real app this would come from state/API)
const getMockNotifications = () => ({
  appointments: 3, // 3 pending appointments
  inventory: 1, // 1 low stock item
  payments: 0 // 0 pending payments
})

/**
 * Main tablet navigator with responsive drawer
 */
const MainTabletNavigator: React.FC<MainTabletNavigatorProps> = ({ 
  user, 
  salonId,
  salonName,
  onLogout
}) => {
  const { orientation, breakpoints } = useTabletLayout()
  const notifications = getMockNotifications()

  // Configure drawer behavior based on device and orientation
  const drawerType = (orientation === 'landscape' && !breakpoints.isCompact) 
    ? 'permanent' 
    : 'front'
    
  const drawerWidth = breakpoints.sidebarWidth

  return (
    <NavigationContainer>
      <Drawer.Navigator
        screenOptions={{
          drawerType,
          drawerStyle: {
            width: drawerWidth,
            backgroundColor: SalonXTabletTheme.colors.surface
          },
          headerShown: drawerType === 'front',
          headerStyle: {
            backgroundColor: SalonXTabletTheme.colors.primary,
            elevation: 0
          },
          headerTintColor: SalonXTabletTheme.colors.onPrimary,
          headerTitleStyle: {
            fontSize: moderateScale(18),
            fontWeight: '600'
          },
          sceneContainerStyle: {
            backgroundColor: SalonXTabletTheme.colors.background
          },
          // Enhanced header for mobile drawer mode
          ...(drawerType === 'front' && {
            headerRight: () => (
              <View style={styles.headerActions}>
                {(notifications.appointments + notifications.inventory) > 0 && (
                  <View style={styles.headerNotifications}>
                    <Avatar.Icon
                      size={moderateScale(32)}
                      icon="bell"
                      style={styles.notificationIcon}
                    />
                  </View>
                )}
              </View>
            )
          })
        }}
        drawerContent={(props) => (
          <CustomDrawerContent 
            {...props} 
            user={user} 
            salonId={salonId}
            salonName={salonName}
            notifications={notifications}
            onLogout={onLogout}
          />
        )}
      >
        <Drawer.Screen 
          name="Dashboard" 
          component={DashboardScreen}
          options={{
            title: 'ダッシュボード'
          }}
          initialParams={{ salonId }}
        />
        <Drawer.Screen 
          name="Appointments" 
          component={AppointmentsScreen}
          options={{
            title: '予約管理'
          }}
        />
        <Drawer.Screen 
          name="Clients" 
          component={ClientsScreen}
          options={{
            title: 'お客様管理'
          }}
        />
        <Drawer.Screen 
          name="POS" 
          component={POSScreen}
          options={{
            title: 'POS'
          }}
        />
        <Drawer.Screen 
          name="Inventory" 
          component={InventoryScreen}
          options={{
            title: '在庫管理'
          }}
        />
        <Drawer.Screen 
          name="Reports" 
          component={ReportsScreen}
          options={{
            title: 'レポート'
          }}
        />
        <Drawer.Screen 
          name="Settings" 
          component={SettingsScreen}
          options={{
            title: '設定'
          }}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  )
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: moderateScale(16)
  },
  headerNotifications: {
    position: 'relative'
  },
  notificationIcon: {
    backgroundColor: SalonXTabletTheme.colors.secondary
  }
})

export default MainTabletNavigator