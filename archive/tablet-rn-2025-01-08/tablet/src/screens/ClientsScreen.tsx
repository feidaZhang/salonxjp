/**
 * Clients Screen - Full Implementation
 * 
 * Complete client management screen matching epic3-crm.png mockup:
 * - Header with title, subtitle, and new client button
 * - Real-time search with debouncing
 * - 3-column responsive grid for client cards
 * - Performance optimizations with pull-to-refresh
 * - Modal integration for client management
 * - Japanese cultural compliance throughout
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react'
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Dimensions,
  Platform
} from 'react-native'
import {
  Text,
  Searchbar,
  Card,
  Button,
  Avatar,
  Chip,
  ActivityIndicator,
  Portal,
  Modal
} from 'react-native-paper'
import { moderateScale, scale } from 'react-native-size-matters'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import * as Haptics from 'expo-haptics'

// Hooks and services
import { useClientsWithStats, useSearchClients } from '../hooks/useClients'
import { TabletButton } from '../components/ui/TabletButton'
import { JapaneseText } from '../theme/japaneseFonts'
import { SalonXTabletTheme } from '../theme/tabletTheme'
import { JAPANESE_TERMS } from '../utils/culturalCompliance'

// Components
import ClientDetailsModal from '../components/clients/ClientDetailsModal'

// Types
import type { BusinessClient, ClientListItem } from '@salonx/shared-types'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

// Screen dimensions for responsive layout
const { width: SCREEN_WIDTH } = Dimensions.get('window')
const CARD_MARGIN = scale(12)
const CARD_WIDTH = (SCREEN_WIDTH - CARD_MARGIN * 8) / 3 // 3 columns with margins

// Navigation types
type NavigationProp = NativeStackNavigationProp<any>

interface ClientsScreenRouteParams {
  openClientDetails?: string // Client ID to open immediately
  appointmentContext?: string // Appointment ID if navigated from appointment
}

type ClientsScreenRouteProp = RouteProp<{ params: ClientsScreenRouteParams }, 'params'>

// Client Card Component with performance optimization
const ClientCard = React.memo<{
  client: BusinessClient
  onRecordsPress: (clientId: string) => void
  onBookPress: (client: BusinessClient) => void
}>(
  ({ client, onRecordsPress, onBookPress }) => {
    // Format last visit date
    const formatLastVisit = (date: Date | undefined) => {
      if (!date) return '新規お客様'
      return `最終来店\n${date.toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })}`
    }

    // Loyalty level chip color
    const getLoyaltyChipColor = (level: string) => {
      switch (level) {
        case 'vip':
          return '#FF6B35'
        case 'regular':
          return '#4A90E2'
        case 'new':
        default:
          return '#888888'
      }
    }

    // Generate avatar from name or use profile image
    const getAvatarProps = () => {
      if (client.profileImageUrl) {
        return { source: { uri: client.profileImageUrl } }
      }
      
      // Use first character of family name for avatar
      const initial = client.familyName.charAt(0)
      return {
        label: initial,
        style: { backgroundColor: getLoyaltyChipColor(client.loyaltyLevel || 'new') }
      }
    }

    return (
      <Card style={styles.clientCard}>
        <Card.Content style={styles.cardContent}>
          {/* Header with avatar and name */}
          <View style={styles.cardHeader}>
            <Avatar.Text
              size={moderateScale(48)}
              {...getAvatarProps()}
            />
            <View style={styles.nameContainer}>
              <JapaneseText style={styles.clientName}>
                {client.formalName}
              </JapaneseText>
              <JapaneseText style={styles.clientSubtitle}>
                担当: {client.preferredStaff?.[0] || '指定なし'}
              </JapaneseText>
            </View>
          </View>

          {/* Contact Information */}
          <View style={styles.contactInfo}>
            <JapaneseText style={styles.contactText}>
              📞 {client.formattedPhone || client.phone}
            </JapaneseText>
            <JapaneseText style={styles.contactText}>
              ✉️ {client.email || 'メールなし'}
            </JapaneseText>
            {client.lineId && (
              <JapaneseText style={styles.contactText}>
                🟢 {client.lineId}
              </JapaneseText>
            )}
          </View>

          {/* Stats Section */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <JapaneseText style={styles.statNumber}>
                {client.totalVisits || 0}
              </JapaneseText>
              <JapaneseText style={styles.statLabel}>来店回数</JapaneseText>
            </View>
            <View style={styles.statItem}>
              <JapaneseText style={styles.statNumber}>
                ¥{(client.totalSpent || 0).toLocaleString('ja-JP')}
              </JapaneseText>
              <JapaneseText style={styles.statLabel}>総支払額</JapaneseText>
            </View>
          </View>

          {/* Last Visit */}
          <View style={styles.lastVisitContainer}>
            <JapaneseText style={styles.lastVisitText}>
              {formatLastVisit(client.lastVisitDate)}
            </JapaneseText>
          </View>
        </Card.Content>

        {/* Action Buttons */}
        <Card.Actions style={styles.cardActions}>
          <Button
            mode="outlined"
            onPress={() => onRecordsPress(client.id)}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
            labelStyle={styles.actionButtonLabel}
            icon="file-document-outline"
          >
            Records
          </Button>
          <Button
            mode="contained"
            onPress={() => onBookPress(client)}
            style={[styles.actionButton, styles.bookButton]}
            contentStyle={styles.actionButtonContent}
            labelStyle={styles.actionButtonLabel}
            buttonColor="#FF6B35"
            icon="plus"
          >
            Book
          </Button>
        </Card.Actions>
      </Card>
    )
  },
  (prevProps, nextProps) => {
    // Optimize re-renders by comparing essential fields
    return (
      prevProps.client.id === nextProps.client.id &&
      prevProps.client.updatedAt?.getTime() === nextProps.client.updatedAt?.getTime()
    )
  }
)

// Loading skeleton component
const LoadingSkeleton = React.memo(() => {
  const skeletonCards = Array.from({ length: 9 }, (_, index) => (
    <Card key={index} style={styles.skeletonCard}>
      <Card.Content style={styles.cardContent}>
        <View style={styles.skeletonHeader}>
          <View style={styles.skeletonAvatar} />
          <View style={styles.skeletonNameContainer}>
            <View style={styles.skeletonName} />
            <View style={styles.skeletonSubtitle} />
          </View>
        </View>
        
        <View style={styles.skeletonStats}>
          <View style={styles.skeletonStat} />
          <View style={styles.skeletonStat} />
        </View>
        
        <View style={styles.skeletonActions}>
          <View style={styles.skeletonButton} />
          <View style={styles.skeletonButton} />
        </View>
      </Card.Content>
    </Card>
  ))

  return (
    <View style={styles.skeletonContainer}>
      {skeletonCards}
    </View>
  )
})

// Empty state component
const EmptyState = React.memo<{ isSearch: boolean }>(({ isSearch }) => (
  <View style={styles.emptyState}>
    <JapaneseText style={styles.emptyStateTitle}>
      {isSearch ? '検索結果がありません' : 'お客様がいません'}
    </JapaneseText>
    <JapaneseText style={styles.emptyStateSubtitle}>
      {isSearch 
        ? '別のキーワードで検索してください'
        : '新規顧客ボタンから最初のお客様を登録しましょう'
      }
    </JapaneseText>
  </View>
))

// Main component
const ClientsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>()
  const route = useRoute<ClientsScreenRouteProp>()
  const routeParams = route.params
  
  // State management
  const [searchQuery, setSearchQuery] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false)
  const [showClientDetailsModal, setShowClientDetailsModal] = useState(false)
  const [appointmentContext, setAppointmentContext] = useState<string | undefined>(routeParams?.appointmentContext)

  // Query hooks with performance optimization
  const {
    data: clientsData,
    isLoading: isLoadingClients,
    error: clientsError,
    refetch: refetchClients
  } = useClientsWithStats(0, 50)

  const {
    data: searchResults,
    isLoading: isSearching,
    error: searchError
  } = useSearchClients(searchQuery, searchQuery.length >= 1)

  // Determine which data to show
  const displayData = useMemo(() => {
    if (searchQuery.length >= 1) {
      return searchResults?.data || []
    }
    return clientsData?.data || []
  }, [searchQuery, searchResults?.data, clientsData?.data])

  // Loading state
  const isLoading = searchQuery.length >= 1 ? isSearching : isLoadingClients

  // Handle route parameters for cross-navigation
  useEffect(() => {
    if (routeParams?.openClientDetails) {
      setSelectedClientId(routeParams.openClientDetails)
      setShowClientDetailsModal(true)
      setAppointmentContext(routeParams.appointmentContext)
    }
  }, [routeParams?.openClientDetails, routeParams?.appointmentContext])

  // Pull-to-refresh handler
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      await refetchClients()
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch (error) {
      console.error('Refresh failed:', error)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setIsRefreshing(false)
    }
  }, [refetchClients])

  // Search handler with debouncing (handled by hook)
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  // Modal handlers
  const handleNewCustomerPress = useCallback(() => {
    setShowNewCustomerModal(true)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }, [])

  const handleRecordsPress = useCallback((clientId: string) => {
    setSelectedClientId(clientId)
    setShowClientDetailsModal(true)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }, [])

  const handleBookPress = useCallback((client: BusinessClient) => {
    // Navigate to appointments screen with client pre-selected
    navigation.navigate('Appointments', {
      selectedClientId: client.id,
      selectedClientName: client.formalName
    })
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }, [navigation])

  const handleNewCustomerSuccess = useCallback(() => {
    setShowNewCustomerModal(false)
    refetchClients() // Refresh client list
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  }, [refetchClients])

  const handleModalClose = useCallback(() => {
    setShowNewCustomerModal(false)
    setShowClientDetailsModal(false)
    setSelectedClientId(null)
  }, [])

  // FlatList optimization
  const keyExtractor = useCallback((item: BusinessClient) => item.id, [])
  const getItemLayout = useCallback((_: any, index: number) => ({
    length: moderateScale(420), // Estimated card height
    offset: moderateScale(420) * Math.floor(index / 3),
    index
  }), [])

  const renderClientCard = useCallback(
    ({ item }: { item: BusinessClient }) => (
      <ClientCard
        client={item}
        onRecordsPress={handleRecordsPress}
        onBookPress={handleBookPress}
      />
    ),
    [handleRecordsPress, handleBookPress]
  )

  // Handle error states
  if (clientsError || searchError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <JapaneseText style={styles.errorTitle}>
            {JAPANESE_TERMS.genericError}
          </JapaneseText>
          <JapaneseText style={styles.errorSubtitle}>
            データの読み込みに失敗しました
          </JapaneseText>
          <TabletButton onPress={refetchClients} style={styles.retryButton}>
            再試行
          </TabletButton>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <JapaneseText style={styles.title}>顧客管理</JapaneseText>
          <JapaneseText style={styles.subtitle}>顧客情報を管理します</JapaneseText>
        </View>
        <TabletButton
          size="large"
          variant="primary"
          onPress={handleNewCustomerPress}
          icon="account-plus"
          style={styles.newCustomerButton}
        >
          新規顧客
        </TabletButton>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="顧客を検索..."
          onChangeText={handleSearchChange}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          iconColor={SalonXTabletTheme.colors.onSurfaceVariant}
          loading={isLoading}
        />
      </View>

      {/* Content Area */}
      <View style={styles.content}>
        {isLoading && !isRefreshing ? (
          <LoadingSkeleton />
        ) : displayData.length === 0 ? (
          <EmptyState isSearch={searchQuery.length >= 1} />
        ) : (
          <FlatList
            data={displayData}
            renderItem={renderClientCard}
            keyExtractor={keyExtractor}
            numColumns={3}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                colors={[SalonXTabletTheme.colors.primary]}
                title={JAPANESE_TERMS.loading}
                titleColor={SalonXTabletTheme.colors.onSurfaceVariant}
              />
            }
            getItemLayout={getItemLayout}
            windowSize={10}
            initialNumToRender={6}
            maxToRenderPerBatch={9}
            removeClippedSubviews={Platform.OS === 'android'}
            updateCellsBatchingPeriod={100}
          />
        )}
      </View>

      {/* Modals */}
      <Portal>
        <Modal
          visible={showNewCustomerModal}
          onDismiss={handleModalClose}
          contentContainerStyle={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <JapaneseText style={styles.modalTitle}>新規顧客登録</JapaneseText>
            <JapaneseText style={styles.modalSubtitle}>
              開発中 - NewCustomerModal component
            </JapaneseText>
            <TabletButton onPress={handleModalClose}>
              閉じる
            </TabletButton>
          </View>
        </Modal>

        <ClientDetailsModal
          visible={showClientDetailsModal}
          clientId={selectedClientId}
          onDismiss={handleModalClose}
          appointmentContext={appointmentContext}
        />
      </Portal>
    </SafeAreaView>
  )
}

// Optimized styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background
  },
  
  // Header styles
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(24),
    paddingVertical: moderateScale(20),
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  titleContainer: {
    flex: 1
  },
  title: {
    fontSize: moderateScale(32),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  subtitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  newCustomerButton: {
    minWidth: moderateScale(140)
  },
  
  // Search styles
  searchContainer: {
    paddingHorizontal: scale(24),
    paddingVertical: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  searchBar: {
    borderRadius: moderateScale(12),
    elevation: 2
  },
  searchInput: {
    fontSize: moderateScale(16)
  },
  
  // Content styles
  content: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  listContainer: {
    padding: scale(12)
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: moderateScale(16)
  },
  
  // Client card styles
  clientCard: {
    width: CARD_WIDTH,
    minHeight: moderateScale(400),
    marginHorizontal: scale(6),
    borderRadius: moderateScale(16),
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  cardContent: {
    padding: moderateScale(16)
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(12)
  },
  nameContainer: {
    marginLeft: moderateScale(12),
    flex: 1
  },
  clientName: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(2)
  },
  clientSubtitle: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  contactInfo: {
    marginBottom: moderateScale(16)
  },
  contactText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: moderateScale(16),
    paddingVertical: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(8)
  },
  statItem: {
    alignItems: 'center'
  },
  statNumber: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: moderateScale(2)
  },
  statLabel: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  lastVisitContainer: {
    alignItems: 'center',
    paddingVertical: moderateScale(8),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(6),
    marginBottom: moderateScale(12)
  },
  lastVisitText: {
    fontSize: moderateScale(11),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: moderateScale(14)
  },
  cardActions: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScale(16),
    gap: moderateScale(8)
  },
  actionButton: {
    flex: 1,
    borderRadius: moderateScale(8)
  },
  actionButtonContent: {
    paddingVertical: moderateScale(4)
  },
  actionButtonLabel: {
    fontSize: moderateScale(12),
    fontWeight: '600'
  },
  bookButton: {
    elevation: 2
  },
  
  // Loading skeleton styles
  skeletonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: scale(12),
    justifyContent: 'space-between'
  },
  skeletonCard: {
    width: CARD_WIDTH,
    height: moderateScale(400),
    marginBottom: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    opacity: 0.7
  },
  skeletonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(12)
  },
  skeletonAvatar: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: SalonXTabletTheme.colors.outline
  },
  skeletonNameContainer: {
    marginLeft: moderateScale(12),
    flex: 1
  },
  skeletonName: {
    height: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.outline,
    borderRadius: moderateScale(4),
    marginBottom: moderateScale(4)
  },
  skeletonSubtitle: {
    height: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.outline,
    borderRadius: moderateScale(4),
    width: '70%'
  },
  skeletonStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: moderateScale(16)
  },
  skeletonStat: {
    height: moderateScale(40),
    width: moderateScale(60),
    backgroundColor: SalonXTabletTheme.colors.outline,
    borderRadius: moderateScale(8)
  },
  skeletonActions: {
    flexDirection: 'row',
    gap: moderateScale(8),
    marginTop: moderateScale(16)
  },
  skeletonButton: {
    flex: 1,
    height: moderateScale(36),
    backgroundColor: SalonXTabletTheme.colors.outline,
    borderRadius: moderateScale(8)
  },
  
  // Empty state styles
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(40)
  },
  emptyStateTitle: {
    fontSize: moderateScale(24),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(12),
    textAlign: 'center'
  },
  emptyStateSubtitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: moderateScale(24)
  },
  
  // Error styles
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(40)
  },
  errorTitle: {
    fontSize: moderateScale(24),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.error,
    marginBottom: moderateScale(12),
    textAlign: 'center'
  },
  errorSubtitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: moderateScale(24)
  },
  retryButton: {
    minWidth: moderateScale(120)
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  modalContent: {
    width: '80%',
    maxWidth: moderateScale(600),
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    alignItems: 'center'
  },
  modalTitle: {
    fontSize: moderateScale(24),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(12)
  },
  modalSubtitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: moderateScale(24)
  }
})

export default ClientsScreen