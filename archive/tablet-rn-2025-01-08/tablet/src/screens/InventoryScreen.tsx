/**
 * Inventory Screen - Placeholder
 */

import React from 'react'
import { View, StyleSheet } from 'react-native'
import { Text } from 'react-native-paper'
import { JapaneseText } from '../theme/japaneseFonts'
import { SalonXTabletTheme } from '../theme/tabletTheme'

const InventoryScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>在庫管理</Text>
      <JapaneseText style={styles.subtitle}>開発中</JapaneseText>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SalonXTabletTheme.colors.background
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 16
  },
  subtitle: {
    fontSize: 16,
    color: SalonXTabletTheme.colors.onSurfaceVariant
  }
})

export default InventoryScreen