/**
 * Tablet-Optimized Card Component
 * Enhanced spacing and touch targets for iPad salon use
 */

import React from 'react'
import { Card, CardProps, Text } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { StyleSheet, ViewStyle, View } from 'react-native'

/**
 * Card size variants for different content types
 */
export type TabletCardSize = 'compact' | 'standard' | 'expanded' | 'full'

/**
 * Card elevation levels for visual hierarchy
 */
export type TabletCardElevation = 'flat' | 'low' | 'medium' | 'high'

interface TabletCardProps extends CardProps {
  /**
   * Card size preset
   */
  size?: TabletCardSize
  
  /**
   * Elevation level
   */
  elevationLevel?: TabletCardElevation
  
  /**
   * Whether card is selectable/pressable
   */
  selectable?: boolean
  
  /**
   * Whether card is currently selected
   */
  selected?: boolean
  
  /**
   * Custom padding override
   */
  padding?: number
}

/**
 * Size configuration for different card types
 */
const sizeConfig: Record<TabletCardSize, {
  padding: number
  margin: number
  minHeight?: number
}> = {
  compact: {
    padding: moderateScale(12),
    margin: moderateScale(4),
    minHeight: moderateScale(80)
  },
  standard: {
    padding: moderateScale(16),
    margin: moderateScale(8),
    minHeight: moderateScale(120)
  },
  expanded: {
    padding: moderateScale(24),
    margin: moderateScale(12),
    minHeight: moderateScale(160)
  },
  full: {
    padding: moderateScale(24),
    margin: moderateScale(16),
    minHeight: moderateScale(200)
  }
}

/**
 * Elevation configuration
 */
const elevationConfig: Record<TabletCardElevation, {
  elevation: number
  shadowOffset: { width: number; height: number }
  shadowOpacity: number
  shadowRadius: number
}> = {
  flat: {
    elevation: 0,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0
  },
  low: {
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2
  },
  medium: {
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4
  },
  high: {
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8
  }
}

/**
 * Main tablet card component
 */
export const TabletCard: React.FC<TabletCardProps> = ({
  size = 'standard',
  elevationLevel = 'low',
  selectable = false,
  selected = false,
  padding,
  style,
  children,
  ...props
}) => {
  const config = sizeConfig[size]
  const elevationStyles = elevationConfig[elevationLevel]
  
  const cardStyle: ViewStyle = {
    margin: config.margin,
    minHeight: config.minHeight,
    borderRadius: moderateScale(12),
    backgroundColor: selected ? '#E8F5E8' : undefined,
    borderWidth: selected ? 2 : 0,
    borderColor: selected ? '#2E7D32' : 'transparent',
    ...elevationStyles
  }
  
  const cardContentStyle: ViewStyle = {
    padding: padding !== undefined ? moderateScale(padding) : config.padding
  }
  
  return (
    <Card
      style={[
        styles.card,
        cardStyle,
        selectable && styles.selectable,
        style
      ]}
      contentStyle={cardContentStyle}
      {...props}
    >
      {children}
    </Card>
  )
}

/**
 * Client Card - Specialized for client information display
 */
export const ClientCard: React.FC<{
  client: {
    id: string
    familyName: string
    givenName: string
    phone: string
    lastVisit?: string
    totalVisits: number
    photoUrl?: string
  }
  onPress?: () => void
  selected?: boolean
}> = ({ client, onPress, selected = false }) => {
  return (
    <TabletCard
      size="standard"
      elevationLevel="low"
      selectable={!!onPress}
      selected={selected}
      onPress={onPress}
    >
      <Card.Content style={styles.clientCardContent}>
        {client.photoUrl && (
          <Card.Cover
            source={{ uri: client.photoUrl }}
            style={styles.clientPhoto}
          />
        )}
        <Card.Title
          title={`${client.familyName} ${client.givenName} 様`}
          subtitle={client.phone}
          titleStyle={styles.clientName}
          subtitleStyle={styles.clientInfo}
        />
        <Card.Content style={styles.clientStats}>
          <Text style={styles.statLabel}>来店回数: {client.totalVisits}回</Text>
          {client.lastVisit && (
            <Text style={styles.statLabel}>最終来店: {client.lastVisit}</Text>
          )}
        </Card.Content>
      </Card.Content>
    </TabletCard>
  )
}

/**
 * Appointment Card - Specialized for appointment display
 */
export const AppointmentCard: React.FC<{
  appointment: {
    id: string
    clientName: string
    staffName: string
    services: string[]
    startTime: string
    endTime: string
    status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
    totalAmount: number
  }
  onPress?: () => void
  selected?: boolean
}> = ({ appointment, onPress, selected = false }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#388E3C'
      case 'in_progress': return '#F57C00'
      case 'completed': return '#2E7D32'
      case 'cancelled': return '#D32F2F'
      default: return '#757575'
    }
  }
  
  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled': return '予約済み'
      case 'confirmed': return '確認済み'
      case 'in_progress': return '施術中'
      case 'completed': return '完了'
      case 'cancelled': return 'キャンセル'
      default: return status
    }
  }
  
  return (
    <TabletCard
      size="standard"
      elevationLevel="medium"
      selectable={!!onPress}
      selected={selected}
      onPress={onPress}
    >
      <Card.Content>
        <Card.Title
          title={appointment.clientName}
          subtitle={`${appointment.startTime} - ${appointment.endTime}`}
          titleStyle={styles.appointmentClient}
        />
        <Card.Content style={styles.appointmentDetails}>
          <Text style={styles.appointmentStaff}>担当: {appointment.staffName}</Text>
          <Text style={styles.appointmentServices}>
            サービス: {appointment.services.join(', ')}
          </Text>
          <View style={styles.appointmentFooter}>
            <Text 
              style={[
                styles.appointmentStatus, 
                { color: getStatusColor(appointment.status) }
              ]}
            >
              {getStatusText(appointment.status)}
            </Text>
            <Text style={styles.appointmentAmount}>
              ¥{appointment.totalAmount.toLocaleString()}
            </Text>
          </View>
        </Card.Content>
      </Card.Content>
    </TabletCard>
  )
}

/**
 * Service Card - For service selection
 */
export const ServiceCard: React.FC<{
  service: {
    id: string
    name: string
    description?: string
    duration: number
    price: number
    category: string
  }
  onPress?: () => void
  selected?: boolean
  quantity?: number
}> = ({ service, onPress, selected = false, quantity = 0 }) => {
  return (
    <TabletCard
      size="compact"
      elevationLevel="low"
      selectable={!!onPress}
      selected={selected}
      onPress={onPress}
    >
      <Card.Content>
        <Card.Title
          title={service.name}
          subtitle={`${service.duration}分 - ¥${service.price.toLocaleString()}`}
          titleStyle={styles.serviceName}
          right={quantity > 0 ? () => (
            <View style={styles.quantityBadge}>
              <Text style={styles.quantityText}>{quantity}</Text>
            </View>
          ) : undefined}
        />
        {service.description && (
          <Text style={styles.serviceDescription}>{service.description}</Text>
        )}
        <Text style={styles.serviceCategory}>{service.category}</Text>
      </Card.Content>
    </TabletCard>
  )
}

const styles = StyleSheet.create({
  card: {
    // Base card styles applied to all variants
  },
  selectable: {
    // Add ripple effect for pressable cards
  },
  
  // Client Card Styles
  clientCardContent: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  clientPhoto: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    marginRight: moderateScale(16)
  },
  clientName: {
    fontSize: moderateScale(16),
    fontWeight: '600'
  },
  clientInfo: {
    fontSize: moderateScale(14),
    color: '#666'
  },
  clientStats: {
    marginTop: moderateScale(8)
  },
  statLabel: {
    fontSize: moderateScale(12),
    color: '#888'
  },
  
  // Appointment Card Styles
  appointmentClient: {
    fontSize: moderateScale(18),
    fontWeight: '600'
  },
  appointmentDetails: {
    marginTop: moderateScale(8)
  },
  appointmentStaff: {
    fontSize: moderateScale(14),
    marginBottom: moderateScale(4)
  },
  appointmentServices: {
    fontSize: moderateScale(14),
    marginBottom: moderateScale(8)
  },
  appointmentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  appointmentStatus: {
    fontSize: moderateScale(14),
    fontWeight: '600'
  },
  appointmentAmount: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#2E7D32'
  },
  
  // Service Card Styles
  serviceName: {
    fontSize: moderateScale(16),
    fontWeight: '600'
  },
  serviceDescription: {
    fontSize: moderateScale(12),
    color: '#666',
    marginTop: moderateScale(4)
  },
  serviceCategory: {
    fontSize: moderateScale(12),
    color: '#888',
    marginTop: moderateScale(8),
    textTransform: 'uppercase'
  },
  quantityBadge: {
    backgroundColor: '#2E7D32',
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(2),
    minWidth: moderateScale(24),
    alignItems: 'center'
  },
  quantityText: {
    color: 'white',
    fontSize: moderateScale(12),
    fontWeight: '600'
  }
})

export default TabletCard