/**
 * Enhanced OverviewTab Example - Squadron Charlie Implementation
 * 
 * Demonstrates the comprehensive Digital Karute client overview with:
 * - Professional client card with avatar and loyalty progress
 * - Visit history analytics with chart visualization  
 * - Enhanced preferences with allergy warnings
 * - Quick action buttons for appointments and communication
 * - Perfect Japanese cultural compliance
 * 
 * Performance Features:
 * - iPad-optimized touch targets (44px+)
 * - Chart rendering <300ms
 * - Memory-efficient statistics calculation
 */

import React, { useState } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { Button, Text } from 'react-native-paper'
import { OverviewTab, type EnhancedClientProfile } from '../../src/components/clients/tabs/OverviewTab'
import { SalonXTabletTheme } from '../../src/theme/tabletTheme'
import { JapaneseText } from '../../src/theme/japaneseFonts'

// Mock enhanced client profile data
const createMockEnhancedProfile = (): EnhancedClientProfile => ({
  client: {
    id: 'client-001',
    salonId: 'salon-001',
    name: '田中 太郎',
    phone: '09012345678',
    email: 'tanaka@example.com',
    createdAt: new Date('2023-03-15'),
    updatedAt: new Date(),
    displayName: '田中 太郎',
    formalName: '田中 太郎 様',
    totalVisits: 12,
    totalSpent: 84000,
    averageVisitValue: 7000
  },
  clientInfo: {
    displayName: '田中 太郎',
    formalName: '田中 太郎 様',
    loyaltyLevel: 'regular',
    memberSince: new Date('2023-03-15'),
    primaryStaffId: 'staff-001',
    primaryStaffName: '佐藤 美香',
    relationshipDuration: 10,
    photoUrl: undefined
  },
  statistics: {
    totalVisits: 12,
    totalSpending: 84000,
    averageInterval: 18, // days
    lastVisit: new Date('2024-01-20'),
    favoriteServices: [
      { name: 'cut', count: 12, nameJapanese: 'カット' },
      { name: 'color', count: 8, nameJapanese: 'カラー' },
      { name: 'treatment', count: 6, nameJapanese: 'トリートメント' },
      { name: 'shampoo', count: 12, nameJapanese: 'シャンプー' }
    ],
    monthlyVisits: [
      { month: '1月', visits: 2, spending: 14000 },
      { month: '2月', visits: 1, spending: 7000 },
      { month: '3月', visits: 2, spending: 15000 },
      { month: '4月', visits: 1, spending: 6500 },
      { month: '5月', visits: 2, spending: 16000 },
      { month: '6月', visits: 1, spending: 8000 }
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
      { name: 'ammonia', severity: 'moderate', nameJapanese: 'アンモニア' },
      { name: 'hydrogen_peroxide', severity: 'mild', nameJapanese: '過酸化水素' }
    ],
    servicePreferences: [
      { service: 'cut', serviceJapanese: 'カット', preference: 'like' },
      { service: 'color', serviceJapanese: 'カラー', preference: 'like' },
      { service: 'perm', serviceJapanese: 'パーマ', preference: 'dislike', notes: '髪が傷みやすいため' },
      { service: 'treatment', serviceJapanese: 'トリートメント', preference: 'like' }
    ],
    staffPreferences: [
      { 
        staffId: 'staff-001', 
        staffName: '佐藤 美香', 
        relationship: '担当スタイリスト',
        notes: '髪質をよく理解している'
      }
    ],
    specialRequests: [
      '首肩が凝りやすいため、シャンプー時は優しくお願いします',
      '香りの強い製品は避けてください',
      '仕上がりは自然な感じでお願いします'
    ],
    communicationPreference: 'line',
    appointmentReminders: true
  },
  quickActions: {
    canBook: true,
    hasPhone: true,
    hasEmail: true,
    hasLineId: false,
    loyaltyPoints: 840, // 1 point per 100 yen
    nextAppointmentSuggestion: new Date('2024-02-10')
  }
})

const EnhancedOverviewTabExample: React.FC = () => {
  const [profile] = useState<EnhancedClientProfile>(createMockEnhancedProfile)
  
  const handleActionPress = (action: string) => {
    const actionMessages = {
      book: '予約作成画面に移動します',
      call: '電話をかけます: 090-1234-5678',
      email: 'メールを作成します: tanaka@example.com',
      line: 'LINE連携機能（実装予定）',
      points: `現在のポイント: ${profile.quickActions.loyaltyPoints}ポイント`,
      history: '詳細な履歴画面に移動します'
    }
    
    Alert.alert(
      'クイックアクション',
      actionMessages[action as keyof typeof actionMessages] || 'アクションが実行されました',
      [{ text: 'OK', style: 'default' }]
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <JapaneseText variant="headlineLarge" style={styles.title}>
          Enhanced OverviewTab Demo
        </JapaneseText>
        <Text style={styles.description}>
          Squadron Charlie Mission: Complete Digital Karute enhancement with 
          statistics dashboard, preference management, and quick actions
        </Text>
      </View>

      <View style={styles.content}>
        <OverviewTab 
          profile={profile}
          onActionPress={handleActionPress}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          ✅ Professional client overview with Japanese cultural compliance
        </Text>
        <Text style={styles.footerText}>
          ✅ Visit analytics with 6-month chart visualization
        </Text>
        <Text style={styles.footerText}>
          ✅ Allergy warnings with severity indicators
        </Text>
        <Text style={styles.footerText}>
          ✅ Quick actions for appointments and communication
        </Text>
        <Text style={styles.footerText}>
          ✅ iPad-optimized performance: Chart &lt;300ms, Touch 44px+
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA'
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  title: {
    color: SalonXTabletTheme.colors.primary,
    fontWeight: '700',
    marginBottom: 8
  },
  description: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20
  },
  content: {
    flex: 1
  },
  footer: {
    backgroundColor: 'white',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0'
  },
  footerText: {
    color: '#4CAF50',
    fontSize: 12,
    marginBottom: 4,
    fontWeight: '500'
  }
})

export default EnhancedOverviewTabExample