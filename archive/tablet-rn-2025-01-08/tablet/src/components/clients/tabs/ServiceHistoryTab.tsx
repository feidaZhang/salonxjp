/**
 * ServiceHistoryTab - Client Service History Timeline (Digital Karute)
 * 
 * Comprehensive service history display following Digital Karute design:
 * - Vertical timeline of appointment cards with chronological order
 * - Service tags with price and duration information
 * - Stylist details and appointment notes
 * - Japanese date formatting and cultural compliance
 * - Pagination support for extensive histories (50+ visits)
 * 
 * Card Layout:
 * - Calendar icon + formatted date + duration in header
 * - Scissors icon + stylist name
 * - Service chips showing service names (カット, カラー etc.)
 * - Service notes below chips
 * - Total amount in top right corner (¥13,000)
 * 
 * Cultural Compliance:
 * - All pricing shows 税込 (tax included)
 * - Japanese date formatting (YYYY年MM月DD日) 
 * - Service names in Japanese
 * - Proper use of お客様 terminology
 * - Professional keigo error messages
 * 
 * Performance:
 * - Optimized scrolling with FlatList
 * - Image lazy loading for service photos
 * - Progressive loading with pagination
 * - Empty state handling
 */

import React, { useMemo } from 'react'
import {
  View,
  StyleSheet,
  FlatList,
  ListRenderItem
} from 'react-native'
import {
  Card,
  Text,
  Chip,
  Surface,
  IconButton,
  ActivityIndicator,
  Divider
} from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { moderateScale, scale } from 'react-native-size-matters'

// Hooks and services
import { useServiceHistory } from '../../../hooks/useClients'
import { JAPANESE_TERMS, formatJapaneseDate } from '../../../utils/culturalCompliance'
import { SalonXTabletTheme } from '../../../theme/tabletTheme'
import { JapaneseText } from '../../../theme/japaneseFonts'

// Types
import type { ServiceHistoryItem } from '../../../services/ClientService'

export interface ServiceHistoryTabProps {
  clientId: string
  onLoadMore?: () => void
}

/**
 * Individual service history card component
 */
const ServiceHistoryCard: React.FC<{ 
  item: ServiceHistoryItem
  isLast: boolean 
}> = ({ item, isLast }) => {
  // Format date to Japanese format
  const formattedDate = formatJapaneseDate(item.date)
  
  // Calculate total duration
  const totalDuration = item.services.reduce((sum, service) => sum + service.duration, 0)
  const formattedDuration = totalDuration >= 60 
    ? `${Math.floor(totalDuration / 60)}時間${totalDuration % 60 > 0 ? `${totalDuration % 60}分` : ''}`
    : `${totalDuration}分`
  
  // Format total amount with tax included
  const formattedAmount = `¥${item.totalAmount.toLocaleString('ja-JP')} (税込)`
  
  // Get service color based on category
  const getServiceChipColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'cut': case 'カット': return '#E3F2FD'
      case 'color': case 'カラー': return '#FCE4EC'
      case 'perm': case 'パーマ': return '#F3E5F5'
      case 'treatment': case 'トリートメント': return '#E8F5E8'
      case 'サービス': return '#E3F2FD'
      case '商品': return '#FFF8E1'
      case 'pos': case 'pos_transaction': return '#ECEFF1'
      default: return '#FFF3E0'
    }
  }

  // Check if this is a POS transaction
  const isPOSTransaction = item.notes?.includes('POS取引')

  return (
    <View style={styles.cardContainer}>
      <Card style={styles.historyCard} elevation={2}>
        <Card.Content style={styles.cardContent}>
          {/* Header: Date/Duration + Total Amount */}
          <View style={styles.cardHeader}>
            <View style={styles.dateContainer}>
              <MaterialCommunityIcons 
                name={isPOSTransaction ? "cash-register" : "calendar"} 
                size={scale(18)} 
                color={isPOSTransaction ? "#FF6F00" : "#666666"} 
                style={styles.icon}
              />
              <JapaneseText variant="titleMedium" style={styles.dateText}>
                {formattedDate}
              </JapaneseText>
              {isPOSTransaction && (
                <Chip
                  mode="flat"
                  style={styles.posTransactionChip}
                  textStyle={styles.posTransactionChipText}
                >
                  POS取引
                </Chip>
              )}
              <Text variant="bodyMedium" style={styles.durationText}>
                {formattedDuration}
              </Text>
            </View>
            
            <Text variant="titleLarge" style={styles.totalAmount}>
              {formattedAmount}
            </Text>
          </View>

          {/* Stylist Information */}
          <View style={styles.stylistContainer}>
            <MaterialCommunityIcons 
              name="content-cut" 
              size={scale(16)} 
              color="#666666" 
              style={styles.icon}
            />
            <Text variant="bodyLarge" style={styles.stylistText}>
              スタイリスト: {item.staffName}
            </Text>
          </View>

          {/* Service Chips */}
          <View style={styles.servicesContainer}>
            <Text variant="labelMedium" style={styles.servicesLabel}>
              施術内容:
            </Text>
            <View style={styles.chipContainer}>
              {item.services.map((service, index) => (
                <Chip
                  key={service.id}
                  mode="flat"
                  style={[
                    styles.serviceChip,
                    { backgroundColor: getServiceChipColor(service.category) }
                  ]}
                  textStyle={styles.chipText}
                >
                  {service.name}
                </Chip>
              ))}
            </View>
          </View>

          {/* Service Notes */}
          {item.notes && (
            <Surface style={styles.notesContainer} elevation={0}>
              <Text variant="labelMedium" style={styles.notesLabel}>
                施術メモ:
              </Text>
              <JapaneseText variant="bodyMedium" style={styles.notesText}>
                {item.notes}
              </JapaneseText>
            </Surface>
          )}

          {/* Service Details */}
          <View style={styles.serviceDetailsContainer}>
            {item.services.map((service, index) => (
              <View key={service.id} style={styles.serviceDetailRow}>
                <Text variant="bodyMedium" style={styles.serviceName}>
                  {service.name}
                </Text>
                <View style={styles.serviceMetaContainer}>
                  <Text variant="bodySmall" style={styles.serviceDuration}>
                    {service.duration >= 60 
                      ? `${Math.floor(service.duration / 60)}時間${service.duration % 60 > 0 ? `${service.duration % 60}分` : ''}`
                      : `${service.duration}分`
                    }
                  </Text>
                  <Text variant="bodyMedium" style={styles.servicePrice}>
                    ¥{service.price.toLocaleString('ja-JP')}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Card.Content>
      </Card>

      {/* Timeline connector */}
      {!isLast && (
        <View style={styles.timelineConnector}>
          <View style={styles.timelineCircle} />
          <View style={styles.timelineLine} />
        </View>
      )}
    </View>
  )
}

/**
 * Empty state component
 */
const EmptyState: React.FC = () => (
  <View style={styles.emptyStateContainer}>
    <MaterialCommunityIcons 
      name="history" 
      size={scale(64)} 
      color="#CCCCCC" 
    />
    <JapaneseText variant="titleMedium" style={styles.emptyStateTitle}>
      まだ施術履歴がありません
    </JapaneseText>
    <Text variant="bodyMedium" style={styles.emptyStateDescription}>
      このお客様の施術が完了すると、こちらに履歴が表示されます
    </Text>
  </View>
)

/**
 * Loading skeleton component
 */
const LoadingSkeleton: React.FC = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={SalonXTabletTheme.colors.primary} />
    <Text variant="bodyLarge" style={styles.loadingText}>
      {JAPANESE_TERMS.loading}
    </Text>
  </View>
)

/**
 * Main ServiceHistoryTab component
 */
export const ServiceHistoryTab: React.FC<ServiceHistoryTabProps> = ({ 
  clientId, 
  onLoadMore 
}) => {
  // Fetch service history data
  const { data: serviceHistory, isLoading, error, refetch } = useServiceHistory(clientId, 20)

  // Sort history by date (most recent first)
  const sortedHistory = useMemo(() => {
    if (!serviceHistory) return []
    return [...serviceHistory].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )
  }, [serviceHistory])

  // Render individual history item
  const renderHistoryItem: ListRenderItem<ServiceHistoryItem> = ({ item, index }) => (
    <ServiceHistoryCard 
      item={item} 
      isLast={index === sortedHistory.length - 1}
    />
  )

  // Handle load more functionality
  const handleLoadMore = () => {
    if (onLoadMore) {
      onLoadMore()
    }
  }

  // Loading state
  if (isLoading && !serviceHistory) {
    return <LoadingSkeleton />
  }

  // Error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons 
          name="alert-circle" 
          size={scale(48)} 
          color={SalonXTabletTheme.colors.error} 
        />
        <Text variant="titleMedium" style={styles.errorTitle}>
          {JAPANESE_TERMS.error}
        </Text>
        <Text variant="bodyMedium" style={styles.errorDescription}>
          施術履歴の読み込みに失敗しました
        </Text>
        <IconButton
          icon="refresh"
          mode="contained"
          onPress={() => refetch()}
          style={styles.retryButton}
        >
          再試行
        </IconButton>
      </View>
    )
  }

  // Empty state
  if (!sortedHistory || sortedHistory.length === 0) {
    return <EmptyState />
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={sortedHistory}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        refreshing={isLoading}
        onRefresh={() => refetch()}
        removeClippedSubviews={true}
        maxToRenderPerBatch={5}
        windowSize={10}
        initialNumToRender={5}
        getItemLayout={(data, index) => ({
          length: scale(200), // Estimated item height
          offset: scale(200) * index,
          index,
        })}
      />

      {/* Load More Indicator */}
      {isLoading && serviceHistory && (
        <View style={styles.loadMoreContainer}>
          <ActivityIndicator size="small" color={SalonXTabletTheme.colors.primary} />
          <Text variant="bodyMedium" style={styles.loadMoreText}>
            読み込み中...
          </Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA'
  },
  listContainer: {
    padding: scale(16),
    paddingBottom: scale(32)
  },
  
  // History Card Styles
  cardContainer: {
    position: 'relative',
    marginBottom: scale(12)
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: scale(12),
    marginLeft: scale(24) // Space for timeline
  },
  cardContent: {
    padding: scale(16)
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(12)
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  icon: {
    marginRight: scale(6)
  },
  dateText: {
    color: '#1A1A1A',
    fontWeight: '600',
    marginRight: scale(8)
  },
  durationText: {
    color: '#666666',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: scale(8),
    paddingVertical: scale(2),
    borderRadius: scale(12),
    fontSize: moderateScale(12)
  },
  totalAmount: {
    color: '#FF6F00', // Orange accent
    fontWeight: '700'
  },
  posTransactionChip: {
    backgroundColor: '#FF6F00',
    marginHorizontal: scale(8),
    height: scale(20)
  },
  posTransactionChipText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: '600'
  },
  
  // Stylist Section
  stylistContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12)
  },
  stylistText: {
    color: '#424242'
  },
  
  // Services Section
  servicesContainer: {
    marginBottom: scale(12)
  },
  servicesLabel: {
    color: '#666666',
    marginBottom: scale(6),
    fontWeight: '500'
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(6)
  },
  serviceChip: {
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  chipText: {
    fontSize: moderateScale(12),
    fontWeight: '500'
  },
  
  // Notes Section
  notesContainer: {
    backgroundColor: '#F9F9F9',
    padding: scale(12),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: scale(12)
  },
  notesLabel: {
    color: '#666666',
    marginBottom: scale(4),
    fontWeight: '500'
  },
  notesText: {
    color: '#1A1A1A',
    lineHeight: scale(18)
  },
  
  // Service Details Section
  serviceDetailsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: scale(12)
  },
  serviceDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(4)
  },
  serviceName: {
    flex: 1,
    color: '#1A1A1A',
    fontWeight: '500'
  },
  serviceMetaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12)
  },
  serviceDuration: {
    color: '#666666',
    fontSize: moderateScale(11)
  },
  servicePrice: {
    color: '#424242',
    fontWeight: '600',
    minWidth: scale(60),
    textAlign: 'right'
  },
  
  // Timeline Styles
  timelineConnector: {
    position: 'absolute',
    left: scale(10),
    top: scale(24),
    bottom: -scale(12),
    alignItems: 'center'
  },
  timelineCircle: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: '#FF6F00',
    marginBottom: scale(4)
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E0E0E0'
  },
  
  // Loading States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(32)
  },
  loadingText: {
    marginTop: scale(16),
    color: '#666666'
  },
  loadMoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(16)
  },
  loadMoreText: {
    marginLeft: scale(8),
    color: '#666666'
  },
  
  // Empty State
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(48)
  },
  emptyStateTitle: {
    marginTop: scale(16),
    marginBottom: scale(8),
    color: '#666666',
    textAlign: 'center'
  },
  emptyStateDescription: {
    color: '#999999',
    textAlign: 'center',
    lineHeight: scale(20)
  },
  
  // Error State
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(32)
  },
  errorTitle: {
    marginTop: scale(16),
    marginBottom: scale(8),
    color: '#D32F2F',
    textAlign: 'center'
  },
  errorDescription: {
    color: '#666666',
    textAlign: 'center',
    marginBottom: scale(24),
    lineHeight: scale(20)
  },
  retryButton: {
    backgroundColor: SalonXTabletTheme.colors.primary
  }
})