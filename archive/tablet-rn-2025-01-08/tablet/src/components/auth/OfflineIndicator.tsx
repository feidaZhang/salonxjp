/**
 * Offline Mode Indicator for SalonX Tablet
 * Shows network status and offline authentication capabilities
 */

import React, { useState, useEffect } from 'react'
import { View, StyleSheet } from 'react-native'
import { Card, Text, IconButton } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import NetInfo from '@react-native-community/netinfo'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'

interface OfflineIndicatorProps {
  style?: any
  showDetails?: boolean
}

interface NetworkState {
  isConnected: boolean
  isInternetReachable: boolean | null
  type: string
  isWifiEnabled?: boolean
}

const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ 
  style, 
  showDetails = false 
}) => {
  const [networkState, _setNetworkState] = useState<NetworkState>({
    isConnected: true,
    isInternetReachable: true,
    type: 'wifi'
  })
  const [showDetailedInfo, _setShowDetailedInfo] = useState(showDetails)

  useEffect(() => {
    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener((state: any) => {
      setNetworkState({
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
        isWifiEnabled: state.type === 'wifi' // Simple WiFi detection
      })
    })

    // Get initial network state
    NetInfo.fetch().then((state: any) => {
      setNetworkState({
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
        isWifiEnabled: state.type === 'wifi' // Simple WiFi detection
      })
    })

    return () => unsubscribe()
  }, [])

  const getConnectionStatus = () => {
    if (networkState.isConnected && networkState.isInternetReachable) {
      return {
        status: 'online',
        icon: 'wifi',
        color: SalonXTabletTheme.colors.success || '#4CAF50',
        text: 'オンライン',
        description: 'インターネットに接続されています'
      }
    } else if (networkState.isConnected && networkState.isInternetReachable === false) {
      return {
        status: 'limited',
        icon: 'wifi-alert',
        color: SalonXTabletTheme.colors.warning || '#FFA726',
        text: 'ネットワーク制限',
        description: 'ローカルネットワークのみ利用可能'
      }
    } else {
      return {
        status: 'offline',
        icon: 'wifi-off',
        color: SalonXTabletTheme.colors.error,
        text: 'オフライン',
        description: 'オフラインモードで動作中'
      }
    }
  }

  const connectionInfo = getConnectionStatus()

  const getNetworkTypeText = () => {
    switch (networkState.type) {
      case 'wifi':
        return 'Wi-Fi'
      case 'cellular':
        return 'モバイルデータ'
      case 'ethernet':
        return 'イーサネット'
      default:
        return '不明'
    }
  }

  const handleToggleDetails = () => {
    setShowDetailedInfo(!showDetailedInfo)
  }

  if (connectionInfo.status === 'online' && !showDetailedInfo) {
    // Show minimal indicator when online and details not requested
    return (
      <View style={[styles.minimalIndicator, style]}>
        <View style={[styles.statusDot, { backgroundColor: connectionInfo.color }]} />
        <JapaneseText style={styles.minimalText}>
          {connectionInfo.text}
        </JapaneseText>
      </View>
    )
  }

  return (
    <Card style={[styles.card, style]} elevation={2}>
      <Card.Content style={styles.cardContent}>
        <View style={styles.header}>
          <View style={styles.statusSection}>
            <View style={[styles.statusIcon, { backgroundColor: connectionInfo.color }]}>
              <Text style={styles.iconText}>
                {connectionInfo.icon === 'wifi' ? '📶' : 
                 connectionInfo.icon === 'wifi-alert' ? '⚠️' : '📵'}
              </Text>
            </View>
            
            <View style={styles.statusInfo}>
              <Text style={[styles.statusText, { color: connectionInfo.color }]}>
                {connectionInfo.text}
              </Text>
              <JapaneseText style={styles.statusDescription}>
                {connectionInfo.description}
              </JapaneseText>
            </View>
          </View>

          {!showDetails && (
            <IconButton
              icon={showDetailedInfo ? "chevron-up" : "chevron-down"}
              size={moderateScale(20)}
              onPress={handleToggleDetails}
              style={styles.toggleButton}
            />
          )}
        </View>

        {(showDetailedInfo || showDetails) && (
          <View style={styles.details}>
            <View style={styles.detailItem}>
              <JapaneseText style={styles.detailLabel}>接続タイプ:</JapaneseText>
              <Text style={styles.detailValue}>{getNetworkTypeText()}</Text>
            </View>
            
            <View style={styles.detailItem}>
              <JapaneseText style={styles.detailLabel}>インターネット:</JapaneseText>
              <Text style={[
                styles.detailValue,
                { color: networkState.isInternetReachable ? 
                  SalonXTabletTheme.colors.success : 
                  SalonXTabletTheme.colors.error }
              ]}>
                {networkState.isInternetReachable ? '利用可能' : '利用不可'}
              </Text>
            </View>

            {connectionInfo.status === 'offline' && (
              <View style={styles.offlineFeatures}>
                <JapaneseText style={styles.featuresTitle}>
                  オフライン機能
                </JapaneseText>
                <JapaneseText style={styles.featuresList}>
                  • スタッフ認証（PIN・生体認証）{'\n'}
                  • キャッシュデータの閲覧{'\n'}
                  • オフライン決済{'\n'}
                  • データ同期待機
                </JapaneseText>
              </View>
            )}

            {connectionInfo.status === 'limited' && (
              <View style={styles.limitedFeatures}>
                <JapaneseText style={styles.featuresTitle}>
                  制限事項
                </JapaneseText>
                <JapaneseText style={styles.featuresList}>
                  • クラウド同期が制限されます{'\n'}
                  • リアルタイム更新が遅延する可能性{'\n'}
                  • 外部サービス連携が利用不可
                </JapaneseText>
              </View>
            )}
          </View>
        )}
      </Card.Content>
    </Card>
  )
}

const styles = StyleSheet.create({
  minimalIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(20)
  },
  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: moderateScale(8)
  },
  minimalText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  card: {
    borderRadius: moderateScale(12),
    marginVertical: moderateScale(8)
  },
  cardContent: {
    padding: moderateScale(16)
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  statusIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(12)
  },
  iconText: {
    fontSize: moderateScale(20)
  },
  statusInfo: {
    flex: 1
  },
  statusText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    marginBottom: moderateScale(2)
  },
  statusDescription: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  toggleButton: {
    margin: 0
  },
  details: {
    marginTop: moderateScale(16),
    paddingTop: moderateScale(16),
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outline
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(8)
  },
  detailLabel: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  detailValue: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface
  },
  offlineFeatures: {
    marginTop: moderateScale(12),
    padding: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.errorContainer,
    borderRadius: moderateScale(8)
  },
  limitedFeatures: {
    marginTop: moderateScale(12),
    padding: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.warningContainer || SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(8)
  },
  featuresTitle: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8)
  },
  featuresList: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    lineHeight: moderateScale(18)
  }
})

export default OfflineIndicator