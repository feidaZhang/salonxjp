/**
 * SalonX ClientCard Component
 * 
 * Matches epic3-crm.png design exactly:
 * - 31% width (3-column grid)
 * - Avatar with Japanese name initials
 * - Client name in Japanese format
 * - Staff assignment with "担当:" prefix
 * - Contact info with icons (phone, email, LINE)
 * - Stats: 来店回数 and 総支払額
 * - Last visit: 最終来店 YYYY-MM-DD
 * - Two buttons: Records (outlined) and Book (filled orange)
 */

import React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions
} from 'react-native'
import { Avatar, Card, Button, Icon } from 'react-native-paper'
import { moderateScale, scale } from 'react-native-size-matters'
import { formatCustomerName, formatPrice, formatJapanesePhone, formatJapaneseDate } from '../../utils/culturalCompliance'
import { BusinessClient } from '@salonx/shared-types'

// Get screen width for responsive layout
const { width: screenWidth } = Dimensions.get('window')
const cardWidth = (screenWidth - scale(48)) / 3 // 3 columns with margins

/**
 * Client with computed stats for card display
 */
export interface ClientWithStats extends BusinessClient {
  primaryStaffName?: string // Staff name or undefined for "未設定"
  lastVisit?: Date
  visitCount: number
  totalSpent: number
  loyaltyLevel?: 'bronze' | 'silver' | 'gold' | 'platinum'
  phone?: string
  email?: string
  lineId?: string
}

/**
 * Props for ClientCard component
 */
export interface ClientCardProps {
  client: ClientWithStats
  onRecordsPress: () => void
  onBookPress: () => void
  style?: any
}

/**
 * Generate avatar initials from Japanese name
 * Example: 佐藤 花子 → 佐花
 */
const generateInitials = (name: string): string => {
  const parts = name.trim().split(' ')
  if (parts.length >= 2) {
    // Take first character of family name + first character of given name
    return parts[0].charAt(0) + parts[1].charAt(0)
  }
  // Fallback: first two characters or first character repeated
  return parts[0].length >= 2 ? parts[0].substring(0, 2) : parts[0].charAt(0).repeat(2)
}

/**
 * Generate consistent avatar color based on client ID
 */
const generateAvatarColor = (clientId: string): string => {
  const colors = [
    '#FF6B35', // Orange
    '#4ECDC4', // Teal  
    '#45B7D1', // Blue
    '#96CEB4', // Green
    '#FECA57', // Yellow
    '#FF9FF3', // Pink
    '#54A0FF', // Light blue
    '#5F27CD', // Purple
  ]
  
  // Use client ID hash to consistently pick same color
  let hash = 0
  for (let i = 0; i < clientId.length; i++) {
    hash = clientId.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

/**
 * Get loyalty badge color based on total spent
 */
const getLoyaltyLevel = (totalSpent: number): { level: string; color: string } => {
  if (totalSpent >= 500000) return { level: 'プラチナ', color: '#E5E4E2' }
  if (totalSpent >= 200000) return { level: 'ゴールド', color: '#FFD700' }
  if (totalSpent >= 100000) return { level: 'シルバー', color: '#C0C0C0' }
  return { level: 'ブロンズ', color: '#CD7F32' }
}

/**
 * Main ClientCard component matching epic3-crm.png design
 */
export const ClientCard: React.FC<ClientCardProps> = React.memo(({
  client,
  onRecordsPress,
  onBookPress,
  style
}) => {
  const initials = generateInitials(client.name)
  const avatarColor = generateAvatarColor(client.id)
  const loyaltyInfo = getLoyaltyLevel(client.totalSpent)
  
  // Format customer name with 様 honorific (Japanese cultural compliance)
  const displayName = formatCustomerName(
    client.name.split(' ')[0] || '', 
    client.name.split(' ')[1] || ''
  )
  
  return (
    <Card style={[styles.card, { width: cardWidth }, style]} elevation={2}>
      <Card.Content style={styles.cardContent}>
        {/* Header with Avatar and Name */}
        <View style={styles.header}>
          <Avatar.Text
            size={moderateScale(48)}
            label={initials}
            style={[styles.avatar, { backgroundColor: avatarColor }]}
            labelStyle={styles.avatarText}
          />
          <View style={styles.headerText}>
            <Text style={styles.clientName} numberOfLines={1}>
              {client.name}
            </Text>
            <Text style={styles.staffAssignment} numberOfLines={1}>
              担当: {client.primaryStaffName || '未設定'}
            </Text>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.contactSection}>
          {client.phone && (
            <View style={styles.contactItem}>
              <Icon source="phone" size={moderateScale(16)} color="#666" />
              <Text style={styles.contactText}>
                {formatJapanesePhone(client.phone)}
              </Text>
            </View>
          )}
          
          {client.email && (
            <View style={styles.contactItem}>
              <Icon source="email" size={moderateScale(16)} color="#666" />
              <Text style={styles.contactText} numberOfLines={1}>
                {client.email}
              </Text>
            </View>
          )}
          
          {client.lineId && (
            <View style={styles.contactItem}>
              <Icon source="chat" size={moderateScale(16)} color="#00C300" />
              <Text style={styles.contactText}>
                {client.lineId}
              </Text>
            </View>
          )}
        </View>

        {/* Stats Section */}
        <View style={styles.statsSection}>
          <View style={styles.statGroup}>
            <Text style={styles.statNumber}>{client.visitCount}</Text>
            <Text style={styles.statLabel}>来店回数</Text>
          </View>
          <View style={styles.statGroup}>
            <Text style={styles.statNumber}>
              {formatPrice(client.totalSpent)}
            </Text>
            <Text style={styles.statLabel}>総支払額</Text>
          </View>
        </View>

        {/* Last Visit */}
        <View style={styles.lastVisitSection}>
          <Text style={styles.lastVisitLabel}>最終来店</Text>
          <Text style={styles.lastVisitDate}>
            {client.lastVisit ? formatJapaneseDate(client.lastVisit) : '来店歴なし'}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={onRecordsPress}
            style={styles.recordsButton}
            contentStyle={styles.buttonContent}
            labelStyle={styles.recordsButtonText}
            icon="file-document-outline"
          >
            Records
          </Button>
          <Button
            mode="contained"
            onPress={onBookPress}
            style={styles.bookButton}
            contentStyle={styles.buttonContent}
            labelStyle={styles.bookButtonText}
            icon="plus"
            buttonColor="#FF9500"
          >
            Book
          </Button>
        </View>
      </Card.Content>
    </Card>
  )
})

ClientCard.displayName = 'ClientCard'

const styles = StyleSheet.create({
  card: {
    marginVertical: scale(8),
    marginHorizontal: scale(4),
    borderRadius: moderateScale(12),
  },
  
  cardContent: {
    padding: moderateScale(16),
  },
  
  // Header Section
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  
  avatar: {
    marginRight: moderateScale(12),
  },
  
  avatarText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  headerText: {
    flex: 1,
  },
  
  clientName: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: moderateScale(2),
  },
  
  staffAssignment: {
    fontSize: moderateScale(12),
    color: '#666',
  },
  
  // Contact Section
  contactSection: {
    marginBottom: moderateScale(16),
  },
  
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(4),
  },
  
  contactText: {
    fontSize: moderateScale(12),
    color: '#666',
    marginLeft: moderateScale(6),
    flex: 1,
  },
  
  // Stats Section
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: moderateScale(16),
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F0F0',
    marginBottom: moderateScale(16),
  },
  
  statGroup: {
    alignItems: 'center',
    flex: 1,
  },
  
  statNumber: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: '#FF9500',
    marginBottom: moderateScale(4),
  },
  
  statLabel: {
    fontSize: moderateScale(11),
    color: '#666',
    textAlign: 'center',
  },
  
  // Last Visit Section
  lastVisitSection: {
    backgroundColor: '#F8F9FA',
    padding: moderateScale(12),
    borderRadius: moderateScale(8),
    marginBottom: moderateScale(16),
    alignItems: 'center',
  },
  
  lastVisitLabel: {
    fontSize: moderateScale(11),
    color: '#666',
    marginBottom: moderateScale(2),
  },
  
  lastVisitDate: {
    fontSize: moderateScale(12),
    fontWeight: '500',
    color: '#1A1A1A',
  },
  
  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: moderateScale(8),
  },
  
  recordsButton: {
    flex: 1,
    borderColor: '#E0E0E0',
  },
  
  bookButton: {
    flex: 1,
  },
  
  buttonContent: {
    height: moderateScale(36),
  },
  
  recordsButtonText: {
    fontSize: moderateScale(12),
    color: '#666',
  },
  
  bookButtonText: {
    fontSize: moderateScale(12),
    color: '#FFFFFF',
    fontWeight: '600',
  },
})

export default ClientCard