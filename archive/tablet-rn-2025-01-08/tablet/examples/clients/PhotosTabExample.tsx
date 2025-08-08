/**
 * PhotosTab Component Example - Digital Karute Photo Management
 * 
 * Demonstrates the complete photo management workflow for Japanese salon clients,
 * featuring realistic mock data, before/after galleries, and touch-optimized iPad interface.
 * 
 * Features Demonstrated:
 * - Complete Digital Karute photo gallery with session organization
 * - Before/After photo pairs with Japanese service categorization
 * - Touch-optimized 60fps scrolling performance for iPad
 * - Photo upload simulation with progress tracking
 * - Full-screen photo viewer with pinch-to-zoom
 * - Photo deletion with cultural compliance messaging
 * - Session grouping by appointment date
 * - Professional salon terminology throughout
 * 
 * Cultural Compliance:
 * - All customer references use お客様 (okyakusama)
 * - Japanese date formatting (YYYY年MM月DD日)
 * - Polite error messages with keigo (申し訳ございません)
 * - Service types in Japanese (カット, カラー, パーマ)
 * - Staff attribution in Japanese format
 * 
 * Performance Optimized:
 * - Snap-to-item scrolling for smooth navigation
 * - Image lazy loading with caching
 * - Optimistic UI updates during photo upload
 * - Memory-efficient image handling
 * 
 * iPad Touch Optimization:
 * - 44px minimum touch targets (iOS HIG compliance)
 * - Enhanced touch areas for staff wearing gloves
 * - Gesture-friendly photo viewer navigation
 * - Smooth horizontal scrolling with momentum
 */

import React, { useState } from 'react'
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert
} from 'react-native'
import {
  Card,
  Text,
  AppBar,
  IconButton,
  Divider,
  Chip,
  Surface
} from 'react-native-paper'
import { moderateScale, scale } from 'react-native-size-matters'

// Components
import { PhotosTab } from '../../src/components/clients/tabs/PhotosTab'
import { JapaneseText } from '../../src/theme/japaneseFonts'

// Mock data
import { SAMPLE_CLIENT_IDS, MOCK_CLIENT_PHOTOS } from '../../src/components/clients/tabs/__fixtures__/clientPhotosData'

interface ClientProfile {
  id: string
  displayName: string
  formalName: string
  loyaltyLevel: 'new' | 'regular' | 'vip'
  totalVisits: number
  lastVisit?: Date
}

// Sample client profiles for demonstration
const SAMPLE_CLIENTS: ClientProfile[] = [
  {
    id: 'client-tanaka-hanako',
    displayName: '田中 花子',
    formalName: '田中 花子 様',
    loyaltyLevel: 'vip',
    totalVisits: 24,
    lastVisit: new Date('2024-01-15')
  },
  {
    id: 'client-sato-yuki',
    displayName: '佐藤 雪',
    formalName: '佐藤 雪 様',
    loyaltyLevel: 'regular',
    totalVisits: 8,
    lastVisit: new Date('2024-01-10')
  },
  {
    id: 'client-suzuki-mari',
    displayName: '鈴木 真理',
    formalName: '鈴木 真理 様',
    loyaltyLevel: 'regular',
    totalVisits: 12,
    lastVisit: new Date('2024-01-08')
  },
  {
    id: 'client-takahashi-emi',
    displayName: '高橋 恵美',
    formalName: '高橋 恵美 様',
    loyaltyLevel: 'new',
    totalVisits: 3,
    lastVisit: new Date('2024-01-05')
  },
  {
    id: 'client-yamada-akiko',
    displayName: '山田 明子',
    formalName: '山田 明子 様',
    loyaltyLevel: 'vip',
    totalVisits: 31,
    lastVisit: new Date('2024-01-20')
  }
]

export const PhotosTabExample: React.FC = () => {
  const [selectedClientId, setSelectedClientId] = useState<string>(SAMPLE_CLIENT_IDS[0])
  const [currentAppointmentId] = useState<string>('apt-current-session')

  const selectedClient = SAMPLE_CLIENTS.find(client => client.id === selectedClientId)
  const clientPhotos = MOCK_CLIENT_PHOTOS[selectedClientId as keyof typeof MOCK_CLIENT_PHOTOS] || []

  // Get loyalty level color
  const getLoyaltyColor = (level: 'new' | 'regular' | 'vip') => {
    switch (level) {
      case 'vip': return '#FFD700'
      case 'regular': return '#4CAF50'
      case 'new': return '#2196F3'
      default: return '#757575'
    }
  }

  // Get loyalty level text
  const getLoyaltyText = (level: 'new' | 'regular' | 'vip') => {
    switch (level) {
      case 'vip': return 'VIPお客様'
      case 'regular': return 'レギュラー'
      case 'new': return '新規お客様'
      default: return ''
    }
  }

  const showInfo = () => {
    Alert.alert(
      'デジタルカルテ写真管理システム',
      `この画面では以下の機能をお試しいただけます：\n\n• セッション別写真ギャラリー\n• ビフォー・アフター写真の管理\n• 写真アップロード機能\n• フルスクリーン写真ビューア\n• 写真削除機能\n\n${selectedClient?.formalName}のデジタルカルテをご覧ください。`,
      [{ text: 'わかりました', style: 'default' }]
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* App Bar */}
      <AppBar.Header 
        style={styles.appBar}
        statusBarHeight={0}
      >
        <AppBar.Content
          title="デジタルカルテ - 写真管理"
          titleStyle={styles.appBarTitle}
        />
        <AppBar.Action
          icon="information"
          onPress={showInfo}
          iconColor="#FFFFFF"
        />
      </AppBar.Header>

      {/* Client Selector */}
      <Surface style={styles.clientSelector} elevation={2}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.clientSelectorContent}
        >
          {SAMPLE_CLIENTS.map((client) => (
            <Card
              key={client.id}
              style={[
                styles.clientCard,
                selectedClientId === client.id && styles.selectedClientCard
              ]}
              onPress={() => setSelectedClientId(client.id)}
            >
              <Card.Content style={styles.clientCardContent}>
                <JapaneseText 
                  variant="titleSmall" 
                  style={[
                    styles.clientName,
                    selectedClientId === client.id && styles.selectedClientName
                  ]}
                >
                  {client.displayName}
                </JapaneseText>
                <Chip
                  mode="flat"
                  style={[styles.loyaltyChip, { backgroundColor: getLoyaltyColor(client.loyaltyLevel) + '20' }]}
                  textStyle={[styles.loyaltyText, { color: getLoyaltyColor(client.loyaltyLevel) }]}
                >
                  {getLoyaltyText(client.loyaltyLevel)}
                </Chip>
                <Text variant="bodySmall" style={styles.visitCount}>
                  来店回数: {client.totalVisits}回
                </Text>
              </Card.Content>
            </Card>
          ))}
        </ScrollView>
      </Surface>

      <Divider />

      {/* Client Info Header */}
      {selectedClient && (
        <Surface style={styles.clientInfo} elevation={1}>
          <View style={styles.clientInfoContent}>
            <View style={styles.clientDetails}>
              <JapaneseText variant="headlineSmall" style={styles.selectedClientTitle}>
                {selectedClient.formalName}
              </JapaneseText>
              <Text variant="bodyMedium" style={styles.clientStats}>
                写真数: {clientPhotos.length}枚 | 来店履歴: {selectedClient.totalVisits}回
              </Text>
            </View>
            <Chip
              mode="flat"
              style={[styles.statusChip, { backgroundColor: getLoyaltyColor(selectedClient.loyaltyLevel) }]}
              textStyle={styles.statusChipText}
            >
              {getLoyaltyText(selectedClient.loyaltyLevel)}
            </Chip>
          </View>
        </Surface>
      )}

      {/* Photos Tab Component */}
      <View style={styles.tabContainer}>
        <PhotosTab
          clientId={selectedClientId}
          photos={clientPhotos}
          appointmentId={currentAppointmentId}
        />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  appBar: {
    backgroundColor: '#2E7D32',
    elevation: 4
  },
  appBarTitle: {
    color: '#FFFFFF',
    fontSize: moderateScale(18),
    fontWeight: '600'
  },
  clientSelector: {
    backgroundColor: '#FFFFFF',
    paddingVertical: scale(12)
  },
  clientSelectorContent: {
    paddingHorizontal: scale(16),
    alignItems: 'center'
  },
  clientCard: {
    marginRight: scale(12),
    minWidth: scale(140),
    backgroundColor: '#FFFFFF',
    borderRadius: scale(8),
    elevation: 2
  },
  selectedClientCard: {
    backgroundColor: '#E8F5E8',
    borderColor: '#2E7D32',
    borderWidth: 2
  },
  clientCardContent: {
    padding: scale(12),
    alignItems: 'center'
  },
  clientName: {
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: scale(6),
    fontWeight: '600'
  },
  selectedClientName: {
    color: '#2E7D32'
  },
  loyaltyChip: {
    marginBottom: scale(4)
  },
  loyaltyText: {
    fontSize: moderateScale(10),
    fontWeight: '600'
  },
  visitCount: {
    color: '#757575',
    fontSize: moderateScale(10)
  },
  clientInfo: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: scale(16),
    paddingVertical: scale(12)
  },
  clientInfoContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  clientDetails: {
    flex: 1
  },
  selectedClientTitle: {
    color: '#1A1A1A',
    fontWeight: '700',
    marginBottom: scale(4)
  },
  clientStats: {
    color: '#757575'
  },
  statusChip: {
    marginLeft: scale(16)
  },
  statusChipText: {
    color: '#FFFFFF',
    fontSize: moderateScale(12),
    fontWeight: '600'
  },
  tabContainer: {
    flex: 1,
    backgroundColor: '#FAFAFA'
  }
})

export default PhotosTabExample