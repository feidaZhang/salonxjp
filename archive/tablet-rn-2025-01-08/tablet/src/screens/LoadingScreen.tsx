/**
 * Loading Screen for SalonX Tablet
 * Displays while app initializes and determines authentication state
 */

import React from 'react'
import { View, StyleSheet } from 'react-native'
import { ActivityIndicator, Text } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../theme/tabletTheme'
import { JapaneseText, JapaneseConstants } from '../theme/japaneseFonts'

const LoadingScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* App Logo/Brand */}
        <View style={styles.brandContainer}>
          <Text style={styles.brandTitle}>SalonX</Text>
          <JapaneseText style={styles.brandSubtitle}>
            タブレット POS システム
          </JapaneseText>
        </View>

        {/* Loading Indicator */}
        <View style={styles.loadingContainer}>
          <ActivityIndicator 
            size="large" 
            color={SalonXTabletTheme.colors.primary}
            style={styles.spinner}
          />
          <JapaneseText style={styles.loadingText}>
            {JapaneseConstants.loading}
          </JapaneseText>
        </View>

        {/* Version Info */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>
            Version 1.0.0
          </Text>
          <JapaneseText style={styles.powerText}>
            日本のサロン向けに最適化
          </JapaneseText>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center'
  },
  content: {
    alignItems: 'center',
    maxWidth: moderateScale(400),
    paddingHorizontal: moderateScale(32)
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: moderateScale(80)
  },
  brandTitle: {
    fontSize: moderateScale(48),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: moderateScale(8)
  },
  brandSubtitle: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  loadingContainer: {
    alignItems: 'center',
    marginBottom: moderateScale(80)
  },
  spinner: {
    marginBottom: moderateScale(24),
    transform: [{ scale: 1.5 }]
  },
  loadingText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    textAlign: 'center'
  },
  versionContainer: {
    alignItems: 'center'
  },
  versionText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(4)
  },
  powerText: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  }
})

export default LoadingScreen