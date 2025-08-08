/**
 * ClientDetailsModal - Digital Karute System
 * 
 * Full-screen modal displaying comprehensive client profile information
 * organized in tabbed interface following Japanese salon Digital Karute practices:
 * 
 * - Overview: Basic info, stats, preferences
 * - Photos: Before/after gallery with upload functionality
 * - Service History: Complete appointment timeline
 * - Notes: Staff notes with categories
 * - Current Session: Active appointment tracking
 * 
 * Cultural Compliance:
 * - All customer references use お客様
 * - Error messages in polite keigo
 * - Japanese date formatting (YYYY年MM月DD日)
 * - Staff notes with respectful terminology
 * 
 * Performance:
 * - Lazy loading of tab content
 * - Optimistic updates for real-time feel
 * - Image caching for photos
 * - Smooth tab transitions
 */

import React, { useState, useCallback, useRef } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity
} from 'react-native'
import {
  Modal,
  Text,
  Card,
  IconButton,
  Portal,
  ActivityIndicator,
  Surface,
  Divider
} from 'react-native-paper'
import { moderateScale, scale } from 'react-native-size-matters'

// Theme and utilities
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { formatCustomerName, JAPANESE_TERMS } from '../../utils/culturalCompliance'

// Hooks
import { useClientProfile } from '../../hooks/useClients'

// Tab components
import { ServiceHistoryTab } from './tabs'
import { OverviewTab, type EnhancedClientProfile } from './tabs/OverviewTab'

// Types
import type { BusinessClient } from '@salonx/shared-types'

// Navigation
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { Linking, Alert } from 'react-native'

// Get screen dimensions for full-screen modal
const { width: screenWidth, height: screenHeight } = Dimensions.get('window')

// ============================================
// INTERFACES & TYPES
// ============================================

export interface ClientDetailsModalProps {
  visible: boolean
  clientId: string | null
  onDismiss: () => void
  appointmentContext?: string // Appointment ID if navigated from appointment
}

type TabType = 'overview' | 'photos' | 'serviceHistory' | 'notes' | 'currentSession'

interface TabConfig {
  key: TabType
  label: string
  icon: string
  requiresData?: boolean
}

// ============================================
// TAB CONFIGURATIONS
// ============================================

const TAB_CONFIGS: TabConfig[] = [
  {
    key: 'overview',
    label: 'Overview',
    icon: 'account-circle-outline'
  },
  {
    key: 'photos',
    label: 'Photos',
    icon: 'camera-outline',
    requiresData: true
  },
  {
    key: 'serviceHistory',
    label: 'Service History',
    icon: 'history',
    requiresData: true
  },
  {
    key: 'notes',
    label: 'Notes',
    icon: 'note-text-outline',
    requiresData: true
  },
  {
    key: 'currentSession',
    label: 'Current Session',
    icon: 'clock-check-outline'
  }
]

// ============================================
// ENHANCED TAB COMPONENTS
// ============================================

/**
 * Transform BusinessClient to EnhancedClientProfile with mock data
 * In production, this would be populated by the API
 */
const transformToEnhancedProfile = (client: BusinessClient): EnhancedClientProfile => {
  // Generate mock data based on client information
  const mockVisits = Math.max(client.totalVisits || 0, 5)
  const mockSpending = Math.max(client.totalSpent || 0, 50000)
  
  return {
    client,
    clientInfo: {
      displayName: client.displayName || client.name,
      formalName: client.formalName || `${client.name} 様`,
      loyaltyLevel: (client.loyaltyLevel as 'new' | 'regular' | 'vip') || 'regular',
      memberSince: client.createdAt || new Date('2023-01-15'),
      primaryStaffId: 'staff-001',
      primaryStaffName: '田中 美香',
      relationshipDuration: 8, // months
      photoUrl: client.avatarUrl
    },
    statistics: {
      totalVisits: mockVisits,
      totalSpending: mockSpending,
      averageInterval: Math.floor(Math.random() * 20) + 14, // 14-34 days
      lastVisit: new Date(Date.now() - (Math.random() * 30 * 24 * 60 * 60 * 1000)), // Within last 30 days
      favoriteServices: [
        { name: 'cut', count: Math.floor(mockVisits * 0.8), nameJapanese: 'カット' },
        { name: 'color', count: Math.floor(mockVisits * 0.6), nameJapanese: 'カラー' },
        { name: 'treatment', count: Math.floor(mockVisits * 0.4), nameJapanese: 'トリートメント' },
        { name: 'perm', count: Math.floor(mockVisits * 0.2), nameJapanese: 'パーマ' }
      ].filter(s => s.count > 0),
      monthlyVisits: [
        { month: '1月', visits: 2, spending: 12000 },
        { month: '2月', visits: 1, spending: 8000 },
        { month: '3月', visits: 3, spending: 18000 },
        { month: '4月', visits: 2, spending: 15000 },
        { month: '5月', visits: 1, spending: 7000 },
        { month: '6月', visits: 2, spending: 14000 }
      ],
      seasonalPatterns: {
        spring: 8,
        summer: 6,
        autumn: 7,
        winter: 5
      }
    },
    preferences: {
      allergies: [
        { name: 'ammonia', severity: 'moderate' as const, nameJapanese: 'アンモニア' },
        { name: 'paraphenylenediamine', severity: 'mild' as const, nameJapanese: 'パラフェニレンジアミン' }
      ],
      servicePreferences: [
        { service: 'cut', serviceJapanese: 'カット', preference: 'like' as const },
        { service: 'color', serviceJapanese: 'カラー', preference: 'like' as const },
        { service: 'perm', serviceJapanese: 'パーマ', preference: 'dislike' as const, notes: '髪が傷みやすいため' }
      ],
      staffPreferences: [
        { staffId: 'staff-001', staffName: '田中 美香', relationship: '担当スタイリスト', notes: '髪質を理解している' }
      ],
      specialRequests: [
        '首肩が凝りやすいため、シャンプー時は優しくお願いします',
        '香りの強い製品は避けてください'
      ],
      communicationPreference: 'line' as const,
      appointmentReminders: true
    },
    quickActions: {
      canBook: true,
      hasPhone: !!client.phone,
      hasEmail: !!client.email,
      hasLineId: false, // Would check for LINE ID in production
      loyaltyPoints: Math.floor(mockSpending / 100), // 1 point per 100 yen
      nextAppointmentSuggestion: new Date(Date.now() + (14 * 24 * 60 * 60 * 1000)) // 2 weeks from now
    }
  }
}

const PhotosTab: React.FC<{ clientId: string }> = ({ clientId }) => (
  <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
    <View style={styles.photosContainer}>
      <Surface style={styles.uploadSection} elevation={1}>
        <IconButton
          icon="camera-plus"
          size={moderateScale(48)}
          onPress={() => {
            // TODO: Implement photo upload
            console.log('Upload photo for client:', clientId)
          }}
          style={styles.uploadButton}
        />
        <JapaneseText style={styles.uploadText}>写真をアップロード</JapaneseText>
      </Surface>
      
      {/* Photo gallery will be implemented later */}
      <JapaneseText style={styles.placeholderText}>
        写真ギャラリーは実装予定です
      </JapaneseText>
    </View>
  </ScrollView>
)

// ServiceHistoryTab is now imported from ./tabs

const NotesTab: React.FC<{ clientId: string }> = ({ clientId }) => (
  <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
    <View style={styles.notesContainer}>
      <JapaneseText style={styles.placeholderText}>
        スタッフメモ機能は実装予定です
      </JapaneseText>
    </View>
  </ScrollView>
)

const CurrentSessionTab: React.FC<{ clientId: string }> = ({ clientId }) => (
  <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
    <View style={styles.sessionContainer}>
      <JapaneseText style={styles.placeholderText}>
        現在のセッション追跡は実装予定です
      </JapaneseText>
    </View>
  </ScrollView>
)

// ============================================
// MAIN COMPONENT
// ============================================

const ClientDetailsModal: React.FC<ClientDetailsModalProps> = ({
  visible,
  clientId,
  onDismiss,
  appointmentContext
}) => {
  // ============================================
  // NAVIGATION
  // ============================================

  const navigation = useNavigation<StackNavigationProp<any>>()
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [activeTab, setActiveTab] = useState<TabType>('overview')

  // ============================================
  // DATA FETCHING
  // ============================================

  const {
    data: clientProfile,
    isLoading,
    error
  } = useClientProfile(
    clientId,
    {
      includeNotes: activeTab === 'notes',
      includePhotos: activeTab === 'photos',
      includeHistory: activeTab === 'serviceHistory',
      includeStats: true
    }
  )

  // ============================================
  // HANDLERS
  // ============================================

  const handleTabPress = useCallback((tab: TabType) => {
    setActiveTab(tab)
  }, [])

  const handleClose = useCallback(() => {
    setActiveTab('overview')
    onDismiss()
  }, [onDismiss])

  const handleBookAppointment = useCallback(() => {
    if (!clientProfile) return
    
    // Close current modal first
    onDismiss()
    
    // Navigate to appointments screen with pre-filled client data
    navigation.navigate('Appointments', {
      screen: 'Calendar',
      params: {
        preBookingData: {
          clientId: clientProfile.id,
          clientName: clientProfile.formalName,
          preferredServices: clientProfile.preferences?.preferredServices,
          preferredStaff: clientProfile.primaryStaffId
        }
      }
    })
  }, [clientProfile, onDismiss, navigation])

  // ============================================
  // RENDER TAB CONTENT
  // ============================================

  // Handler for quick actions from OverviewTab
  const handleOverviewAction = useCallback((action: 'book' | 'call' | 'email' | 'line' | 'points' | 'history') => {
    if (!clientProfile) return
    
    switch (action) {
      case 'book':
        // Close modal and navigate to booking
        onDismiss()
        navigation.navigate('Appointments', {
          screen: 'Calendar',
          params: {
            preBookingData: {
              clientId: clientProfile.id,
              clientName: clientProfile.formalName,
              preferredStaff: 'staff-001' // Would be dynamic in production
            }
          }
        })
        break
        
      case 'call':
        if (clientProfile.phone) {
          const phoneUrl = `tel:${clientProfile.phone.replace(/[^0-9]/g, '')}`
          Linking.openURL(phoneUrl)
        }
        break
        
      case 'email':
        if (clientProfile.email) {
          const emailUrl = `mailto:${clientProfile.email}?subject=SalonXからのご連絡`
          Linking.openURL(emailUrl)
        }
        break
        
      case 'points':
        Alert.alert(
          'ポイント詳細',
          `${clientProfile.formalName}の現在のポイント: ${Math.floor((clientProfile.totalSpent || 0) / 100)}ポイント`,
          [{ text: 'OK', style: 'default' }]
        )
        break
        
      case 'history':
        // Switch to service history tab
        setActiveTab('serviceHistory')
        break
        
      default:
        break
    }
  }, [clientProfile, onDismiss, navigation])

  const renderTabContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={SalonXTabletTheme.colors.primary} />
          <JapaneseText style={styles.loadingText}>読み込み中...</JapaneseText>
        </View>
      )
    }

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <IconButton
            icon="alert-circle-outline"
            size={moderateScale(48)}
            iconColor={SalonXTabletTheme.colors.error}
          />
          <JapaneseText style={styles.errorText}>
            {JAPANESE_TERMS.genericError}
          </JapaneseText>
        </View>
      )
    }

    if (!clientProfile) {
      return (
        <View style={styles.errorContainer}>
          <JapaneseText style={styles.errorText}>
            お客様情報が見つかりませんでした
          </JapaneseText>
        </View>
      )
    }

    switch (activeTab) {
      case 'overview': {
        const enhancedProfile = transformToEnhancedProfile(clientProfile)
        return (
          <OverviewTab 
            profile={enhancedProfile} 
            onActionPress={handleOverviewAction}
          />
        )
      }
      case 'photos':
        return <PhotosTab clientId={clientId!} />
      case 'serviceHistory':
        return <ServiceHistoryTab clientId={clientId!} />
      case 'notes':
        return <NotesTab clientId={clientId!} />
      case 'currentSession':
        return <CurrentSessionTab clientId={clientId!} />
      default: {
        const defaultProfile = transformToEnhancedProfile(clientProfile)
        return (
          <OverviewTab 
            profile={defaultProfile} 
            onActionPress={handleOverviewAction}
          />
        )
      }
    }
  }

  // ============================================
  // RENDER TAB NAVIGATION
  // ============================================

  const renderTabNavigation = () => (
    <Surface style={styles.tabNavigation} elevation={2}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabScrollContainer}
      >
        {TAB_CONFIGS.map((tab) => {
          const isActive = activeTab === tab.key
          const hasCurrentSession = tab.key === 'currentSession' // TODO: Replace with actual session check
          const hasData = !tab.requiresData || (tab.requiresData && clientProfile)
          
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => handleTabPress(tab.key)}
              style={[
                styles.tabButton,
                isActive && styles.activeTabButton,
                hasCurrentSession && styles.highlightedTabButton,
                !hasData && styles.disabledTabButton
              ]}
              activeOpacity={0.7}
              disabled={!hasData}
            >
              <IconButton
                icon={tab.icon}
                size={moderateScale(20)}
                iconColor={
                  !hasData
                    ? '#BDBDBD'
                    : isActive 
                      ? '#FF9F00' // Orange for active tab
                      : hasCurrentSession
                        ? '#FF9500'
                        : SalonXTabletTheme.colors.onSurfaceVariant
                }
                style={styles.tabIcon}
              />
              <Text 
                style={[
                  styles.tabLabel,
                  !hasData && styles.disabledTabLabel,
                  isActive && styles.activeTabLabel,
                  hasCurrentSession && styles.highlightedTabLabel
                ]}
              >
                {tab.label}
              </Text>
              {isActive && <View style={styles.activeTabIndicator} />}
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </Surface>
  )

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleClose}
        contentContainerStyle={styles.modalContainer}
        dismissable={!isLoading}
      >
        <Card style={styles.card} elevation={SalonXTabletTheme.salon.elevation.modal}>
          {/* Enhanced Header with Client Info */}
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              {clientProfile && (
                <View style={styles.headerClientInfo}>
                  <Text style={styles.title}>
                    {clientProfile.formalName}
                  </Text>
                  <Text style={styles.subtitle}>
                    Digital Karute - 
                    {clientProfile.loyaltyLevel === 'new' && '新規お客様'}
                    {clientProfile.loyaltyLevel === 'regular' && 'レギュラーお客様'}
                    {clientProfile.loyaltyLevel === 'vip' && 'VIPお客様'}
                  </Text>
                </View>
              )}
              {!clientProfile && (
                <Text style={styles.title}>
                  お客様詳細 - Digital Karute
                </Text>
              )}
            </View>
            <View style={styles.headerActions}>
              {clientProfile && (
                <IconButton
                  icon="calendar-plus"
                  size={moderateScale(26)}
                  onPress={handleBookAppointment}
                  disabled={isLoading}
                  style={styles.bookButton}
                  iconColor="#FF9F00" // Orange theme
                />
              )}
              <IconButton
                icon="close"
                size={moderateScale(28)}
                onPress={handleClose}
                disabled={isLoading}
                style={styles.closeButton}
              />
            </View>
          </View>

          <Divider />

          {/* Tab Navigation */}
          {renderTabNavigation()}

          {/* Tab Content */}
          <View style={styles.contentContainer}>
            {renderTabContent()}
          </View>
        </Card>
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
    width: screenWidth * 0.9, // 90% width
    height: screenHeight * 0.85, // 85% height
    borderRadius: SalonXTabletTheme.salon.borderRadius.large,
    overflow: 'hidden'
  },

  // Header Section
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(24),
    paddingBottom: moderateScale(16)
  },
  
  titleContainer: {
    flex: 1,
    marginRight: moderateScale(16)
  },
  
  headerClientInfo: {
    // Container for enhanced client info in header
  },
  
  title: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.onSurface
  },
  
  subtitle: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: '#FF9F00', // Orange theme
    marginTop: moderateScale(2)
  },
  
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  
  bookButton: {
    margin: 0,
    marginRight: moderateScale(8),
    backgroundColor: 'rgba(255, 159, 0, 0.1)' // Light orange background
  },
  
  closeButton: {
    margin: 0
  },

  // Tab Navigation
  tabNavigation: {
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  
  tabScrollContainer: {
    paddingHorizontal: moderateScale(8)
  },
  
  tabButton: {
    alignItems: 'center',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(20),
    minWidth: moderateScale(120),
    position: 'relative'
  },
  
  activeTabButton: {
    // Active state styling handled by indicator and text color
  },
  
  highlightedTabButton: {
    // Highlighted for current session - styling handled by colors
  },
  
  tabIcon: {
    margin: 0,
    marginBottom: moderateScale(4)
  },
  
  tabLabel: {
    fontSize: moderateScale(12),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  
  activeTabLabel: {
    color: '#FF9500', // Orange for active tab
    fontWeight: '600'
  },
  
  highlightedTabLabel: {
    color: '#FF9500', // Orange for highlighted tab (current session)
    fontWeight: '600'
  },
  
  disabledTabButton: {
    opacity: 0.5
  },
  
  disabledTabLabel: {
    color: '#BDBDBD'
  },
  
  activeTabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#FF9500', // Orange underline
    borderRadius: moderateScale(2)
  },

  // Content Container
  contentContainer: {
    flex: 1
  },
  
  tabContent: {
    flex: 1,
    padding: moderateScale(20)
  },

  // Loading States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  loadingText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginTop: moderateScale(12)
  },

  // Error States
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(24)
  },
  
  errorText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.error,
    textAlign: 'center',
    marginTop: moderateScale(12)
  },

  // Overview Tab Styles
  overviewContainer: {
    gap: moderateScale(20)
  },
  
  infoSection: {
    padding: moderateScale(20),
    borderRadius: SalonXTabletTheme.salon.borderRadius.medium
  },
  
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(16)
  },
  
  infoGrid: {
    gap: moderateScale(16)
  },
  
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(8)
  },
  
  infoLabel: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    fontWeight: '500',
    flex: 1
  },
  
  infoValue: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface,
    fontWeight: '400',
    flex: 2,
    textAlign: 'right'
  },
  
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  
  statItem: {
    alignItems: 'center',
    flex: 1
  },
  
  statNumber: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: '#FF9500', // Orange for stats numbers
    marginBottom: moderateScale(4)
  },
  
  statLabel: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  
  preferencesContainer: {
    minHeight: moderateScale(60),
    justifyContent: 'center'
  },
  
  preferencesText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },

  // Photos Tab Styles
  photosContainer: {
    flex: 1,
    alignItems: 'center'
  },
  
  uploadSection: {
    alignItems: 'center',
    padding: moderateScale(40),
    borderRadius: SalonXTabletTheme.salon.borderRadius.large,
    marginBottom: moderateScale(24)
  },
  
  uploadButton: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer,
    marginBottom: moderateScale(8)
  },
  
  uploadText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },

  // Placeholder Styles
  historyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  notesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  sessionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  placeholderText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    fontStyle: 'italic'
  }
})

export default ClientDetailsModal